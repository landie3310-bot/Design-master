// Run from the extracted archive, without packages or a network connection.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, readFileSync,writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const root=fileURLToPath(new URL('../',import.meta.url));
const dir=mkdtempSync(join(tmpdir(),'Design Master проба '));
const node=(...args)=>execFileSync(process.execPath,args,{cwd:root,encoding:'utf8',env:{...process.env,DM_NO_UPDATE_CHECK:'1'}});
const dm=(...args)=>JSON.parse(node('scripts/dm.mjs',...args));
try{
  const result=dm('doctor');
  assert.ok(result.pass);
  assert.equal(result.distribution,process.argv[2]);
  assert.equal(result.version,JSON.parse(readFileSync(join(root,'package.json'))).version);
  assert.equal(dm('probe','mcp').pass,true);
  assert.deepEqual(dm('dispatch','Сайт с 3D без анимаций и проверь производительность').sequence,['R1','R32','R34']);
  assert.ok(dm('direction','Automotive landing').selected.includes('automotive'));
  assert.ok(dm('theme','examples/studio-theme.json').pass);
  assert.equal(dm('mcp-config','full').mcpServers['design-master'].args.at(-1),'full');
  for(const client of ['codex','claude']){
    const dest=join(dir,client);
    const install=()=>node('scripts/start.mjs',client,dest);
    install();
    const file=join(dest,'SKILL.md'),entry=readFileSync(file,'utf8');
    assert.ok(entry.includes(JSON.stringify(root.replace(/[\\/]$/,''))));
    const old=entry.replace('version: '+result.version,'version: 0.1.0');
    assert.notEqual(old,entry);
    writeFileSync(file,old);
    install();install();
    assert.equal(readFileSync(file,'utf8'),entry);
    assert.equal(readFileSync(join(dest,'entry.previous'),'utf8'),old);
  }
  console.log('Archive smoke OK',process.platform,result.distribution,result.version);
}finally{rmSync(dir,{recursive:true,force:true});}
