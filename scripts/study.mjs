import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { randomUUID, randomInt, createHash } from 'node:crypto';
import { graph } from './planner.mjs';

export const briefs=JSON.parse(readFileSync(new URL('../examples/study-50.json',import.meta.url)));
export const weights={visual:25,fit:20,originality:15,function:15,responsive:10,speed:5,access:5,code:5};
const variants=['control','3.9.0',graph.orchestrator_version];
const avg=a=>a.reduce((s,n)=>s+n,0)/a.length;
const valid=x=>Number.isSafeInteger(x)&&x>=0;
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const read=path=>JSON.parse(readFileSync(path,'utf8'));
const write=(path,data)=>writeFileSync(path,JSON.stringify(data,null,2)+'\n',{flag:'wx',mode:0o600});

export function schedule(n=50,repeats=3){
  if(!Number.isInteger(n)||n<2||n>briefs.length||!Number.isInteger(repeats)||repeats<1||repeats>10)
    throw Error('Expected 2–50 briefs and 1–10 repetitions');
  const tasks=[];
  for(let i=0;i<n;i++) for(let repeat=1;repeat<=repeats;repeat++){
    const order=variants.slice();
    while(order.length) tasks.push({id:randomUUID(),brief:i+1,repeat,variant:order.splice(randomInt(order.length),1)[0]});
  }
  return {version:graph.orchestrator_version,n,repeats,bank:digest(briefs),tasks};
}

export function prepare(dir,n,repeats){
  const job=schedule(n,repeats);
  mkdirSync(dir);
  const blind=join(dir,'blind'),privateDir=join(dir,'private');
  mkdirSync(blind);mkdirSync(privateDir,{mode:0o700});
  write(join(privateDir,'key.json'),job);
  write(join(privateDir,'usage.json'),job.tasks.map(({id})=>({id,model:null,settings:null,turns:[],elapsedMs:null,fixes:null})));
  write(join(blind,'ratings.json'),job.tasks.map(({id,brief})=>({id,brief:briefs[brief-1],
    ratings:Object.fromEntries(Object.keys(weights).map(k=>[k,null]))})).sort((a,b)=>a.id.localeCompare(b.id)));
  return {tasks:job.tasks.length,status:'awaiting independent runs and ratings'};
}

// Resample whole prompts so correlated repeats are kept together.
function interval(deltas){
  let seed=127;
  const draws=Array.from({length:2000},()=>avg(deltas.map(()=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return deltas[Math.floor(seed/4294967296*deltas.length)];
  }))).sort((a,b)=>a-b);
  return {mean:avg(deltas),bootstrap95:[draws[49],draws[1949]]};
}
function index(rows,n){
  if(!Array.isArray(rows)||rows.length!==n) throw Error('Incomplete study');
  const map=new Map(rows.map(r=>[r.id,r]));
  if(map.size!==n) throw Error('Duplicate observation');
  return map;
}

export function analyze(job,usage,ratings){
  const {n,repeats,tasks}=job;
  if(!Number.isInteger(n)||n<2||n>briefs.length||!Number.isInteger(repeats)||repeats<1||repeats>10||
    job.version!==graph.orchestrator_version||job.bank!==digest(briefs)) throw Error('Study revision or dimensions changed');
  const count=n*repeats*variants.length;
  const stats=index(usage,count),scores=index(ratings,count);
  index(tasks,count);
  const seen=new Set(),groups=new Map();
  for(const {id,brief,repeat,variant} of tasks){
    const u=stats.get(id),s=scores.get(id),key=[brief,repeat,variant].join('/');
    if(!valid(brief)||!brief||brief>n||!valid(repeat)||!repeat||repeat>repeats||!variants.includes(variant)||
      seen.has(key)||s?.brief!==briefs[brief-1]) throw Error('Invalid paired assignment');
    seen.add(key);
    if(!u||typeof u.model!=='string'||!u.model.trim()||typeof u.settings!=='string'||!u.settings.trim()||
       u.model!==usage[0].model||u.settings!==usage[0].settings||!valid(u.elapsedMs)||!u.elapsedMs||!valid(u.fixes)||
       !Array.isArray(u.turns)||!u.turns.length||u.turns.some(t=>!valid(t?.inputTokens)||!valid(t.outputTokens)))
      throw Error('Need matching model/settings, usage, time and fixes');
    const total=k=>u.turns.reduce((sum,t)=>sum+t[k],0);
    if(!total('inputTokens')||!total('outputTokens')) throw Error('Empty usage');
    let quality=0;
    for(const [k,w] of Object.entries(weights)){
      const v=s.ratings?.[k];
      if(!valid(v)||v<1||v>5) throw Error('Rate all dimensions 1–5');
      quality+=w*v/100;
    }
    const group=variant+'/'+brief;
    if(!groups.has(group)) groups.set(group,[]);
    groups.get(group).push({quality,tokens:total('inputTokens')+total('outputTokens'),elapsedMs:u.elapsedMs,fixes:u.fixes});
  }
  const metrics=['quality','tokens','elapsedMs','fixes'];
  const series=(v,k)=>Array.from({length:n},(_,i)=>avg(groups.get(v+'/'+(i+1)).map(r=>r[k])));
  const table=(vs,fn)=>Object.fromEntries(vs.map(v=>[v,Object.fromEntries(metrics.map(k=>[k,fn(v,k)]))]));
  return {count,model:usage[0].model,n,repeats,means:table(variants,(v,k)=>avg(series(v,k))),
    candidateMinus:table(variants.slice(0,2),(v,k)=>{
      const base=series(v,k);return interval(series(variants[2],k).map((value,i)=>value-base[i]));
    })};
}

export function scoreDir(dir){
  return analyze(read(join(dir,'private/key.json')),read(join(dir,'private/usage.json')),read(join(dir,'blind/ratings.json')));
}
