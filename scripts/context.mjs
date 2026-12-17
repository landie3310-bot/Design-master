import { readFileSync } from 'node:fs';
import { graph, plan, matches, intent } from './planner.mjs';

const specialists = Object.entries(graph.specialists);
const owns = (object,key)=>Object.hasOwn(object,key);
const entry = (path)=>'sources/'+path.split('#')[0]+(/\.(md|py)$/.test(path.split('#')[0])?'':'/SKILL.md');

export function suggest(brief, ids) {
  const {words,excluded}=intent(brief);
  const hit=cue=>matches(words,cue);
  const gsap=ids.includes('R14') && ['gsap','greensock','гсап','scrolltrigger','splittext','morphsvg','drawsvg','motionpath'].some(hit);
  const scene=ids.includes('R32') && !matches(excluded,'three js') && !matches(excluded,'threejs');
  const speed=ids.includes('R34');
  const ranked=[];
  for(const [name,s] of specialists) {
    const family=name.split('-')[0];
    if (!(family==='gsap'?gsap:family==='threejs'?scene:speed)) continue;
    const score=s.cues.filter(c=>hit(c) || (/^[а-я]+$/i.test(c) && hit(c+'*'))).length;
    if (score) ranked.push({name,score,base:['gsap-core','threejs-fundamentals'].includes(name)});
  }
  return ranked.sort((a,b)=>a.base-b.base || b.score-a.score).map(x=>x.name);
}

// Keep the JSON planner stable for programmatic use. Compact output is a projection.
export function focus(brief, options={}) {
  const p=plan(brief,options);
  if(p.status!=='planned') return p;
  const ids=p.routes.map(r=>r.id);
  const active=ids.join('+');
  const lines=[
    active+' | '+p.mode+' | '+p.maturity+' | '+p.contract+' | '+p.policy,
    'Gates: '+(p.gates.join(', ')||'route checks')+' | fixes ≤'+p.limits.fixes,
  ];
  if(p.escalation) lines.push(p.escalation);
  for (const r of p.routes) {
    lines.push(r.id+' '+r.owner+(r.section?' #'+r.section:''));
    if(r.artifact!==r.name) lines.push('Output: '+r.artifact);
    if(r.id==='R33') lines.push('Run: node scripts/dm.mjs diff BASELINE CANDIDATE');
    for(const check of r.checks) lines.push('- '+check);
  }
  if(p.stages.length) lines.push(...p.stages.map(s=>s.id+' '+s.artifact+' → '+
    (s.id==='5'?ids[0]:s.owner.replace(/^sources\//,''))));
  for(const s of p.scopes??[]) lines.push('Scope: '+s.feature+' '+s.rule+' '+s.area);
  for(const m of p.migrations??[]) lines.push('Migrate: '+m.from+' → '+m.to);
  if(p.preserve) lines.push('Keep unchanged: '+p.preserve.join(', '));
  if(p.excluded) lines.push('Excluded: '+p.excluded);
  const picks=suggest(brief,ids);
  if(picks.length) lines.push('Optional, one at a time: '+picks.join(', '));
  if(p.otherMatches.length) lines.push('Other signals: '+p.otherMatches.join(', '));
  return lines.join('\n');
}

function resolveKey(key) {
  if(/^dm-(?:automotive|luxury|cinematic|portfolio|spatial|story|webgl|kinetic|brand|creative)$/.test(key))
    return 'orchestrator/specialists/'+key.slice(3)+'/SKILL.md';
  if(key==='static-state-pass') return entry(graph.stages[6].static.owner);
  const stage=key.match(/^stage([1-7])$/);
  if (stage) {
    if(stage[1]==='5') throw Error('Use the selected build route ID for stage 5');
    const s=graph.stages[stage[1]];
    return entry(s.owner_source+'/'+s.owner);
  }
  const refs={protocol:'orchestrator/protocol.md',stages:'orchestrator/stages-playbook.md',
    review:'orchestrator/review-and-council.md',modes:'orchestrator/decision-and-modes.md',
    guide:'orchestrator/field-guide.md'};
  if(owns(refs,key)) return refs[key];
  if(owns(graph.specialists,key)) return 'sources/'+graph.specialists[key].file;
  if(owns(graph.routes.R0.domain_skills,key)) return entry(graph.routes.R0.domain_skills[key]);
  const id=key.toUpperCase();
  if(id==='R0') return entry(graph.routes.R0.domain_skills.tweak);
  if(owns(graph.routes,id)) {
    const r=graph.routes[id];
    return entry(r.owner_source+'/'+r.owner);
  }
  throw Error('Expected route ID, R0 domain, specialist or protocol/stages/review/modes/guide');
}

export function sections(text) {
  // Flat heading spans make all lines addressable exactly once, including preambles.
  const lines=text.split('\n'), starts=[];
  let fence=null;
  for(let i=0;i<lines.length;i++) {
    const line=lines[i];
    if (fence) {
      if(fence.test(line)) fence=null;
      continue;
    }
    const block=line.match(/^ {0,3}([~]{3,}|[\x60]{3,})/);
    if(block) { fence=new RegExp('^ {0,3}'+block[1][0]+'{'+block[1].length+',}\\s*$'); continue; }
    const heading=line.match(/^ {0,3}#{1,6}\s+(.+)/);
    if(heading) starts.push({at:i,title:heading[1].trim()});
  }
  if(starts[0]?.at!==0) starts.unshift({at:0,title:'Preamble'});
  return starts.map(({at,title},i)=>({title,at:at+1,body:lines.slice(at,starts[i+1]?.at).join('\n')}));
}

export function read(key, selection, page='1') {
  const path=resolveKey(key);
  if (path.endsWith('.py')) return 'Catalog entry: '+path+' (see modes for usage)';
  const text=readFileSync(new URL('../'+path,import.meta.url),'utf8').replace(/\r\n/g,'\n');
  const parts=sections(text);
  if (!selection) return [path,...parts.map((p,i)=>(i+1)+' L'+p.at+' '+p.title)].join('\n');
  const chosen=parts[Number(selection)-1];
  if(selection!=='all' && (!/^[1-9]\d*$/.test(selection)||!chosen)) throw Error('Invalid section');
  const body=selection==='all'?text:chosen.body;
  const chars=Array.from(body), size=3200, pages=Math.max(1,Math.ceil(chars.length/size));
  const n=Number(page);
  if(!/^[1-9]\d*$/.test(page) || n>pages) throw Error('Invalid page');
  return path+' · '+selection+' · '+n+'/'+pages+'\n'+chars.slice((n-1)*size,n*size).join('');
}
