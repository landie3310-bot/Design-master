import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { graph, plan, find } from '../scripts/planner.mjs';
import { tokens, review, contrast, scale } from '../scripts/quality.mjs';
import pixelDiff from '../tools/pixel-diff.js';

const read = p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'));
const cases=read('routes.json');
const ids=p=>p.routes.map(r=>r.id);
test('all graph nodes have bilingual coverage and a unique priority',()=>{
  const keys=Object.keys(graph.routes).sort();
  assert.deepEqual(cases.map(([id])=>id).sort(),keys);
  assert.deepEqual([...graph.priority].sort(),keys);
});
for (const [id,en,ru] of cases) for(const text of [en,ru]) test(id+' · '+text,()=>{
  const result=plan(text);
  assert.equal(result.routes[0].id,id);
  assert.ok(result.routes[0].checks.length);
  assert.match(result.routes[0].owner,/^sources\/.*\.(md|py)$/);
});
test('Russian morphology, mixed scripts and review boundaries',()=>{
  const dashboard=plan('Дэшборд аналитики для SaaS: KPI, графики по выручке, cohorts');
  assert.deepEqual(ids(dashboard),['R2','R8']);
  assert.equal(dashboard.stages.length,7);
  assert.equal(dashboard.stages[4].owner,dashboard.routes[0].owner);
  assert.ok(dashboard.gates.includes('chart'));
  assert.equal(plan('Лендинг, ничего не меняй').stages.length,0);
  assert.equal(plan('Покритикуй чекаут, ничего не меняй').mode,'review');
  assert.equal(plan('Этот лендинг выглядит как сгенерённый ИИ, почини').routes[0].id,'R4');
  assert.deepEqual(ids(plan('3D landing page with GSAP')),['R1','R32','R14']);
  assert.equal(plan('Экран онбординга для iOS-приложения, SwiftUI').routes[0].id,'R9');
});
test('unknowns, false positives and incompatible platforms',()=>{
  for (const q of ['make it better','bios chocolate','iOS and Android']) assert.equal(plan(q).status,'triage');
  for (const route of ['R400','R1+R1','R9+R10','R0+R11']) assert.throws(()=>plan('x',{route}));
  assert.throws(()=>plan('x',{maturity:'ancient'}));
  assert.throws(()=>plan('padding',{domain:'toString'}));
});
test('manual route, stage limits and domains',()=>{
  assert.equal(plan('site',{route:'R1+R7'}).stages.length,0);
  assert.deepEqual(plan('chart',{route:'R0',domain:'charts_only'}).gates,['chart']);
  assert.equal(plan('padding').contract,'minimal');
  assert.equal(plan('padding').limits.concurrent,1);
  assert.equal(plan('Motion system').routes[0].id,'R20');
  assert.equal(find('RTL')[0].id,'R29');
  assert.deepEqual(find('impossibletopic'),[]);
});
test('unrounded contrast, polarity, shorthand and alpha rejection',()=>{
  assert.equal(contrast('#000','#FFF').ratio,21);
  assert.equal(contrast('#777','#fff').aa,false);
  assert.equal(contrast('#767676','#fff').aa,true);
  assert.deepEqual(contrast('#abc','#123'),contrast('#112233','#aabbcc'));
  assert.throws(()=>contrast('#fffa','#fff'));
});
test('fluid endpoints and invalid ranges',()=>{
  assert.equal(scale(16,32,400,1200),'clamp(1rem, 0.5rem + 2vw, 2rem)');
  assert.throws(()=>scale(12,14,500,500));
});
test('themes, aliases, cycles, unknowns, types, thresholds',()=>{
  const sample=()=>read('../examples/themes.json');
  assert.equal(tokens(sample()).pass,true);
  for(const value of ['{missing}','{light.text}','#fff','bad']){
    const data=sample();data.tokens.ink.$value=value;
    assert.equal(tokens(data).pass,false);
  }
  const data=sample();data.tokens.ink.$type='number';
  assert.match(tokens(data).errors.join(' '),/Type mismatch/);
  assert.throws(()=>tokens({...sample(),pairs:[]}));
  assert.throws(()=>tokens({...sample(),pairs:[['ink','paper',0]]}));
});
test('missing evidence, one viewport, failed constraints and exhausted rounds',()=>{
  const sample=()=>read('../examples/review.json');
  assert.equal(review(sample()).pass,true);
  for(const mutate of [s=>s.screens[1].width=s.screens[0].width,s=>delete s.keyboard,
    s=>s.screens[0].consoleErrors=1,s=>s.screens[1].overflow=true,s=>s.fixRounds=3,
    s=>s.constraints[0].met=false,s=>s.reducedMotion.evidence=' ',s=>delete s.screens[1].states.error]){
    const data=sample();mutate(data);assert.equal(review(data).pass,false);
  }
});
test('RGBA difference threshold and inclusive bounds',()=>{
  const a=new Uint8Array(24), b=a.slice(), mask=a.slice();
  b[0]=8;b[7]=9;b[22]=255;
  assert.deepEqual(pixelDiff(a,b,mask,3,8),{count:2,bounds:[1,0,2,1]});
  assert.equal(mask[4],255);
  assert.deepEqual(pixelDiff(a,a,mask,3,0),{count:0,bounds:null});
});
test('CLI pipes, exit codes and paths independent of working directory',()=>{
  const cli=(args,input)=>spawnSync(process.execPath,[fileURLToPath(new URL('../scripts/dm.mjs',import.meta.url)),...args],
    {input,encoding:'utf8',cwd:new URL('.',import.meta.url)});
  assert.equal(cli(['plan','unknown']).status,1);
  assert.equal(cli(['plan','test','--bad']).status,2);
  assert.equal(cli(['tokens','-'],'{').status,2);
  assert.equal(cli(['review','-'],JSON.stringify(read('../examples/review.json'))).status,0);
  assert.equal(cli(['show','R22']).status,0);
});
