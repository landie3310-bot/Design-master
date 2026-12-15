import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { graph, plan } from '../scripts/planner.mjs';
import { focus, read, sections } from '../scripts/context.mjs';
import { report, inspectPage } from '../scripts/reports.mjs';

const file=s=>readFileSync(new URL('../'+s,import.meta.url),'utf8').replace(/\r\n/g,'\n');
const cases=JSON.parse(file('tests/routes.json'));
const run=(script,...args)=>spawnSync(process.execPath,[fileURLToPath(new URL('../scripts/'+script,import.meta.url)),...args],{encoding:'utf8'});

test('every bilingual brief retains owners, checks, outputs, gates and stage order in compact form',()=>{
  let compact=0,verbose=0;
  for (const [,en,ru] of cases) for(const b of [en,ru]) {
    const p=plan(b),s=focus(b);
    for(const r of p.routes) {
      assert.ok(s.includes(r.id+' '+r.owner));
      if(r.artifact!==r.name) assert.ok(s.includes(r.artifact));
      for(const check of r.checks) assert.ok(s.includes(check));
    }
    for(const gate of p.gates) assert.ok(s.includes(gate));
    for(const stage of p.stages) assert.ok(s.includes(stage.id+' '+stage.artifact));
    assert.ok(s.includes(p.policy));
    compact+=s.length;
    verbose+=JSON.stringify(p,null,2).length;
  }
  assert.ok(compact<verbose*0.7);
  assert.ok(file('SKILL.md').length<5000);
});
test('route cue sets are unique even in a checkout without the full source inventory',()=>{
  for (const [id,r] of Object.entries(graph.routes))
    assert.equal(new Set(r.cues).size,r.cues.length,id);
});

test('compact mode preserves explicit review and unresolved triage',()=>{
  assert.match(focus('dashboard, no edits'),/No file edits/);
  assert.equal(focus('iOS and Android').status,'triage');
  assert.match(focus('checkout',{route:'R0',domain:'review_only'}),/No file edits/);
  assert.equal(run('dm.mjs','focus','unclear').status,1);
});
test('specialists are contextual and opt-in by technology',()=>{
  const mixed=focus('Лендинг с Three.js, шейдерами, GSAP и ScrollTrigger');
  assert.match(mixed,/gsap-scrolltrigger/);
  assert.match(mixed,/threejs-shaders/);
  assert.match(focus('GSAP timeline for React'),/gsap-react/);
  assert.match(focus('R3F GLB'),/threejs-loaders/);
  assert.doesNotMatch(focus('simple CSS animation'),/gsap-core/);
  assert.doesNotMatch(focus('Android onboarding'),/threejs|gsap/);
  assert.match(focus('Lighthouse audit'),/R3\+R34/);
});
test('all specialist documents have lossless page coverage',()=>{
  assert.ok(Object.keys(graph.specialists).length>=23);
  for(const [name,s] of Object.entries(graph.specialists)) {
    const expected=file('sources/'+s.file);
    assert.ok(read(name).includes('L1'));
    const output=[];
    for(let n=1;n<=Math.ceil(Array.from(expected).length/3200);n++) {
      const body=read(name,'all',String(n)).split('\n').slice(1).join('\n');
      assert.ok(Array.from(body).length<=3200);
      output.push(body);
    }
    assert.equal(output.join(''),expected);
    assert.equal(sections(expected).map(part=>part.body).join('\n'),expected);
  }
});
test('fenced Markdown headings do not split examples, bad keys and pages fail',()=>{
  const sample=['Intro','## Head','~~~js','# inside','~~~','## End'].join('\n');
  assert.deepEqual(sections(sample).map(p=>p.title),['Preamble','Head','End']);
  assert.throws(()=>read('../LICENSE'));
  assert.throws(()=>read('protocol','0'));
  assert.throws(()=>read('protocol','all','500'));
  assert.throws(()=>read('stage5'));
  assert.match(read('R34'),/core-web-vitals/);
  assert.match(read('gsap-scrolltrigger'),/Cleanup/);
});
test('axe keeps manual checks, count and full target detail',async()=>{
  const raw={violations:[{id:'color-contrast',impact:'serious',nodes:[
    {target:['#a'],html:'large source',failureSummary:'low contrast'},{target:['#b']}]}],
    incomplete:[{id:'label',nodes:[]}]};
  const page={};
  class Builder {constructor(o){assert.equal(o.page,page)} analyze(){return raw}}
  const {summary}=await inspectPage(page,Builder);
  assert.equal(summary.manual,1);
  assert.equal(summary.findings[0].count,2);
  assert.doesNotMatch(JSON.stringify(summary),/large source/);
  assert.deepEqual(report(raw,'color-contrast')[0].nodes[1].target,['#b']);
  assert.throws(()=>report({violations:[]}));
});
test('Lighthouse distinguishes zero, missing metrics, manual checks and failed runs',()=>{
  const lhr={categories:{performance:{score:0.6}},audits:{
    'cumulative-layout-shift':{numericValue:0,score:1},
    'total-blocking-time':{numericValue:430,numericUnit:'millisecond',score:0.4},
    'focus-order':{scoreDisplayMode:'manual',score:null}
  }};
  const r=report({lhr});
  assert.equal(r.scope,'lab');
  assert.equal(r.measurements['cumulative-layout-shift'].value,0);
  assert.equal(r.findings.length,2);
  assert.equal(report(lhr,'total-blocking-time').numericValue,430);
  assert.throws(()=>report({...lhr,runtimeError:{message:'unavailable'}}));
  assert.throws(()=>report(lhr,'constructor'));
});
test('standalone entry only writes one file and protects non-generated installs',t=>{
  const dir=mkdtempSync(join(tmpdir(),'dm-entry-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const dest=join(dir,'design-master-full');
  assert.equal(run('entry.mjs',dest).status,0);
  assert.deepEqual(readdirSync(dest),['SKILL.md']);
  assert.equal(run('entry.mjs',dest,'--refresh').status,0);
  writeFileSync(join(dest,'SKILL.md'),'custom');
  assert.equal(run('entry.mjs',dest,'--refresh').status,2);
  assert.equal(readFileSync(join(dest,'SKILL.md'),'utf8'),'custom');
});
