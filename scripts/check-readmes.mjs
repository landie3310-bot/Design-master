// Check repository-local links, explicit navigation and bilingual route tables.
import { readFileSync, existsSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root=fileURLToPath(new URL('../',import.meta.url));
const read=path=>readFileSync(path,'utf8');
const graph=JSON.parse(read(join(root,'graph.json')));
const errors=[];
const matches=(s,re)=>[...s.matchAll(re)].map(m=>m[1]);
const anchors=s=>new Set([
  ...matches(s,/<a (?:id|name)="([^"]+)"/g),
  ...matches(s,/^#{1,6}\s+(.+)$/gm).map(h=>h.trim().toLowerCase().replace(/[^\p{L}\d_ -]/gu,'').replace(/ /g,'-'))
]);
let reference,links=0;
for(const name of ['README.md','README.ru.md']){
  const path=join(root,name);
  const doc=read(path);
  const ids=matches(doc,/<a id="([^"]+)"/g);
  const routes=matches(doc,/^\| \*\*(R\d+)\*\* \|/gm);
  const sections=matches(doc,/^## (.+)$/gm);
  const marker=JSON.stringify([ids,routes,sections.length]);
  if(reference && reference!==marker) errors.push('English and Russian navigation or route tables differ');
  reference=marker;
  if(new Set(ids).size!==ids.length) errors.push(name+' duplicate anchor');
  if(routes.join()!==Object.keys(graph.routes).join()) errors.push(name+' incomplete route directory');
  if(!doc.includes('/releases/tag/v'+graph.orchestrator_version)) errors.push(name+' stale release link');
  for(const href of [...matches(doc,/\]\(([^)]+)\)/g),...matches(doc,/href="([^"]+)"/g)]){
    if(/^https?:\/\//i.test(href)) continue;
    const [target,hash]=href.split('#');
    const dest=target?resolve(root,target):path;
    const rel=relative(root,dest);
    links++;
    if(rel==='..'||rel.startsWith('..'+sep)||!existsSync(dest)) errors.push(name+' missing '+href);
    else if(hash&&!anchors(read(dest)).has(hash)) errors.push(name+' unknown anchor '+href);
  }
  console.log(name,sections.length+' sections, '+routes.length+' routes');
}
if(errors.length) throw Error(errors.join('\n'));
console.log('Verified '+links+' local links and navigation targets.');
