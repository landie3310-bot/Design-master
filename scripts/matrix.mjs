import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';

export const widths=[320,390,430,768,1024,1440,1920];
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const read=file=>readFileSync(file,'utf8');
const sorted=x=>[...x].sort((a,b)=>a-b);
export function frameStats(samples){
  if(!Array.isArray(samples)||samples.length<10||samples.some(x=>!Number.isFinite(x)||x<=0)) throw Error('Invalid frame intervals');
  const t=sorted(samples);
  return {frames:t.length,fps:Math.round(1000*t.length/t.reduce((a,b)=>a+b,0)),
    p95ms:+t[Math.ceil(.95*t.length)-1].toFixed(2),over34ms:t.filter(x=>x>34).length};
}

export function compareMatrix(a,b){
  for(const d of [a,b]){
    if(d?.schema!==1||!Array.isArray(d.rows)||d.rows.length!==widths.length||
      d.rows.some((r,i)=>r.width!==widths[i]||!Array.isArray(r.blockers)||!Array.isArray(r.hints)||
        ![r.aria,r.image].every(s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s)))) throw Error('Incomplete matrix');
  }
  if(JSON.stringify(a.conditions)!==JSON.stringify(b.conditions)) throw Error('Different capture conditions');
  const rows=b.rows.map((r,i)=>{
    const x=a.rows[i];
    return {width:r.width,ariaChanged:x.aria!==r.aria,pixelsFileChanged:x.image!==r.image,
      added:r.blockers.filter(k=>!x.blockers.includes(k)),resolved:x.blockers.filter(k=>!r.blockers.includes(k)),
      hintsDelta:r.hints.length-x.hints.length};
  });
  return {pass:rows.every(r=>!r.added.length),remaining:b.rows.reduce((n,r)=>n+r.blockers.length,0),rows};
}

function layout(){
  const hints=[];
  const nodes=[...document.querySelectorAll('body *')].filter(el=>el.getClientRects().length&&getComputedStyle(el).visibility==='visible');
  function add(rule,el){
    const {x,y,width,height}=el.getBoundingClientRect();
    hints.push({rule,tag:el.localName,id:el.id,box:[x,y+scrollY,width,height].map(Math.round)});
  }
  for(const el of nodes){
    const css=getComputedStyle(el);
    if(el.children.length===0&&el.textContent.trim()&&
      (['hidden','clip'].includes(css.overflowX)&&el.scrollWidth>el.clientWidth+1||
       ['hidden','clip'].includes(css.overflowY)&&el.scrollHeight>el.clientHeight+1)) add('clipped-text',el);
    if(el.matches('button,a[href],input,select,textarea')&&!el.disabled){
      const r=el.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;
      if(x>=0&&y>=0&&x<innerWidth&&y<innerHeight&&!el.contains(document.elementFromPoint(x,y))) add('covered-center',el);
    }
    if(el.matches('img')&&el.clientWidth&&el.naturalWidth>3*el.clientWidth) add('oversized-image',el);
  }
  for(const parent of nodes.filter(n=>n.matches('main,section,nav,form'))){
    const children=[...parent.children].filter(e=>e.getClientRects().length&&getComputedStyle(e).position==='static');
    for(let i=1;i<children.length;i++){
      const a=children[i-1].getBoundingClientRect(),b=children[i].getBoundingClientRect();
      if(Math.min(a.right,b.right)>Math.max(a.left,b.left)&&a.bottom>b.top&&a.top<b.bottom)
        add('vertical-overlap',children[i]);
    }
  }
  const shapes=new Map();
  for(const el of nodes.filter(n=>n.matches('section,article'))){
    const shape=[...el.children].map(c=>c.localName).join('/');
    if(el.children.length<3) continue;
    const count=(shapes.get(shape)||0)+1;
    shapes.set(shape,count);
    if(count===4) add('repeated-structure',el);
  }
  return hints;
}

