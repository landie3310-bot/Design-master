import {chromium} from 'playwright';
import { mkdirSync,writeFileSync,readFileSync } from 'node:fs';
import { dirname,join,relative,isAbsolute,sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { realpathSync,lstatSync,mkdtempSync,rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { createHash } from 'node:crypto';
import { preview,offsetHints,frameStats,gapHints,widths } from './matrix.mjs';
import { contrast } from './quality.mjs';
const write=(file,data)=>writeFileSync(file,JSON.stringify(data,null,2),{flag:'wx'});
async function local(config,run){
  const {url,ready}=config;
  if(new URL(url).protocol!=='file:'||!ready?.trim())throw Error('Use trusted local pages with a ready selector');
  const browser=await chromium.launch({executablePath:process.env.DM_CHROMIUM||undefined});
  try{
    const page=await browser.newPage({serviceWorkers:'block',offline:true});
    page.setDefaultTimeout(5000);
    await page.route('**/*',r=>/^(file|data|blob):/.test(r.request().url())?r.continue():r.abort());
    const open=async()=>{await page.goto(url);await page.locator(ready).waitFor();await page.evaluate(()=>document.fonts.ready);};
    return await run(page,open);
  }finally{await browser.close();}
}
function examine({banned=[],approved=[],safe=false}={}){
  const hints=[];
  const all=s=>[...document.querySelectorAll(s)].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility==='visible');
  const add=(rule,e,detail='')=>{
    const b=e.getBoundingClientRect();
    hints.push({rule,id:e.id,tag:e.localName,box:[b.x+scrollX,b.y+scrollY,b.width,b.height].map(Math.round),detail});
  };
  const interactive=all('button,input,select,textarea,a[href],[role=button]').filter(e=>!e.disabled&&e.tabIndex>=0);
  const hex=v=>{
    const rgb=v.match(/^rgb\((\d+), (\d+), (\d+)\)$/);
    if(rgb)return '#'+rgb.slice(1).map(x=>(+x).toString(16).padStart(2,'0')).join('');
  };
  const colors=[],styles=new Map(),templates=new Map(),graphics=[];
  for(const el of all('body *')){
    const c=getComputedStyle(el),b=el.getBoundingClientRect();
    if(b.right>innerWidth+1||b.left<-1)add('fit',el);
    if(el.scrollWidth>el.clientWidth+1&&['clip','hidden'].includes(c.overflowX)&&el.textContent.trim())add('wrap',el);
    if(el.scrollHeight>el.clientHeight+1&&['clip','hidden'].includes(c.overflowY)&&el.textContent.trim())add('expand',el);
    if(c.backgroundImage.includes('gradient('))add('gradient',el);
    if(/drop-shadow/.test(c.filter)||c.textShadow!=='none')add('glow',el);
    const decorative=el.matches('[aria-hidden=true],img[alt=""],[role=presentation],[role=none],[data-decoration]')||
      (c.pointerEvents==='none'&&['fixed','absolute'].includes(c.position)&&!el.textContent.trim());
    if(decorative&&b.width*b.height>.15*innerWidth*innerHeight)add('large-decoration',el);
    for(const pseudo of ['::before','::after']){
      const pc=getComputedStyle(el,pseudo);
      if(!['none','normal'].includes(pc.content)&&pc.display!=='none'&&
        parseFloat(pc.width)*parseFloat(pc.height)>.15*innerWidth*innerHeight)add('large-decoration',el,pseudo);
    }
    if(el.matches('section,article,li')&&el.children.length>=2){
      const shape=[...el.children].map(c=>c.tagName).join('/');
      templates.set(shape,(templates.get(shape)??0)+1);
      if(templates.get(shape)===4)add('repeated-section',el,shape);
    }
    if(parseFloat(c.borderRadius)>8&&c.backgroundColor!=='rgba(0, 0, 0, 0)'&&b.width>160&&b.height>100)graphics.push(el);
    if(![...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))continue;
    const style=[c.fontFamily,c.fontSize,c.fontWeight].join(' ');
    styles.set(style,(styles.get(style)??0)+1);
    const copy=(el.innerText??'').toLowerCase().replace(/\s+/g,' ').trim();
    if(!approved.includes(copy)){
      if(/unlock (your|the)|revolutioni[sz]e|next[- ]level|новый уровень|раскройте потенциал/i.test(copy))add('generic-copy',el);
      for(const phrase of banned)if(copy.includes(phrase))add('project-copy',el,phrase);
    }
    if(parseFloat(c.fontSize)<12)add('small-type',el,c.fontSize);
    if(hex(c.color)&&hex(c.backgroundColor)&&c.backgroundImage==='none')
      colors.push({id:el.id,fg:hex(c.color),bg:hex(c.backgroundColor)});
  }
  if(graphics.length>=6)add('card-density',graphics[0],graphics.length);
  for(const el of interactive){
    const r=el.getBoundingClientRect();
    if(Math.min(r.width,r.height)<24)add('target',el);
    if(r.top>=0&&r.bottom<innerHeight&&!el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)))add('occluded',el);
  }
  for(const parent of all('main,section,nav,form')){
    const children=[...parent.children].filter(e=>e.getClientRects().length&&getComputedStyle(e).position==='static');
    const gaps=[];
    for(let i=1;i<children.length;i++){
      const prev=children[i-1].getBoundingClientRect(),next=children[i].getBoundingClientRect();
      if(Math.min(prev.right,next.right)<=Math.max(prev.left,next.left))continue;
      const gap=Math.round(next.top-prev.bottom);
      if(gap>=0)gaps.push(gap);
      if(gap<0&&prev.top<next.bottom){
        add('vertical-overlap',children[i],-gap);
        if(parseFloat(getComputedStyle(children[i]).marginBlockStart)<0){
          add('separate',children[i],-gap);hints.at(-1).peer=children[i-1].id;
        }
      }
    }
    if(gaps.length>=3&&new Set(gaps).size>=3&&Math.max(...gaps)-Math.min(...gaps)>8)add('spacing-rhythm',parent,gaps);
  }
  const forms=[];
  for(const e of all('input,textarea,select,[role=textbox],[role=combobox]')){
    const name=e.id||e.getAttribute('name')||e.localName;
    if(e.disabled)continue;
    if(e.matches('input:not([type=hidden],[type=submit],[type=button],[type=reset],[type=image]),textarea,select')&&
       !e.labels?.length&&!e.getAttribute('aria-label')?.trim()&&!e.getAttribute('aria-labelledby')?.trim())
      add('check-label',e);
    for(const attr of ['aria-labelledby','aria-describedby','aria-errormessage']){
      if(!e.hasAttribute(attr))continue;
      for(const id of e.getAttribute(attr).trim().split(/\s+/)){
        const ref=document.getElementById(id);
        if(!ref||!ref.textContent.trim())add('unresolved-field-reference',e,attr+' '+id);
      }
    }
    if(e.getAttribute('aria-invalid')!=='true')continue;
    const refs=(e.getAttribute('aria-errormessage')||e.getAttribute('aria-describedby')||'').trim().split(/\s+/);
    if(!refs.some(id=>{
      const ref=document.getElementById(id);
      return ref?.textContent.trim()&&ref.getClientRects().length&&getComputedStyle(ref).visibility==='visible';
    })){
      forms.push(name);add('missing-error-description',e);
    }
  }
  let insets;
  if(safe){
    const probe=document.createElement('div');
    probe.style.cssText='all:initial!important;position:fixed!important;visibility:hidden!important;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)!important';
    document.body.append(probe);
    const c=getComputedStyle(probe);
    insets=['Top','Right','Bottom','Left'].map(side=>parseFloat(c['padding'+side]));
    probe.remove();
    const [top,right,bottom,left]=insets;
    for(const e of interactive){
      const b=e.getBoundingClientRect();
      if(b.bottom<=0||b.top>=innerHeight||b.right<=0||b.left>=innerWidth)continue;
      if(b.left<left||b.right>innerWidth-right||b.top<top||b.bottom>innerHeight-bottom)
        add('safe-area',e,insets);
    }
  }
  const typeScale={};
  for(const name of ['h1','h2','h3','p','button','label']){
    const sizes=all(name).map(el=>parseFloat(getComputedStyle(el).fontSize)).sort((a,b)=>a-b);
    if(!sizes.length)continue;
    typeScale[name]={count:sizes.length,median:(sizes[Math.floor((sizes.length-1)/2)]+sizes[Math.floor(sizes.length/2)])/2};
  }
  if(typeScale.p?.median)for(const item of Object.values(typeScale))item.relativeToBody=+(item.median/typeScale.p.median).toFixed(2);
  const alignment=[];
  for(const parent of all('main,section,article,form,header')){
    const edge=getComputedStyle(parent).direction==='rtl'?'right':'left';
    const items=[...parent.children].filter(e=>e.matches('h1,h2,h3,p,label,button,a,ul,figure')&&
      e.getClientRects().length&&getComputedStyle(e).visibility==='visible'&&getComputedStyle(e).position==='static');
    if(items.length<3||items.length>100)continue;
    const boxes=items.map(e=>e.getBoundingClientRect());
    if(boxes.some((b,i)=>i&&b.top<boxes[i-1].bottom-1))continue;
    const edges=boxes.map(b=>Math.round(b[edge]));
    const sorted=edges.slice().sort((a,b)=>a-b);
    const anchor=sorted[Math.floor(edges.length/2)];
    if(edges.filter(v=>Math.abs(v-anchor)<=1).length<Math.ceil(items.length*2/3))continue;
    alignment.push({parent:parent.id||parent.localName,edge,anchor,count:items.length});
    items.forEach((el,i)=>{
      const offset=edges[i]-anchor;
      if(Math.abs(offset)>=3&&Math.abs(offset)<=24)add('alignment-drift',el,{edge,anchor,offset});
    });
  }
  const hero=all('header,main>section,main')[0];
  return {insets,alignment,typeScale,overflow:document.documentElement.scrollWidth>innerWidth+1,hints,colors,controls:interactive.length,
    headline:all('h1').map(el=>{
      const c=getComputedStyle(el);
      return {family:c.fontFamily,size:parseFloat(c.fontSize),weight:c.fontWeight,color:c.color};
    })[0],
    typography:Object.fromEntries(styles),hero:hero?[...hero.children].map(e=>e.localName).join('/'):null,
    landmark:all('h1')[0]?.getBoundingClientRect().x??null,
    forms};
}
async function scan(page,config={}){
  const normalize=list=>{
    if(!Array.isArray(list)||list.length>50||list.some(s=>typeof s!=='string'||!s.trim()||s.length>120))
      throw Error('Use up to 50 non-empty copy phrases of 120 characters each');
    return [...new Set(list.map(s=>s.toLowerCase().replace(/\s+/g,' ').trim()))];
  };
  const row=await page.evaluate(examine,{safe:config.checkInsets===true,banned:normalize(config.banned??[]),approved:normalize(config.approved??[])});
  row.hints.push(...await page.evaluate(offsetHints));
  if(config.gaps)row.hints.push(...await gapHints(page,config.gaps));
  for(const {fg,bg,id} of row.colors)if(!contrast(fg,bg).aa)row.hints.push({id,rule:'text-contrast',fg,bg});
  return row;
}
export async function stress(config){
  const {out,step=64,dialogTrigger,longText,previousHeroes=[]}=config;
  if(!Number.isInteger(step)||step<16||step>320)throw Error('Use steps of 16–320');
  return local(config,async(page,open)=>{
    mkdirSync(out);
    const rows=[];
    await open();
    for(let w=320;w<=1920;w+=step){
      await page.setViewportSize({width:w,height:900});
      const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
      if(overflow)rows.push({mode:'sweep',width:w,overflow});
    }
    const cdp=await page.context().newCDPSession(page);
    for(const [mode,width,height] of [['phone',390,844],['landscape',844,390],['keyboard-space',390,410],
      ['reflow-200',640,450],['reflow-400',320,225],['text-200',390,844],['insets',390,844],
      ['long-text',390,844],['forced',1280,900],['reduced',1280,900]]){
      await page.setViewportSize({width,height});
      await page.emulateMedia({forcedColors:mode==='forced'?'active':'none',reducedMotion:mode==='reduced'?'reduce':'no-preference'});
      await open();
      if(mode==='text-200')await page.addStyleTag({content:'html{font-size:200%!important}'});
      if(mode==='insets')await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets:{top:44,right:20,bottom:34,left:20}});
      if(mode==='long-text')await page.evaluate(text=>{
        for(const e of document.querySelectorAll('button,label,h1,h2,nav a'))if(!e.children.length&&e.textContent.trim())e.textContent=text||e.textContent.repeat(3);
      },longText);
      const data=await scan(page,{...config,checkInsets:mode==='insets'});
      if(mode==='insets'&&data.insets?.join()!=='44,20,34,20')throw Error('Chromium failed to apply safe area variables');
      if(data.hero&&previousHeroes.includes(data.hero))data.hints.push({rule:'hero-repeat',shape:data.hero});
      const file=mode+'.png';
      const image=hash(await page.screenshot({path:join(out,file),animations:'disabled'}));
      rows.push({mode,width,height,file,image,...data});
      if(mode==='insets')await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets:{}});
    }
    await page.emulateMedia({forcedColors:'none',reducedMotion:'no-preference'});
    await open();
    const {order,reverse,possibleTrap,focusCoverage}=await walkFocus(page);
    let dialog;
    if(dialogTrigger){
      await page.locator(dialogTrigger).focus();
      await page.keyboard.press('Enter');
      const modal=page.locator('dialog[open],[aria-modal=true]').first();
      await modal.waitFor();
      const within=()=>modal.evaluate(e=>e.contains(document.activeElement));
      const entered=await within();
      let contained=true;
      for(let i=0;i<Math.min(32,2+await modal.locator('a,button,input,textarea,select,[tabindex]').count());i++){
        await page.keyboard.press('Tab');if(!await within())contained=false;
      }
      await page.keyboard.press('Escape');
      dialog={entered,contained,closed:!await modal.isVisible(),returned:await page.locator(dialogTrigger).evaluate(e=>e===document.activeElement)};
    }
    const breaks=rows.filter(x=>x.overflow).map(x=>x.width);
    const result={source:target(config),pass:!breaks.length&&!focusCoverage.stuck&&!focusCoverage.cycles.length&&(!dialog||Object.values(dialog).every(Boolean)),rows,breaks,order,reverse,possibleTrap,focusCoverage,dialog};
    write(join(out,'stress.json'),result);
    return {pass:result.pass,breaks,dialog,possibleTrap,focusCoverage,findings:rows.reduce((n,x)=>n+(x.hints?.length??0),0)};
  });
}
export async function repair(config){
  const protectedIds=config.protectedIds??[];
  const rules=await local(config,async(page,open)=>{
    const seen=new Set(),rules=[];
    for(const width of [320,390,768,1440]){
      await page.setViewportSize({width,height:900});await open();
      const row=await scan(page,config);
      for(const {id,rule,bg,peer} of row.hints){
        if(peer!==undefined&&protectedIds.includes(peer))continue;
        if(rule==='row-gap'&&await page.locator('#'+id).evaluate((el,ids)=>ids.some(key=>el.contains(document.getElementById(key))),protectedIds))continue;
        if(!/^[a-zA-Z][\w-]{0,80}$/.test(id)||protectedIds.includes(id)||seen.has(id))continue;
        if(!['wrap','expand','fit','target','text-contrast','separate','row-gap','inline-start','inline-end','block-end','reset-x','reset-y'].includes(rule))continue;
        const fix=rule==='text-contrast'?(contrast('#000',bg).ratio>contrast('#fff',bg).ratio?'ink':'paper'):rule;
        seen.add(id);rules.push({id,fix});
      }
    }
    return rules.slice(0,10);
  });
  if(!rules.length)return {status:'manual review',rules};
  return {rules,...await preview({...config,rules,incremental:true},config.out)};
}
export async function trace(config){
  const {budget={},seconds=1,cpu=1}=config;
  if(!Number.isInteger(cpu)||cpu<1||cpu>10||!Number.isFinite(seconds)||seconds<.5||seconds>10)throw Error('Invalid sampling conditions');
  return local(config,async(page,open)=>{
    const cdp=await page.context().newCDPSession(page);
    const paint={events:0,area:0};
    await cdp.send('LayerTree.enable');
    cdp.on('LayerTree.layerPainted',({clip})=>{
      paint.events++;paint.area+=clip.width*clip.height;
    });
    await cdp.send('Emulation.setCPUThrottlingRate',{rate:cpu});
    await page.addInitScript(()=>{
      window.dmLong=[];
      if(PerformanceObserver.supportedEntryTypes.includes('longtask'))
        new PerformanceObserver(e=>window.dmLong.push(...e.getEntries().map(x=>x.duration))).observe({type:'longtask',buffered:true});
    });
    await open();
    const data=await page.evaluate(async duration=>{
      const animations=document.getAnimations();
      const tracks=animations.map(a=>({target:a.effect?.target,keys:Object.keys(a.effect?.getKeyframes()[0]??{}).filter(k=>!['offset','computedOffset','easing','composite'].includes(k))}));
      const conflicts=tracks.flatMap((t,i)=>tracks.slice(i+1).filter(d=>d.target===t.target).flatMap(d=>d.keys.filter(k=>t.keys.includes(k))));
      const samples=[],start=performance.now();
      let previous=await new Promise(r=>requestAnimationFrame(r));
      do{
        const t=await new Promise(r=>requestAnimationFrame(r));
        if(t>previous)samples.push(t-previous);
        previous=t;
      }while(previous-start<duration||samples.length<10);
      return {conflicts,samples,longTasks:window.dmLong,scene:window.dmSceneMetrics??null};
    },seconds*1000);
    const {samples,...rest}=data,timing=frameStats(samples);
    const values={...timing,paints:paint.events,paintArea:paint.area,maxTask:Math.max(0,...rest.longTasks),conflicts:rest.conflicts.length,
      calls:rest.scene?.calls,triangles:rest.scene?.triangles,textureBytes:rest.scene?.textureBytes};
    const failures=Object.entries(budget).filter(([key,max])=>!Number.isFinite(max)||!Number.isFinite(values[key])||(key==='fps'?values[key]<max:values[key]>max)).map(([key])=>key);
    return {pass:!failures.length,failures,timing,cpu,paint,...rest};
  });
}
function verifyCapture(path,row,stem,aria=true){
  if(!/^[a-z0-9-]+$/.test(stem))throw Error('Invalid capture name');
  const load=ext=>{
    const f=join(dirname(path),stem+ext);
    const stat=lstatSync(f);
    if(!stat.isFile()||stat.size>64*1024*1024)throw Error('Expected regular local evidence');
    return readFileSync(f);
  };
  if(row.file!==undefined&&row.file!==stem+'.png')throw Error('Mismatched screenshot name');
  if(row.ariaFile!==undefined&&row.ariaFile!==stem+'.aria.yml')throw Error('Mismatched ARIA name');
  const image=load('.png');
  if(hash(image)!==row.image||image.length<24||image.readUInt32BE(0)!==0x89504e47||
    (aria&&hash(load('.aria.yml'))!==row.aria))throw Error('Changed evidence for '+stem);
  const [width,height]=row.pixels??[row.width,row.height??900];
  if(image.readUInt32BE(16)!==width||image.readUInt32BE(20)!==height)throw Error('Capture dimensions changed');
}
export function report({matrix,stress,zoom,keyboard,out}){
  const read=p=>JSON.parse(readFileSync(p,'utf8'));
  const m=read(matrix),s=read(stress),z=zoom?read(zoom):null,k=keyboard?read(keyboard):null;
  if(m.schema!==1||m.rows?.length!==widths.length||m.rows.some((r,i)=>r.width!==widths[i]||
     !Array.isArray(r.blockers)||!Array.isArray(r.violations))||!s.rows?.length||!Array.isArray(s.breaks))
    throw Error('Missing evidence');
  const linked=!!(m.source||s.source||z||k);
  if(linked){
    if(!/^[a-f0-9]{64}$/.test(m.source)||[s,z,k].filter(Boolean).some(r=>r.source!==m.source)||m.patched)
      throw Error('Use reports from the same unpatched page and ready selector');
    for(const row of m.rows)verifyCapture(matrix,row,String(row.width));
    for(const mode of ['phone','landscape','keyboard-space','reflow-200','reflow-400','text-200','insets','long-text','forced','reduced']){
      const rows=s.rows.filter(row=>row.mode===mode);
      if(rows.length!==1)throw Error('Missing or duplicate stress mode '+mode);
      verifyCapture(stress,rows[0],mode,false);
    }
    if(z){
      if(z.schema!==1||z.rows?.length!==3)throw Error('Missing zoom evidence');
      for(const [i,row] of z.rows.entries()){
        const factor=2**i;
        if(row.factor!==factor||row.width*factor!==1280||row.height*factor!==900||
          Math.abs(row.dpr-factor)>.01||!Number.isFinite(row.dpr)||row.pinch!==1||
          row.pixels?.join()!=='1280,900'||!Array.isArray(row.blockers))throw Error('Invalid zoom evidence');
        verifyCapture(zoom,row,'zoom-'+factor*100);
      }
    }
    if(k){
      if(k.schema!==1||!k.rows?.length||k.rows.length>20)throw Error('Missing keyboard evidence');
      for(const [i,row] of k.rows.entries()){
        verifyCapture(keyboard,row,'field-'+(i+1));
        if(row.retry)verifyCapture(keyboard,row.retry,'field-'+(i+1)+'-center');
      }
    }
  }
  const violations=m.rows.flatMap(x=>x.violations.map(v=>({width:x.width,...v})));
  const has=(...names)=>violations.some(v=>names.includes(v.rule));
  const hints=rule=>s.rows.some(x=>x.hints?.some(h=>h.rule===rule));
  const trap=!!(s.focusCoverage?.stuck||s.focusCoverage?.cycles?.length);
  const checks=[
    ['1.1.1','text alternatives',has('image-alt','input-image-alt','svg-img-alt')?'fail':'manual'],
    ['1.3.1','structure',has('label','list','listitem','definition-list')?'fail':'manual'],
    ['1.4.3','contrast',has('color-contrast')?'fail':hints('text-contrast')?'review':'manual'],
    ['1.4.4','resize text',!z?'untested':z.rows[1].blockers.length?'fail':z.rows[1].ariaChanged?'review':'sampled'],
    ['1.4.10','reflow',s.breaks.length||z?.rows[2].overflow?'fail':z?.rows[2].ariaChanged?'review':'sampled'],
    ['2.1.1','keyboard access',!s.focusCoverage?'untested':s.focusCoverage.asymmetric?.length?'review':'sampled'],
    ['2.1.2','focus traps',trap?'fail':s.possibleTrap||s.focusCoverage?.truncated?'review':'sampled'],
    ['2.4.3','dialog focus',!s.dialog?'untested':Object.values(s.dialog).every(Boolean)?'sampled':'fail'],
    ['2.4.7','visible focus','manual'],
    ['2.4.11','focus obstruction',!k?'untested':k.rows.some(r=>r.blockers.length)?'review':'sampled'],
    ['2.5.8','target size',has('target-size')?'fail':hints('target')?'review':'manual'],
    ['3.3.1','error descriptions',s.rows.some(x=>x.forms?.length)?'review':'manual'],
    ['3.3.2','labels',has('label')?'fail':hints('check-label')?'review':'manual'],
    ['4.1.2','control names and roles',has('button-name','link-name','aria-valid-attr','aria-roles')?'fail':'manual']
  ];
  const blockers=m.rows.flatMap(r=>r.blockers.map(reason=>({width:r.width,reason})));
  const pass=linked&&!violations.length&&!blockers.length&&s.pass===true&&
    !checks.some(c=>c[2]==='fail')&&(!z||z.rows.every(r=>!r.blockers.length))&&(!k||k.rows.every(r=>!r.blockers.length));
  const summary={pass,evidence:linked?'hashes checked':'legacy, unverified',checks,violations,blockers,
    scope:'Automated samples only. Review outstanding items manually. Not a WCAG conformance claim.'};
  if(out)write(out,summary);
  return summary;
}
export function consistency({baseline,pages,tolerance=4}){
  if(!Array.isArray(pages)||!pages.length||pages.length>30||!Number.isFinite(tolerance)||tolerance<0)throw Error('Use 1–30 reports and nonnegative tolerance');
  const read=file=>{
    const rows=JSON.parse(readFileSync(file,'utf8')).rows;
    const map=new Map();
    for(const row of rows){
      if(row.mode==='sweep')continue;
      if(!row.mode||!Number.isInteger(row.width)||map.has(row.mode))throw Error('Invalid stress rows');
      map.set(row.mode,row);
    }
    if(!map.size)throw Error('No modes');
    return map;
  };
  const expected=read(baseline),findings=[];
  for(const file of pages){
    const actual=read(file);
    for(const [mode,ref] of expected){
      const row=actual.get(mode);
      const add=(field,from,to)=>findings.push({file,mode,field,from,to});
      if(!row||row.width!==ref.width||row.height!==ref.height){
        add('viewport',[ref.width,ref.height],row?[row.width,row.height]:null);continue;
      }
      if(!ref.headline||!row.headline){add('missing h1',!!ref.headline,!!row.headline);continue;}
      for(const field of ['family','size','weight','color']){
        if(ref.headline[field]!==row.headline[field])add(field,ref.headline[field],row.headline[field]);
      }
      if(Math.abs(row.landmark-ref.landmark)>tolerance)add('left',ref.landmark,row.landmark);
      const extra=Object.keys(row.typography).filter(k=>!Object.hasOwn(ref.typography,k));
      if(extra.length)add('new styles',[],extra);
    }
  }
  return {pages:pages.length,findings,reviewRequired:true};
}

