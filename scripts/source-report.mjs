// Compare public branch tips with pinned commits. No downloads of upstream code.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const sha=s=>typeof s==='string'&&/^[a-f0-9]{40}$/.test(s);
export function pins(table,lock){
  const found=new Set();
  const result=[];
  for(const line of table.split(/\r?\n/)){
    if(!/^\| \d+ \|/.test(line)) continue;
    const [,slug,repo,branch,commit]=line.match(/^\| \d+ \| \x60([\w.-]+)\x60 \| .*?\(https:\/\/github\.com\/([\w.-]+\/[\w.-]+)\) \| \x60([\w.-]+)\x60 \| \x60([0-9a-f]{40})\x60/)??[];
    if(!slug||found.has(slug)||lock[slug]?.repo!==repo||lock[slug]?.commit!==commit||
       [branch,...repo.split('/')].some(x=>x==='.'||x==='..')) throw Error('Invalid or duplicate pin '+slug);
    found.add(slug);
    result.push({slug,repo,branch,commit});
  }
  if(!result.length||Object.keys(lock).some(s=>!found.has(s))) throw Error('Incomplete source inventory');
  return result;
}

export async function inspectPin(pin,request=fetch,token=''){
  const {slug,repo,branch,commit}=pin;
  const row={slug,repo,branch,commit};
  try{
    const headers={'User-Agent':'design-master-source-report',Accept:'application/vnd.github+json'};
    if(token) headers.Authorization='Bearer '+token;
    const res=await request('https://api.github.com/repos/'+repo+'/branches/'+encodeURIComponent(branch),
      {headers,redirect:'error',signal:AbortSignal.timeout(6000)});
    if(!res.ok) return {...row,status:'unknown',http:res.status};
    const tip=(await res.json()).commit;
    const head=tip?.sha;
    const date=Date.parse(tip?.commit?.committer?.date);
    if(Number.isFinite(date)) row.headDate=new Date(date).toISOString();
    if(!sha(head)) throw Error();
    if(head===commit) return {...row,status:'same'};
    return {...row,status:'review',head,compare:'https://github.com/'+repo+'/compare/'+commit+'...'+head};
  }catch{return {...row,status:'unknown'};}
}

export async function metadata(repo,request=fetch,token=''){
  if(!/^[a-z0-9_-][a-z0-9_.-]*\/[a-z0-9_.-]+$/i.test(repo)||repo.endsWith('/..')||repo.endsWith('/.')) return null;
  try{
    const headers={'User-Agent':'design-master-source-report'};
    if(token) headers.Authorization='Bearer '+token;
    const r=await request('https://api.github.com/repos/'+repo,{headers,redirect:'error',signal:AbortSignal.timeout(6000)});
    if(!r.ok) return null;
    const {stargazers_count:stars,archived}=await r.json();
    if(!Number.isSafeInteger(stars)||stars<0||typeof archived!=='boolean') return null;
    return {stars,archived};
  }catch{return null;}
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
  const list=pins(read('SOURCES.lock.md'),JSON.parse(read('sources.lock.json')));
  const rows=[];
  for(let i=0;i<list.length;i+=3){
    rows.push(...await Promise.all(list.slice(i,i+3).map(p=>inspectPin(p,fetch,process.env.DM_SOURCE_TOKEN))));
  }
  if(process.argv.includes('--metadata')){
    for(const row of rows) row.repository=await metadata(row.repo,fetch,process.env.DM_SOURCE_TOKEN);
  }
  const totals=Object.fromEntries(['same','review','unknown'].map(s=>[s,rows.filter(r=>r.status===s).length]));
  console.log(JSON.stringify({checkedAt:new Date().toISOString(),totals,rows},null,2));
  if(totals.unknown) process.exitCode=1;
}
