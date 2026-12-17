#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { homedir } from 'node:os';
import { existsSync,readFileSync } from 'node:fs';
import { join,resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { doctor } from './diagnostics.mjs';
import { probe } from './capabilities.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const json=file=>JSON.parse(readFileSync(join(root,file),'utf8'));
const pkg=json('package.json');
const run=(...args)=>execFileSync(process.execPath,args,{cwd:root,stdio:'inherit'});
async function main(){
  const [action,destination,...extra]=process.argv.slice(2);
  const clients={codex:'.agents',claude:'.claude'};
  if(extra.length||(!Object.hasOwn(clients,action)&&(!['check','studio'].includes(action)||destination)))
    throw Error('Use codex [directory], claude [directory], studio or check');
  const result=doctor();
  if(!result.pass||result.version!==pkg.version) throw Error('Repair the installation first. Run node scripts/dm.mjs doctor');
  if(Object.hasOwn(clients,action)){
    const dest=destination?resolve(destination):join(homedir(),clients[action],'skills','design-master-full');
    const refresh=existsSync(join(dest,'SKILL.md'));
    run('scripts/entry.mjs',dest,...(refresh?['--refresh']:[]));
    console.log('Ready. Reopen the agent and keep this library at its current path.');
    return;
  }
  if(action==='studio'){
    const npm=process.env.npm_execpath;
    if(!npm) throw Error('Run npm run setup from the Design Master directory');
    run(npm,'install','--ignore-scripts','--no-fund','--no-audit','--include=optional');
    if(!process.env.DM_CHROMIUM) run('node_modules/playwright/cli.js','install','chromium');
  }
  const bad=Object.entries(pkg.dependencies).filter(([key,version])=>{
    try{return json('node_modules/'+key+'/package.json').version!==version;}catch{return true;}
  });
  if(bad.length) throw Error('Run npm run setup. Missing or mismatched: '+bad.map(([k])=>k).join(', '));
  for(const name of ['mcp','browser','playwright-mcp','chrome-devtools']){
    const test=await probe(name);
    if(!test.pass) throw Error('Probe failed: '+JSON.stringify(test));
    console.log('OK '+name);
  }
  run('tests/mcp-sdk.mjs');
  console.log('Studio '+pkg.version+' ready ('+result.distribution+')');
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
