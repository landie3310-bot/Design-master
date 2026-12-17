import { createHash } from 'node:crypto';
import { join } from 'node:path';

const validId=id=>typeof id==='string'&&/^[a-z][a-z0-9-]{0,39}$/.test(id);
const label=x=>typeof x==='string'&&x.trim().length>0;
const keys={tab:'Tab',back:'Shift+Tab',enter:'Enter',escape:'Escape',space:'Space'};
const allowed=new Set(['id','action','trigger','target','expect','contains','matchesDefault']);

export function checkFlow(steps){
  if(!Array.isArray(steps)||!steps.length||steps.length>12) throw Error('Use 1–12 flow steps');
  const ids=new Set();
  for(const s of steps){
    if(!validId(s?.id)||ids.has(s.id)||Object.keys(s).some(k=>!allowed.has(k))) throw Error('Invalid or duplicate flow step');
    ids.add(s.id);
    const click=s.action==='click';
    if(typeof s.action!=='string'||(!click&&!Object.hasOwn(keys,s.action))||
       (click?!label(s.trigger):s.trigger!==undefined)) throw Error('Click needs a trigger. Keyboard actions use current focus');
    if(!label(s.target)||!['visible','hidden','focused','text'].includes(s.expect)||
       (s.expect==='text'?!label(s.contains):s.contains!==undefined)) throw Error('Invalid flow assertion');
    if(s.matchesDefault!==undefined&&typeof s.matchesDefault!=='boolean') throw Error('Expected boolean matchesDefault');
  }
}

// Require an actual transition. For hidden, the target must exist and be visible first.
async function matches(target,step){
  const count=await target.count();
  if(count>1) throw Error('ambiguous');
  const visible=count===1&&await target.isVisible();
  if(step.expect==='hidden') return !visible;
  if(!visible) return false;
  if(step.expect==='focused') return target.evaluate(el=>el===el.ownerDocument.activeElement,undefined,{timeout:500});
  if(step.expect==='text') return (await target.innerText({timeout:500})).includes(step.contains);
  return true;
}

export async function playFlow(page,steps,width,dir,probe,messages){
  const frames=[];
  for(const step of steps){
    const target=page.locator(step.target);
    let failure=null,phase='precondition';
    try{
      if(await matches(target,step)) failure='already satisfied';
      else{
        phase='action';
        if(step.action==='click') await page.locator(step.trigger).click({timeout:2500});
        else await page.keyboard.press(keys[step.action]);
        phase='assertion';
        const until=Date.now()+2500;
        while(!await matches(target,step)){
          if(Date.now()>=until) throw Error('timeout');
          await page.waitForTimeout(40);
        }
      }
    }catch{failure=phase+' failed';}
    const file=width+'-step-'+step.id+'.png';
    const bytes=await page.screenshot({path:join(dir,file),animations:'disabled',caret:'hide'});
    const obs=await page.evaluate(probe);
    const pass=!failure&&!obs.overflow&&!messages.length;
    const definition=createHash('sha256').update(JSON.stringify([step.action,step.trigger,step.expect,step.target,step.contains])).digest('hex');
    frames.push({definition,id:step.id,action:step.action,expect:step.expect,pass,failure,file,
      matchesDefault:step.matchesDefault===true,sha256:createHash('sha256').update(bytes).digest('hex'),
      overflow:obs.overflow,consoleErrors:messages.length,issues:obs.issues,reducedMotion:obs.reducedMotion});
    if(!pass) break;
  }
  return frames;
}

export function flowEntries(screen,expected){
  if(expected===undefined&&screen.flow===undefined) return [];
  if(!Array.isArray(expected)||!expected.length||expected.length>12||!Array.isArray(screen.flow)||
     screen.flow.length!==expected.length||new Set(expected).size!==expected.length||screen.interaction)
    throw Error('Incomplete flow at width '+screen.width);
  return screen.flow.map((shot,i)=>{
    if(!validId(shot?.id)||!/^[a-f0-9]{64}$/.test(shot.definition)||shot.id!==expected[i]||shot.pass!==true||shot.failure||
      shot.overflow!==false||shot.consoleErrors!==0) throw Error('Failed or mismatched step '+expected[i]);
    return ['step-'+shot.id,shot];
  });
}

export function summary(data){
  if(!Array.isArray(data?.screens)||!data.screens.length) throw Error('Expected a capture manifest');
  const issues=new Map(),failures=[],widths=new Set();
  let frames=0;
  for(const screen of data.screens){
    const w=screen.width;
    if(!Number.isSafeInteger(w)||w<=0||widths.has(w)||!screen.captures?.default) throw Error('Invalid capture width or default frame');
    widths.add(w);
    const entries=Object.entries(screen.captures);
    if(screen.interaction) entries.push(['after',screen.interaction]);
    try{flowEntries(screen,data.flowIds);}catch(e){failures.push(w+' '+e.message);}
    for(const step of screen.flow??[]) entries.push(['step-'+step.id,step]);
    for(const [name,shot] of entries){
      frames++;
      const id=w+' '+name;
      if(shot.overflow!==false||shot.consoleErrors!==0||shot.pass===false||!shot.file)
        failures.push(id+' '+(shot.failure||'check overflow, console or capture'));
      for(const issue of shot.issues??[]){
        const kind=issue.kind;
        if(!issues.has(kind)) issues.set(kind,{kind,count:0,first:id});
        issues.get(kind).count++;
      }
    }
  }
  return {pass:failures.length===0,scope:'recorded observations only',frames,widths:[...widths],
    failures,advisories:[...issues.values()].sort((a,b)=>b.count-a.count)};
}
