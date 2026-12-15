// Consume exported results, not page source. Never execute embedded code or load URLs.
const object=x=>x!==null && typeof x==='object' && !Array.isArray(x);
const text=x=>String(x??'').replace(/\s+/g,' ').slice(0,160);
const isRule=x=>object(x) && typeof x.id==='string' && Array.isArray(x.nodes);
const metrics=['largest-contentful-paint','cumulative-layout-shift','total-blocking-time',
  'first-contentful-paint','speed-index','interactive'];
const impacts=['critical','serious','moderate','minor'];

function axe(data,detail) {
  if (!Array.isArray(data.incomplete) || ![...data.violations,...data.incomplete].every(isRule))
    throw Error('Expected axe violations and incomplete arrays with rule IDs and nodes');
  const issues=[...data.violations.map(rule=>({rule,status:'violation'})),
    ...data.incomplete.map(rule=>({rule,status:'manual'}))];
  if(detail) {
    const found=issues.filter(x=>x.rule.id===detail);
    if(!found.length) throw Error('Unknown axe finding');
    return found.map(({status,rule})=>({id:rule.id,status,help:rule.help,helpUrl:rule.helpUrl,
      nodes:rule.nodes.map(n=>({target:n.target,summary:n.failureSummary,impact:n.impact}))}));
  }
  const rank=x=>{const i=impacts.indexOf(x.rule.impact);return i<0?4:i;};
  issues.sort((a,b)=>a.status===b.status?rank(a)-rank(b):a.status==='violation'?-1:1);
  return {tool:'axe',violations:data.violations.length,manual:data.incomplete.length,
    findings:issues.map(({rule,status})=>({id:rule.id,status,impact:rule.impact,count:rule.nodes.length,
      firstTarget:text(rule.nodes[0]?.target)}))};
}

function lighthouse(data,detail) {
  if(data.runtimeError) throw Error('Lighthouse run failed: '+text(data.runtimeError.message));
  const audits=data.audits;
  if (!Object.keys(audits).length || !Object.values(audits).every(object))
    throw Error('Expected populated Lighthouse audits');
  if(detail) {
    if(!Object.hasOwn(audits,detail)) throw Error('Unknown Lighthouse audit');
    return audits[detail];
  }
  const measurements={};
  for(const id of metrics) {
    const a=audits[id];
    if(Number.isFinite(a?.numericValue)) measurements[id]={value:a.numericValue,unit:a.numericUnit??'unspecified'};
  }
  const findings=[];
  for(const [id,a] of Object.entries(audits)) {
    const mode=a.scoreDisplayMode;
    if (mode==='error' || mode==='manual' || a.errorMessage || (Number.isFinite(a.score) && a.score<1))
      findings.push({id,score:a.score??null,mode,summary:text(a.errorMessage||a.displayValue||a.title)});
  }
  const scores=Object.fromEntries(Object.entries(data.categories).map(([k,v])=>[k,v.score??null]));
  return {tool:'lighthouse',scope:'lab',scores,measurements,findings,
    warnings:(data.runWarnings??[]).map(text)};
}

export function report(data,detail) {
  if(!object(data)) throw Error('Expected a report object');
  if(Array.isArray(data.violations)) return axe(data,detail);
  const lhr=data.lhr??data;
  if(object(lhr?.audits)&&object(lhr.categories)) return lighthouse(lhr,detail);
  throw Error('Expected axe results or a Lighthouse JSON report');
}

// Optional bridge for a project that already supplies Playwright and @axe-core/playwright.
// The caller owns navigation, authentication, fixture readiness and artifact storage.
export async function inspectPage(page,AxeBuilder) {
  const raw=await new AxeBuilder({page}).analyze();
  return {raw,summary:report(raw)};
}
