import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { plan } from '../scripts/planner.mjs';
import { focus } from '../scripts/context.mjs';
import { doctor, inspect, explain, registry, toolsFor } from '../scripts/diagnostics.mjs';

const cli=(...args)=>spawnSync(process.execPath,[fileURLToPath(new URL('../scripts/dm.mjs',import.meta.url)),...args],{encoding:'utf8'});
const fixture=t=>{
  const dir=mkdtempSync(join(tmpdir(),'dm-scopes-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  return dir;
};

for(const brief of ['Лендинг, только анализ, без внесения изменений','Посмотри сайт, ничего не пиши в файлы',
  'Проверь сайт, оставь код как есть','Website analysis only','Review the site, leave the code unchanged','Сайт, не трогай файл']){
  test('No writes · '+brief,()=>{
    const result=plan(brief);
    assert.equal(result.mode,'review');
    assert.deepEqual(result.stages,[]);
    assert.deepEqual(toolsFor(result).tools,[]);
  });
}
for(const [brief,name] of [
  ['Сайт, не трогай файл logo.svg','logo.svg'],
  ['Сделай лендинг, не меняй logo.svg. Добавь GSAP','logo.svg'],
  ['Сделай сайт, не меняй цвета и добавь GSAP','цвета'],
  ["Build a site, don't change the file public/brand.mark.svg and add GSAP",'public/brand.mark.svg'],
  ['Build landing, do not edit "UI Kit/Header.tsx"','UI Kit/Header.tsx']
]){
  test('Protected object · '+brief,()=>{
    const p=plan(brief);
    assert.equal(p.mode,'execute');
    assert.deepEqual(p.preserve,[name]);
    assert.ok(focus(brief).includes(name));
    if(brief.includes('GSAP')) assert.ok(p.routes.some(r=>r.id==='R14'));
  });
}
for(const [brief,rule,area] of [
  ['Сайт с 3D, но без 3D на мобильном','exclude','мобильном'],
  ['3D landing without 3D on mobile','exclude','mobile'],
  ['Сделай лендинг с анимацией только на десктопе','only','десктопе'],
  ['Landing with motion only on desktop','only','desktop'],
  ['Сайт с анимацией, кроме шапки','exclude','шапки'],
  ['Landing with animation except in the header','exclude','header']
]){
  test('Device or section · '+brief,()=>{
    const p=plan(brief);
    assert.equal(p.status,'planned');
    assert.equal(p.scopes[0].rule,rule);
    assert.equal(p.scopes[0].area,area);
    assert.equal(p.routes[1].id,brief.includes('3D')?'R32':'R14');
    assert.ok(focus(brief).includes(rule+' '+area));
  });
}
for(const [brief,route] of [['Лендинг без 3D, но с 3D'],['Landing with GSAP and without GSAP'],
  ['Landing without 3D','R1+R32'],['Сайт без анимаций','R14'],['iOS, not Android','R10']]){
  test('Contradiction · '+brief,()=>{
    const p=plan(brief,{route});
    assert.equal(p.status,'triage');
    assert.ok(p.conflicts.length);
    assert.deepEqual(p.stages,[]);
    assert.equal(p.policy,'No file edits');
  });
}
test('A platform can be a topic or an actual target',()=>{
  for(const b of ['Собери лендинг о курсах Android для iOS-разработчиков','Website about Android and iOS']){
    const p=plan(b);
    assert.deepEqual(p.topics,['android','ios']);
    assert.deepEqual(p.routes.map(r=>r.id),['R1']);
  }
  assert.equal(plan('Native iOS and Android').status,'triage');
});
test('Postposed exclusions and migrations',()=>{
  for(const b of ['Лендинг: GSAP не нужен, используй CSS','Landing, GSAP is not needed']){
    assert.deepEqual(plan(b).routes.map(r=>r.id),['R1']);
    assert.equal(plan(b).excluded,'gsap');
  }
  for(const b of ['Перенеси сайт с GSAP на CSS','Move the website from GSAP to CSS']){
    assert.deepEqual(plan(b).migrations,[{from:'gsap',to:'css'}]);
    assert.doesNotMatch(focus(b),/gsap-core/);
  }
  assert.doesNotMatch(focus('Сайт с 3D, но без Three.js'),/threejs-/);
});
test('Doctor flags missing and inconsistent checkouts',t=>{
  const dir=fixture(t);
  assert.equal(doctor(dir).pass,false);
  writeFileSync(join(dir,'graph.json'),'{}');
  assert.ok(doctor(dir).issues.includes('Check route priorities'));
  const r=cli('doctor');
  const report=JSON.parse(r.stdout);
  assert.equal(r.status,report.pass?0:1);
  assert.equal(report.routes,35);
  assert.ok(report.references>=35);
});
test('Inspect reads only known project markers, no scripts or secrets',t=>{
  const dir=fixture(t);
  mkdirSync(join(dir,'.storybook'));
  writeFileSync(join(dir,'package.json'),JSON.stringify({scripts:{test:'secret'},dependencies:{react:'^19.0.0',next:'private-repo',unrelated:'1'}}));
  const before=readdirSync(dir);
  const info=inspect(dir);
  assert.deepEqual(info.declared,{react:'^19.0.0',next:'custom'});
  const selected=toolsFor(plan('Sales dashboard'),dir);
  assert.ok(selected.tools.some(t=>t.id==='storybook'));
  assert.ok(!selected.tools.some(t=>t.id==='shadcn'));
  assert.deepEqual(readdirSync(dir),before);
  assert.deepEqual(JSON.parse(cli('inspect',dir).stdout),info);
});
test('Only matched tools are offered, never in planning mode',()=>{
  assert.equal(new Set(registry.map(t=>t.id)).size,registry.length);
  assert.deepEqual(toolsFor(plan('/plan landing with 3D')).tools,[]);
  assert.deepEqual(toolsFor(plan('Adjust padding')).tools,[]);
  assert.ok(!toolsFor(plan('3D landing without Blender')).tools.some(t=>t.id==='blender'));
  assert.ok(JSON.parse(cli('tools','Landing with Lighthouse').stdout).tools.some(t=>t.id==='lighthouse'));
  assert.equal(cli('tools','Landing','--project').status,2);
});
test('Why exposes cues and respects conflicts',()=>{
  assert.equal(explain(plan('Landing with GSAP')).routes[1].role,'support');
  const result=cli('why','Landing without 3D','--route','R1+R32');
  assert.equal(result.status,1);
  assert.equal(JSON.parse(result.stdout).status,'triage');
});
test('Keep the mobile exclusion scoped after an imperative',()=>{
  for(const brief of ["3D landing, don't use 3D on mobile","Лендинг с 3D, не добавляй 3D на телефоне"]){
    const p=plan(brief);
    assert.deepEqual(p.routes.map(r=>r.id),['R1','R32']);
    assert.equal(p.scopes[0].rule,'exclude');
  }
});
test('Check category exclusions against explicitly requested libraries',()=>{
  for(const brief of ['Сайт с GSAP без анимаций','Landing with Three.js without 3D']){
    assert.equal(plan(brief).status,'triage');
  }
});
test('An MCP opt-out suppresses MCP packages but keeps the local alternatives',t=>{
  const dir=fixture(t);
  mkdirSync(join(dir,'.storybook'));
  const ids=toolsFor(plan('3D landing without MCP'),dir).tools.map(t=>t.id);
  assert.ok(ids.includes('playwright'));
  assert.ok(!ids.includes('chrome-devtools'));
  assert.ok(!toolsFor(plan('Dashboard without MCP'),dir).tools.some(t=>t.id==='storybook'));
});
test('A named exception keeps the rest of the page static',()=>{
  for(const brief of ['Create landing with no motion except a GSAP logo','Сайт без анимаций, кроме GSAP логотипа']){
    assert.equal(plan(brief).status,'planned');
    assert.match(focus(brief),/Scope: gsap only (logo|логотипа)/);
  }
});
