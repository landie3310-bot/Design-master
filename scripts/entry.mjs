#!/usr/bin/env node
// Expose one entry point to recursive skill scanners. Keep the checkout external.
import { readFileSync, writeFileSync, realpathSync, mkdirSync, existsSync, lstatSync, renameSync, unlinkSync } from 'node:fs';
import { resolve, relative, dirname, join, isAbsolute, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root=realpathSync(fileURLToPath(new URL('../',import.meta.url)));
const marker='<!-- design-master: generated local entry -->';
const inside=(a,b)=>{
  const rel=relative(a,b);
  return !isAbsolute(rel) && rel!=='..' && !rel.startsWith('..'+sep);
};
function install() {
  const [target,option,...extra]=process.argv.slice(2);
  if(!target || (option && option!=='--refresh') || extra.length)
    throw Error('Usage: node scripts/entry.mjs <new skill directory> [--refresh]');
  const dest=resolve(target);
  let ancestor=dest;
  while(!existsSync(ancestor)) {
    if(ancestor===dirname(ancestor)) throw Error('Cannot resolve destination');
    ancestor=dirname(ancestor);
  }
  const absolute=resolve(realpathSync(ancestor),relative(ancestor,dest));
  if(inside(root,absolute) || inside(absolute,root))
    throw Error('Keep the skill directory and checkout separate');
  const source=readFileSync(join(root,'SKILL.md'),'utf8');
  const pointer=marker+'\n\nLibrary root: '+JSON.stringify(root)+
    '\nResolve all paths and run all skill commands from this external checkout. Keep project edits in the user project.\n\n';
  const content=source.replace(/^# Design Master$/m,()=>pointer+'# Design Master');
  if(!content.includes(marker)) throw Error('Missing orchestration header');
  const file=join(dest,'SKILL.md');
  if(option==='--refresh') {
    const stat=lstatSync(file);
    if(!stat.isFile()||stat.nlink!==1||lstatSync(dest).isSymbolicLink())
      throw Error('Refusing to refresh a linked entry');
    if(!readFileSync(file,'utf8').includes(marker) || !inside(absolute,realpathSync(file)))
      throw Error('Can only refresh a generated entry');
  } else {
    if(existsSync(dest)) throw Error('Choose a new directory or refresh a generated entry');
    mkdirSync(dest,{recursive:true});
  }
  if(option){
    const previous=readFileSync(file,'utf8');
    if(previous!==content){
      const backup=join(dest,'entry.previous');
      if(existsSync(backup)&&(!lstatSync(backup).isFile()||!readFileSync(backup,'utf8').includes(marker)))
        throw Error('Refusing to replace unrelated backup');
      function replace(target,body){
        const tmp=target+'.new';
        writeFileSync(tmp,body,{flag:'wx',mode:0o600});
        try{renameSync(tmp,target);}catch(err){unlinkSync(tmp);throw err;}
      }
      replace(backup,previous);
      replace(file,content);
    }
  }else writeFileSync(file,content,{flag:'wx'});
  console.log(file);
}
try { install(); }
catch(e) { console.error(e.message); process.exitCode=2; }
