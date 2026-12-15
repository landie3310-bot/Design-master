import { readFileSync } from 'node:fs';

export const graph = JSON.parse(readFileSync(new URL('../graph.json', import.meta.url), 'utf8'));
const entries = Object.entries(graph.routes);
export const normalize = s => s.toLowerCase().normalize('NFC').replaceAll('ё', 'е')
  .replace(/[^\p{L}\d*]+/gu, ' ').trim();

export function matches(words, cue) {
  const pattern = normalize(cue).split(' ');
  return words.some((_, i) => pattern.every((part, j) =>
    part.endsWith('*') ? words[i+j]?.startsWith(part.slice(0,-1)) : words[i+j] === part));
}

export function plan(brief, options = {}) {
  if (!brief?.trim()) throw Error('Provide a design brief');
  const maturity = options.maturity ?? 'unknown';
  if (!['greenfield','existing','ds-present','unknown'].includes(maturity)) throw Error('Invalid maturity');
  const words = normalize(brief).split(' ');
  const hits = new Map(entries.map(([id,r]) => [id, r.cues.filter(c => matches(words,c))]));
  const priority = graph.priority;
  const candidates = priority.filter(k => hits.get(k)?.length);
  const forced = options.route?.toUpperCase().split('+');
  if (forced && (forced.some(k => !Object.hasOwn(graph.routes,k)) || new Set(forced).size !== forced.length ||
      (forced.length > 1 && forced.includes('R0')))) throw Error('Invalid route selection');
  if (!forced && candidates.includes('R9') && candidates.includes('R10'))
    return {status:'triage', reason:'Split iOS and Android into independent plans', candidates};
  const primary = forced?.[0] ?? candidates[0];
  if (!primary) return {status:'triage', reason:'Identify the surface and user task', candidates};
  const ids = forced ?? [primary,...(graph.routes[primary].compose_with ?? []).filter(k=>candidates.includes(k)).slice(0,2)];
  if (ids.includes('R9') && ids.includes('R10')) throw Error('Use separate platform plans');
  const root = graph.routes[primary];
  const readonly = ids.includes('R3') || options.domain === 'review_only' || ['no edits','review only','ничего не меняй','без правок'].some(c=>matches(words,c));
  const direction = ids.some(id=>graph.routes[id].kind==='direction');
  const full = root.full_cycle && !readonly && !direction;
  const domain = options.domain ?? 'tweak';
  if (options.domain && primary !== 'R0') throw Error('Domain requires R0');
  if (primary === 'R0' && !Object.hasOwn(root.domain_skills,domain)) throw Error('Unknown R0 domain');
  const routes = ids.map(id => {
    const r = graph.routes[id];
    let path = id === 'R0' ? r.domain_skills[domain] : r.owner_source + '/' + r.owner;
    const [file, section] = path.split('#');
    return {id, name:r.name, matched:hits.get(id),
      owner:'sources/' + file + (/\.(md|py)$/.test(file) ? '' : '/SKILL.md'),
      ...(section ? {section} : {}), checks:r.checks, artifact:r.artifact ?? r.name};
  });
  const gates = [];
  if (full && root.direction_deal) gates.push('direction');
  if (full) gates.push('browser');
  if (ids.includes('R34') || candidates.includes('R34')) gates.push('performance');
  if (primary==='R0' && domain==='motion_only') gates.push('reduced-motion');
  if (ids.includes('R8') || (primary==='R0' && domain==='charts_only')) gates.push('chart');
  if (ids.includes('R11') || (primary==='R0' && domain==='tokens_only')) gates.push('tokens');
  if (ids.some(id=>['R14','R20','R32'].includes(id)) || full) gates.push('reduced-motion');
  if (direction) gates.push('difference');
  return {
    status:'planned', version:graph.orchestrator_version, routes,
    otherMatches:candidates.filter(k=>!ids.includes(k)), maturity,
    mode:readonly ? 'review' : direction ? 'explore' : 'execute',
    policy:readonly ? 'No file edits' : direction ? 'Concepts only' :
      maturity==='ds-present' ? 'Reuse tokens and document gaps' : 'Inspect project conventions',
    contract:primary==='R0' ? 'minimal' : 'full',
    stages:full ? Object.entries(graph.stages).map(([id,s])=>({
      id, artifact:s.artifact, owner:id==='5' ? routes[0].owner : 'sources/'+s.owner_source+'/'+s.owner
    })) : [],
    gates, limits:{files:graph.rules.max_files_per_stage, concurrent:primary==='R0'?1:graph.rules.max_concurrent_skills_per_stage,
      fixes:primary==='R0'?1:graph.rules.verification_max_fix_rounds_per_stage}
  };
}

export function find(query) {
  const terms = normalize(query).split(' ').filter(Boolean);
  if (!terms.length) throw Error('Provide search terms');
  return entries.flatMap(([id,r]) => {
    const fields = [id,r.name,...r.cues,...r.checks,r.owner_source ?? '',r.owner,...(r.support ?? [])].map(normalize);
    const scores = terms.map(term=>Math.max(...fields.map(f=>f===term?5:f.split(' ').includes(term)?3:f.includes(term)?1:0)));
    return scores.every(Boolean) ? [{id,name:r.name,score:scores.reduce((a,b)=>a+b,0)}] : [];
  }).sort((a,b)=>b.score-a.score);
}
