import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync,writeFileSync,mkdtempSync,rmSync,existsSync,mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';
import { lab } from '../scripts/lab.mjs';
import { memory } from '../scripts/studio.mjs';
import { install,rollback } from '../scripts/wizard.mjs';
import { sceneMetrics,qualityController } from '../examples/adaptive.mjs';
import { sequence } from '../examples/choreography.mjs';
import { createRequire } from 'node:module';
const req=createRequire(import.meta.url);
const optional={skip:process.env.DM_BROWSER_TEST!=='1'};
function temp(t){
  const dir=mkdtempSync(join(tmpdir(),'dm-lab-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  return dir;
}
test('Compose multiple jobs without losing plan mode',async()=>{
  const r=await lab('compose',{brief:'/plan промостраница без 3D; отдельно панель аналитики',previous:['R32']});
  assert.deepEqual(r.sequence,['R1','R2']);assert.deepEqual(r.removed,['R32']);
  assert.ok(r.tasks.every(t=>t.mode==='plan'));assert.equal(r.tasks[0].confidence,null);
  await assert.rejects(lab('calibrate',{observations:[{brief:'x',expected:'bad'}]}));
});
test('Calibration uses observed labels',async()=>{
  const observations=Array.from({length:10},(_,i)=>({brief:'Landing '+i,expected:i?'R1':'R2'}));
  assert.equal((await lab('compose',{brief:'Landing',observations})).tasks[0].confidence.empirical,.9);
});
test('Search is bounded and ignores previously supplied bodies',async()=>{
  const q={keys:['protocol','protocol'],query:'route',bytes:4096};
  const r=await lab('retrieve',q);assert.ok(r.pages.length&&r.used<=q.bytes);
  const known=r.pages.map(p=>p.id);
  assert.ok((await lab('retrieve',{...q,known})).pages.every(p=>!known.includes(p.id)));
});
test('Measured usage does not double count images',async()=>{
  const data={turns:[{inputTokens:9,outputTokens:7,imageTokens:5}],limit:30,imageLimit:4};
  const r=await lab('usage',data);
  assert.equal(r.total,16);assert.equal(r.imageRemaining,-1);
  assert.deepEqual((await lab('usage',{...data,previous:r.changed.map(x=>x.id)})).changed,[]);
  data.turns[0].imageTokens=10;await assert.rejects(lab('usage',data));
});
test('Archive, stale project, restore, reject overwrite',async t=>{
  const root=temp(t),file=join(root,'history.json');
  memory(root,'save','direction','Still life');
  await lab('archive',{root,out:file});assert.deepEqual(memory(root,'show'),{});
  writeFileSync(join(root,'DESIGN.md'),'new');assert.deepEqual((await lab('drift',{root,file})).changed,['DESIGN.md']);
  await lab('restore',{root,file});assert.equal(memory(root,'show').direction,'Still life');
  await assert.rejects(lab('restore',{root,file}));
});
test('Multiple brands, Tailwind and conservative CSS migration',async t=>{
  const root=temp(t),out=join(root,'tokens');
  const r=await lab('system',{brands:{one:'#f53',two:'#202024'},out});
  assert.equal(r.themes.length,4);assert.ok(existsSync(join(out,'tailwind.preset.cjs')));
  const file=join(root,'app.css');writeFileSync(file,'p{color:#f53;background:#ffddff}/* color:#f53; */');
  await lab('audit',{file,themeFile:join(out,'one-light.json'),out:file+'.new'});
  assert.equal(readFileSync(file+'.new','utf8'),'p{color:var(--color-accent);background:#ffddff}/* color:#f53; */');
});
test('Inventory uses explicit asset license records',async t=>{
  const root=temp(t);writeFileSync(join(root,'logo.svg'),'<svg/>');
  const data=await lab('resources',{root});assert.deepEqual(data.missing,['logo.svg']);
  assert.deepEqual(data.possiblyUnused,['logo.svg']);
  assert.equal((await lab('resources',{root,licenses:{'logo.svg':{license:'own',source:'me'}}})).pass,true);
});
test('Typed components, stories and change detection',optional,async t=>{
  const root=temp(t),before=join(root,'old.json'),after=join(root,'new.json');
  const source=join(root,'Product.tsx');
  writeFileSync(source,'interface Props { size: "xs"|"lg"; disabled?: boolean } export function Buy(p:Props){return <button/>}');
  const r=await lab('components',{root,out:before,query:'button'});assert.deepEqual(r.all[0].props[0].variants,['xs','lg']);
  const states=await lab('components',{root,requiredStates:{Buy:['disabled','lg','loading']}});
  assert.deepEqual(states.missingStates[0].missing,['loading']);
  const stories=await lab('stories',{root,out:join(root,'stories')});assert.ok(stories.stories[0].states>=3);
  writeFileSync(source,'export function Buy(p:{label:string}){return <button/>}');
  await lab('components',{root,out:after});assert.equal((await lab('breaking',{before,after})).pass,false);
});
test('Image critique, reference comparison, crop and board',optional,async t=>{
  const root=temp(t),a=join(root,'a.png'),b=join(root,'b.png');
  const sharp=req('sharp');
  for(const [path,background] of [[a,'#112233'],[b,'#ff4400']])
    await sharp({create:{width:200,height:100,channels:3,background}}).png().toFile(path);
  const r=await lab('critique',{file:a});assert.equal(r.palette[0].hex,'#112233');assert.equal(r.flat,1);
  assert.equal((await lab('compare',{before:a,after:b,reference:b})).reference.after,1);
  assert.equal((await lab('duplicates',{files:[a,b,a]})).pairs.length,1);
  await lab('crop',{file:a,out:join(root,'crop.png'),width:48,height:48});
  await lab('board',{files:[a,b],out:join(root,'board.png')});
});
test('Quality adjustments require sustained change',()=>{
  let ratio;
  const renderer={info:{render:{calls:10,triangles:20}},setPixelRatio:x=>ratio=x};
  const controller=qualityController(renderer,()=>{});
  assert.equal(controller({p95ms:32}),2);assert.equal(controller({p95ms:32}),1);assert.equal(ratio,1);
  assert.equal(controller({p95ms:14,reduced:true}),0);
  assert.equal(sceneMetrics(renderer,[{image:{width:8,height:8}}]).textureBytes,256);
});
test('Reject overlapping beats before loading any plugin',()=>{
  const b={at:0,seconds:1,index:0,ease:'enter'};
  assert.throws(()=>sequence(null,null,{querySelectorAll:()=>[{}]},[b,b]),/conflict/);
});
test('External discovery never trusts a project command',async()=>{
  assert.equal((await lab('discover',{})).connected.length,0);
  await assert.rejects(lab('connect',{service:'constructor',command:'/bin/sh'}));
});
test('Asset profile over real stdio',optional,async()=>{
  assert.ok((await lab('connect',{service:'local'})).matched>=5);
  const svg=await lab('invoke',{service:'local',tool:'dm_svg',args:{source:'<svg><path/></svg>'}});
  assert.equal(JSON.parse(svg.untrustedData).paths,1);
  const assets=await lab('invoke',{service:'local',tool:'dm_assets',args:{json:'[{"name":"a","bytes":123}]'}});
  assert.equal(JSON.parse(assets.untrustedData).bytes,123);
});
test('Wizard migrates local preferences and backs up generated entries',optional,t=>{
  const dir=temp(t),dest=join(dir,'agent'),settings=join(dir,'settings');mkdirSync(settings);
  writeFileSync(join(settings,'client.json'),JSON.stringify({schema:1,catalog:'motion',locale:'ru'}));
  assert.equal(install({dest,settings}).selected,'motion');
  assert.equal(JSON.parse(readFileSync(join(settings,'client.json'))).locale,'ru');
  const entry=join(dest,'SKILL.md');writeFileSync(entry,readFileSync(entry,'utf8')+'\nold\n');
  install({dest,settings});rollback(dest);assert.match(readFileSync(entry,'utf8'),/old\n$/);
});
test('Stress detects an intermediate width and checks focus return',optional,async t=>{
  const root=temp(t),file=join(root,'a.html');
  writeFileSync(file,'<!doctype html><html lang="en"><title>Fit</title><style>@media(min-width:500px) and (max-width:530px){main{width:850px}}</style><main><h1>Title</h1><button id="open" onclick="document.querySelector(\'dialog\').showModal()">Open</button><dialog><button>Close</button></dialog></main></html>');
  const data={url:pathToFileURL(file).href,ready:'main',out:join(root,'report'),dialogTrigger:'#open'};
  const r=await lab('stress',data);
  assert.ok(r.breaks.includes(512));assert.ok(r.dialog.returned);
  const trace=await lab('trace',{...data,budget:{calls:2}});
  assert.ok(trace.failures.includes('calls'));
  assert.ok(Number.isInteger(trace.paint.events));
  const baseline=join(data.out,'stress.json'),next=join(root,'next.json');
  const doc=JSON.parse(readFileSync(baseline));
  doc.rows.find(x=>x.mode==='phone').headline.family='Other';
  writeFileSync(next,JSON.stringify(doc));
  const diff=await lab('consistency',{baseline,pages:[next]});
  assert.deepEqual(diff.findings.map(x=>x.field),['family']);
});

test('Specialist guides are addressable in individual pages',async()=>{
  const {read}=await import('../scripts/context.mjs');
  for(const name of 'automotive luxury cinematic portfolio spatial story webgl kinetic brand creative'.split(' ')){
    const key='dm-'+name;
    assert.ok(read(key).includes('/'+name+'/SKILL.md'));
    assert.ok(read(key,'3').length>90);
  }
  assert.throws(()=>read('dm-../outside'));
});
test('Gallery and local evidence desk work offline on mobile',optional,async t=>{
  const browser=await req('playwright').chromium.launch({executablePath:process.env.DM_CHROMIUM||undefined});
  t.after(()=>browser.close());
  const page=await browser.newPage({offline:true,viewport:{width:320,height:700}});
  page.setDefaultTimeout(4000);
  await page.goto(new URL('../examples/gallery.html',import.meta.url).href);
  await page.getByText('Pine',{exact:true}).click();
  assert.match(await page.locator('#choice').textContent(),/195/);
  await page.locator('[data-days="14"]').click();
  assert.equal(await page.locator('#bars rect').count(),14);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.getByText('Review desk',{exact:true}).click();
  const data={rows:[{width:390,hints:[{rule:'<img src=x>'}]},{width:768}]};
  await page.locator('#files').setInputFiles({name:'stress.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
  await page.locator('article').first().waitFor();
  assert.equal(await page.locator('article').count(),2);
  await page.locator('[data-view=flagged]').click();
  assert.equal(await page.locator('article').count(),1);
  assert.equal(await page.locator('img').count(),0);
});

test('The roadmap has stable IDs, valid totals and local sources',()=>{
  const base=new URL('../docs/plan-200.md',import.meta.url);
  const md=readFileSync(base,'utf8');
  const rows=[...md.matchAll(/^\| (\d+) \| (код|частично|ожидает) \| (.+) \|$/gm)];
  assert.deepEqual(rows.map(r=>+r[1]),Array.from({length:200},(_,i)=>i+1));
  assert.deepEqual([...md.matchAll(/ — (\d+)\b/g)].map(r=>+r[1]),['код','частично','ожидает'].map(s=>rows.filter(r=>r[2]===s).length));
  for(const [,path] of md.matchAll(/\]\(([^)]+)\)/g))assert.ok(existsSync(new URL(path,base)),path);
});
test('Motion handles reduced preference, focus plus hover and disposal',async()=>{
  const {transition,feedback}=await import('../examples/choreography.mjs');
  let renders=0;
  const doc={defaultView:{matchMedia:()=>({matches:true})},startViewTransition(){throw Error('Unexpected animation')}};
  await transition(doc,()=>renders++);
  doc.defaultView.matchMedia=()=>({matches:false});
  doc.startViewTransition=fn=>({finished:Promise.resolve().then(fn)});
  await transition(doc,()=>renders++);
  assert.equal(renders,2);
  const trigger=new EventTarget();
  let cleanup,playing=false;
  const timeline={to(){return this},play(){playing=true},reverse(){playing=false}};
  const dispose=feedback({matchMedia:()=>({add(q,fn){cleanup=fn()},revert(){cleanup()}}),timeline:()=>timeline},trigger,[]);
  for(const event of ['pointerenter','focusin','pointerleave'])trigger.dispatchEvent(new Event(event));
  assert.ok(playing);
  trigger.dispatchEvent(new Event('pointercancel'));
  assert.ok(playing);
  dispose();
});

test('Task waves retain repeated owners and enforce dependencies',async()=>{
  const brief='Landing; Landing';
  assert.deepEqual((await lab('compose',{brief})).waves,[['1:R1','2:R1']]);
  const dependencies=[['2:R1','1:R1']];
  assert.deepEqual((await lab('compose',{brief,dependencies})).waves,[['2:R1'],['1:R1']]);
  await assert.rejects(lab('compose',{brief,dependencies:[...dependencies,['1:R1','2:R1']]}),/Cyclic/);
  await assert.rejects(lab('compose',{brief,dependencies:[['1:R1','3:R9']]}),/Unknown/);
  assert.deepEqual((await lab('compose',{brief:'Landing with GSAP and Lighthouse'})).waves,[['1:R1'],['1:R14'],['1:R34']]);
});
test('Opt-in spelling keeps exclusions, paths and short names intact',async()=>{
  const brief='Landign without 3D, ui/Landign.html';
  const review=await lab('compose',{brief});
  assert.deepEqual(review.paths,['ui/Landign.html']);
  assert.equal(review.corrections.length,1);
  assert.equal(review.corrections[0].applied,false);
  const fixed=await lab('compose',{brief,fixTypos:true});
  assert.deepEqual(fixed.sequence,['R1']);
  assert.equal(fixed.tasks[0].excluded,'3d');
  assert.deepEqual((await lab('compose',{brief:'лендниг без 3D',fixTypos:true})).sequence,['R1']);
});
test('Handoff preserves full brief and constraints even when optional notes overflow',async()=>{
  const brief='/plan Landing without 3D';
  const r=await lab('handoff',{brief,bytes:1024,notes:['a','a','x'.repeat(1200),'b']});
  assert.deepEqual(r.pending,[2]);assert.equal(r.used,Buffer.byteLength(JSON.stringify(r.payload)));
  assert.equal(r.payload.brief,brief);assert.equal(r.payload.constraints[0].excluded,'3d');
  assert.equal(r.payload.constraints[0].mode,'plan');assert.deepEqual(r.payload.notes,['a','b']);
  await assert.rejects(lab('handoff',{brief,bytes:128}),/Constraints/);
});
test('Snapshot detects creation, modification and deletion of watched source files',async t=>{
  const root=temp(t),file=join(root,'history.json');
  mkdirSync(join(root,'src'));writeFileSync(join(root,'src/a.css'),'old');writeFileSync(join(root,'src/b.css'),'old');
  await lab('snapshot',{root,out:file,watch:['src/a.css','src/b.css','src/c.css']});
  writeFileSync(join(root,'src/a.css'),'new');rmSync(join(root,'src/b.css'));writeFileSync(join(root,'src/c.css'),'');
  assert.deepEqual((await lab('drift',{root,file})).changed,['src/a.css','src/b.css','src/c.css']);
  for(const path of ['../foo','.env','C:/data','src/../file','__proto__'])
    await assert.rejects(lab('snapshot',{root,out:file,watch:[path]}),/relative/);
});
test('Interaction order uses genuine keyboard focus and captures a failed state',optional,async t=>{
  const dir=temp(t),html=join(dir,'form.html');
  writeFileSync(html,'<!doctype html><main><input id="email" aria-invalid="true" aria-describedby="gone"><button id="submit" onclick="this.setAttribute(\'aria-expanded\',\'true\')">Show</button></main>');
  const data={url:pathToFileURL(html).href,ready:'main',out:join(dir,'flow'),banned:['SHOW']};
  const expect=state=>({selector:'#submit',state});
  const steps=[{target:'#email',action:'focus',expect:{selector:'#email',state:'focused'}},
    {target:'#email',action:'press',key:'Tab',expect:expect('focused')},
    {target:'#submit',action:'press',key:'Enter',expect:expect('expanded')},
    {target:'#submit',action:'inspect',expect:expect('collapsed')}];
  const r=await lab('interact',{...data,steps});
  assert.deepEqual(r.failed,['step-4']);
  const rows=JSON.parse(readFileSync(join(data.out,'interactions.json'))).rows;
  assert.ok(rows[0].hints.some(h=>h.rule==='project-copy'&&h.detail==='show'));
  assert.ok(rows[0].hints.some(h=>h.rule==='missing-error-description'));
  assert.ok(rows[0].hints.some(h=>h.rule==='unresolved-field-reference'));
  assert.ok(existsSync(join(data.out,rows[2].file)));
  assert.equal(rows[2].focus.id,'submit');
});
test('Kinetic heading restores original DOM and honors reduced motion',optional,async t=>{
  const browser=await req('playwright').chromium.launch({executablePath:process.env.DM_CHROMIUM||undefined});
  t.after(()=>browser.close());
  const page=await browser.newPage();
  const {kinetic}=await import('../examples/choreography.mjs');
  await page.setContent('<h1>One  two</h1>');
  await page.addScriptTag({content:'window.kinetic='+kinetic.toString()});
  await page.evaluate(()=>{window.original=document.querySelector('h1').firstChild;window.kinetic(document.querySelector('h1'),{duration:1200})});
  assert.equal(await page.locator('h1 span').count(),2);
  assert.equal(await page.getByRole('heading',{name:'One two'}).count(),1);
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForFunction(()=>window.original===document.querySelector('h1').firstChild);
  await page.evaluate(()=>window.kinetic(document.querySelector('h1')));
  assert.equal(await page.locator('h1 span').count(),0);
});
test('Incremental preview retains an improvement and rejects an ineffective rule',optional,async t=>{
  const {preview}=await import('../scripts/matrix.mjs');
  const root=temp(t),html=join(root,'layout.html'),out=join(root,'steps');
  writeFileSync(html,'<!doctype html><html lang="en"><title>Fit</title><main><h1>Title</h1><div id="wide" style="width:2200px">Hello</div><div id="ok">End</div></main></html>');
  const result=await preview({url:pathToFileURL(html).href,ready:'main',incremental:true,
    rules:[{id:'wide',fix:'fit'},{id:'ok',fix:'fit'}]},out);
  assert.deepEqual(result.steps.map(x=>x.keep),[true,false]);
  assert.match(readFileSync(join(out,'candidate.css'),'utf8'),/^#wide\{[^}]+\}\s*$/);
  assert.equal(result.steps[1].delta.rows.length,7);
});

import {composition,frame} from '../scripts/composition.mjs';

function swatch(rects){
  const rgb=Buffer.alloc(96*96*3,255);
  for(const [x,y,w,h,tone=0] of rects)
    for(let i=y;i<y+h;i++)rgb.fill(tone,(96*i+x)*3,(96*i+x+w)*3);
  return rgb;
}
test('Continuous shape across thirds, whitespace and shared guides',()=>{
  const data=swatch([[10,10,70,20],[10,40,16,6],[10,60,20,6]]);
  const r=composition(data,960,480);
  assert.equal(r.dominance,'single');assert.equal(r.components,3);
  assert.deepEqual(r.hierarchy[0].box,[100,50,700,100]);
  assert.ok(r.guides.some(g=>g.edge==='left'&&g.at===100&&g.ranks.length===3));
  assert.deepEqual(r.free.largest,[300,150,660,330]);
  assert.equal(r.free.fraction,.825);
  assert.deepEqual(frame({rgb:data.toString('base64'),width:960,height:480}),r);
  assert.throws(()=>frame({rgb:'file:///tmp/private',width:1,height:1}));
  assert.throws(()=>composition(data,0,1));
});
test('Uniform, ambiguous and competing compositions stay distinct',()=>{
  const blank=composition(swatch([]),320,240);
  assert.equal(blank.dominance,'none');assert.equal(blank.free.fraction,1);
  assert.deepEqual(blank.free.largest,[0,0,320,240]);
  const pair=composition(swatch([[3,6,36,40],[56,6,36,40]]),320,240);
  assert.equal(pair.dominance,'competing');
  const split=composition(swatch([[0,0,48,96]]),320,240);
  assert.equal(split.dominance,'uncertain');assert.equal(split.free,null);
});
test('Reference overlap survives recoloring, avoids duplicate votes and ignores empty frames',optional,async t=>{
  const dir=temp(t),files=[];
  for(const [i,boxes] of [[[10,10,40,36]],[[10,10,40,36,110]],[[53,55,40,36]],[]].entries()){
    const file=join(dir,i+'.png');
    await req('sharp')(swatch(boxes),{raw:{width:96,height:96,channels:3}}).png().toFile(file);
    files.push(file);
  }
  const [a,b,c,blank]=files;
  const r=await lab('references',{files:[a,b,a,blank],candidate:b});
  assert.equal(r.excludedDuplicates,1);assert.equal(r.usable,2);
  assert.ok(r.principles.some(x=>x.key==='primary center x'));
  assert.ok(r.matches.find(x=>x.file===a).review);
  assert.equal(r.matches.find(x=>x.file===blank).geometry,null);
  const moved=await lab('references',{files:[a],candidate:c});
  assert.equal(moved.matches[0].geometry,0);
  assert.deepEqual(await lab('visual',{file:a}),await lab('layout',{file:a}));
  await assert.rejects(lab('references',{files:[a],threshold:2}));
});
test('Real env() insets, shifted text, relative scale and a trapped keyboard',optional,async t=>{
  const root=temp(t),file=join(root,'safe.html'),out=join(root,'report');
  writeFileSync(file,`<!doctype html><html lang="en"><title>Insets</title>
  <style>body{margin:0}h1{font-size:32px}p{font-size:16px}
  #good,#bad{position:fixed;top:0;left:0}#good{left:env(safe-area-inset-left);top:env(safe-area-inset-top)}</style>
  <main><h1>Title</h1><p>Text</p><p id="shift" style="margin-left:8px">Offset</p></main>
  <button id="bad" onkeydown="if(event.key==='Tab')event.preventDefault()">Close</button><button id="good">Menu</button></html>`);
  const result=await lab('stress',{url:pathToFileURL(file).href,ready:'main',out,step:320});
  const doc=JSON.parse(readFileSync(join(out,'stress.json')));
  const row=doc.rows.find(r=>r.mode==='insets');
  assert.deepEqual(row.insets,[44,20,34,20]);
  assert.deepEqual(row.hints.filter(h=>h.rule==='safe-area').map(h=>h.id),['bad']);
  assert.ok(row.hints.some(h=>h.rule==='alignment-drift'&&h.id==='shift'&&h.detail.offset===8));
  assert.equal(row.typeScale.h1.relativeToBody,2);
  assert.equal(doc.focusCoverage.stuck,'bad');assert.equal(result.pass,false);
});

test('Gap contracts reject invalid CSS and repair only the named layout',optional,async t=>{
  const {gapContract}=await import('../scripts/matrix.mjs');
  for(const invalid of [{'foo,body':4},{card:'1em'},{hero:-1},{hero:129},null])
    assert.throws(()=>gapContract(invalid),/container IDs/);
  const root=temp(t),html=join(root,'column.html');
  writeFileSync(html,'<!doctype html><html lang="en"><title>Column</title><style>main{display:flex;flex-direction:column;row-gap:2px}</style><main id="rail"><h1 id="title">Column</h1><p>Body</p></main></html>');
  const config={url:pathToFileURL(html).href,ready:'main',gaps:{rail:16},out:join(root,'result')};
  const guarded=await lab('repair',{...config,protectedIds:['title']});
  assert.equal(guarded.rules.length,0);
  const r=await lab('repair',config);
  assert.equal(r.steps[0].keep,true);
  assert.ok(r.steps[0].delta.rows.every(row=>row.hintsDelta===-1));
  assert.equal(readFileSync(join(config.out,'candidate.css'),'utf8').trim(),'#rail{row-gap:16px;}');
  assert.match(readFileSync(html,'utf8'),/row-gap:2px/);
});

test('Repeated rows recover tracks and gutters, unrelated blocks do not',()=>{
  const cells=[[4,8,24,16],[36,8,24,16],[68,8,24,16]];
  assert.equal(composition(swatch(cells),960,480).grid,null);
  const second=cells.map(([x,y,w,h])=>[x,y+32,w,h]);
  const r=composition(swatch([...cells,...second]),960,480);
  assert.deepEqual(r.grid,{columns:3,rows:[40,200],tracks:[[40,240],[360,240],[680,240]],gutters:[80,80]});
});

test('Example controls remain inside the emulated safe area',optional,async t=>{
  const browser=await req('playwright').chromium.launch({executablePath:process.env.DM_CHROMIUM||undefined});
  t.after(()=>browser.close());
  const page=await browser.newPage({offline:true,viewport:{width:390,height:844}});
  const cdp=await page.context().newCDPSession(page);
  await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets:{top:44,right:20,bottom:34,left:20}});
  for(const name of ['gallery','lab','motion']){
    await page.goto(new URL('../examples/'+name+'.html',import.meta.url).href);
    const problems=await page.evaluate(()=>[...document.querySelectorAll('a,button,input,select')].filter(e=>{
      const r=e.getBoundingClientRect();
      return r.top<innerHeight&&r.bottom>0&&(r.left<20||r.top<44||r.right>innerWidth-20||r.bottom>innerHeight-34||
        r.width<24||r.height<24);
    }).map(e=>e.id||e.localName));
    assert.deepEqual(problems,[],name);
  }
});

import {theme} from '../scripts/design.mjs';
test('Local group inheritance, explicit root aliases and timing tokens',()=>{
  const v={$type:'dimension',$root:{$value:{value:12,unit:'px'}},small:{$value:{value:8,unit:'px'}}};
  const tokens={base:v,compact:{$extends:'{base}',small:{$value:{value:6,unit:'px'}}},
    edge:{$value:'{compact.$root}'},time:{$type:'duration',$value:{value:120,unit:'ms'}},
    curve:{$type:'cubicBezier',$value:[.1,-.2,.7,1]},weight:{$type:'fontWeight',$value:600},
    family:{$type:'fontFamily',$value:['Work Sans','sans-serif']}};
  const css=theme({tokens}).css;
  for(const s of ['--base-small: 8px','--compact-small: 6px','--edge: var(--compact-root)',
    '--time: 120ms','--curve: cubic-bezier(0.1, -0.2, 0.7, 1)','--weight: 600','--family: "Work Sans", sans-serif'])
    assert.ok(css.includes(s),s);
  assert.throws(()=>theme({tokens:{base:v,alias:{$value:'{base}'}}}),/Missing/);
  assert.throws(()=>theme({tokens:{a:{$extends:'{b}'},b:{$extends:'{a}'}}}),/Cyclic/);
  assert.throws(()=>theme({tokens:{a:{$extends:'{missing}'}}}),/Missing/);
  assert.throws(()=>theme({tokens:{a:{$type:'fontFamily',$value:'bad";}'}}}));
  assert.throws(()=>theme({tokens:{a:{$type:'cubicBezier',$value:[2,0,1,1]}}}));
  assert.throws(()=>theme({tokens:{a:{$ref:'https://example.invalid'}}}));
});
function cssFixture(t){
  const dir=temp(t),root=join(dir,'input'),themeFile=join(dir,'theme.json');
  mkdirSync(root);
  const dim=value=>({$type:'dimension',$value:{value,unit:'px'}});
  const data={tokens:{space:{sm:dim(12)},font:{sm:dim(12)},ink:{$type:'color',$value:'#f53'},
    fast:{$type:'duration',$value:{value:120,unit:'ms'}}}};
  writeFileSync(themeFile,JSON.stringify(data));
  return {dir,root,themeFile,data};
}
test('CSS AST avoids selectors, literals, fallback values, URLs and ambiguous tokens',optional,async t=>{
  const {dir,root,themeFile,data}=cssFixture(t);
  const file=join(root,'a.css'),out=join(dir,'new.css');
  const css='#f53{color:rgb(255 85 51);padding:12.0px;font-size:12px;width:12px;transition:opacity 120ms;'+
    'background:url("logo.svg#f53");content:"color:#f53";--own:#f53;outline:var(--unknown,#f53)}/* #f53 */';
  writeFileSync(file,css);
  const r=await lab('audit',{file,themeFile,out,strict:true});
  assert.equal(r.pass,false);assert.equal(r.replacements,4);
  assert.equal(readFileSync(out,'utf8'),css.replace('rgb(255 85 51)','var(--ink)').replace('12.0px','var(--space-sm)')
    .replace('font-size:12px','font-size:var(--font-sm)').replace('120ms','var(--fast)'));
  assert.ok(r.findings.some(f=>f.reason==='unresolved-variable'&&f.val==='--unknown'));
  assert.ok(r.findings.some(f=>f.reason==='different-role'&&f.property==='width'));
  data.tokens.second=data.tokens.ink;writeFileSync(themeFile,JSON.stringify(data));
  assert.equal((await lab('audit',{file,themeFile})).findings[0].reason,'ambiguous');
  delete data.tokens.second;writeFileSync(themeFile,JSON.stringify(data));
  writeFileSync(file,':root{--ink:#123}p{color:#f53}');
  assert.equal((await lab('audit',{file,themeFile})).findings[0].reason,'shadowed');
});
test('CSS migration preserves computed rendering with and without tokens, original bytes and output paths',optional,async t=>{
  const {dir,root,themeFile}=cssFixture(t),out=join(dir,'proposal');
  mkdirSync(join(root,'nested'));
  const file=join(root,'nested','site.css');
  const css='/* scoped */\r\n@media(min-width:300px){p{padding:12px;color:#ff5533;font-size:12px!important}}';
  writeFileSync(file,css);
  const r=await lab('migrate',{root,themeFile,out});
  assert.equal(r.replacements,3);assert.equal(readFileSync(file,'utf8'),css);
  const candidate=readFileSync(join(out,'styles','nested','site.css'),'utf8');
  assert.match(candidate,/var\(--ink, #ff5533\)/);
  assert.match(candidate,/\r\n/);
  const [record]=JSON.parse(readFileSync(join(out,'manifest.json')));
  assert.notEqual(record.before,record.after);
  await assert.rejects(lab('migrate',{root,themeFile,out}));
  await assert.rejects(lab('migrate',{root,themeFile,out:join(root,'nested','generated')}),/outside/);
  const browser=await req('playwright').chromium.launch({executablePath:process.env.DM_CHROMIUM||undefined});
  t.after(()=>browser.close());
  const page=await browser.newPage({offline:true});
  const render=async style=>{
    await page.setContent('<style>'+style+'</style><p>Preview</p>');
    return page.screenshot();
  };
  const expected=await render(css);
  assert.ok(expected.equals(await render(candidate)));
  assert.ok(expected.equals(await render(readFileSync(join(out,'tokens.css'),'utf8')+candidate)));
});

test('Project migration stops before writing on cross-file token collisions',optional,async t=>{
  const {root,dir,themeFile}=cssFixture(t),out=join(dir,'proposal');
  writeFileSync(join(root,'a.css'),'p{color:#f53}');
  writeFileSync(join(root,'b.css'),':root{--ink:#345}');
  await assert.rejects(lab('migrate',{root,themeFile,out}),/Existing theme/);
  assert.equal(existsSync(out),false);
});
test('Asset audit checks license policy and byte changes across all inventory formats',async t=>{
  const root=temp(t);
  const {createHash}=await import('node:crypto');
  const hash=s=>createHash('sha256').update(s).digest('hex');
  for(const name of ['a','b']){mkdirSync(join(root,name));writeFileSync(join(root,name,'same.svg'),name);}
  for(const name of ['bg.ktx2','loop.gif','demo.webm'])writeFileSync(join(root,name),'demo');
  writeFileSync(join(root,'app.css'),'p{background:url("./a/same.svg?v=3")}');
  const licenses={'a/same.svg':{license:'own',source:'author',sha256:hash('a')},
    'b/same.svg':{license:'unknown',source:'author',sha256:hash('old')}};
  const r=await lab('resources',{root,licenses,allowedLicenses:['own'],requireHashes:true});
  assert.equal(r.pass,false);assert.equal(r.count,5);
  assert.deepEqual(r.blocked,['b/same.svg']);assert.deepEqual(r.mismatch,['b/same.svg']);
  assert.deepEqual(r.missing,['bg.ktx2','demo.webm','loop.gif']);
  assert.ok(r.possiblyUnused.includes('b/same.svg')&&!r.possiblyUnused.includes('a/same.svg'));
});
test('Browser records dynamic images by path without leaking other local requests',optional,async t=>{
  const dir=temp(t),root=join(dir,'site'),out=join(dir,'run'),html=join(root,'index.html');
  mkdirSync(root);
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="50" height="50"><rect width="50" height="50"/></svg>';
  writeFileSync(join(root,'dynamic.svg'),svg);writeFileSync(join(dir,'external.svg'),svg);
  writeFileSync(html,'<!doctype html><main><img src="../external.svg"><img id="icon" alt="icon"><script>document.getElementById("icon").src=["dynamic","svg"].join(".")</script></main>');
  const run=await lab('interact',{url:pathToFileURL(html).href,ready:'main',assetRoot:root,out,
    steps:[{action:'inspect',target:'#icon',expect:{selector:'#icon',state:'visible'}}]});
  assert.ok(run.pass);
  const report=join(out,'interactions.json');
  assert.deepEqual(JSON.parse(readFileSync(report)).assets,['dynamic.svg']);
  const before=await lab('resources',{root});
  assert.deepEqual(before.possiblyUnused,['dynamic.svg']);
  const after=await lab('resources',{root,reports:[report]});
  assert.deepEqual(after.dynamic,['dynamic.svg']);assert.deepEqual(after.possiblyUnused,[]);
});

test('Bilingual concepts find specialist pages without loading indirect matches',async()=>{
  const keys=['dm-automotive','dm-luxury','dm-kinetic'],query='отступы автомобилю';
  assert.equal((await lab('retrieve',{query,keys})).pages.length,0);
  const input={query,keys,semantic:true,bytes:500};
  const r=await lab('retrieve',input);
  assert.equal(r.pages[0].key,'dm-automotive');assert.equal(r.pages[0].section,'3');
  assert.ok(r.used<=input.bytes);
  assert.ok(r.pages.every(p=>p.basis==='concept'));
  assert.ok((r.suggestions??[]).every(x=>!Object.hasOwn(x,'body')));
  const again=await lab('retrieve',{...input,known:r.pages.map(p=>p.id)});
  assert.ok(!again.pages.some(p=>r.pages.find(x=>x.id===p.id)));
});
test('Paraphrase review preserves notes and distinguishes exclusions and amounts',async()=>{
  const notes=['Use product image','Apply product photo','Never use product image','Use product image 2'];
  const r=await lab('handoff',{brief:'Landing',notes,reviewDuplicates:true});
  assert.deepEqual(r.payload.notes,notes);
  assert.deepEqual(r.review.map(({indexes,similarity})=>({indexes,similarity})),[{indexes:[0,1],similarity:1}]);
  const approvedDuplicates=[r.review[0].id];
  const result=await lab('handoff',{brief:'Landing',notes,approvedDuplicates});
  assert.deepEqual(result.payload.notes,[notes[0],...notes.slice(2)]);
  assert.deepEqual(result.merged,[[0,1]]);
  assert.ok(result.used<r.used);
  await assert.rejects(lab('handoff',{brief:'Landing',notes:[...notes,'new'],approvedDuplicates}),/stale/);
  await assert.rejects(lab('handoff',{brief:'Landing',notes,approvedDuplicates:approvedDuplicates.concat(approvedDuplicates)}),/Conflicting/);
});

test('Handoff preserves indentation and never merges into a deferred note',async()=>{
  const notes=['a\\nb','a b','a  b','a b','Use product image'+' '.repeat(1300),'Apply product photo'];
  const input={brief:'Landing',notes,bytes:1024};
  const r=await lab('handoff',{...input,reviewDuplicates:true});
  const result=await lab('handoff',{...input,approvedDuplicates:[r.review[0].id]});
  assert.deepEqual(result.payload.notes,[...notes.slice(0,3),notes[5]]);
  assert.deepEqual(result.pending,[4]);
  assert.deepEqual(result.merged,[]);
});

test('Zoom uses fixed-size screenshots, real DPR and detects only the narrow failure',optional,async t=>{
  const dir=temp(t),html=join(dir,'zoom.html'),out=join(dir,'capture');
  writeFileSync(html,'<!doctype html><style>@media(max-width:350px){main{width:520px}}</style><main><h1>Zoom</h1><button>Search</button></main>');
  const result=await lab('zoom',{url:pathToFileURL(html).href,ready:'main',out});
  assert.equal(result.pass,false);
  const {rows}=JSON.parse(readFileSync(join(out,'zoom.json')));
  assert.deepEqual(rows.map(x=>x.width),[1280,640,320]);
  assert.deepEqual(rows.map(x=>x.dpr),[1,2,4]);
  assert.deepEqual(rows.map(x=>x.overflow),[false,false,true]);
  for(const row of rows){
    assert.deepEqual(row.pixels,[1280,900]);assert.ok(existsSync(join(out,row.ariaFile)));
  }
});
test('Viewport shrink keeps the original defect after a successful scroll retry',optional,async t=>{
  const dir=temp(t),html=join(dir,'keyboard.html'),out=join(dir,'result');
  writeFileSync(html,'<!doctype html><style>main{height:1500px}input{position:absolute;top:600px}</style><main><input id="email" aria-label="Email"></main>');
  const config={url:pathToFileURL(html).href,ready:'main',out,fields:['#email']};
  const r=await lab('keyboard',config);
  assert.deepEqual(r.failed,['#email']);
  const [row]=JSON.parse(readFileSync(join(out,'keyboard.json'))).rows;
  assert.ok(row.focused);assert.equal(row.inside,false);
  assert.ok(row.retry.recovered);assert.ok(existsSync(join(out,row.retry.file)));
  await assert.rejects(lab('keyboard',{...config,height:100}),/height/);
});
test('Dialog return patch is emitted only after clearing the failure on both widths',optional,async t=>{
  const dir=temp(t),html=join(dir,'dialog.html'),out=join(dir,'result');
  const source=`<!doctype html><main><button id="open" onclick="panel.hidden=false;inside.focus()">Show</button>
    <div role="dialog" aria-modal="true" aria-label="Help" id="panel" hidden
      onkeydown="if(event.key==='Escape'){this.hidden=true;inside.blur()}">
    <button id="inside">Close</button></div></main>`;
  writeFileSync(html,source);
  const config={url:pathToFileURL(html).href,ready:'main',out,trigger:'#open',dialog:'#panel'};
  const r=await lab('focusRepair',config);
  assert.equal(r.status,'review candidate');
  assert.match(readFileSync(join(out,'focus-candidate.mjs'),'utf8'),/export function restoreDialogFocus/);
  assert.equal(readFileSync(html,'utf8'),source);
  const doc=JSON.parse(readFileSync(join(out,'focus.json')));
  assert.deepEqual(doc.rows.map(r=>r.returned),[false,true,false,true]);
  writeFileSync(html,source.replace('inside.blur()','document.querySelector(\'#open\').focus()'));
  const next=join(dir,'next');
  assert.equal((await lab('focusRepair',{...config,out:next})).status,'already working');
  assert.ok(!existsSync(join(next,'focus-candidate.mjs')));
});
test('Multi-control keyboard cycles fail outside dialogs',optional,async t=>{
  const dir=temp(t),html=join(dir,'loop.html'),out=join(dir,'result');
  writeFileSync(html,`<!doctype html><main><button id="a">One</button><button id="b">Two</button><button id="c">Three</button></main>
    <script>document.onkeydown=e=>{if(e.key==='Tab'&&document.activeElement.id==='b'&&!e.shiftKey){e.preventDefault();document.querySelector('#a').focus()}}</script>`);
  const result=await lab('stress',{url:pathToFileURL(html).href,ready:'main',out,step:320});
  assert.equal(result.pass,false);assert.equal(result.possibleTrap,true);
  assert.deepEqual(result.focusCoverage.cycles[0],{key:'Tab',cycle:['a','b']});
  const {focusCycle}=await import('../scripts/stress.mjs');
  const e=index=>({index,tag:'BUTTON'});
  assert.equal(focusCycle([e(1),e(2),{index:0,tag:'BODY'},e(1),e(2)]),null);
  assert.equal(focusCycle([1,2,1,2].map(n=>({...e(n),inModal:true}))),null);
  assert.equal(focusCycle([e(2),e(1),e(2),e(1),{index:0,tag:'BODY'}]),null);
  assert.equal(focusCycle([e(1),e(1),e(1),e(2)]),null);
});

test('Accessibility summary rejects mixed pages, missing states and modified evidence',optional,async t=>{
  const {matrix}=await import('../scripts/matrix.mjs');
  const root=temp(t),html=join(root,'page.html');
  writeFileSync(html,'<!doctype html><html lang="en"><title>Profile</title><main><h1>Account</h1><label for="name">Name</label><input id="name"></main></html>');
  const config={url:pathToFileURL(html).href,ready:'main'};
  await matrix(config,join(root,'matrix'));
  await lab('stress',{...config,out:join(root,'stress'),step:320});
  await lab('zoom',{...config,out:join(root,'zoom')});
  await lab('keyboard',{...config,out:join(root,'keyboard'),fields:['#name']});
  const paths=Object.fromEntries(['matrix','stress','zoom','keyboard'].map(key=>[key,join(root,key,key+'.json')]));
  const report=await lab('report',paths);
  assert.ok(report.pass,JSON.stringify(report));assert.equal(report.evidence,'hashes checked');
  assert.equal(report.checks.find(c=>c[0]==='1.4.4')[2],'sampled');
  assert.equal((await lab('report',{matrix:paths.matrix,stress:paths.stress})).checks.find(c=>c[0]==='1.4.4')[2],'untested');
  const original=JSON.parse(readFileSync(paths.zoom));
  writeFileSync(paths.zoom,JSON.stringify({...original,source:'fake'}));
  await assert.rejects(lab('report',paths),/same unpatched/);
  writeFileSync(paths.zoom,JSON.stringify({...original,rows:original.rows.slice(1)}));
  await assert.rejects(lab('report',paths),/Missing zoom/);
  writeFileSync(paths.zoom,JSON.stringify(original));
  writeFileSync(join(root,'zoom','zoom-400.aria.yml'),'changed');
  await assert.rejects(lab('report',paths),/Changed evidence/);
  writeFileSync(join(root,'stress','phone.png'),'changed');
  await assert.rejects(lab('report',paths),/Changed evidence/);
});

test('Creative direction uses positive bilingual cues and flags competing goals',async()=>{
  const {direction}=await import('../scripts/direction.mjs');
  assert.equal(direction('Спокойный лендинг без анимации').emotion.options[0].goal,'calm');
  assert.equal(direction('Warm landing without playful motion').emotion.options.length,1);
  assert.equal(direction('Calm but energetic landing').emotion.status,'review');
  assert.equal(direction('Landing without playful motion').emotion,undefined);
});

test('Topic check uses rendered main copy, whole words and mobile differences',optional,async t=>{
  const root=temp(t),html=join(root,'topic.html');
  writeFileSync(html,'<style>@media(max-width:500px){strong{display:none}}</style><nav>Car</nav><main>Cart <b style="opacity:0">Engine</b><strong>Тест-драйв</strong> C++</main>');
  const config={url:pathToFileURL(html).href,ready:'main',topic:'automotive',required:['C++'],avoid:['Car']};
  const r=await lab('theme',config);
  assert.equal(r.pass,false);
  assert.deepEqual(r.rows.map(x=>x.pass),[false,true]);
  assert.deepEqual(r.rows[1].matched,['тест-драйв']);
  assert.ok((await lab('theme',{...config,topic:'commerce'})).pass);
  await assert.rejects(lab('theme',{...config,avoid:['c++']}),/Conflicting/);
  await assert.rejects(lab('theme',{...config,topic:'constructor'}),/Unknown/);
});

test('Offset repair validates sibling intersections and respects protected peers',optional,async t=>{
  const root=temp(t),html=join(root,'offset.html');
  const source='<!doctype html><html lang="en"><title>Row</title><style>main{display:flex}article{width:90px;height:80px}#second{margin-inline-start:-12px}</style><main><article id="first">Alpha</article><article id="second">Beta</article></main></html>';
  writeFileSync(html,source);
  const config={url:pathToFileURL(html).href,ready:'main',out:join(root,'result')};
  assert.deepEqual((await lab('repair',{...config,protectedIds:['first']})).rules,[]);
  const r=await lab('repair',config);
  assert.equal(r.steps[0].keep,true);
  assert.equal(r.steps[0].delta.rows.length,7);
  assert.match(readFileSync(join(config.out,'candidate.css'),'utf8'),/margin-inline-start:0/);
  assert.equal(readFileSync(html,'utf8'),source);
});

test('Removing a relative offset is rejected if the transform still overlaps',optional,async t=>{
  const root=temp(t),html=join(root,'relative.html');
  writeFileSync(html,'<!doctype html><html lang="en"><title>Row</title><style>main{display:flex}article{width:90px;height:80px}#second{position:relative;left:-10px;transform:translateX(-5px)}</style><main><article id="first">Alpha</article><article id="second">Beta</article></main></html>');
  const config={url:pathToFileURL(html).href,ready:'main',out:join(root,'result')};
  const r=await lab('repair',config);
  assert.equal(r.steps[0].rule.fix,'reset-x');
  assert.equal(r.steps[0].keep,false);
  assert.equal(existsSync(join(config.out,'candidate.css')),false);
});

test('Held-out calibration separates sources and scores only supported bands',async()=>{
  const observations=Array.from({length:10},(_,i)=>({brief:'Landing '+i,expected:i?'R1':'R2',group:'train'}));
  const holdout=[{brief:'Landing 22',expected:'R1',group:'eval'},{brief:'Landing 23',expected:'R2',group:'eval'}];
  const r=await lab('calibrate',{observations,holdout});
  assert.equal(r.holdout.scored,2);
  assert.equal(r.holdout.hits,1);
  assert.ok(Math.abs(r.holdout.brier-.41)<1e-8);
  assert.equal(Object.values(r.holdout.byBand)[0].gap,.4);
  const sparse=await lab('calibrate',{observations:observations.slice(1),holdout});
  assert.equal(sparse.holdout.brier,null);
  assert.equal(sparse.holdout.unscored,2);
  for(const change of [{group:' Train '},{brief:'landing 1'},{group:''}]){
    await assert.rejects(lab('calibrate',{observations,holdout:[{...holdout[0],...change}]}),/group|duplicate/);
  }
  await assert.rejects(lab('compose',{brief:'Dashboard; Landing 1',observations}),/current request/);
});

test('Screenshot typography measures ink, caps output and rejects impossible coordinates',async t=>{
  const file=join(temp(t),'screen.png');
  await req('sharp')({create:{width:200,height:100,channels:3,background:'white'}}).png().toFile(file);
  const line=y=>[[0,y,15,10],[20,y,20,12],[44,y,30,10]];
  const lines=[line(40),line(60),[[0,0,120,30]],[[0,80,40,7]]];
  const r=await lab('typography',{file,lines,limit:1});
  assert.equal(r.baseline,10);
  assert.deepEqual(r.levels,{small:1,body:2,display:1,unknown:0});
  assert.equal(r.largest.length,1);
  assert.equal(r.largest[0].ratio,3);
  assert.equal((await lab('typography',{file,lines:[line(0)]})).baseline,null);
  assert.equal((await lab('typography',{file,lines:[]})).count,0);
  for(const box of [[0,0,201,1],[0,95,10,6],[-1,0,2,2],[0,1,1,0],[0,0,NaN,10]])
    await assert.rejects(lab('typography',{file,lines:[[box]]}),/box/);
  await assert.rejects(lab('typography',{file,language:'ru;echo',lines}),/language/);
});

test('Pinpoint ties an anonymous target to its screenshot and checks all seven repairs',optional,async t=>{
  const dir=temp(t),html=join(dir,'small.html');
  const source='<!doctype html><html lang="en"><title>Control</title><style>button{padding:0;border:0;width:18px;height:18px}</style><main id="panel"><h1>Test</h1><button aria-label="Add">+</button></main></html>';
  writeFileSync(html,source);
  const config={url:pathToFileURL(html).href,ready:'main',out:join(dir,'before')};
  const scan=await lab('pinpoint',config);
  assert.equal(scan.count,1);
  const {index:trial,selector,rule,fingerprint}=scan.issues[0];
  assert.equal(rule,'target');
  assert.match(selector,/button:nth-child/);
  const opts={...config,trial,selector,rule,fingerprint,image:scan.image};
  const fixed=await lab('pinpoint',{...opts,out:join(dir,'fixed')});
  assert.equal(fixed.pass,true);
  assert.equal(fixed.results.length,7);
  assert.ok(fixed.results.every(r=>r.box[2]>=24&&r.box[3]>=24&&r.after.length===0));
  assert.match(readFileSync(join(dir,'fixed','candidate.css'),'utf8'),/min-inline-size:24px/);
  assert.equal(readFileSync(html,'utf8'),source);
  const protectedRun=await lab('pinpoint',{...opts,protectedIds:['panel'],out:join(dir,'guard')});
  assert.equal(protectedRun.reason,'protected target');
  assert.equal(existsSync(join(dir,'guard','candidate.css')),false);
  writeFileSync(html,source.replace('Test','Changed'));
  const stale=await lab('pinpoint',{...opts,out:join(dir,'stale')});
  assert.match(stale.reason,/stale/);
  assert.equal(existsSync(join(dir,'stale','candidate.css')),false);
});
test('Pinpoint rejects arbitrary CSS and invalid budgets before capture',async()=>{
  for(const options of [{trial:1,selector:'body>button{display:none}'},{width:1},{limit:21},{protectedIds:[false]}])
    await assert.rejects(lab('pinpoint',options),/Invalid/);
});

test('Project routing learns local vocabulary and never changes the plan policy',async()=>{
  const examples=['opera curtain red','opera curtain blue','ledger totals red','ledger totals blue']
    .map((brief,i)=>({brief,expected:i<2?'R1':'R2'}));
  const brief='/plan Landing opera curtain evening';
  const r=await lab('compose',{brief,examples});
  assert.equal(r.tasks[0].learned.route,'R1');
  assert.equal(r.policy,'No file edits');
  assert.deepEqual(r.sequence,(await lab('compose',{brief})).sequence);
  assert.equal((await lab('compose',{brief:'Landing opera',examples})).tasks[0].learned,undefined);
  await assert.rejects(lab('compose',{brief,examples:[examples[0],examples[0]]}),/duplicate/);
});
test('Composite tokens resolve nested aliases, tracking, gradients and multiple shadows',async()=>{
  const {theme}=await import('../scripts/design.mjs');
  const dim=value=>({unit:'px',value}),token=($type,$value)=>({$type,$value});
  const shade={color:'{ink}',offsetX:dim(0),offsetY:dim(1),blur:dim(2),spread:dim(0)};
  const tokens={ink:token('color','#111'),gap:token('dimension',dim(2)),
    line:token('border',{width:'{gap}',style:'solid',color:'{ink}'}),
    depth:token('shadow',[shade,{...shade,inset:true}]),
    ramp:token('gradient',[{color:'{ink}',position:0},{color:'#fff',position:1}]),
    ease:token('transition',{duration:{value:1,unit:'s'},delay:{value:0,unit:'ms'},timingFunction:[0,0,1,1]}),
    title:token('typography',{fontSize:dim(22),fontFamily:'serif',fontWeight:600,letterSpacing:'{gap}',lineHeight:1.2}),
    alias:{$value:'{title}'}};
  const {css}=theme({tokens});
  for(const s of ['2px solid #111111','inset 0px','linear-gradient','cubic-bezier','600 22px/1.2 serif',
    '--title-letter-spacing: 2px','--alias-letter-spacing: var(--title-letter-spacing)'])assert.ok(css.includes(s),s);
  assert.throws(()=>theme({tokens:{...tokens,line:token('border',{width:'{ink}'})}}),/mismatch/);
  assert.throws(()=>theme({tokens:{...tokens,depth:token('shadow',{...shade,blur:dim(-1)})}}),/blur/);
});
test('Connection inventory uses a real local handshake and rejects repeated or unknown servers',async()=>{
  for(const services of [['local','local'],['constructor'],[]])await assert.rejects(lab('connections',{services}),/distinct/);
  const r=await lab('connections',{services:['local']});
  assert.equal(r.results[0].state,'matched');
});
test('Device kit and reports preserve missing GPU data and reject duplicate and stale samples',async t=>{
  const dir=temp(t),file=join(dir,'device.json'),out=join(dir,'kit.mjs'),revision='test-1';
  await lab('deviceKit',{revision,out});
  assert.match(readFileSync(out,'utf8'),/EXT_disjoint_timer_query_webgl2/);
  const data={revision,device:'fixture',frames:Array(60).fill(20),gpu:[],canvas:null,losses:0,hidden:false,
    initial:{width:360,height:800,visible:800},focus:[{before:800,after:400,covered:true}]};
  writeFileSync(file,JSON.stringify(data));
  const {rows}=await lab('deviceReport',{files:[file],revision});
  assert.equal(rows[0].fps,50);assert.equal(rows[0].gpuP95,null);assert.equal(rows[0].keyboard,'covered');
  await assert.rejects(lab('deviceReport',{files:[file,file],revision}),/duplicate/);
  await assert.rejects(lab('deviceReport',{files:[file],revision:'other'}),/Invalid/);
});
test('Review packets detect missing decisions, same reviewer and altered evidence',async t=>{
  const root=temp(t),file='frame.png';
  const bytes=await req('sharp')({create:{width:50,height:50,channels:3,background:'white'}}).png().toBuffer();
  writeFileSync(join(root,file),bytes);
  const sha256=req('node:crypto').createHash('sha256').update(bytes).digest('hex');
  const config={root,frame:{file,sha256},author:'A',reviewer:'B'};
  assert.equal((await lab('reviewPacket',config)).pending.length,3);
  const decisions=Object.fromEntries(['subject','composition','final'].map(k=>[k,{status:'accept',reason:'fixture',frame:sha256}]));
  assert.equal((await lab('reviewPacket',{...config,decisions})).pass,true);
  await assert.rejects(lab('reviewPacket',{...config,reviewer:'a'}),/reviewer/);
  writeFileSync(join(root,file),'changed');
  await assert.rejects(lab('reviewPacket',config),/digest/);
});
test('Blind gallery covers twelve triples and never scores empty ratings',async t=>{
  const {prepare}=await import('../scripts/study.mjs');
  const root=temp(t),dir=join(root,'study'),out=join(root,'gallery');
  prepare(dir,12,1);
  const screens=join(dir,'private','screens');mkdirSync(screens);
  const {tasks}=JSON.parse(readFileSync(join(dir,'private','key.json')));
  for(const [i,{id}] of tasks.entries())for(const width of [390,1440]){
    await req('sharp')({create:{width,height:900,channels:3,background:{r:i,g:20,b:30}}}).png()
      .toFile(join(screens,id+'-'+width+'.png'));
  }
  const {count,manifest}=await lab('blindGallery',{dir,out});
  assert.equal(count,36);
  const config={dir,gallery:out,manifest,operator:'A',reviewer:'B'};
  await assert.rejects(lab('studyReport',config),/matching model/);
  writeFileSync(join(out,tasks[0].id+'-390.png'),'replaced');
  await assert.rejects(lab('studyReport',config),/digest/);
});

test('GPU accounting separates clients, deduplicates handles and never treats system RAM as VRAM',async t=>{
  const dir=temp(t);
  const sample=(name,id,data)=>{
    const file=join(dir,name);
    writeFileSync(file,'drm-driver: amdgpu\ndrm-client-id: '+id+'\ndrm-pdev: 0000:01:00.0\n'+data+'\n');
    return file;
  };
  const shared=sample('a',1,'drm-memory-vram: 3 MiB\ndrm-resident-vram: 2048 KiB');
  const ram=sample('b',2,'drm-resident-memory: 1024');
  const r=await lab('gpuMemory',{files:[shared,shared,ram]});
  assert.equal(r.clients.length,2);
  assert.equal(r.clients[0].vramBytes,2097152);
  assert.equal(r.clients[1].vramBytes,null);
  assert.equal((await lab('gpuMemory',{files:[ram]})).vramAvailable,false);
  await assert.rejects(lab('gpuMemory',{files:[shared,sample('c',1,'drm-resident-vram: 42')]}),/Conflicting/);
  await assert.rejects(lab('gpuMemory',{pid:-1}),/Linux PID/);
});
test('Phone probe runs in Chromium and exports timing without input values',optional,async t=>{
  const dir=temp(t),out=join(dir,'probe.mjs'),file=join(dir,'capture.json');
  await lab('deviceKit',{revision:'test',out});
  const browser=await req('playwright').chromium.launch({executablePath:process.env.DM_CHROMIUM||undefined});
  try{
    const page=await browser.newPage({viewport:{width:390,height:844},acceptDownloads:true});
    await page.setContent('<canvas></canvas><input value="private-value">');
    await page.addScriptTag({content:readFileSync(out,'utf8').replace('export const probe=', 'window.probe=')});
    await page.locator('input').focus();
    await page.waitForTimeout(120);
    await page.setViewportSize({width:390,height:450});
    await page.evaluate(()=>new Promise(resolve=>{
      let n=0;
      function tick(){if(++n>70)resolve();else requestAnimationFrame(tick);}
      requestAnimationFrame(tick);
    }));
    await page.waitForTimeout(810);
    const download=page.waitForEvent('download');
    await page.evaluate(()=>window.probe.finish('emulated'));
    await (await download).saveAs(file);
    assert.ok(!readFileSync(file,'utf8').includes('private-value'));
    const r=await lab('deviceReport',{files:[file],revision:'test'});
    assert.equal(r.rows[0].keyboard,'visible');
    assert.ok(r.rows[0].fps>0);
  }finally{await browser.close();}
});

test('Local token pointers preserve aliases and reject cycles, network and prototype paths',async()=>{
  const {theme}=await import('../scripts/design.mjs');
  const tokens={base:{$type:'dimension',$value:{value:8,unit:'px'}},alias:{$ref:'#/base/$value'},
    inset:{$type:'dimension',$value:{unit:{$ref:'#/base/$value/unit'},value:12}},
    ease:{$type:'cubicBezier',$value:[0,0.5,1,1]},half:{$type:'number',$value:{$ref:'#/ease/$value/1'}}};
  const {css}=theme({tokens});
  for(const s of ['--alias: var(--base)','--inset: 12px','--half: 0.5'])assert.ok(css.includes(s));
  for(const ref of ['#/base/$value/constructor','#/ease/$value/length','https://invalid.test','#/bad/$value']){
    assert.throws(()=>theme({tokens:{...tokens,bad:{$ref:ref}}}));
  }
});

test('Responsive art requires approved crops, clear samples and the specified relationship to a heading',optional,async t=>{
  const dir=temp(t),html=join(dir,'product.html');
  const paint=async r=>req('sharp')({create:{width:160,height:120,channels:3,background:{r,g:40,b:60}}}).png().toFile(join(dir,'item.png'));
  await paint(180);
  const source='<!doctype html><main><h1 id="name">Product</h1><img id="photo" src="item.png" alt="Sample"></main>';
  writeFileSync(html,source);
  const policy=()=>({position:'below',minShare:.01,approved:[]});
  const config={url:pathToFileURL(html).href,ready:'main',required:['Product'],art:{image:'photo',heading:'name',390:policy(),1440:policy()}};
  const scan=await lab('theme',config);
  assert.equal(scan.pass,false);
  for(const row of scan.rows)config.art[row.width].approved.push(row.visual.digest);
  assert.equal((await lab('theme',config)).pass,true);
  config.art[390].position='left';
  const moved=await lab('theme',config);
  assert.deepEqual(moved.rows.map(x=>x.pass),[false,true]);
  config.art[390].position='below';
  await paint(45);
  assert.equal((await lab('theme',config)).pass,false);
  writeFileSync(html,source+'<style>img{display:none}</style>');
  assert.equal((await lab('theme',config)).pass,false);
});
