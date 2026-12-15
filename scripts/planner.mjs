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

// Track polarity across coordinated nouns, reset it at a new clause.
// Keep the rejected words for the handoff so omissions are visible.
export function intent(brief) {
  const tokens=brief.toLowerCase().normalize('NFC').replaceAll('ё','е')
    .replace(/\b(?:do not|don't|don't use|no need for)\b/g,'without')
    .replace(/\bnot just\b/g,'')
    .replace(/(?:не только|not only)\s+/g,'')
    .replace(/(?:не используй|не добавляй|не надо|не нужно)\s+/g,'без ')
    .replace(/([,;!?\n]|[.](?=\s|$))/g,' $1 ')
    .split(/\s+/).flatMap(t=>/^[,;!?\n.]$/.test(t)?[t]:normalize(t).split(' ')).filter(Boolean);
  const words=[], excluded=[];
  let negative=false,comma=false;
  for (const token of tokens) {
    if(token===','){comma=true;continue;}
    if(/^[;!?.]$/.test(token)){negative=false;comma=false;continue;}
    if(/^(без|не|нет|исключи|without|no|not|exclude|avoid|skip)$/.test(token)){
      negative=true;comma=false;continue;
    }
    const reset=/^(но|зато|а|с|со|используй|добавь|нужен|нужна|нужно|только|вместо|but|with|using|use|add|include|instead|only|plus)$/.test(token);
    if(reset || (comma && /^(сделай|создай|проверь|build|create|check|make)$/.test(token))) negative=false;
    comma=false;
    (negative?excluded:words).push(token);
  }
  return {words,excluded};
}

function primaryFor(candidates,words) {
  const build=candidates.find(id=>graph.routes[id].full_cycle);
  const first=candidates[0];
  if(!build || !['R34','R16','R4'].includes(first)) return first;
  const action=words.find(w=>/^(build|make|create|design|develop|audit|optimize|measure|fix|remove|сделай|создай|собери|разработай|улучши|проверь|замерь|исправь|убери|оптимизируй)$/.test(w));
  if(/^(build|make|create|design|develop|сделай|создай|собери|разработай)$/.test(action)) return build;
  if(action || first==='R4') return first;
  const start=id=>words.findIndex(w=>graph.routes[id].cues.some(c=>matches([w],c)));
  return start(build)>=0 && (start(first)<0 || start(build)<start(first)) ? build:first;
}

export function plan(brief, options = {}) {
  if (!brief?.trim()) throw Error('Provide a design brief');
  const maturity = options.maturity ?? 'unknown';
  if (!['greenfield','existing','ds-present','unknown'].includes(maturity)) throw Error('Invalid maturity');
  const {words,excluded}=intent(brief);
  const hits = new Map(entries.map(([id,r]) => [id, r.cues.filter(c => matches(words,c))]));
  const priority = graph.priority;
  const candidates = priority.filter(k => hits.get(k)?.length);
  const forced = options.route?.toUpperCase().split('+');
  if (forced && (forced.some(k => !Object.hasOwn(graph.routes,k)) || new Set(forced).size !== forced.length ||
      (forced.length > 1 && forced.includes('R0')))) throw Error('Invalid route selection');
  if (!forced && candidates.includes('R9') && candidates.includes('R10'))
    return {status:'triage', reason:'Split iOS and Android into independent plans', candidates};
  const primary = forced?.[0] ?? primaryFor(candidates,words);
  if (!primary) return {status:'triage', reason:'Identify the surface and user task', candidates};
  const companions=new Set(graph.routes[primary].compose_with ?? []);
  if(graph.routes[primary].full_cycle) for(const id of ['R32','R14','R16','R34','R4']) companions.add(id);
  if(primary==='R34') companions.delete('R1');
  const ids=forced ?? [primary,...[...companions].filter(k=>candidates.includes(k))];
  if (ids.includes('R9') && ids.includes('R10')) throw Error('Use separate platform plans');
  const root = graph.routes[primary];
  const readonly = ids.includes('R3') || options.domain === 'review_only' || ['no edits','review only','ничего не меняй','без правок','без изменений','не меняй','do not edit',"don't edit"].some(c=>matches(normalize(brief).split(' '),c));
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
  if (ids.includes('R34')) gates.push('performance');
  if (primary==='R0' && domain==='motion_only') gates.push('reduced-motion');
  if (ids.includes('R8') || (primary==='R0' && domain==='charts_only')) gates.push('chart');
  if (ids.includes('R11') || (primary==='R0' && domain==='tokens_only')) gates.push('tokens');
  if (ids.some(id=>['R14','R20','R32'].includes(id)) || full) gates.push('reduced-motion');
  if (direction) gates.push('difference');
  return {
    status:'planned', version:graph.orchestrator_version, routes,
    ...(excluded.length ? {excluded:excluded.join(' ')} : {}),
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
