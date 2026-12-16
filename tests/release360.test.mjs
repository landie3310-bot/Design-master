import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { plan } from '../scripts/planner.mjs';
import { focus } from '../scripts/context.mjs';
import { tasks } from '../scripts/brief-eval.mjs';
import { pins,inspectPin } from '../scripts/source-report.mjs';

const expected=['R0','R3','R1','R1','R2','R4','R8','R11','R9','R7','R21','R16'];
for(const [i,t] of tasks.entries()) test(t.id+' planner regression',()=>{
  const p=plan(t.brief);
  assert.equal(p.routes[0].id,expected[i]);
  if(i===1) assert.equal(p.mode,'review');
  if(i===2) assert.equal(p.stages.length,7);
  if(i===4) assert.ok(p.routes.some(r=>r.id==='R8'));
  if(i===9) assert.equal(p.mode,'explore');
  if(i===10) assert.match(focus(t.brief),/R0 to R21/);
  if(i===11) assert.equal(p.limits.fixes,2);
});
test('Audience and audit are different intents',()=>{
  for(const s of ['Лендинг для аудитории 25–35','Сайт с молодой аудиторией','Лендинг, целевая аудитория студенты'])
    assert.equal(plan(s).routes[0].id,'R1');
  for(const s of ['Аудит сайта','Нужны результаты аудита сайта','Подготовь сайт к аудиту'])
    assert.equal(plan(s).mode,'review');
});
test('Scope growth preserves plan and review, including a forced fast path',()=>{
  const b='Adjust padding and rework the entire card';
  assert.equal(plan(b).routes[0].id,'R21');
  assert.equal(plan(b,{route:'R0'}).status,'triage');
  assert.equal(plan('/plan '+b).mode,'plan');
  assert.equal(plan(b+', no edits').mode,'review');
  assert.equal(plan('Adjust padding').escalation,undefined);
});
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const table=read('SOURCES.lock.md'),lock=JSON.parse(read('sources.lock.json'));
const list=pins(table,lock),first=list[0];
test('All pins map to one repository and branch each',()=>{
  assert.equal(list.length,Object.keys(lock).length);
  assert.throws(()=>pins(table+'\n'+table,lock));
  assert.throws(()=>pins(table.replace(first.commit,'deadbeef'),lock));
  assert.throws(()=>pins('',lock));
});
test('A matching commit needs no review',async()=>{
  const row=await inspectPin(first,async(url,o)=>{
    assert.equal(url,'https://api.github.com/repos/'+first.repo+'/branches/'+first.branch);
    assert.equal(o.redirect,'error');
    return Response.json({commit:{sha:first.commit}});
  });
  assert.equal(row.status,'same');
});
test('Only differences with valid commit hashes yield comparison URLs',async()=>{
  const sha='a'.repeat(40);
  const row=await inspectPin(first,async()=>Response.json({commit:{sha}}));
  assert.equal(row.status,'review');
  assert.ok(row.compare.endsWith(first.commit+'...'+sha));
});
test('Rate limits, errors and invalid heads cannot pretend to be current',async()=>{
  for(const request of [async()=>new Response('',{status:403}),async()=>{throw Error();},
    async()=>Response.json({commit:{sha:'bad'}})]){
    const row=await inspectPin(first,request,'secret');
    assert.equal(row.status,'unknown');
    assert.ok(!JSON.stringify(row).includes('secret'));
  }
});
