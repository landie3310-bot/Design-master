import { existsSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root=fileURLToPath(new URL('../',import.meta.url));
const file=path=>statSync(path,{throwIfNoEntry:false})?.isFile()===true;
const moduleAt=(dir,name)=>{
  try { createRequire(join(dir,'probe.cjs')).resolve(name); return true; }
  catch { return false; }
};

// Report evidence from disk only. Never import project code or start servers.
export function inspect(dir=process.cwd()){
  const base=resolve(dir);
  if(!statSync(base,{throwIfNoEntry:false})?.isDirectory()) throw Error('Project directory not found');
  const path=join(base,'package.json');
  const pkg=file(path)?JSON.parse(readFileSync(path,'utf8').replace(/^\uFEFF/,'')):{};
  const deps={...pkg.peerDependencies,...pkg.devDependencies,...pkg.dependencies};
  const names=['next','react','react-dom','vue','nuxt','svelte','@sveltejs/kit','astro','vite',
    'tailwindcss','gsap','three','@react-three/fiber','storybook','playwright','@playwright/test'];
  const markers=['components.json','.storybook','DESIGN.md','src/components','app','pages','pnpm-lock.yaml',
    'package-lock.json','yarn.lock','bun.lock'].filter(p=>existsSync(join(base,p)));
  return {manifest:file(path),declared:Object.fromEntries(names.filter(n=>Object.hasOwn(deps,n))
    .map(n=>[n,/^[~^<> =|*x.\d-]+$/.test(deps[n])?deps[n]:'custom'])),markers};
}

export function doctor(base=root){
  const issues=[];
  const get=path=>{
    try{return readFileSync(join(base,path),'utf8');}
    catch {issues.push('Missing '+path);return '';}
  };
  if(Number(process.versions.node.split('.')[0])<22) issues.push('Use Node 22 or newer');
  const version=get('SKILL.md').match(/^\s*version:\s*([\d.]+(?:-alpha\.\d+)?)/m)?.[1];
  let graph;
  try { graph=JSON.parse(get('graph.json')); }
  catch { issues.push('Invalid graph.json'); }
  if(!version||version!==graph?.orchestrator_version) issues.push('Update the entry and graph together');
  for(const name of ['planner','scope','context','reports','quality','evidence','dm','mcp','capabilities','updates','diagnostics','png','traces','diff','run-report','flow','studio','design','matrix','direction','study','optimize','lab','systems','pixels','composition','stress','adapters','wizard'])
    if(!file(join(base,'scripts',name+'.mjs'))) issues.push('Missing '+name+'.mjs');
  for(const path of ['scripts/start.mjs','examples/motion.mjs','examples/study-50.json','orchestrator/directions.json','package.json'])
    if(!file(join(base,path))) issues.push('Missing '+path);
  const routes=Object.entries(graph?.routes??{});
  if(!routes.length||!Array.isArray(graph?.priority)||graph.priority.length!==routes.length||
     new Set(graph.priority).size!==routes.length||routes.some(([id])=>!graph.priority.includes(id)))
    issues.push('Check route priorities');
  const refs=new Set();
  for(const [,r] of routes){
    if(r.domain_skills) for(const ref of Object.values(r.domain_skills)) refs.add(ref);
    if(r.owner_source) refs.add(r.owner_source+'/'+r.owner);
  }
  for(const s of Object.values(graph?.specialists??{})) refs.add(s.file);
  for(const s of Object.values(graph?.stages??{})){
    if(s.owner_source && s.owner_source!=='see routes') refs.add(s.owner_source+'/'+s.owner);
    if(s.static) refs.add(s.static.owner);
  }
  const missing=[];
  for(const ref of refs){
    const rel=ref.split('#')[0];
    const path=join(base,'sources',rel);
    if(!file(path)&&!file(join(path,'SKILL.md'))) missing.push(rel);
  }
  if(missing.length) issues.push('Restore the full sources directory from this release');
  const chrome=process.env.DM_CHROMIUM;
  return {pass:!issues.length,distribution:file(join(base,'LITE.json'))?'lite':'full',node:process.versions.node,version,routes:routes.length,
    references:refs.size,missingCount:missing.length,missingSample:missing.slice(0,5),issues,
    optional:{playwright:moduleAt(base,'playwright')?'resolvable':'not resolved',
      chromiumOverride:!chrome?'unset':file(chrome)?'file exists':'missing file'}};
}

// Declarative registry. Selection is local, independent of client MCP configuration.
export const registry=[
  {id:'playwright',pkg:'playwright',routes:['R1','R2','R3','R14','R16','R18','R21','R22','R23','R24','R25','R26','R27','R28','R29','R30','R32','R33','R34'],purpose:'Inspect rendered states',fallback:'Inspect manually at two widths'},
  {id:'axe',pkg:'@axe-core/playwright',routes:['R16','R22','R23','R27'],purpose:'Check accessibility rules',fallback:'Test keyboard, names and focus manually'},
  {id:'lighthouse',pkg:'lighthouse',routes:['R34'],purpose:'Measure lab performance',fallback:'Read an existing report with dm report'},
  {id:'chrome-devtools',pkg:'chrome-devtools-mcp',routes:['R14','R20','R32','R34'],purpose:'Investigate frame timing or loading',fallback:'Record a local browser trace'},
  {id:'gltf-transform',pkg:'@gltf-transform/core',routes:['R32'],purpose:'Inspect glTF assets',fallback:'Check model size and scene statistics'},
  {id:'blender',routes:['R32'],purpose:'Inspect a source scene if available',fallback:'Review the exported model'},
  {id:'storybook',pkg:'@storybook/addon-mcp',routes:['R2','R6','R11','R13','R21','R33'],marker:'.storybook',purpose:'Check existing stories',fallback:'Inspect local story files'},
  {id:'shadcn',pkg:'shadcn',routes:['R1','R2','R6','R13','R18','R21','R22'],marker:'components.json',purpose:'Check existing UI primitives',fallback:'Read the project component registry'}
];

export function toolsFor(p,dir=process.cwd()){
  if(p.status!=='planned') return {...p,tools:[]};
  const routes=p.routes.map(r=>r.id);
  if(p.mode!=='execute') return {mode:p.mode,routes,policy:p.policy,tools:[]};
  const project=inspect(dir);
  const excluded=new Set((p.excluded??'').split(' '));
  const tools=registry.filter(tool=>tool.routes.some(id=>routes.includes(id))&&
    (!tool.marker||project.markers.includes(tool.marker))&&!excluded.has(tool.id)&&
    !(excluded.has('mcp')&&tool.pkg?.includes('mcp'))&&
    !(tool.id==='chrome-devtools'&&excluded.has('devtools'))&&
    !(tool.id==='gltf-transform'&&excluded.has('gltf'))).map(({id,pkg,purpose,fallback})=>{
      const availability=!pkg?'client check required':moduleAt(root,pkg)?'checkout':
        moduleAt(resolve(dir),pkg)?'project only':'not resolved';
      const probes=id==='playwright'?['browser',...(excluded.has('mcp')?[]:['playwright-mcp'])]:
        id==='chrome-devtools'?['chrome-devtools']:[];
      return {id,purpose,availability,fallback,...(probes.length?{probes}:{})};
    });
  return {mode:p.mode,routes,advisory:true,tools};
}

export function explain(p,options={}){
  if(p.status!=='planned') return p;
  return {mode:p.mode,policy:p.policy,selection:options.route?'explicit override':'graph priority and task intent',
    routes:p.routes.map(({id,name,matched},i)=>({id,name,role:i?'support':'primary',matched})),
    excluded:p.excluded,preserve:p.preserve,scopes:p.scopes,migrations:p.migrations,
    subjectMentions:p.topics,otherMatches:p.otherMatches,gates:p.gates};
}
