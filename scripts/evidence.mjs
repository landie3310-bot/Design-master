import { createHash } from 'node:crypto';
import { checkFlow,playFlow,flowEntries } from './flow.mjs';
import { pixels } from './png.mjs';
import { statSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { join, relative, isAbsolute, resolve, sep } from 'node:path';
import { createRequire } from 'node:module';
import { review } from './quality.mjs';

export const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
export const states=['default','empty','loading','error'];

export function verify(data,dir) {
  const result=review(data);
  const errors=result.errors;
  const root=realpathSync(dir);
  const seen=new Set(),frames=new Map();
  for(const s of data.screens) {
    if(s.interaction && s.interaction.pass!==true) errors.push(s.width+' interaction failed');
    const entries=states.map(state=>[state,s.captures?.[state]]);
    if(s.interaction) entries.push(['after',s.interaction]);
    try{entries.push(...flowEntries(s,data.flowIds));}catch(e){errors.push(e.message);}
    let baseline;
    for(const [state,shot] of entries){
      const id=s.width+' '+state;
      try {
        if(!shot?.file || isAbsolute(shot.file)) throw Error('missing relative capture');
        const path=realpathSync(resolve(root,shot.file));
        const rel=relative(root,path);
        if(rel==='..'||rel.startsWith('..'+sep)||isAbsolute(rel)) throw Error('outside evidence directory');
        if(seen.has(path)) throw Error('reused path');
        seen.add(path);
        if(state==='default' && s.evidence!==shot.file) throw Error('reference mismatch');
        const info=statSync(path);
        if(!info.isFile()||info.size>80*1024*1024) throw Error('invalid screenshot size or type');
        const png=readFileSync(path);
        if(digest(png)!==shot.sha256) throw Error('digest mismatch');
        const key=pixels(png,s.width);
        if(state==='default') baseline=key;
        if(state.startsWith('step-')&&shot.matchesDefault===true){
          if(key!==baseline) throw Error('expected return to default');
        }else{
          if(frames.has(key)) throw Error('identical pixels to '+frames.get(key));
          frames.set(key,id);
        }
        if(shot.overflow!==false || shot.consoleErrors!==0) throw Error('overflow, errors or missing observation');
      } catch(e) {errors.push(id+' — '+e.message);}
    }
  }
  return {...result,pass:!errors.length,filesChecked:seen.size,evidence:'capture checks and supplied review'};
}

// Exercise a keyboard action after the baseline on the same page. Keep a
// second frame even when the expected change is missing, for blind review.
async function exercise(page,step,file) {
  let failure=null;
  try {
    const trigger=page.locator(step.trigger);
    const target=page.locator(step.target);
    if(await target.isVisible() && (await target.innerText()).includes(step.contains))
      throw Error('Expected result already visible before action');
    await trigger.waitFor({state:'visible',timeout:2000});
    await trigger.press('Enter',{timeout:2000});
    await target.filter({hasText:step.contains})
      .first().waitFor({state:'visible',timeout:2000});
    if(!(await target.innerText()).includes(step.contains)) throw Error('Missing expected text');
  } catch(e) { failure=e.message.split('\n')[0]; }
  const bytes=await page.screenshot({path:file,animations:'disabled',caret:'hide'});
  return {pass:failure===null,failure,sha256:digest(bytes)};
}

export async function capture(config,destination) {
  const widths=config.widths??[390,1440];
  if(!Array.isArray(widths)||new Set(widths).size<2||new Set(widths).size!==widths.length||
    !widths.every(w=>Number.isSafeInteger(w)&&w>=240&&w<=4096)) throw Error('Use distinct widths between 240 and 4096');
  const entries=Object.entries(config.states??{});
  if(!config.states?.default||entries.some(([name,v])=>!states.includes(name)||
    !['http:','https:','file:'].includes(new URL(v.url).protocol) || !v.ready?.trim()))
    throw Error('Provide default and optional state URLs with visible ready selectors');
  if(entries.some(([name,state])=>state.interaction&&(name!=='default' ||
    ['trigger','target','contains'].some(k=>typeof state.interaction[k]!=='string'||!state.interaction[k].trim()))))
    throw Error('Use a default interaction with trigger, target and contains');
  if(config.flow!==undefined){
    checkFlow(config.flow);
    if(config.states.default.interaction) throw Error('Choose flow or interaction');
  }
  const {chromium}=createRequire(import.meta.url)('playwright');
  const probe=readFileSync(new URL('./probe.js',import.meta.url),'utf8');
  const browser=await chromium.launch({executablePath:process.env.DM_CHROMIUM||undefined});
  const data={screens:[],constraints:[],fixRounds:0};
  if(config.flow) data.flowIds=config.flow.map(s=>s.id);
  for(const key of ['keyboard','reducedMotion','primaryAction','visual','copy'])
    data[key]={pass:null,evidence:''};
  try {
    mkdirSync(destination);
    for(const width of widths) {
      const screen={width,evidence:width+'-default.png',consoleErrors:0,overflow:false,states:{},captures:{}};
      data.screens.push(screen);
      for(const [name,state] of entries) {
        const page=await browser.newPage({viewport:{width,height:900},deviceScaleFactor:1,
          reducedMotion:config.reducedMotion?'reduce':'no-preference'});
        if(config.offline) await page.route('**/*',route=>{
          const url=route.request().url();
          return url===state.url || url.startsWith('data:') ? route.continue() : route.abort();
        });
        const messages=[];
        page.on('pageerror',e=>messages.push(e.message));
        page.on('console',m=>{if(m.type()==='error') messages.push(m.text());});
        try {
          const response=await page.goto(state.url,{waitUntil:'domcontentloaded'});
          if(response && !response.ok()) throw Error(name+' returned '+response.status());
          await page.locator(state.ready).waitFor({state:'visible',timeout:10000});
          await page.evaluate(()=>document.fonts.ready);
          const file=width+'-'+name+'.png';
          const bytes=await page.screenshot({path:join(destination,file),animations:'disabled',caret:'hide'});
          const observation=await page.evaluate(probe);
          const initial=messages.slice();
          if(!await page.locator(state.ready).isVisible()) throw Error(name+' disappeared during capture');
          if(config.flow&&name==='default'){
            screen.flow=await playFlow(page,config.flow,width,destination,probe,messages);
            screen.overflow ||= screen.flow.some(s=>s.overflow);
          }
          if(state.interaction){
            const after=width+'-'+name+'-after.png';
            const check=await exercise(page,state.interaction,join(destination,after));
            const post=await page.evaluate(probe);
            screen.interaction={...check,file:after,consoleErrors:messages.length,overflow:post.overflow,issues:post.issues};
            screen.overflow ||= post.overflow;
          }
          screen.states[name]='Visible: '+state.ready;
          screen.captures[name]={file,sha256:digest(bytes),overflow:observation.overflow,
            consoleErrors:initial.length,messages:initial,issues:observation.issues,reducedMotion:observation.reducedMotion};
          screen.consoleErrors+=messages.length;
          screen.overflow ||= observation.overflow;
        } finally {await page.close();}
      }
    }
    const manifest=join(destination,'review.json');
    writeFileSync(manifest,JSON.stringify(data,null,2)+'\n');
    return {manifest,captures:data.screens.reduce((n,s)=>n+entries.length+Number(!!s.interaction)+(s.flow?.length??0),0),review:'pending',
      pass:data.screens.every(s=>!s.overflow && !s.consoleErrors && s.interaction?.pass!==false&&(!config.flow||s.flow.length===config.flow.length&&s.flow.every(f=>f.pass)))};
  } finally {await browser.close();}
}
