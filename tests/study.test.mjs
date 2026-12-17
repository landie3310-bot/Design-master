import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync,writeFileSync,rmSync,readFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { plan,graph } from '../scripts/planner.mjs';
import { analyze,schedule,prepare,scoreDir,briefs,weights } from '../scripts/study.mjs';
import { picture,vector,validateModel } from '../scripts/optimize.mjs';
function temp(t){
  const dir=mkdtempSync(join(tmpdir(),'lab-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));return dir;
}
for(const [i,b] of briefs.entries()) test('Study prompt '+(i+1)+' '+b,()=>{
  const p=plan(b);
  assert.equal(p.mode,'execute');
  assert.equal(p.routes[0].id,'R'+[1,1,2,2,23,22,24,25,26,30][Math.floor(i/5)]);
  assert.equal(plan('/plan '+b).policy,'No file edits');
});
test('Editorial workflow and explicit review stay distinct',()=>{
  assert.equal(plan('Design dashboard. Move from draft to review').routes[0].id,'R2');
  assert.equal(plan('Review dashboard').routes[0].id,'R3');
});
test('Blind schedule contains 450 unique tickets and incomplete data cannot score',t=>{
  const dir=join(temp(t),'run');
  assert.equal(prepare(dir).tasks,450);
  assert.equal(briefs.length,50);
  const blind=JSON.parse(readFileSync(join(dir,'blind/ratings.json')));
  assert.equal(new Set(blind.map(x=>x.id)).size,450);
  assert.ok(blind.every(x=>!Object.hasOwn(x,'variant')));
  assert.throws(()=>scoreDir(dir));
  assert.throws(()=>prepare(dir));
});
function fixture(){
  const job=schedule(5,2);
  const usage=job.tasks.map(({id})=>({id,model:'fixture',settings:'same',elapsedMs:1,fixes:0,turns:[{inputTokens:10,outputTokens:2}]}));
  const ratings=job.tasks.map(({id,brief,variant})=>({id,brief:briefs[brief-1],
    ratings:Object.fromEntries(Object.keys(weights).map(k=>[k,variant===graph.orchestrator_version?5:3]))}));
  return {job,usage,ratings};
}
test('Pair and bootstrap at prompt level, independent of order',()=>{
  const {job,usage,ratings}=fixture();
  const r=analyze(job,usage.reverse(),ratings.reverse());
  assert.equal(r.means.control.tokens,12);
  assert.ok(Math.abs(r.candidateMinus.control.quality.mean-2)<1e-8);
  assert.deepEqual(r.candidateMinus.control.fixes.bootstrap95,[0,0]);
});
for(const [key,mutate] of Object.entries({
  duplicate:({usage})=>usage[1].id=usage[0].id,
  missing:({ratings})=>ratings.pop(),
  settings:({usage})=>usage[1].settings='other',
  model:({usage})=>usage[0].model='other',
  timing:({usage})=>usage[0].elapsedMs=0,
  empty:({usage})=>usage[0].turns=[],
  negative:({usage})=>usage[0].turns[0].inputTokens=-1,
  rating:({ratings})=>ratings[0].ratings.fit=6,
  brief:({ratings})=>ratings[0].brief='other',
  revision:({job})=>job.version='old',
  bank:({job})=>job.bank='wrong'
})) test('Reject study mismatch '+key,()=>{
  const data=fixture();mutate(data);
  assert.throws(()=>analyze(data.job,data.usage,data.ratings));
});
const optional={skip:process.env.DM_BROWSER_TEST!=='1'};
test('Sharp decodes both formats without upscaling',optional,async t=>{
  const path=temp(t),src=join(path,'image.png');
  const sharp=(await import('sharp')).default;
  await sharp({create:{width:520,height:260,channels:3,background:'#124b3e'}}).png().toFile(src);
  const r=await picture(src,join(path,'output'));
  assert.equal(r.variants.length,4);
  for(const image of r.variants){
    const meta=await sharp(readFileSync(join(path,'output',image.name))).metadata();
    assert.equal(meta.width,image.width);assert.equal(meta.height,image.width/2);
  }
});
test('SVG preserves viewBox and target identities',optional,t=>{
  const root=temp(t),src=join(root,'src.svg'),dst=join(root,'out.svg');
  writeFileSync(src,'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2 2"><!--note--><circle id="dot" r="1"/></svg>');
  const r=vector(src,dst);assert.ok(r.after<r.before);
  const s=readFileSync(dst,'utf8');
  assert.ok(s.includes('viewBox')&&s.includes('id="dot"'));
  assert.throws(()=>vector(src,dst));
});
test('Khronos validator rejects an invalid mesh index',optional,async t=>{
  const src=join(temp(t),'scene.gltf');
  writeFileSync(src,JSON.stringify({asset:{version:'2.0'},nodes:[{mesh:10}]}));
  assert.equal((await validateModel(src)).pass,false);
  writeFileSync(src,JSON.stringify({asset:{version:'2.0'}}));
  assert.equal((await validateModel(src)).pass,true);
});