export function gapContract(gaps={}){
  if(!gaps||typeof gaps!=='object'||Array.isArray(gaps)||Object.keys(gaps).length>20||
    Object.entries(gaps).some(([id,value])=>!/^[a-zA-Z][\w-]{0,80}$/.test(id)||!Number.isInteger(value)||value<0||value>128))
    throw Error('Use up to 20 container IDs and integer row gaps of 0–128 px');
  return gaps;
}
export async function gapHints(page,gaps){
  return page.evaluate(expected=>{
    const issues=[];
    for(const [id,value] of Object.entries(expected)){
      const matches=document.querySelectorAll('#'+id);
      if(matches.length!==1){issues.push({rule:'gap-container',id});continue;}
      const e=matches[0],c=getComputedStyle(e);
      if(!e.getClientRects().length)continue;
      if(!c.display.includes('grid')&&!(c.display.includes('flex')&&c.flexDirection.startsWith('column'))){
        issues.push({rule:'gap-layout',id});continue;
      }
      const actual=c.rowGap==='normal'?'0px':c.rowGap;
      if(actual!==value+'px')issues.push({rule:'row-gap',id,actual,expected:value,tag:e.localName});
    }
    return issues;
  },gapContract(gaps));
}

export async function matrix(config,dir,patch='',observe){
  const {url,ready}=config;
  if(new URL(url).protocol!=='file:'||!ready?.trim()) throw Error('Use a trusted local file URL and ready selector');
  const source=sha(new URL(url).href+'\n'+ready+'\n'+sha(readFileSync(fileURLToPath(url))));
  const require=createRequire(import.meta.url);
  const {chromium}=require('playwright');
  const axe=require('axe-core');
  const probe=read(new URL('./probe.js',import.meta.url));
  const gaps=gapContract(config.gaps);
  const browser=await chromium.launch({executablePath:process.env.DM_CHROMIUM||undefined});
  const rows=[];
  const conditions={browser:browser.version(),axe:axe.version,ready,height:900,reduced:!!config.reduced,forcedColors:!!config.forcedColors,...(Object.keys(gaps).length?{gaps}:{})};
  try{
    mkdirSync(dir);
    for(const width of widths){
      const page=await browser.newPage({viewport:{width,height:900},serviceWorkers:'block',
        reducedMotion:conditions.reduced?'reduce':'no-preference',forcedColors:conditions.forcedColors?'active':'none'});
      const errors=[];
      page.on('pageerror',()=>errors.push('pageerror'));
      page.on('console',m=>{if(m.type()==='error') errors.push('console')});
      await page.route('**/*',r=>/^(file|data|blob):/.test(r.request().url())?r.continue():r.abort());
      await page.goto(url,{timeout:10000});
      await page.locator(ready).waitFor({state:'visible',timeout:5000});
      if(patch) await page.addStyleTag({content:patch});
      await page.evaluate(()=>document.fonts.ready);
      const screen=await page.evaluate(probe);
      const hints=await page.evaluate(layout);
      hints.push(...await page.evaluate(offsetHints));
      if(config.gaps)hints.push(...await gapHints(page,config.gaps));
      const aria=await page.locator('body').ariaSnapshot();
      const image=await page.screenshot({path:join(dir,width+'.png'),animations:'disabled',caret:'hide'});
      if(observe)await observe(page,width);
      writeFileSync(join(dir,width+'.aria.yml'),aria);
      const intervals=await page.evaluate(()=>new Promise((resolve,reject)=>{
        const id=setTimeout(()=>reject(Error('Frame sample timeout')),5000);
        const samples=[];
        function tick(time){
          samples.push(time);
          if(samples.length<31) requestAnimationFrame(tick);
          else {clearTimeout(id); resolve(samples.slice(1).map((t,i)=>t-samples[i]));}
        }
        requestAnimationFrame(tick);
      }));
      await page.evaluate(axe.source);
      const violations=await page.evaluate(async()=>{
        const result=await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}});
        return result.violations.flatMap(v=>v.nodes.map(n=>({rule:v.id,impact:n.impact,target:n.target})));
      });
      const blockers=[...new Set([...errors,...(screen.overflow?['overflow']:[]),
        ...violations.map(v=>v.rule+' '+JSON.stringify(v.target))])];
      rows.push({width,blockers,violations,hints:[...screen.issues,...hints],aria:sha(aria),image:sha(image),timing:frameStats(intervals)});
      await page.close();
    }
    const report={schema:1,source,patched:!!patch,conditions,rows};
    writeFileSync(join(dir,'matrix.json'),JSON.stringify(report,null,2));
    return {pass:rows.every(r=>!r.blockers.length),rows:rows.map(r=>({width:r.width,blockers:r.blockers.length,hints:r.hints.length}))};
  }finally{await browser.close();}
}

