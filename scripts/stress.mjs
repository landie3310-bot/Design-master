import {chromium} from 'playwright';
import { mkdirSync,writeFileSync,readFileSync } from 'node:fs';
import { join,relative,isAbsolute,sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { realpathSync } from 'node:fs';
import { preview,frameStats,gapHints } from './matrix.mjs';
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
        if(parseFloat(getComputedStyle(children[i]).marginBlockStart)<0)add('separate',children[i],-gap);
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
      await page.screenshot({path:join(out,file),animations:'disabled'});
      rows.push({mode,width,height,file,...data});
      if(mode==='insets')await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets:{}});
    }
    await page.emulateMedia({forcedColors:'none',reducedMotion:'no-preference'});
    await open();
    const order=[];
    const count=await page.evaluate(()=>[...document.querySelectorAll('button,input,select,textarea,a[href],[tabindex],[contenteditable]')].filter(e=>
      e.tabIndex>=0&&!e.matches(':disabled')&&!e.closest('[inert]')&&e.getClientRects().length&&getComputedStyle(e).visibility==='visible').length);
    const limit=Math.min(512,count+3);
    for(let i=0;i<limit;i++){
      await page.keyboard.press('Tab');
      order.push(await page.evaluate(()=>{
        const e=document.activeElement;
        return {id:e.id,tag:e.tagName,index:[...document.querySelectorAll('*')].indexOf(e),inModal:!!e.closest('dialog[open],[aria-modal=true]')};
      }));
    }
    const reverse=[];
    for(let i=0;i<order.length;i++){
      await page.keyboard.press('Shift+Tab');
      reverse.push(await page.evaluate(()=>[...document.querySelectorAll('*')].indexOf(document.activeElement)));
    }
    const visited=new Set(order.filter(e=>e.tag!=='BODY').map(e=>e.index));
    const truncated=count+3>limit;
    const bodyIndex=await page.evaluate(()=>[...document.querySelectorAll('*')].indexOf(document.body));
    const back=new Set(reverse.filter(i=>i>=0&&i!==bodyIndex));
    const asymmetric=[...new Set([...visited,...back])].filter(i=>visited.has(i)!==back.has(i));
    const repeated=order.find((e,i)=>e.tag!=='BODY'&&!e.inModal&&i>=2&&
      order[i-1].index===e.index&&order[i-2].index===e.index);
    const possibleTrap=visited.size<Math.min(limit,count)||!!repeated||(!truncated&&!!asymmetric.length);
    const focusCoverage={truncated,visited:visited.size,controls:count,reverseVisited:back.size,asymmetric,stuck:repeated?(repeated.id||'index-'+repeated.index):null};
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
    const result={pass:!breaks.length&&!focusCoverage.stuck&&(!dialog||Object.values(dialog).every(Boolean)),rows,breaks,order,reverse,possibleTrap,focusCoverage,dialog};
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
      for(const {id,rule,bg} of row.hints){
        if(rule==='row-gap'&&await page.locator('#'+id).evaluate((el,ids)=>ids.some(key=>el.contains(document.getElementById(key))),protectedIds))continue;
        if(!/^[a-zA-Z][\w-]{0,80}$/.test(id)||protectedIds.includes(id)||seen.has(id))continue;
        if(!['wrap','expand','fit','target','text-contrast','separate','row-gap'].includes(rule))continue;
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
export function report({matrix,stress,out}){
  const m=JSON.parse(readFileSync(matrix,'utf8')),s=JSON.parse(readFileSync(stress,'utf8'));
  if(m.schema!==1||m.rows.length!==7||!s.rows?.length)throw Error('Missing evidence');
  const checks=[
    ['1.4.10','reflow',s.breaks.length?'fail':'sampled'],
    ['2.1.2','focus traps',s.possibleTrap||s.focusCoverage?.truncated?'review':'sampled'],
    ['2.4.3','dialog focus',!s.dialog?'untested':Object.values(s.dialog).every(Boolean)?'sampled':'fail'],
    ['3.3.1','error descriptions',s.rows.some(x=>x.forms?.length)?'review':'manual'],
    ['1.4.3','contrast','manual']];
  const violations=m.rows.flatMap(x=>x.violations.map(v=>({width:x.width,...v})));
  const summary={checks,violations,scope:'Partial automated WCAG 2.2 coverage. Manual checks required.'};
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
