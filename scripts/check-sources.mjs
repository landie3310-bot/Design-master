import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const cwd=fileURLToPath(new URL('../',import.meta.url));
const git=(...args)=>execFileSync('git',args,{cwd,encoding:'utf8'}).trim();
const record=process.argv[2]==='--record-index';
const ref=record?git('write-tree'):'HEAD';
const table=git('show',ref+':SOURCES.lock.md');
const rows=[...table.matchAll(/^\| \d+ \| \x60([^\x60]+)\x60 \| .*?\(https:\/\/github.com\/([^)]+)\).*?\x60([0-9a-f]{40})\x60/gm)];
const treeLines=git('ls-tree',ref+':sources').split('\n');
const trees=new Map(treeLines.map(line=>{
  const [,sha,name]=line.match(/^040000 tree ([a-f0-9]{40})\t(.+)$/)??[];
  if(!name) throw Error('Unexpected non-collection entry '+line);
  return [name,sha];
}));
const actual={};
for(const [,slug,repo,commit] of rows){
  if(!trees.has(slug)||Object.hasOwn(actual,slug)) throw Error('Unexpected pin '+slug);
  actual[slug]={repo,commit,tree:trees.get(slug)};
}
if(rows.length!==trees.size) throw Error('Missing or abbreviated source pins');
const path=new URL('../sources.lock.json',import.meta.url);
if(record) writeFileSync(path,JSON.stringify(actual,null,2)+'\n');
else {
  const expected=JSON.parse(readFileSync(path,'utf8'));
  const drift=[...new Set([...Object.keys(expected),...trees.keys()])].filter(s=>JSON.stringify(expected[s])!==JSON.stringify(actual[s]));
  if(drift.length) throw Error('Source lock drift: '+drift.join(', '));
  console.log('Verified '+rows.length+' committed source trees and upstream pins.');
}