// Render a temporary CSS candidate in the browser. Never write into the application.
export async function preview(config,dir){
  const {rules,protectedIds=[]}=config;
  const valid=id=>typeof id==='string'&&/^[a-zA-Z][\w-]{0,80}$/.test(id);
  const patches={
    separate:'margin-block-start:0;',
    'inline-start':'margin-inline-start:0;','inline-end':'margin-inline-end:0;',
    'block-end':'margin-block-end:0;','reset-x':'left:auto;right:auto;','reset-y':'top:auto;bottom:auto;',
    ink:'color:#000;',paper:'color:#fff;',
    wrap:'min-inline-size:0;overflow-wrap:anywhere;',
    fit:'box-sizing:border-box;max-inline-size:100%;',
    media:'max-inline-size:100%;block-size:auto;',
    target:'min-inline-size:24px;min-block-size:24px;',
    expand:'block-size:auto;max-block-size:none;'
  };
  if(!Array.isArray(protectedIds)||!protectedIds.every(valid)||!Array.isArray(rules)||!rules.length||rules.length>10)
    throw Error('Expected 1–10 candidate rules and a list of protected IDs');
  const gaps=gapContract(config.gaps);
  const styles=rules.map(({id,fix})=>{
    if(fix==='row-gap'&&valid(id)&&!protectedIds.includes(id)&&Object.hasOwn(gaps,id))
      return '#'+id+'{row-gap:'+gaps[id]+'px;}';
    if(!valid(id)||protectedIds.includes(id)||!Object.hasOwn(patches,fix)) throw Error('Invalid or protected target');
    return '#'+id+'{'+patches[fix]+'}';
  });
  const css=styles.join('\n');
  mkdirSync(dir);
  const before=join(dir,'before'),after=join(dir,'after');
  await matrix(config,before);
  const report=path=>JSON.parse(read(join(path,'matrix.json')));
  if(config.incremental){
    const original=report(before),accepted=[],steps=[];
    let current=original;
    for(const [index,style] of styles.entries()){
      const folder='step-'+(index+1),trial=join(dir,folder);
      await matrix(config,trial,[...accepted,style].join('\n'));
      const next=report(trial),delta=compareMatrix(current,next);
      const {id,fix}=rules[index];
      const intersects=row=>row.hints.some(h=>h.rule==='sibling-intersection'&&(h.id===id||h.peer===id));
      const resolved=!['inline-start','inline-end','block-end','reset-x','reset-y','separate'].includes(fix)||
        (current.rows.some(intersects)&&!next.rows.some(intersects));
      const keep=resolved&&delta.pass&&delta.rows.every((r,i)=>!r.ariaChanged&&r.hintsDelta<=0&&
        noNewHints(current.rows[i].hints,next.rows[i].hints))&&
        delta.rows.some(r=>r.resolved.length||r.hintsDelta<0);
      steps.push({folder,rule:rules[index],keep,delta});
      if(keep){accepted.push(style);current=next;}
    }
    const result={pass:accepted.length>0,decision:accepted.length?'inspect candidate before applying':'discard',
      steps,delta:compareMatrix(original,current)};
    writeFileSync(join(dir,'steps.json'),JSON.stringify(result,null,2),{flag:'wx'});
    if(accepted.length)writeFileSync(join(dir,'candidate.css'),accepted.join('\n')+'\n',{flag:'wx'});
    return result;
  }
  await matrix(config,after,css);
  const delta=compareMatrix(report(before),report(after));
  const improved=delta.pass&&delta.rows.every(r=>!r.ariaChanged&&r.hintsDelta<=0)&&
    delta.rows.some(r=>r.resolved.length>0||r.hintsDelta<0);
  if(improved) writeFileSync(join(dir,'candidate.css'),css+'\n',{flag:'wx'});
  return {pass:improved,decision:improved?'inspect candidate before applying':'discard',delta};
}

function noNewHints(before,after){
  const key=h=>JSON.stringify([h.rule??h.kind,h.tag,h.id,h.peer]);
  const counts=new Map();
  for(const h of before)counts.set(key(h),(counts.get(key(h))??0)+1);
  for(const h of after){
    const left=counts.get(key(h));
    if(!left)return false;
    counts.set(key(h),left-1);
  }
  return true;
}