export async function interact(config){
  const {steps,out,width=390}=config;
  if(!Array.isArray(steps)||!steps.length||steps.length>24||!Number.isInteger(width)||width<320||width>1920)
    throw Error('Use 1–24 steps and 320–1920 CSS pixels');
  for(const step of steps){
    const {action,target,key,expect}=step;
    if(!['click','hover','focus','press','inspect'].includes(action)||
      typeof target!=='string'||!target.trim()||target.length>300||
      (action==='press'&&!['Tab','Shift+Tab','Enter','Space','Escape','ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(key))||
      !expect||typeof expect.selector!=='string'||!expect.selector.trim()||
      !['visible','hidden','focused','disabled','enabled','checked','expanded','collapsed'].includes(expect.state))
      throw Error('Invalid interaction or expectation');
  }
  return local(config,async(page,open)=>{
    mkdirSync(out);
    const assets=new Set();
    if(config.assetRoot!==undefined){
      const base=realpathSync(config.assetRoot);
      page.on('requestfinished',request=>{
        if(!request.url().startsWith('file:'))return;
        try{
          const path=relative(base,realpathSync(fileURLToPath(request.url())));
          if(path&&!isAbsolute(path)&&path!=='..'&&!path.startsWith('..'+sep)&&
            /\.(?:png|jpe?g|svg|webp|avif|gif|glb|gltf|woff2?|ttf|ktx2|mp4|webm)$/i.test(path))
            assets.add(path.replaceAll('\\','/'));
        }catch{/* Ignore transient files or unresolvable paths. */}
      });
    }
    await page.setViewportSize({width,height:844});
    await open();
    const rows=[];
    for(const [index,{action,target,key,expect}] of steps.entries()){
      const node=page.locator(target);
      await node.waitFor({state:'visible'});
      if(action==='press'){
        if(!await node.evaluate(e=>e===document.activeElement))throw Error('Focus lost before step '+(index+1));
        await page.keyboard.press(key);
      }else if(action!=='inspect')await node[action]();
      const test=page.locator(expect.selector);
      const state=expect.state;
      let pass=true;
      try{
        await test.waitFor({state:state==='hidden'?'hidden':'visible',timeout:1800});
        if(state==='focused')pass=await test.evaluate(e=>document.activeElement===e);
        if(state==='checked')pass=await test.isChecked();
        if(state==='disabled')pass=await test.isDisabled();
        if(state==='enabled')pass=await test.isEnabled();
        if(state==='expanded'||state==='collapsed')pass=await test.getAttribute('aria-expanded')===String(state==='expanded');
      }catch(error){
        if(error.name!=='TimeoutError')throw error;
        pass=false;
      }
      const mode='step-'+(index+1),file=mode+'.png';
      const focus=await page.evaluate(()=>({tag:document.activeElement.localName,id:document.activeElement.id}));
      const aria=await page.locator('body').ariaSnapshot();
      await page.screenshot({path:join(out,file),animations:'disabled'});
      const {overflow,hints}=await scan(page,config);
      rows.push({mode,width,file,action,expect,focus,aria,overflow,hints,blockers:pass?[]:['Expected '+state]});
      if(!pass)break;
    }
    const result={pass:rows.every(r=>!r.blockers.length&&!r.overflow),rows,remaining:steps.length-rows.length};
    if(config.assetRoot!==undefined)result.assets=[...assets].sort();
    write(join(out,'interactions.json'),result);
    return {pass:result.pass,completed:rows.length,remaining:result.remaining,failed:rows.filter(r=>r.blockers.length||r.overflow).map(r=>r.mode)};
  });
}

const hash=data=>createHash('sha256').update(data).digest('hex');
function target(config){
  const u=new URL(config.url);
  if(u.protocol!=='file:'||u.host||!config.ready?.trim())throw Error('Use a trusted local file and ready selector');
  return hash(u.href+'\n'+config.ready+'\n'+hash(readFileSync(fileURLToPath(u))));
}
async function settle(page){
  await page.evaluate(async()=>{
    await document.fonts.ready;
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  });
}
async function evidence(page,out,mode){
  const file=mode+'.png',ariaFile=mode+'.aria.yml';
  const aria=await page.locator('body').ariaSnapshot();
  const png=await page.screenshot({path:join(out,file),animations:'disabled',caret:'hide'});
  writeFileSync(join(out,ariaFile),aria,{flag:'wx'});
  return {file,ariaFile,aria:hash(aria),image:hash(png),pixels:[png.readUInt32BE(16),png.readUInt32BE(20)]};
}
export async function zoom(config){
  const {url,ready,out}=config;
  const source=target(config),rows=[];
  mkdirSync(out);
  for(const factor of [1,2,4]){
    const profile=mkdtempSync(join(tmpdir(),'dm-profile-'));
    let context;
    try{
      mkdirSync(join(profile,'Default'));
      write(join(profile,'Default','Preferences'),{partition:{default_zoom_level:{x:Math.log(factor)/Math.log(1.2)}}});
      context=await chromium.launchPersistentContext(profile,{
        headless:true,offline:true,serviceWorkers:'block',channel:process.env.DM_CHROMIUM?undefined:'chromium',
        executablePath:process.env.DM_CHROMIUM||undefined,
        viewport:{width:1280,height:900}
      });
      const page=context.pages()[0]??await context.newPage();
      page.setDefaultTimeout(6000);
      await page.route('**/*',r=>/^(file|data|blob):/.test(r.request().url())?r.continue():r.abort());
      await page.goto(url);await page.locator(ready).waitFor();await settle(page);
      const measured=await page.evaluate(()=>({width:innerWidth,height:innerHeight,dpr:devicePixelRatio,pinch:visualViewport.scale}));
      if(measured.width!==1280/factor||measured.height!==900/factor||Math.abs(measured.dpr-factor)>.01||measured.pinch!==1)
        throw Error('Browser zoom was not applied at '+factor+'x: '+JSON.stringify(measured));
      const mode='zoom-'+factor*100,layout=await scan(page,config),capture=await evidence(page,out,mode);
      if(capture.pixels.join()!=='1280,900')throw Error('Unexpected raster dimensions');
      const blockers=[];
      if(layout.overflow)blockers.push('overflow');
      for(const h of layout.hints)if(['wrap','expand'].includes(h.rule))blockers.push(h.rule+' '+(h.id||h.tag));
      const row={mode,factor,...measured,...capture,...layout,blockers};
      if(rows.length){
        row.ariaChanged=rows[0].aria!==row.aria;
        row.controlDelta=row.controls-rows[0].controls;
        if(row.ariaChanged)row.hints.push({rule:'review-responsive-content'});
        if(row.controlDelta<0)row.hints.push({rule:'review-hidden-controls',detail:row.controlDelta});
      }
      rows.push(row);
    }finally{
      try{await context?.close();}finally{rmSync(profile,{recursive:true,force:true,maxRetries:4,retryDelay:200});}
    }
  }
  if(source!==target(config))throw Error('Source changed during zoom check');
  const pass=rows.every(r=>!r.blockers.length);
  write(join(out,'zoom.json'),{schema:1,source,pass,rows});
  return {pass,rows:rows.map(({mode,width,blockers,ariaChanged,controlDelta})=>({mode,width,blockers,ariaChanged,controlDelta}))};
}

// Shrink the viewport after focusing a field. Use non-sensitive fixtures for captures.
export async function keyboard(config){
  const source=target(config);
  const {fields,out,height=410}=config;
  if(!Array.isArray(fields)||!fields.length||fields.length>20||
    fields.some(x=>typeof x!=='string'||!x.trim()||x.length>240)||!Number.isInteger(height)||height<240||height>740)
    throw Error('Use 1–20 field selectors and a remaining height of 240–740');
  return local(config,async(page,open)=>{
    mkdirSync(out);
    const rows=[];
    for(const [i,selector] of fields.entries()){
      await page.setViewportSize({width:390,height:844});await open();
      const field=page.locator(selector);
      await field.waitFor({state:'visible'});
      if(!await field.isEditable())throw Error('Expected editable field '+selector);
      await field.scrollIntoViewIfNeeded();
      await field.focus();await settle(page);
      const before=await field.boundingBox();
      await page.setViewportSize({width:390,height});await settle(page);
      const measure=()=>field.evaluate(el=>{
        const b=el.getBoundingClientRect();
        const x=b.left+b.width/2,y=b.top+b.height/2;
        return {focused:el===document.activeElement,box:[b.left,b.top,b.width,b.height].map(Math.round),
          inside:b.width>0&&b.height>0&&b.left>=0&&b.top>=0&&b.right<=innerWidth&&b.bottom<=innerHeight,
          covered:x>=0&&x<innerWidth&&y>=0&&y<innerHeight&&!el.contains(document.elementFromPoint(x,y))};
      });
      const state=await measure(),mode='field-'+(i+1),blockers=[];
      if(!state.focused)blockers.push('focus lost');
      if(!state.inside)blockers.push('outside viewport');
      if(state.covered)blockers.push('occluded');
      const row={mode,width:390,height,selector,before,...state,blockers,...await evidence(page,out,mode)};
      if(blockers.length&&state.focused){
        await field.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
        await settle(page);
        const retry=await measure();
        row.retry={...retry,recovered:retry.focused&&retry.inside&&!retry.covered,...await evidence(page,out,mode+'-center')};
      }
      rows.push(row);
    }
    const pass=rows.every(r=>!r.blockers.length);
    write(join(out,'keyboard.json'),{schema:1,source,pass,rows,simulation:true});
    return {pass,failed:rows.filter(r=>r.blockers.length).map(r=>r.selector),simulation:true};
  });
}

// A second traversal of the same sequence without passing through browser UI
// is suspicious outside a modal. Preserve the observed path for manual diagnosis.
export function focusCycle(path){
  // Chromium can wrap in reverse before handing focus back to browser UI.
  // Only a loop still present at the end of the observation is a candidate.
  const end=path.length;
  for(let n=1;n<=Math.min(256,Math.floor(end/2));n++){
      if(n===1&&end<3)continue;
      let match=true;
      for(let j=end-n;j<end;j++){
        const step=path[j];
        if(step.tag==='BODY'||step.inModal||step.index!==path[j-n].index||
          (n===1&&path[j-2].index!==step.index)){match=false;break;}
      }
      if(match){
        let start=end-2*n;
        while(start>0&&path[start-1].index===path[start-1+n].index)start--;
        return path.slice(start,start+n).map(e=>e.id||'index-'+e.index);
      }
  }
  return null;
}
async function walkFocus(page){
  const count=await page.evaluate(()=>{
    const radios=new Map();
    return [...document.querySelectorAll('button,input,select,textarea,a[href],summary,[tabindex],[contenteditable]')].filter(e=>{
      if(e.tabIndex<0||e.matches(':disabled')||e.closest('[inert]')||!e.getClientRects().length||
        getComputedStyle(e).visibility!=='visible')return false;
      if(e.type==='radio'&&e.name){
        if(!radios.has(e.form))radios.set(e.form,new Set());
        if(radios.get(e.form).has(e.name))return false;
        radios.get(e.form).add(e.name);
      }
      return true;
    }).length;
  });
  const limit=Math.min(512,Math.max(8,2*count+3)),cycles=[];
  await page.evaluate(()=>{
    document.addEventListener('keydown',event=>{
      if(event.key==='Tab')window.__dmTabEvent=event;
    },true);
  });
  async function traverse(key){
    const path=[];
    for(let i=0;i<limit;i++){
      await page.keyboard.press(key);
      const step=await page.evaluate(()=>{
        const e=document.activeElement;
        const intercepted=window.__dmTabEvent?.defaultPrevented===true;
        window.__dmTabEvent=undefined;
        return {intercepted,id:e.id,tag:e.tagName,index:[...document.querySelectorAll('*')].indexOf(e),inModal:!!e.closest('dialog[open],[aria-modal=true]')};
      });
      path.push(step);
      if(step.tag==='BODY'&&i>0)break;
    }
    const cycle=focusCycle(path);
    if(cycle&&(cycle.length<count||path.some(e=>e.intercepted)))cycles.push({key,cycle});
    return path;
  }
  const order=await traverse('Tab');
  const backward=await traverse('Shift+Tab');
  const indexes=path=>new Set(path.filter(e=>e.tag!=='BODY').map(e=>e.index));
  const visited=indexes(order),back=indexes(backward);
  const asymmetric=[...new Set([...visited,...back])].filter(i=>visited.has(i)!==back.has(i));
  const truncated=count>512||[order,backward].some(p=>p.length===limit&&p.at(-1).tag!=='BODY');
  const possibleTrap=!!cycles.length||visited.size<count||!!asymmetric.length;
  const stuck=cycles.find(c=>c.cycle.length===1)?.cycle[0]??null;
  return {order,reverse:backward.map(e=>e.index),possibleTrap,
    focusCoverage:{truncated,visited:visited.size,controls:count,reverseVisited:back.size,asymmetric,stuck,cycles}};
}

// Also emitted as a standalone module. No dependency on page globals or user code.
function restoreDialogFocus({trigger,dialog}){
  const opener=document.querySelector(trigger),panel=document.querySelector(dialog);
  if(!opener||!panel)throw Error('Missing dialog or opener');
  const visible=()=>panel.isConnected&&panel.getClientRects().length>0&&
    getComputedStyle(panel).visibility==='visible'&&panel.getAttribute('aria-hidden')!=='true';
  let armed=false,wasOpen=false;
  const arm=()=>{armed=true;};
  const observe=()=>{
    if(!armed)return;
    if(visible()){wasOpen=true;return;}
    if(!wasOpen)return;
    armed=wasOpen=false;
    const active=document.activeElement;
    if(opener.isConnected&&(active===document.body||!active||panel.contains(active)))
      opener.focus({preventScroll:true});
  };
  const observer=new MutationObserver(observe);
  opener.addEventListener('click',arm,true);
  observer.observe(panel,{attributes:true,attributeFilter:['hidden','open','aria-hidden','class','style']});
  panel.addEventListener('close',observe);
  return ()=>{
    observer.disconnect();opener.removeEventListener('click',arm,true);panel.removeEventListener('close',observe);
  };
}
export async function focusRepair(config){
  const source=target(config),{trigger,dialog,out}=config;
  if(![trigger,dialog].every(s=>typeof s==='string'&&/^#[a-zA-Z][\w-]{0,80}$/.test(s))||trigger===dialog)
    throw Error('Use two different simple ID selectors');
  return local(config,async(page,open)=>{
    mkdirSync(out);
    const rows=[];
    for(const width of [390,1280]){
      await page.setViewportSize({width,height:844});
      for(const patched of [false,true]){
        await open();
        const opener=page.locator(trigger),panel=page.locator(dialog);
        if(await panel.count()!==1||await opener.count()!==1||await panel.isVisible()||
          !await panel.evaluate(e=>e.matches('dialog,[role=dialog],[role=alertdialog]')))
          throw Error('Use a unique, initially hidden persistent dialog');
        if(patched)await page.evaluate(restoreDialogFocus,{trigger,dialog});
        await opener.focus();await page.keyboard.press('Enter');await panel.waitFor();await settle(page);
        const entered=await panel.evaluate(e=>e.contains(document.activeElement));
        const activeAria=hash(await panel.ariaSnapshot());
        await page.keyboard.press('Escape');
        await panel.waitFor({state:'hidden',timeout:1500}).catch(e=>{if(e.name!=='TimeoutError')throw e;});
        await settle(page);
        const closed=!await panel.isVisible(),returned=await opener.evaluate(e=>e===document.activeElement);
        const mode=(patched?'candidate-':'baseline-')+width;
        const blockers=[...(!entered?['entry']:[]),...(!closed?['escape']:[]),...(!returned?['return']:[])];
        rows.push({width,mode,entered,closed,returned,blockers,activeAria,...await evidence(page,out,mode)});
      }
    }
    const pass=rows.some(r=>!r.returned)&&rows.every((r,i)=>{
      if(i%2===0)return r.entered&&r.closed;
      return !r.blockers.length&&r.activeAria===rows[i-1].activeAria&&r.aria===rows[i-1].aria;
    });
    const status=pass?'review candidate':rows.every(r=>!r.blockers.length)?'already working':'manual review';
    if(pass)writeFileSync(join(out,'focus-candidate.mjs'),'export '+restoreDialogFocus.toString()+
      '\nexport const dispose = restoreDialogFocus('+JSON.stringify({trigger,dialog})+');\n',{flag:'wx'});
    write(join(out,'focus.json'),{source,pass:pass||status==='already working',status,rows});
    return {pass:pass||status==='already working',status};
  });
}

const topics={
  automotive:['vehicle','car','engine','torque','range','test drive','автомобиль','двигатель','тест-драйв','запас хода'],
  portfolio:['project','projects','case study','selected work','проекты','проект','портфолио','мои работы'],
  commerce:['cart','checkout','basket','buy','корзина','купить','в корзину','оформить заказ'],
  travel:['destination','itinerary','flights','отель','маршрут','авиабилеты','путешествия']
};
export async function theme(config){
  const {topic,required=[],avoid=[],art}=config;
  if(art!==undefined){
    const id=s=>typeof s==='string'&&/^[a-zA-Z][\w-]{0,80}$/.test(s);
    if(!id(art?.image)||!id(art.heading)||![390,1440].every(w=>{
      const r=art[w];
      return ['above','below','left','right'].includes(r?.position)&&
        Number.isFinite(r.minShare)&&r.minShare>0&&r.minShare<=1&&
        Array.isArray(r.approved)&&r.approved.length<=12&&r.approved.every(x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x));
    }))throw Error('Invalid responsive art contract');
  }
  if(topic!==undefined&&(typeof topic!=='string'||!Object.hasOwn(topics,topic)))throw Error('Unknown topic');
  const clean=s=>s.normalize('NFC').toLowerCase().replaceAll('ё','е').replace(/\s+/gu,' ').trim();
  const phrases=list=>{
    if(!Array.isArray(list)||list.length>24||list.some(x=>typeof x!=='string'||x.length>100||!clean(x)))
      throw Error('Expected up to 24 nonempty phrases');
    return [...new Set(list.map(clean))];
  };
  const must=phrases(required),deny=phrases(avoid);
  if(!topic&&!must.length)throw Error('Supply topic or required phrases');
  if(must.some(k=>deny.includes(k)))throw Error('Conflicting theme phrases');
  if(art?.out)mkdirSync(art.out);
  const anchors=topic?topics[topic]:[];
  const patterns=new Map([...anchors,...must,...deny].map(key=>[key,new RegExp(
    '(?:^|[^\\p{L}\\p{N}])'+key.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?=$|[^\\p{L}\\p{N}])','u')]));
  return local(config,async(page,open)=>{
    const rows=[];
    for(const width of [390,1440]){
      await page.setViewportSize({width,height:900});await open();
      const copy=await page.evaluate(()=>{
        const root=document.querySelector('main')||document.body;
        const texts=[];
        const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
        while(walker.nextNode()){
          const node=walker.currentNode,e=node.parentElement;
          if(!node.textContent.trim()||!e.checkVisibility({opacityProperty:true,visibilityProperty:true}))continue;
          const range=document.createRange();range.selectNodeContents(node);
          if([...range.getClientRects()].some(r=>r.width&&r.height&&r.right>0&&r.left<innerWidth&&r.bottom+scrollY>0))
            texts.push(node.textContent);
        }
        return texts.join(' ');
      });
      const value=clean(copy),has=k=>patterns.get(k).test(value);
      const matched=anchors.filter(has),missing=must.filter(k=>!has(k)),blocked=deny.filter(has);
      const visual=art?await checkArt(page,art,width):undefined;
      rows.push({width,matched,missing,blocked,visual,pass:(!visual||visual.pass)&&!!value&&(!topic||!!matched.length)&&!missing.length&&!blocked.length});
    }
    return {pass:rows.every(r=>r.pass),scope:art?'rendered copy and approved artwork':'rendered copy only',rows};
  });
}

export {pinpoint} from './matrix.mjs';

async function checkArt(page,art,width){
  const policy=art[width];
  const image=page.locator('#'+art.image),heading=page.locator('#'+art.heading);
  if(await image.count()!==1||await heading.count()!==1)return {pass:false,reason:'missing or ambiguous subject'};
  const ok=await image.evaluate(el=>el instanceof HTMLImageElement&&el.complete&&el.naturalWidth>0);
  if(!ok)return {pass:false,reason:'image unavailable'};
  await settle(page);
  const state=await page.evaluate(({image,heading})=>{
    const a=document.getElementById(image),h=document.getElementById(heading);
    const visible=e=>e.checkVisibility({opacityProperty:true,visibilityProperty:true});
    if(!visible(a)||!visible(h)||!h.innerText.trim())return null;
    const r=a.getBoundingClientRect(),b=h.getBoundingClientRect();
    const inView=t=>t.width>0&&t.height>0&&t.left>=0&&t.top>=0&&t.right<=innerWidth&&t.bottom<=innerHeight;
    if(!inView(r)||!inView(b))return null;
    const clear=e=>{
      const t=e.getBoundingClientRect();
      return [.2,.5,.8].every(x=>[.2,.5,.8].every(y=>e.contains(document.elementFromPoint(t.x+x*t.width,t.y+y*t.height))));
    };
    return {clear:clear(a)&&clear(h),share:r.width*r.height/(innerWidth*innerHeight),
      positions:[r.bottom<=b.top&&'above',r.top>=b.bottom&&'below',r.right<=b.left&&'left',r.left>=b.right&&'right'].filter(Boolean)};
  },{image:art.image,heading:art.heading});
  if(!state)return {pass:false,reason:'missing or outside viewport'};
  const bytes=await image.screenshot({animations:'disabled',caret:'hide'});
  if(art.out){
    writeFileSync(join(art.out,width+'-crop.png'),bytes,{flag:'wx'});
    writeFileSync(join(art.out,width+'-frame.png'),await page.screenshot({animations:'disabled',caret:'hide'}),{flag:'wx'});
  }
  const digest=hash(bytes);
  const approved=policy.approved.includes(digest);
  return {...state,digest,approved,pass:approved&&state.clear&&state.share>=policy.minShare&&state.positions.includes(policy.position)};
}
