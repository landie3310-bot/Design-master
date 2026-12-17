#!/usr/bin/env node
import { createInterface } from 'node:readline/promises';
import { homedir } from 'node:os';
import { fileURLToPath,pathToFileURL } from 'node:url';
import { join,resolve,isAbsolute } from 'node:path';
import { execFileSync } from 'node:child_process';
import { existsSync,readFileSync,writeFileSync,lstatSync,renameSync,mkdirSync } from 'node:fs';
import { profiles,tools } from './adapters.mjs';
import { doctor } from './diagnostics.mjs';
import { config } from './capabilities.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const json=file=>JSON.parse(readFileSync(file,'utf8'));
const valid=p=>lstatSync(p,{throwIfNoEntry:false})?.isFile()&&lstatSync(p).nlink===1;
const generated='<!-- design-master: generated local entry -->';
export function rollback(dest){
  const file=join(dest,'SKILL.md'),backup=join(dest,'entry.previous');
  if(!lstatSync(dest).isDirectory()||![file,backup].every(p=>valid(p)&&readFileSync(p,'utf8').includes(generated)))throw Error('Two generated entries required');
  const data=readFileSync(backup,'utf8');
  const path=JSON.parse(data.match(/^Library root: (.+)$/m)?.[1]??'null');
  if(!path||!existsSync(join(path,'graph.json'))||json(join(path,'graph.json')).orchestrator_version!==data.match(/^\s*version:\s*(\S+)/m)?.[1])throw Error('Restore the original library directory first');
  const temp=join(dest,'entry.swap');
  writeFileSync(temp,readFileSync(file),{flag:'wx',mode:0o600});
  try{renameSync(backup,file);}catch(e){throw Error('Entry unchanged. Inspect entry.swap: '+e.message);}
  renameSync(temp,backup);
  return {restored:path};
}
export function install({dest,profile,settings=join(homedir(),'.design-master')}){
  if(!doctor().pass)throw Error('Check library with doctor');
  const file=join(settings,'client.json');
  if(lstatSync(settings,{throwIfNoEntry:false})?.isSymbolicLink()||(existsSync(file)&&!valid(file)))throw Error('Linked settings');
  const prior=existsSync(file)?json(file):{};
  if(![undefined,1,2].includes(prior.schema))throw Error('Newer configuration');
  const selected=profile??prior.profile??prior.catalog??'core';
  const registration=config(selected);
  const target=resolve(dest??prior.dest??join(homedir(),'.agents/skills/design-master-full'));
  const refresh=existsSync(join(target,'SKILL.md'));
  const result={...prior,schema:2,profile:selected,dest:target};
  delete result.catalog;
  mkdirSync(settings,{recursive:true,mode:0o700});
  const tmp=file+'.new';
  if(existsSync(tmp))throw Error('Inspect pending settings first');
  execFileSync(process.execPath,['scripts/entry.mjs',target,...(refresh?['--refresh']:[])],{cwd:root,stdio:'pipe'});
  writeFileSync(tmp,JSON.stringify(result,null,2),{flag:'wx',mode:0o600});
  renameSync(tmp,file);
  return {target,selected,registration};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const rl=createInterface({input:process.stdin,output:process.stdout});
  try{
    console.log('Existing entries',tools().found);
    const action=await rl.question('install / refresh / rollback [cancel] > ');
    if(!['install','refresh','rollback'].includes(action))throw Error('Cancelled');
    const dest=(await rl.question('Skill folder (absolute path) > ')).trim();
    if(!dest||!isAbsolute(dest))throw Error('Enter an absolute path');
    if(action==='install'&&existsSync(dest))throw Error('Use refresh for existing entries');
    if(action==='refresh'&&!existsSync(join(dest,'SKILL.md')))throw Error('Entry not found');
    const profile=action==='rollback'?null:(await rl.question(Object.keys(profiles()).join(' / ')+' [keep] > ')).trim()||undefined;
    if(await rl.question('Apply '+action+' to '+dest+'? Type yes > ')==='yes')
      console.log(JSON.stringify(action==='rollback'?rollback(dest):install({dest,profile}),null,2));
  }catch(e){console.error(e.message);process.exitCode=1;}finally{rl.close();}
}
