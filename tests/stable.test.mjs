import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { linkSync, symlinkSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { graph } from '../scripts/planner.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const file=p=>readFileSync(join(root,p),'utf8');
const run=(...args)=>spawnSync(process.execPath,args,{cwd:root,encoding:'utf8'});
test('Release entry, package and graph versions agree',()=>{
  const pkg=JSON.parse(file('package.json'));
  assert.ok(pkg.private);
  assert.equal(pkg.version,graph.orchestrator_version);
  assert.ok(file('SKILL.md').includes('version: '+pkg.version+'\n'));
  for(const v of Object.values(pkg.dependencies)) assert.match(v,/^\d+\.\d+\.\d+(-[\w.]+)?$/);
});
for(const p of ['README.md','README.ru.md']) test('Packaged downloads '+p,()=>{
  const text=file(p);
  for(const variant of ['full','lite','demo'])
    assert.ok(text.includes('releases/download/v'+graph.orchestrator_version+'/design-master-'+variant+'-'+graph.orchestrator_version+'.zip'));
  assert.ok(!text.includes('4.0.0-alpha.'));
});
test('Reject accidental install arguments',()=>{
  assert.equal(run('scripts/start.mjs','codex','a','unexpected').status,1);
  assert.equal(run('scripts/start.mjs','unknown').status,1);
});
test('Never follow another file when updating an entry',{skip:process.platform==='win32'},t=>{
  const dir=mkdtempSync(join(tmpdir(),'entry-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const dest=join(dir,'agent');
  const cli=(...extra)=>run('scripts/entry.mjs',dest,...extra);
  assert.equal(cli().status,0);
  const target=join(dest,'SKILL.md'),other=join(dest,'other');
  const content=readFileSync(target,'utf8')+'\ncustom';
  writeFileSync(other,content);
  unlinkSync(target);
  for(const link of [linkSync,symlinkSync]){
    link(other,target);
    assert.equal(cli('--refresh').status,2);
    assert.equal(readFileSync(other,'utf8'),content);
    unlinkSync(target);
  }
});
