import { readFileSync, writeFileSync, realpathSync, renameSync, lstatSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { dispatch, memory } from './studio.mjs';
import { read } from './context.mjs';
import { inspect } from './diagnostics.mjs';
import { graph,normalize } from './planner.mjs';

export const groups={lab:['compose','calibrate','retrieve','usage','snapshot','restore','archive','drift'],
  pixels:['critique','compare','duplicates','board','crop'],
  systems:['system','components','breaking','stories','audit','resources','optimize'],
  stress:['consistency','stress','repair','trace','report'],
  adapters:['discover','invoke','profiles','connect','tools']};
export async function lab(action,input={}){
  if(action==='list')return groups;
  const name=Object.keys(groups).find(k=>groups[k].includes(action));
  if(!name||!input||typeof input!=='object'||Array.isArray(input))throw Error('Use lab list and a JSON object');
  if(name==='lab')return ({compose,calibrate,retrieve,usage,snapshot,restore,archive,drift})[action](input);
  return (await import('./'+name+'.mjs'))[action](input);
}
const hash=x=>createHash('sha256').update(x).digest('hex');
const terms=x=>new Set(normalize(x).split(' ').filter(k=>k.length>1));
const concepts=[
  [/one[- ]pager|lead generation page|промостраниц[а-я]*|одностраничник[а-я]*/giu,'landing'],
  [/reporting console|панел[ьи] (?:управления|аналитики)/giu,'dashboard'],
  [/shopping basket|оплат[аыу] заказа/giu,'checkout'],
  [/screen reader|экранн[а-я]+ диктор[а-я]*/giu,'accessibility'],
  [/тр[её]хмерн[а-я]*|three[- ]dimensional/giu,'3d'],
  [/анимаш[а-я]*|gsaap|джисап/giu,'gsap'],
  [/без использования|исключая|за исключением/giu,'без'],
  [/but not|except for|excluding/giu,'without']
];
const enrich=s=>concepts.reduce((x,[re,v])=>x.replace(re,v),s);
function band(p){return !p.sequence?'unknown':p.otherMatches.length?'competing':p.sequence.length>1?'multiple':'single';}
function calibrate({observations}){
  if(!Array.isArray(observations)||!observations.length)throw Error('Include labeled observations');
  const bins={},seen=new Set();
  for(const {brief,expected} of observations){
    if(!Object.hasOwn(graph.routes,expected)||seen.has(normalize(brief))) throw Error('Unknown label or duplicate');
    seen.add(normalize(brief));
    const p=dispatch(enrich(brief));
    const row=bins[band(p)]??={n:0,hits:0};
    row.n++;row.hits+=Number(p.sequence?.[0]===expected);
    row.empirical=row.hits/row.n;
  }
  return bins;
}
function compose({brief,project,previous=[],observations}){
  if(typeof brief!=='string'||!brief.trim()||brief.length>6000)throw Error('Provide a brief');
  const base=dispatch(enrich(brief)),passive=['plan','review'].includes(base.mode);
  const stack=project?inspect(project):null;
  const calibration=observations?calibrate({observations}):{};
  const parts=brief.split(/\s*(?:\n+|;|\bseparately\b|отдельно[: ]+)\s*/iu).map(s=>s.trim()).filter(Boolean);
  if(!parts.length)throw Error('Empty request');
  const tasks=parts.map(part=>{
    const p=dispatch(enrich(part)),confidence=calibration[band(p)];
    return {...p,...(passive?{mode:base.mode,policy:'No file edits'}:{}),band:band(p),
      confidence:confidence?.n>=10?confidence:null,
      reuse:stack?Object.keys(stack.declared).filter(k=>!['three','gsap'].includes(k)||
        p.sequence?.includes(k==='three'?'R32':'R14')):[]};
  });
  const sequence=[...new Set(tasks.flatMap(t=>t.sequence??[]))];
  const blocked=tasks.some(t=>!t.sequence)||base.conflicts?.length>0;
  return {tasks,sequence,removed:previous.filter(k=>!sequence.includes(k)),added:sequence.filter(k=>!previous.includes(k)),
    status:blocked?'triage':'planned',policy:passive||blocked?'No file edits':'Respect each task mode',conflicts:base.conflicts};
}
function retrieve({query,keys,bytes=4096,known=[]}){
  if(!query?.trim()||!Array.isArray(keys)||!keys.length||keys.length>5||!Number.isInteger(bytes)||bytes<128||bytes>65536)throw Error('Use 1–5 keys and 128–65536 bytes');
  const q=terms(enrich(query)),index=new Map(),items=new Map(),retained=new Set(known);
  for(const key of new Set(keys)){
    const labels=read(key).split('\n').slice(1);
    for(const [i,title] of labels.entries()){
      const section=String(i+1),first=read(key,section);
      const n=Number(first.split('\n')[0].match(/1\/(\d+)$/)?.[1]??1);
      for(let page=1;page<=n;page++){
        const body=(page===1?first:read(key,section,String(page))).split('\n').slice(1).join('\n');
        const id=hash(body.trim()).slice(0,24);
        if(items.has(id))continue;
        items.set(id,{key,section,page,id,title,body,score:0});
        for(const word of terms(enrich(title+' '+body))){
          if(!index.has(word))index.set(word,[]);
          index.get(word).push(id);
        }
      }
    }
  }
  for(const word of q) for(const id of index.get(word)??[]){
    const item=items.get(id);
    item.score+=(terms(item.title).has(word)?3:1)*Math.log(1+items.size/index.get(word).length);
  }
  let used=0;
  const pages=[],pending=[];
  for(const {body,score,...meta} of [...items.values()].sort((a,b)=>b.score-a.score)){
    if(!score||retained.has(meta.id))continue;
    const size=Buffer.byteLength(body);
    if(used+size<=bytes){pages.push({...meta,body});used+=size;}
    else pending.push({...meta,size});
  }
  return {used,pages,remaining:pending.length,next:pending.slice(0,3),requiresPrerequisiteReview:true};
}
function usage({turns,limit,imageLimit,previous=[]}){
  if(!Array.isArray(turns)||!turns.length||![limit,imageLimit].every(n=>Number.isSafeInteger(n)&&n>=0))throw Error('Specify measured turns and token budgets');
  const sum=k=>turns.reduce((total,row)=>{
    if(!Number.isSafeInteger(row[k])||row[k]<0)throw Error('Missing or invalid '+k);
    return total+row[k];
  },0);
  const input=sum('inputTokens'),output=sum('outputTokens'),images=sum('imageTokens');
  if(turns.some(t=>t.imageTokens>t.inputTokens))throw Error('Image tokens must already be in input');
  const ids=turns.map(t=>hash(JSON.stringify(t)).slice(0,24));
  return {input,output,images,total:input+output,remaining:limit-input-output,imageRemaining:imageLimit-images,
    changed:ids.flatMap((id,i)=>previous[i]===id?[]:[{i,id}]),turns:ids.length};
}
function profile(root){
  const dir=join(realpathSync(root),'.design-master');
  const rows=memory(root,'history');
  const files={};
  for(const path of ['DESIGN.md','package.json','tokens.json']){
    const file=join(root,path);
    files[path]=lstatSync(file,{throwIfNoEntry:false})?.isFile()?hash(readFileSync(file)):null;
  }
  return {dir,files,rows:Array.isArray(rows)?rows:[]};
}
function snapshot({root,out}){
  const {files,rows}=profile(root),data={schema:1,files,rows};
  writeFileSync(out,JSON.stringify({...data,digest:hash(JSON.stringify(data))},null,2),{flag:'wx',mode:0o600});
  return {out,records:rows.length};
}
function load(file){
  const {digest,...data}=JSON.parse(readFileSync(file,'utf8'));
  if(data.schema!==1||!Array.isArray(data.rows)||digest!==hash(JSON.stringify(data)))throw Error('Invalid snapshot');
  return data;
}
function drift({root,file}){
  const previous=load(file),now=profile(root);
  return {changed:Object.keys(now.files).filter(k=>previous.files[k]!==now.files[k]),historyChanged:JSON.stringify(now.rows)!==JSON.stringify(previous.rows)};
}
function archive({root,out}){
  const {dir,rows}=profile(root);
  if(!rows.length)throw Error('No memory');
  const stats=snapshot({root,out});
  const file=join(dir,'decisions.jsonl');
  renameSync(file,file+'.archive-'+hash(JSON.stringify(rows)).slice(0,12)+'-'+Date.now());
  return stats;
}
function restore({root,file}){
  const {dir}=profile(root),data=load(file);
  const text=data.rows.map(r=>{
    if(!['direction','palette','type','signature','protect','reject','component','decision'].includes(r.key)||
       typeof r.value!=='string'||!r.value.trim()||r.value.length>500||/[\u0000-\u001f]/.test(r.value))throw Error('Invalid decision');
    return JSON.stringify(r);
  }).join('\n')+'\n';
  if(Buffer.byteLength(text)>1048576||!data.rows.length)throw Error('Invalid history size');
  mkdirSync(dir,{recursive:true,mode:0o700});
  writeFileSync(join(dir,'decisions.jsonl'),text,{flag:'wx',mode:0o600});
  return {restored:data.rows.length};
}
