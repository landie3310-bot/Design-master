import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { graph } from './planner.mjs';
import { focus, read } from './context.mjs';

const root=resolve(process.argv[2]);
const lite=await import(pathToFileURL(resolve(root,'scripts/context.mjs')));
const briefs=JSON.parse(readFileSync(new URL('../tests/routes.json',import.meta.url)));
const keys=[...Object.keys(graph.routes),...Object.keys(graph.specialists),
  ...Object.keys(graph.routes.R0.domain_skills),'static-state-pass','protocol','guide','review','modes','stages',
  ...Object.keys(graph.stages).filter(i=>i!=='5').map(i=>'stage'+i)];
for(const [,en,ru] of briefs) for(const b of [en,ru]) assert.equal(lite.focus(b),focus(b));
for(const key of keys){
  assert.equal(lite.read(key),read(key),key);
  assert.equal(lite.read(key,'1'),read(key,'1'),key);
}
console.log('Lite parity:',briefs.length*2,'plans and',keys.length,'reference keys.');