export function offsetHints(){
  const hints=[];
  for(const parent of document.querySelectorAll('main,section,nav,form,article,div,ul,ol')){
    const children=[...parent.children].filter(e=>e.getClientRects().length&&
      ['static','relative'].includes(getComputedStyle(e).position)&&getComputedStyle(e).visibility==='visible');
    for(let i=1;i<children.length;i++){
      const a=children[i-1],b=children[i],x=a.getBoundingClientRect(),y=b.getBoundingClientRect();
      const dx=Math.min(x.right,y.right)-Math.max(x.left,y.left);
      const dy=Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top);
      if(dx<1||dy<1)continue;
      hints.push({rule:'sibling-intersection',id:b.id,peer:a.id,tag:b.localName,intersection:[dx,dy].map(Math.round)});
      for(const [el,edge] of [[a,'end'],[b,'start']]){
        const css=getComputedStyle(el),r=el.getBoundingClientRect();
        if(css.writingMode!=='horizontal-tb')continue;
        const add=rule=>hints.push({rule,id:el.id,tag:el.localName,peer:(el===a?b:a).id,
          box:[r.x+scrollX,r.y+scrollY,r.width,r.height].map(Math.round),intersection:[dx,dy].map(Math.round)});
        if(parseFloat(css.getPropertyValue('margin-inline-'+edge))<0)add('inline-'+edge);
        if(edge==='end'&&parseFloat(css.marginBlockEnd)<0)add('block-end');
        if(css.position==='relative'){
          if(parseFloat(css.left)||parseFloat(css.right))add('reset-x');
          if(parseFloat(css.top)||parseFloat(css.bottom))add('reset-y');
        }
      }
    }
  }
  return hints;
}

function locateIssues({protectedIds,selector}){
  const found=[];
  const protectedNodes=[...document.querySelectorAll('[id]')].filter(e=>protectedIds.includes(e.id));
  const path=el=>{
    const parts=[];
    for(let n=el;n!==document.body;n=n.parentElement){
      if(!n?.parentElement||!/^[a-z][a-z0-9-]*$/.test(n.localName)||parts.length>=32)return null;
      parts.unshift(n.localName+':nth-child('+([...n.parentElement.children].indexOf(n)+1)+')');
    }
    return 'body>'+parts.join('>');
  };
  const nodes=selector?document.querySelectorAll(selector):document.querySelectorAll('body *');
  for(const el of nodes){
    if(!(el instanceof HTMLElement)||!el.checkVisibility({opacityProperty:true,visibilityProperty:true}))continue;
    const r=el.getBoundingClientRect(),c=getComputedStyle(el);
    if(!r.width||!r.height)continue;
    const issues=[];
    const text=[...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());
    if(text&&['hidden','clip'].includes(c.overflowX)&&el.scrollWidth>el.clientWidth+1)issues.push('wrap');
    if(text&&['hidden','clip'].includes(c.overflowY)&&el.scrollHeight>el.clientHeight+1)issues.push('expand');
    if(el.matches('button,a[href],input,select,textarea,[role=button]')&&!el.disabled&&Math.min(r.width,r.height)<24)issues.push('target');
    if(r.left<-1||r.right>innerWidth+1)issues.push('fit');
    if(text&&parseFloat(c.fontSize)<12)issues.push('small-type');
    if(!selector&&!issues.length)continue;
    const key=path(el);
    if(!key)continue;
    const identity=[el.localName,el.id,el.getAttribute('role'),el.getAttribute('name'),el.getAttribute('type'),
      el.getAttribute('aria-label'),el.getAttribute('href'),el.textContent.trim()];
    found.push({selector:key,identity,issues,protected:protectedNodes.some(p=>p.contains(el)||el.contains(p)),
      box:[r.x,r.y,r.width,r.height].map(Math.round),visible:r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth});
    if(found.length===501)break;
  }
  return found;
}

const fixes={wrap:'min-inline-size:0;overflow-wrap:anywhere;',expand:'block-size:auto;max-block-size:none;',
  target:'min-inline-size:24px;min-block-size:24px;',fit:'box-sizing:border-box;max-inline-size:100%;',
  'small-type':'font-size:12px;'};
