import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync, lstatSync, realpathSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { graph, plan } from './planner.mjs';
import { focus } from './context.mjs';
import { readPage } from './mcp.mjs';

const hash=x=>createHash('sha256').update(x).digest('hex');
const fields=['direction','palette','type','signature','protect','reject','component','decision'];
const line=x=>typeof x==='string' && x.trim() && x.length<=500 && !/[\u0000-\u001f]/.test(x);
export function memory(root,action,key,value){
  const dir=join(realpathSync(root),'.design-master');
  if(!['save','show','history'].includes(action)) throw Error('Expected save, show or history');
  if(action==='save'){
    if(!fields.includes(key)||!line(value)) throw Error('Use a supported field and 1–500 characters');
    mkdirSync(dir,{recursive:true,mode:0o700});
  }
  const stat=lstatSync(dir,{throwIfNoEntry:false});
  if(!stat) return {};
  if(!stat.isDirectory()) throw Error('Expected a local project directory');
  const file=join(dir,'decisions.jsonl');
  const info=lstatSync(file,{throwIfNoEntry:false});
  if(info&&(!info.isFile()||info.nlink!==1||info.size>1024*1024)) throw Error('Invalid memory file');
  const rows=info?readFileSync(file,'utf8').trim().split('\n').filter(Boolean).map(s=>JSON.parse(s)):[];
  if(rows.some(r=>!fields.includes(r?.key)||!line(r.value))) throw Error('Invalid memory row');
  if(action==='save'){
    const row={key,value,at:new Date().toISOString()};
    const body=JSON.stringify(row)+'\n';
    if((info?.size||0)+Buffer.byteLength(body)>1024*1024) throw Error('Archive history first');
    writeFileSync(file,body,{flag:'a',mode:0o600});
    return {saved:key};
  }
  if(action==='history') return rows.filter(r=>!key||r.key===key);
  const out={};
  for(const {key:k,value:v} of rows){
    if(key&&k!==key) continue;
    if(['component','reject','protect'].includes(k)) out[k]=[...new Set([...(out[k]||[]),v])];
    else out[k]=v;
  }
  return out;
}

// A receipt is only valid for a page the caller still has in this session.
export function packet({pages,known=[],bytes=4096}){
  if(!Array.isArray(pages)||!pages.length||pages.length>5||!Array.isArray(known)||
     !known.every(h=>typeof h==='string'&&/^[a-f0-9]{24}$/.test(h))||
     !Number.isInteger(bytes)||bytes<128||bytes>65536) throw Error('Expected 1–5 pages and a byte budget of 128–65536');
  const seen=new Set(known),chunks=[],pending=[],retained=[];
  let used=0;
  for(const {key,section,page=1} of pages){
    if(!line(key)||![page,section??1].every(n=>Number.isSafeInteger(n)&&n>0&&n<=99999)) throw Error('Bad page');
    const text=readPage({key,section,page});
    const id=text.slice(6,30),size=Buffer.byteLength(text);
    if(seen.has(id)){retained.push(id);continue;}
    if(used+size>bytes){pending.push({key,section,page,size});continue;}
    chunks.push(text);seen.add(id);used+=size;
  }
  return {used,retained,pending,chunks,complete:!pending.length};
}

export function dispatch(brief){
  const p=plan(brief);
  if(p.status!=='planned') return p;
  const ids=p.routes.map(r=>r.id);
  const phases=['R32','R14','R16','R34','R4','R33'];
  const sequence=[ids[0],...ids.slice(1).sort((a,b)=>(phases.indexOf(a)+1)-(phases.indexOf(b)+1))];
  const budget=ids[0]==='R0'?2048:p.stages.length?8192:4096;
  return {mode:p.mode,policy:p.policy,sequence,referenceBytes:budget,gates:p.gates,
    preserve:p.preserve,excluded:p.excluded,scopes:p.scopes,migrations:p.migrations,
    otherMatches:p.otherMatches,readOneAtATime:true};
}

export function baseline(cases,core){
  const briefs=cases.flatMap(([,a,b])=>[a,b]);
  const answers=briefs.map(b=>focus(b));
  const size=Buffer.byteLength(core);
  return {version:graph.orchestrator_version,n:briefs.length,coreBytes:size,
    meanBytes:size+answers.reduce((s,x)=>s+Buffer.byteLength(x),0)/answers.length,
    digest:hash(JSON.stringify(answers)),answers};
}
