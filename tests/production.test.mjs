import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
import { plan } from '../scripts/planner.mjs';
import { focus } from '../scripts/context.mjs';
import { capture, verify, states } from '../scripts/evidence.mjs';

import { collect, score } from '../scripts/benchmark.mjs';

const cases=[["Лендинг без 3D и анимаций",["R1"]],
  ["iOS-приложение, не Android",["R9"]],
  ["Лендинг с GSAP, Three.js и Lighthouse",["R1","R32","R14","R34"]],
  ["Премиальный сайт Porsche с 3D, без слопа",["R1","R32"]],
  ["iOS, not Android",["R9"]],
  ["Android without iOS",["R10"]],
  ["Landing without animation or Three.js",["R1"]],
  ["Landing without 3D but with GSAP",["R1","R14"]],
  ["Remove AI slop from website",["R4"]],
  ["Optimize website LCP",["R34"]],
  ["Create a website with WCAG and GSAP",["R1","R14","R16"]],
  ["Сайт с 3D без GSAP и Lighthouse",["R1","R32"]],
  ["Лендинг не только с GSAP, но и с Three.js",["R1","R32","R14"]]];
for(const [brief,expected] of cases) test(brief,()=>{
  const p=plan(brief);
  assert.deepEqual(p.routes?.map(r=>r.id),expected);
  if(expected[0]==='R1') assert.equal(p.stages.length,7);
});
test('excluded tools stay out of active gates and specialist suggestions',()=>{
  const p=plan('Landing with 3D without Lighthouse');
  assert.ok(!p.gates.includes('performance'));
  assert.doesNotMatch(focus('Лендинг с анимацией без GSAP'),/gsap-core/);
  assert.equal(plan('iOS and Android').status,'triage');
  assert.equal(plan('Landing, do not edit').mode,'review');
});
test('declared evidence alone fails strict verification',()=>{
  const sample=JSON.parse(readFileSync(new URL('../examples/review.json',import.meta.url)));
  assert.equal(verify(sample,tmpdir()).pass,false);
});
test('Chromium captures, overflow and tamper detection',{skip:!process.env.DM_BROWSER_TEST},async t=>{
  const dir=mkdtempSync(join(tmpdir(),'dm-browser-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const config={states:{}};
  for(const name of states) {
    const file=join(dir,name+'.html');
    writeFileSync(file,'<!doctype html><html lang="en"><title>Orders</title><main id="'+name+'"><h1>'+name+'</h1></main></html>');
    config.states[name]={url:pathToFileURL(file).href,ready:'#'+name};
  }
  const out=join(dir,'pass');
  const result=await capture(config,out);
  assert.equal(result.captures,8);
  const review=JSON.parse(readFileSync(result.manifest));
  assert.equal(verify(review,out).pass,false);
  for(const k of ['keyboard','reducedMotion','primaryAction','visual','copy'])
    review[k]={pass:true,evidence:'Synthetic fixture'};
  assert.deepEqual(verify(review,out).errors,[]);
  review.screens[0].interaction={...review.screens[0].captures.default,pass:true};
  assert.ok(verify(review,out).errors.some(e=>e.includes('after')&&e.includes('reused path')));
  delete review.screens[0].interaction;
  writeFileSync(join(out,'390-empty.png'),readFileSync(join(out,'390-error.png')));
  assert.ok(verify(review,out).errors.some(e=>e.includes('digest mismatch')));
  review.screens[0].captures.empty.sha256=review.screens[0].captures.error.sha256;
  assert.ok(verify(review,out).errors.some(e=>e.includes('identical pixels')));
  writeFileSync(join(dir,'default.html'),'<main id="default" style="width:800px">Overflow</main>');
  const bad=await capture({states:{default:config.states.default}},join(dir,'fail'));
  assert.equal(bad.pass,false);
  const screens=JSON.parse(readFileSync(bad.manifest)).screens;
  assert.deepEqual(screens.map(s=>s.overflow),[true,false]);
});

test('blind scoring follows hidden assignment, counts total usage and rejects blank ratings',()=>{
  const rating=n=>({task:n,hierarchy:n,craft:n,responsive:n,usability:n});
  const runs={A:{inputTokens:10,outputTokens:100,pass:false},B:{inputTokens:20,outputTokens:120,pass:true}};
  const keys=['A','B'].map((skill,i)=>({id:String(i),skill,runs,brief:'test'}));
  const pairs=keys.map(({id,brief})=>({id,brief,A:rating(3),B:rating(5)}));
  const result=score(pairs,keys);
  assert.equal(result.wins,1);
  assert.equal(result.losses,1);
  assert.equal(result.withSkill.meanTokens,125);
  pairs[0].A.craft=null;
  assert.throws(()=>score(pairs,keys),/Score every/);
});

test('paired browser harness isolates assignments and preserves identical settings',{skip:!process.env.DM_BROWSER_TEST},async t=>{
  const dir=mkdtempSync(join(tmpdir(),'dm-pairs-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const calls=[];
  const dest=join(dir,'experiment');
  await collect({model:'fixture',mode:'agent',settings:{temperature:0},briefs:['Landing'],repeats:2,
    interactions:[{trigger:'#try',target:'output',contains:'Done'}]},async args=>{
    calls.push([args.seed,Boolean(args.skill)]);
    const file=join(args.dir,'fixture.html');
    writeFileSync(file,`<main><button id="try" onclick="document.querySelector('output').textContent='Done'">Go</button><output>${args.seed?'Done':'Start'}</output></main>`);
    return {model:args.model,turns:[{inputTokens:4,outputTokens:3},{inputTokens:6,outputTokens:2}],inputTokens:10,outputTokens:5,url:pathToFileURL(file).href,ready:'main'};
  },dest);
  assert.deepEqual(calls.sort(),[[0,false],[0,true],[1,false],[1,true]]);
  const scores=readFileSync(join(dest,'blind','scores.json'),'utf8');
  assert.doesNotMatch(scores,/skill|tokens|private/i);
  assert.equal(JSON.parse(scores).length,2);
  for(const n of [1,2]){
    const key=JSON.parse(readFileSync(join(dest,'private','pair-'+n+'.json')));
    for(const label of ['A','B']){
      assert.equal(key.runs[label].interaction,n===1);
      assert.equal(key.runs[label].pass,n===1);
      for(const width of [390,1440]) assert.ok(readFileSync(join(dest,'blind','pair-'+n+'-'+label+'-'+width+'-after.png')).length>64);
    }
  }
});

test('reject route drift before generation',async()=>{
  await assert.rejects(collect({model:'fixture',settings:{},briefs:['Landing'],repeats:2,expectedRoutes:[['R14']]},
    ()=>assert.fail('should not generate'),tmpdir()),/Unexpected routes/);
});

test('agent benchmark rejects missing turns before rendering',async t=>{
  const dir=mkdtempSync(join(tmpdir(),'dm-usage-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  await assert.rejects(collect({model:'fixture',mode:'agent',settings:{},briefs:['Landing'],repeats:2},
    async()=>({model:'fixture',inputTokens:20,outputTokens:10,turns:[{inputTokens:1,outputTokens:2}]}),
    join(dir,'trial')),/per-turn usage/);
});
