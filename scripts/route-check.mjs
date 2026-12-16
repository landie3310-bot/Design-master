// Reject ambiguous exact matches before relying on priority order.
import { normalize } from './planner.mjs';

export function checkRoutes(graph,fixtures){
  const issues=[],seen=new Map(),covered=new Set();
  for(const [id,r] of Object.entries(graph.routes)){
    if(!/^R(?:0|[1-9]\d*)$/.test(id)) issues.push('Invalid route ID '+id);
    for(const cue of r.cues){
      const key=normalize(cue);
      if(!key||key==='*') issues.push('Empty cue '+id);
      if(seen.has(key)&&seen.get(key)!==id) issues.push('Shared cue '+key+' in '+seen.get(key)+' and '+id);
      seen.set(key,id);
    }
    const links=r.compose_with??[];
    if(!Array.isArray(links)||new Set(links).size!==links.length||
       links.some(k=>k===id||!Object.hasOwn(graph.routes,k))) issues.push('Invalid companions '+id);
  }
  for(const [id,en,ru] of fixtures){
    if(covered.has(id)||!Object.hasOwn(graph.routes,id)||typeof en!=='string'||typeof ru!=='string'||
      !en.trim()||!ru.trim()||en.trim()===ru.trim()) issues.push('Invalid bilingual fixture '+id);
    covered.add(id);
  }
  for(const id of Object.keys(graph.routes)) if(!covered.has(id)) issues.push('Missing fixture '+id);
  return issues;
}
