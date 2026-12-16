import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { plan } from '../scripts/planner.mjs';
import { focus } from '../scripts/context.mjs';

const read = file=>JSON.parse(readFileSync(new URL(file,import.meta.url),'utf8'));
for(const [brief,expected] of read('constraints.json')) test('Scope · '+brief,()=>{
  const p=plan(brief);
  const ids=p.routes?.map(r=>r.id) ?? [];
  if(expected==='skip') return assert.equal(p.status,'triage');
  assert.equal(p.status,'planned');
  if(expected==='ro'){
    assert.ok(['plan','review'].includes(p.mode));
    assert.deepEqual(p.stages,[]);
    assert.match(focus(brief),/No file edits/);
  } else if(expected==='rw'){
    assert.equal(p.mode,'execute');
    assert.match(focus(brief),/Keep unchanged:/);
  } else if(expected==='design'){
    assert.ok([...ids,...p.otherMatches].includes('R11'));
  } else if(expected.startsWith('-')){
    assert.ok(ids.includes('R1'));
    assert.ok(!ids.includes(expected.slice(1)));
  } else assert.deepEqual(ids,expected.split('+'));
});

test('plan mode survives overrides and triage',()=>{
  for(const p of [plan('/plan landing',{route:'R1'}),plan('/plan iOS and Android'),plan('/plan расход токенов в MCP')]){
    assert.equal(p.mode,'plan');
    assert.equal(p.policy,'No file edits');
    assert.equal(p.stages.length,0);
  }
  assert.equal(plan('Лендинг, ничего не изменяй').mode,'review');
  assert.equal(plan('Лендинг, не меняй логотип').preserve[0],'логотип');
  assert.equal(plan('Build a site, don’t change the logo').preserve[0],'the logo');
  assert.equal(plan('Лендинг без изменений вообще').mode,'review');
});
test('static builds keep polish and accessible states without a motion specialist',()=>{
  for(const b of ['Лендинг без 3D и анимаций','Landing without motion']){
    const p=plan(b);
    assert.equal(p.stages.length,7);
    assert.equal(p.stages[5].artifact,'static-state-pass');
    assert.doesNotMatch(focus(b),/motion-pass|emil-skills/);
    assert.ok(p.gates.includes('reduced-motion'));
  }
  assert.match(focus('Сайт с GSOP'),/gsap-core/);
  assert.match(focus('Сайт с анимацией без GSAP'),/motion-pass/);
});
test('benchmark routes stay full-cycle, including the lamp product page',()=>{
  const spec=read('../examples/benchmark.json');
  for(const [i,brief] of spec.briefs.entries()){
    const p=plan(brief);
    assert.deepEqual(p.routes.map(r=>r.id),spec.expectedRoutes[i]);
    assert.equal(p.stages.length,7);
  }
  assert.equal(plan('Страница товара с анимацией').routes[0].id,'R1');
});