async function observed(page,protectedIds,selector){
  const items=await page.evaluate(locateIssues,{protectedIds,selector});
  if(items.length>500)throw Error('More than 500 affected elements. Narrow the test page.');
  return items.map(({identity,...item})=>({...item,fingerprint:sha(JSON.stringify(identity))}));
}
export async function pinpoint(config){
  const {out,width=390,protectedIds=[],trial,limit=5}=config;
  if(!widths.includes(width)||!Array.isArray(protectedIds)||protectedIds.length>100||
    protectedIds.some(id=>typeof id!=='string'||!id||id.length>120)||!Number.isInteger(limit)||limit<1||limit>20||
    (trial!==undefined&&(!Number.isInteger(trial)||trial<1||trial>2500)))throw Error('Invalid pinpoint options');
  if(trial!==undefined&&(typeof config.selector!=='string'||config.selector.length>2048||
    !/^body(?:>[a-z][a-z0-9-]*:nth-child\([1-9]\d*\)){1,32}$/.test(config.selector)))throw Error('Invalid issue selector');
  const originals=new Map(),otherIssues=new Map();
  const {critique}=await import('./pixels.mjs');
  mkdirSync(out);
  const before=join(out,'before'),after=join(out,'after'),captures=new Map();
  await matrix(config,before,'',async(page,w)=>{
    captures.set(w,await observed(page,protectedIds));
    if(trial!==undefined)originals.set(w,await observed(page,protectedIds,config.selector));
  });
  const a=JSON.parse(read(join(before,'matrix.json')));
  const frame=join(before,width+'.png'),image=a.rows.find(r=>r.width===width).image;
  const {findings}=await critique({file:frame});
  const candidates=captures.get(width).flatMap(({issues,...item})=>issues.map(rule=>{
    const [x,y,w,h]=item.box;
    const regions=findings.filter(({box:[left,top,bw,bh]})=>item.visible&&
      x<left+bw&&x+w>left&&y<top+bh&&y+h>top).map(f=>f.rule);
    return {...item,rule,regions};
  })).sort((x,y)=>Number(y.visible)-Number(x.visible)||y.regions.length-x.regions.length);
  const issues=candidates.map((item,i)=>({...item,index:i+1}));
  const save=(file,data)=>writeFileSync(join(out,file),JSON.stringify(data,null,2),{flag:'wx'});
  save('issues.json',{width,image,source:a.source,findings,issues});
  const summary={width,image,count:issues.length,issues:issues.slice(0,limit)};
  if(trial===undefined)return summary;
  const selected=issues[trial-1];
  if(!selected)throw Error('Unknown issue index');
  const {selector,rule,fingerprint}=selected;
  const reject=reason=>{
    save('trial.json',{selected,pass:false,reason});
    return {...summary,pass:false,reason};
  };
  if(selected.protected)return reject('protected target');
  if(config.image!==image||config.fingerprint!==fingerprint||config.rule!==rule||config.selector!==selector)
    return reject('stale or missing issue evidence');
  // CSS comes only from this capture and fixed declarations, never caller input.
  const css=selector+'{'+fixes[rule]+'}',targets=new Map();
  await matrix(config,after,css,async(page,w)=>{
    targets.set(w,await observed(page,protectedIds,selector));
    otherIssues.set(w,await observed(page,protectedIds));
  });
  const b=JSON.parse(read(join(after,'matrix.json'))),delta=compareMatrix(a,b);
  const results=widths.map((w,i)=>{
    const original=originals.get(w)[0],items=targets.get(w),item=items[0];
    const stable=items.length===1&&!item.protected&&item.fingerprint===fingerprint&&
      !!original&&!original.protected&&original.fingerprint===fingerprint;
    const remaining=item?.issues??[];
    const noRegression=otherIssues.get(w).every(el=>captures.get(w).some(prev=>
      el.selector===prev.selector&&prev.fingerprint===el.fingerprint&&el.issues.every(k=>prev.issues.includes(k))));
    const pass=stable&&noRegression&&!remaining.includes(rule)&&remaining.every(k=>original?.issues.includes(k))&&
      !delta.rows[i].ariaChanged&&noNewHints(a.rows[i].hints,b.rows[i].hints);
    return {width:w,pass,stable,noRegression,before:original?.issues??[],after:remaining,box:item?.box};
  });
  const pass=a.source===b.source&&delta.pass&&results.every(r=>r.pass);
  save('trial.json',{selected,pass,results,delta});
  if(pass)writeFileSync(join(out,'candidate.css'),css+'\n',{flag:'wx'});
  return {...summary,pass,results,decision:pass?'inspect candidate before applying':'discard'};
}
