import { readFileSync } from 'node:fs';

import { parseScope, conflicts } from './scope.mjs';

export const graph = JSON.parse(readFileSync(new URL('../graph.json', import.meta.url), 'utf8'));
const entries = Object.entries(graph.routes);
export const normalize = s => s.toLowerCase().normalize('NFC').replaceAll('ё', 'е')
  .replace(/[^\p{L}\d*]+/gu, ' ').trim();

export function matches(words, cue) {
  const pattern = normalize(cue).split(' ');
  return words.some((_, i) => pattern.every((part, j) =>
    part.endsWith('*') ? words[i+j]?.startsWith(part.slice(0,-1)) : words[i+j] === part));
}

// Separate the action boundary from technology exclusions. A protected object
// (logo, brand guide, etc.) is a constraint, not a ban on the entire build.
function instructions(brief) {
  const s=brief.toLowerCase().normalize('NFC').replaceAll('ё','е').replace(/[’‘]/g,"'");
  const planning=/(?:^|\s)\/plan(?=\s|$|[:,])|только план|план (?:для )?(?:сайта|редизайна|лендинга)|без реализации|\b(?:plan only|only (?:a )?plan|planning only)\b/.test(s);
  const review=/(?:только анализ|без внесения изменений|оставь код как есть|не вноси (?:правки|изменения)|ничего не пиши в файлы|не записывай|analysis only|leave (?:the )?code (?:as is|unchanged)|no file writes|do not write to files)/.test(s) || /(?:ничего не (?:меня|изменя|редактиру|трога)|не (?:трогай|меняй|изменяй|редактируй) (?:код|файлы?(?=\s*(?:$|[.,;!?]))|ничего)|без (?:правок|изменений)(?!\s+(?:(?:в|для|у)\s|логотип|брендбук))|не (?:меняй|изменяй|меняя|изменяя)(?=\s*(?:$|[.,;!?]))|\b(?:no (?:edits|changes)|review only|read[- ]only)\b|\b(?:do not|don't) (?:change|edit|modify|touch)(?=\s*(?:$|[.,;!?])|\s+(?:the )?(?:files?(?=\s*(?:$|[.,;!?]))|code|anything|project)\b))/.test(s);
  return planning?'plan':review?'review':null;
}

export function intent(brief) {
  const scope=parseScope(brief);
  const tokens=scope.text.toLowerCase().normalize('NFC').replaceAll('ё','е').replace(/[’‘]/g,"'")
    .replace(/\b(?:gsop|gsapp)\b/g,'gsap')
    .replace(/\b(between draft and|from draft to) review\b/g,'$1 editorial-state')
    .replace(/\bgasp(?=\s+(?:timeline|animations?|scrolltrigger)\b)/g,'gsap')
    .replace(/(?:\band\s+(?=check|audit|measure|test|build|create)|(?:^|\s)и\s+(?=проверь|оцени|замерь|создай|сделай))/g,'. ')
    .replace(/(проверь|замерь|оцени) производительность(?! сайта)/g,'$1 производительность сайта')
    .replace(/\b(check|audit|measure|test) performance\b/g,'$1 web performance')
    .replace(/(?:расход|трат|лимит|бюджет|эконом|стоимост|потреблен|оптимизац)[а-я]*\s+токен[а-я]*|токен[а-я]*\s+(?:модел[а-я]*|llm)|\b(?:llm|model|input|output|context) tokens?\b|\btokens? (?:budget|usage|costs?|limit)\b/g,'context')
    .replace(/\b(?:do not|don't|without)\s+(?:use|using|add|include|enable|apply)\b/g,'without')
    .replace(/\b(?:do not|don't|no need for)\b/g,'without')
    .replace(/\bnot just\b/g,'')
    .replace(/(?:не только|not only)\s+/g,'')
    .replace(/(?:не используй|не добавляй|не надо|не нужно)\s+/g,'без ')
    .replace(/(?:\b(?:on|to|for) (?:the |this |a )?(?=landing|website|dashboard|site\b)|на (?=сайт|лендинг))/g,'. ')
    .replace(/([,;!?\n]|[.](?=\s|$))/g,' $1 ')
    .split(/[^\S\n]+/).flatMap(t=>/^[,;!?\n.]$/.test(t)?[t]:normalize(t).split(' ')).filter(Boolean);
  const words=[], excluded=[];
  let negative=false,comma=false;
  for (const [i,token] of tokens.entries()) {
    if(token===','){comma=true;continue;}
    if(/^[;!?.\n]$/.test(token)){negative=false;comma=false;continue;}
    if(/^(без|не|нет|исключи|without|no|not|exclude|avoid|skip)$/.test(token)){
      negative=true;comma=false;continue;
    }
    const reset=/^(но|зато|а|с|со|используй|добавь|нужен|нужна|нужно|только|вместо|кроме|except|but|with|using|use|add|include|instead|only|plus)$/.test(token);
    const required=/^(обязателен|обязательна|обязательно|нужен|нужна|required|mandatory)$/.test(tokens[i+1]);
    if(reset || required || (comma && /^(сделай|создай|проверь|build|create|check|make)$/.test(token))) negative=false;
    comma=false;
    (negative?excluded:words).push(token);
  }
  return {words,excluded,scope};
}

function primaryFor(candidates,words) {
  const build=candidates.find(id=>graph.routes[id].full_cycle);
  const first=candidates[0];
  if(!build || !['R34','R16','R4'].includes(first)) return first;
  const action=words.find(w=>/^(build|make|create|design|develop|audit|optimize|measure|fix|remove|сделай|создай|собери|разработай|улучши|проверь|замерь|исправь|убери|оптимизируй)$/.test(w));
  if(/^(build|make|create|design|develop|сделай|создай|собери|разработай)$/.test(action)) return build;
  if(first==='R4') return first;
  const start=id=>words.findIndex(w=>graph.routes[id].cues.some(c=>matches([w],c)));
  if(action && words.indexOf(action)<start(build)) return first;
  return start(build)>=0 && (start(first)<0 || start(build)<start(first)) ? build:first;
}

export function plan(brief, options = {}) {
  if (!brief?.trim()) throw Error('Provide a design brief');
  const maturity = options.maturity ?? 'unknown';
  if (!['greenfield','existing','ds-present','unknown'].includes(maturity)) throw Error('Invalid maturity');
  const boundary=instructions(brief);
  const {words,excluded,scope}=intent(brief);
  const {preserve,scopes,migrations,topics}=scope;
  const passive=boundary?{mode:boundary,policy:'No file edits',stages:[]}:{};
  const hits = new Map(entries.map(([id,r]) => [id, r.cues.filter(c => matches(words,c))]));
  const priority = graph.priority;
  const candidates = priority.filter(k => hits.get(k)?.length);
  const forced = options.route?.toUpperCase().split('+');
  if (forced && (forced.some(k => !Object.hasOwn(graph.routes,k)) || new Set(forced).size !== forced.length ||
      (forced.length > 1 && forced.includes('R0')))) throw Error('Invalid route selection');
  const expanded=candidates.includes('R0')&&candidates.includes('R21');
  if(expanded&&forced?.includes('R0')) return {status:'triage',mode:boundary??'review',policy:'No file edits',
    stages:[],reason:'Redesign exceeds R0. Confirm the broader scope.',candidates};
  const clashes=conflicts(words,excluded,forced,scopes);
  for(const id of forced??[]) {
    const cues=graph.routes[id].cues;
    if(!hits.get(id).length && cues.some(c=>matches(excluded,c)) && !clashes.some(x=>x.endsWith(' vs '+id)))
      clashes.push('excluded route '+id);
  }
  if(clashes.length) return {status:'triage',mode:boundary??'review',policy:'No file edits',stages:[],
    reason:'Resolve conflicting constraints',conflicts:clashes,candidates};
  if (!forced && candidates.includes('R9') && candidates.includes('R10'))
    return {status:'triage', ...passive, reason:'Split iOS and Android into independent plans', candidates};
  const primary = forced?.[0] ?? primaryFor(candidates,words);
  if (!primary) return {status:'triage', ...passive, reason:'Identify the surface and user task', candidates};
  const companions=new Set(graph.routes[primary].compose_with ?? []);
  if(graph.routes[primary].full_cycle) for(const id of ['R32','R14','R16','R34','R4']) companions.add(id);
  if(primary==='R34') companions.delete('R1');
  const ids=forced ?? [primary,...[...companions].filter(k=>candidates.includes(k))];
  if (ids.includes('R9') && ids.includes('R10')) throw Error('Use separate platform plans');
  const root = graph.routes[primary];
  const readonly = boundary || ids.includes('R3') || options.domain === 'review_only';
  const staticOnly=excluded.some(w=>/^(?:анимац.*|моушен.*|motion|animations?|animate)$/.test(w))
    && !ids.some(id=>id==='R14'||id==='R20');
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
    ...(expanded&&primary==='R21'?{escalation:'Announce the change from R0 to R21 before redesign.'}:{}),
    ...(scopes.length?{scopes}:{}),
    ...(topics.length?{topics}:{}),
    ...(migrations.length?{migrations}:{}),
    ...(preserve.length?{preserve}:{}),
    ...(excluded.length ? {excluded:excluded.join(' ')} : {}),
    otherMatches:candidates.filter(k=>!ids.includes(k)), maturity,
    mode:boundary ?? (readonly ? 'review' : direction ? 'explore' : 'execute'),
    policy:readonly ? 'No file edits' : direction ? 'Concepts only' :
      maturity==='ds-present' ? 'Reuse tokens and document gaps' : 'Inspect project conventions',
    contract:primary==='R0' ? 'minimal' : 'full',
    stages:full ? Object.entries(graph.stages).map(([id,s])=>id==='6' && staticOnly ?
      {id,artifact:s.static.artifact,owner:'sources/'+s.static.owner} : ({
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
