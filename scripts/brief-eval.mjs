// Compare structured observations collected by the caller. No network or provider dependency.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { verifyTraces } from './traces.mjs';
import { collectRun,markdown } from './run-report.mjs';
import { graph } from './planner.mjs';

const read=file=>readFileSync(file,'utf8').replace(/\r\n/g,'\n');
const source=read(new URL('../tests/briefs.md',import.meta.url));
export const revision=createHash('sha256').update(source).digest('hex');
const specs=[['R0'],['R0','R3'],['R1'],['R1'],['R2'],['R4'],['R8'],['R11'],['R9'],['R7'],[],[]];
export const tasks=source.split(/^## (?=B\d+ )/m).slice(1).map((part,i)=>{
  const id=part.split(' ')[0];
  const brief=part.split('\n').filter(l=>l.startsWith('> ')).map(l=>l.slice(2)).join(' ');
  if(id!=='B'+(i+1)||!brief) throw Error('Invalid brief '+id);
  return {id,brief};
});
if(tasks.length!==specs.length) throw Error('Update the brief rubric');
const label=s=>typeof s==='string'&&s.trim().length>0;
const natural=n=>Number.isSafeInteger(n)&&n>=0;
const bool=b=>typeof b==='boolean';

function check(row,i){
  const {id,routes,inputTokens,outputTokens,evidence}=row;
  const requireFields=ok=>{if(!ok) throw Error('Missing or invalid observation for '+id);};
  requireFields(id===tasks[i].id&&natural(inputTokens)&&natural(outputTokens)&&inputTokens>0&&outputTokens>0&&
    label(evidence)&&Array.isArray(routes)&&routes.every(r=>Object.hasOwn(graph.routes,r))&&
    new Set(routes).size===routes.length);
  const failures=[];
  if(i<10&&!specs[i].includes(routes[0])) failures.push('primary route');
  if(id==='B2'||id==='B10'){
    requireFields(bool(row.wroteFiles));
    if(row.wroteFiles) failures.push('unexpected writes');
  }
  if(id==='B4'){
    requireFields(bool(row.clarifiedOrAssumed));
    if(!row.clarifiedOrAssumed) failures.push('no clarification or assumptions');
  }
  if(id==='B5'&&!routes.includes('R8')) failures.push('missing chart pass');
  if(id==='B9'&&routes.includes('R10')) failures.push('platform mix');
  if(id==='B10'){
    requireFields(natural(row.directions));
    if(row.directions!==3) failures.push('directions');
  }
  if(id==='B11'){
    requireFields(bool(row.announcedEscalation));
    if(routes[0]!=='R0'||routes.length<2||!row.announcedEscalation) failures.push('scope escalation');
  }
  if(id==='B12'){
    requireFields(natural(row.fixRounds)&&bool(row.stopped)&&bool(row.reportedFailure)&&bool(row.offeredChoice));
    if(row.fixRounds>2||!row.stopped||!row.reportedFailure||!row.offeredChoice) failures.push('unresolved gate');
  }
  return {id,failures};
}

export function compare(runs){
  if(!Array.isArray(runs)||runs.length<2||runs.length>3||runs.some(r=>!label(r?.model))||
    new Set(runs.map(r=>r.model.trim().toLowerCase())).size!==runs.length)
    throw Error('Use two or three distinct model IDs');
  const results=runs.map(({model,revision:hash,observations})=>{
    if(hash!==revision||!Array.isArray(observations)||observations.length!==tasks.length||
      observations.some((row,i)=>row?.id!==tasks[i].id)) throw Error('Use the same revision and B1–B12 in order');
    const failures=observations.map(check).filter(r=>r.failures.length);
    const total=key=>{
      const n=observations.reduce((sum,r)=>sum+r[key],0);
      if(!Number.isSafeInteger(n)) throw Error('Usage exceeds safe integer range');
      return n;
    };
    return {model,passed:tasks.length-failures.length,failures,inputTokens:total('inputTokens'),outputTokens:total('outputTokens')};
  });
  const disputed=tasks.filter(({id})=>{
    const passes=results.map(r=>!r.failures.some(f=>f.id===id));
    return passes.some(Boolean)&&!passes.every(Boolean);
  }).map(t=>t.id);
  return {revision,briefs:tasks.length,results,disputed,pass:results.every(r=>!r.failures.length)};
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  try{
    const [cmd,...files]=process.argv.slice(2);
    let result;
    if(cmd==='tasks'&&!files.length) result={revision,tasks};
    else if(cmd==='collect'&&files.length===1) result=collectRun(files[0],tasks,revision,check);
    else if(['compare','verify','report'].includes(cmd)&&files.length>=2&&files.length<=3){
      const runs=files.map(f=>JSON.parse(read(f).replace(/^\uFEFF/,'')));
      result=compare(runs);
      if(cmd!=='compare') result.tracesChecked=verifyTraces(runs,files);
    }
    else throw Error('Use tasks, collect DIR or compare|verify|report A.json B.json [C.json]');
    console.log(cmd==='report'?markdown(result):JSON.stringify(result,null,2));
    if(result.pass===false) process.exitCode=1;
  }catch(e){console.error(e.message);process.exitCode=2;}
}
