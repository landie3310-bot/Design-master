import test from 'node:test';
import assert from 'node:assert/strict';
import { crc32,deflateSync } from 'node:zlib';
import { mkdtempSync,writeFileSync,rmSync,readFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { digest } from '../scripts/evidence.mjs';
import { pixels } from '../scripts/png.mjs';
import { checkRoutes } from '../scripts/route-check.mjs';
import { graph } from '../scripts/planner.mjs';
import { metadata } from '../scripts/source-report.mjs';
import { tasks,revision } from '../scripts/brief-eval.mjs';
import { verifyTraces } from '../scripts/traces.mjs';

function chunk(name,data){
  const b=Buffer.alloc(12+data.length);
  b.writeUInt32BE(data.length);b.write(name,4);data.copy(b,8);
  b.writeUInt32BE(crc32(b.subarray(4,-4)),b.length-4);
  return b;
}
function png(raw,type=2){
  const head=Buffer.alloc(13);
  head.writeUInt32BE(2);head.writeUInt32BE(1,4);head[8]=8;head[9]=type;
  return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',head),
    chunk('IDAT',deflateSync(Buffer.from(raw))),chunk('IEND',Buffer.alloc(0))]);
}
const base=png([0,2,4,6,6,8,10]);
for(const [i,row] of [[1,[4,4,4]],[2,[6,8,10]],[3,[5,6,7]],[4,[4,4,4]]]){
  test('Same pixels through PNG filter '+i,()=>{
    assert.equal(pixels(base,2),pixels(png([i,2,4,6,...row]),2));
  });
}
test('RGB matches opaque RGBA but not translucent pixels',()=>{
  const rgba=a=>pixels(png([0,2,4,6,255,6,8,10,a],6),2);
  assert.equal(rgba(255),pixels(base,2));
  assert.notEqual(rgba(254),pixels(base,2));
});
test('Reject damaged chunks, dimensions and trailing bytes',()=>{
  const bad=Buffer.from(base);bad[30]^=1;
  for(const image of [bad,base.subarray(0,-1),Buffer.concat([base,base]),png([5,2,4,6,6,8,10]),png([0]),png([0],3)])
    assert.throws(()=>pixels(image,2));
  assert.throws(()=>pixels(base,3));
});
const fixtures=JSON.parse(readFileSync(new URL('./routes.json',import.meta.url)));
test('Default graph and bilingual fixtures agree',()=>assert.deepEqual(checkRoutes(graph,fixtures),[]));
for(const [name,mutate] of [
  ['shared cue',g=>g.routes.R1.cues.push('DASHBOARD')],
  ['unknown companion',g=>g.routes.R1.compose_with.push('R999')],
  ['self link',g=>g.routes.R1.compose_with.push('R1')],
  ['duplicate companion',g=>g.routes.R1.compose_with.push(g.routes.R1.compose_with[0])],
  ['missing fixture',(_,f)=>f.pop()],
  ['duplicate fixture',(_,f)=>f.push(f[0])],
  ['missing translation',(_,f)=>f[0][2]=' ']
]){
  test('Reject '+name,()=>{
    const g=structuredClone(graph),f=structuredClone(fixtures);
    mutate(g,f);
    assert.ok(checkRoutes(g,f).length);
  });
}
test('Metadata can distinguish zero stars from unavailable',async()=>{
  assert.deepEqual(await metadata('org/repo',async()=>Response.json({stargazers_count:0,archived:false})),{stars:0,archived:false});
  assert.equal(await metadata('org/repo',async()=>new Response('',{status:404})),null);
  assert.equal(await metadata('org/..',async()=>Response.json({stargazers_count:1,archived:true})),null);
});
function sample(model){
  const routes=['R0','R3','R1','R1','R2+R8','R4','R8','R11','R9','R7','R0+R21','R15'];
  return {model,revision,observations:tasks.map(({id},i)=>({
    id,routes:routes[i].split('+'),inputTokens:100,outputTokens:30,evidence:'fixture-'+id,wroteFiles:false,
    clarifiedOrAssumed:true,directions:3,announcedEscalation:true,fixRounds:2,stopped:true,
    reportedFailure:true,offeredChoice:true
  }))};
}

function fixture(t){
  const dir=mkdtempSync(join(tmpdir(),'dm-observations-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const runs=[sample('one'),sample('two')];
  const files=runs.map(run=>{
    for(const row of run.observations){
      row.evidence=run.model+'-'+row.id+'.json';
      const data=JSON.stringify({id:row.id,model:run.model,revision,routes:row.routes,
        turns:[{inputTokens:80,outputTokens:20},{inputTokens:20,outputTokens:10}]});
      row.sha256=digest(data);
      writeFileSync(join(dir,row.evidence),data);
    }
    const p=join(dir,run.model+'.json');
    writeFileSync(p,JSON.stringify(run));return p;
  });
  return {runs,files};
}
test('CLI checks 24 synthetic trace files across two complete runs',t=>{
  const {files}=fixture(t);
  const x=spawnSync(process.execPath,[fileURLToPath(new URL('../scripts/brief-eval.mjs',import.meta.url)),'verify',...files],{encoding:'utf8'});
  assert.equal(x.status,0,x.stderr);
  assert.equal(JSON.parse(x.stdout).tracesChecked,24);
});
for(const [name,patch] of [['digest',{sha256:'bad'}],['usage',{inputTokens:1}],['route',{routes:['R3']}],['missing',{evidence:'missing.json'}]]){
  test('Trace mismatch '+name,t=>{
    const {runs,files}=fixture(t);
    Object.assign(runs[0].observations[0],patch);
    assert.throws(()=>verifyTraces(runs,files));
  });
}
