import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync,writeFileSync,mkdtempSync,rmSync,existsSync,mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';
import { lab } from '../scripts/lab.mjs';
import { memory } from '../scripts/studio.mjs';
import { install,rollback } from '../scripts/wizard.mjs';
import { sceneMetrics,qualityController } from '../examples/adaptive.mjs';
import { sequence } from '../examples/choreography.mjs';
import { createRequire } from 'node:module';
const req=createRequire(import.meta.url);
const optional={skip:process.env.DM_BROWSER_TEST!=='1'};
function temp(t){
  const dir=mkdtempSync(join(tmpdir(),'dm-lab-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  return dir;
}
test('Compose multiple jobs without losing plan mode',async()=>{
  const r=await lab('compose',{brief:'/plan промостраница без 3D; отдельно панель аналитики',previous:['R32']});
  assert.deepEqual(r.sequence,['R1','R2']);assert.deepEqual(r.removed,['R32']);
  assert.ok(r.tasks.every(t=>t.mode==='plan'));assert.equal(r.tasks[0].confidence,null);
  await assert.rejects(lab('calibrate',{observations:[{brief:'x',expected:'bad'}]}));
});
test('Calibration uses observed labels',async()=>{
  const observations=Array.from({length:10},(_,i)=>({brief:'Landing '+i,expected:i?'R1':'R2'}));
  assert.equal((await lab('compose',{brief:'Landing',observations})).tasks[0].confidence.empirical,.9);
});
test('Search is bounded and ignores previously supplied bodies',async()=>{
  const q={keys:['protocol','protocol'],query:'route',bytes:4096};
  const r=await lab('retrieve',q);assert.ok(r.pages.length&&r.used<=q.bytes);
  const known=r.pages.map(p=>p.id);
  assert.ok((await lab('retrieve',{...q,known})).pages.every(p=>!known.includes(p.id)));
});
test('Measured usage does not double count images',async()=>{
  const data={turns:[{inputTokens:9,outputTokens:7,imageTokens:5}],limit:30,imageLimit:4};
  const r=await lab('usage',data);
  assert.equal(r.total,16);assert.equal(r.imageRemaining,-1);
  assert.deepEqual((await lab('usage',{...data,previous:r.changed.map(x=>x.id)})).changed,[]);
  data.turns[0].imageTokens=10;await assert.rejects(lab('usage',data));
});
test('Archive, stale project, restore, reject overwrite',async t=>{
  const root=temp(t),file=join(root,'history.json');
  memory(root,'save','direction','Still life');
  await lab('archive',{root,out:file});assert.deepEqual(memory(root,'show'),{});
  writeFileSync(join(root,'DESIGN.md'),'new');assert.deepEqual((await lab('drift',{root,file})).changed,['DESIGN.md']);
  await lab('restore',{root,file});assert.equal(memory(root,'show').direction,'Still life');
  await assert.rejects(lab('restore',{root,file}));
});
test('Multiple brands, Tailwind and conservative CSS migration',async t=>{
  const root=temp(t),out=join(root,'tokens');
  const r=await lab('system',{brands:{one:'#f53',two:'#202024'},out});
  assert.equal(r.themes.length,4);assert.ok(existsSync(join(out,'tailwind.preset.cjs')));
  const file=join(root,'app.css');writeFileSync(file,'p{color:#f53;background:#ffddff}/* color:#f53; */');
  await lab('audit',{file,themeFile:join(out,'one-light.json'),out:file+'.new'});
  assert.equal(readFileSync(file+'.new','utf8'),'p{color:var(--color-accent);background:#ffddff}/* color:#f53; */');
});
test('Inventory uses explicit asset license records',async t=>{
  const root=temp(t);writeFileSync(join(root,'logo.svg'),'<svg/>');
  const data=await lab('resources',{root});assert.deepEqual(data.missing,['logo.svg']);
  assert.deepEqual(data.possiblyUnused,['logo.svg']);
  assert.equal((await lab('resources',{root,licenses:{'logo.svg':{license:'own',source:'me'}}})).pass,true);
});
test('Typed components, stories and change detection',optional,async t=>{
  const root=temp(t),before=join(root,'old.json'),after=join(root,'new.json');
  const source=join(root,'Product.tsx');
  writeFileSync(source,'interface Props { size: "xs"|"lg"; disabled?: boolean } export function Buy(p:Props){return <button/>}');
  const r=await lab('components',{root,out:before,query:'button'});assert.deepEqual(r.all[0].props[0].variants,['xs','lg']);
  const stories=await lab('stories',{root,out:join(root,'stories')});assert.ok(stories.stories[0].states>=3);
  writeFileSync(source,'export function Buy(p:{label:string}){return <button/>}');
  await lab('components',{root,out:after});assert.equal((await lab('breaking',{before,after})).pass,false);
});
test('Image critique, reference comparison, crop and board',optional,async t=>{
  const root=temp(t),a=join(root,'a.png'),b=join(root,'b.png');
  const sharp=req('sharp');
  for(const [path,background] of [[a,'#112233'],[b,'#ff4400']])
    await sharp({create:{width:200,height:100,channels:3,background}}).png().toFile(path);
  const r=await lab('critique',{file:a});assert.equal(r.palette[0].hex,'#112233');assert.equal(r.flat,1);
  assert.equal((await lab('compare',{before:a,after:b,reference:b})).reference.after,1);
  assert.equal((await lab('duplicates',{files:[a,b,a]})).pairs.length,1);
  await lab('crop',{file:a,out:join(root,'crop.png'),width:48,height:48});
  await lab('board',{files:[a,b],out:join(root,'board.png')});
});
test('Quality adjustments require sustained change',()=>{
  let ratio;
  const renderer={info:{render:{calls:10,triangles:20}},setPixelRatio:x=>ratio=x};
  const controller=qualityController(renderer,()=>{});
  assert.equal(controller({p95ms:32}),2);assert.equal(controller({p95ms:32}),1);assert.equal(ratio,1);
  assert.equal(controller({p95ms:14,reduced:true}),0);
  assert.equal(sceneMetrics(renderer,[{image:{width:8,height:8}}]).textureBytes,256);
});
test('Reject overlapping beats before loading any plugin',()=>{
  const b={at:0,seconds:1,index:0,ease:'enter'};
  assert.throws(()=>sequence(null,null,{querySelectorAll:()=>[{}]},[b,b]),/conflict/);
});
test('External discovery never trusts a project command',async()=>{
  assert.equal((await lab('discover',{})).connected.length,0);
  await assert.rejects(lab('connect',{service:'constructor',command:'/bin/sh'}));
});
test('Asset profile over real stdio',optional,async()=>{
  assert.ok((await lab('connect',{service:'local'})).matched>=5);
  const svg=await lab('invoke',{service:'local',tool:'dm_svg',args:{source:'<svg><path/></svg>'}});
  assert.equal(JSON.parse(svg.untrustedData).paths,1);
  const assets=await lab('invoke',{service:'local',tool:'dm_assets',args:{json:'[{"name":"a","bytes":123}]'}});
  assert.equal(JSON.parse(assets.untrustedData).bytes,123);
});
test('Wizard migrates local preferences and backs up generated entries',optional,t=>{
  const dir=temp(t),dest=join(dir,'agent'),settings=join(dir,'settings');mkdirSync(settings);
  writeFileSync(join(settings,'client.json'),JSON.stringify({schema:1,catalog:'motion',locale:'ru'}));
  assert.equal(install({dest,settings}).selected,'motion');
  assert.equal(JSON.parse(readFileSync(join(settings,'client.json'))).locale,'ru');
  const entry=join(dest,'SKILL.md');writeFileSync(entry,readFileSync(entry,'utf8')+'\nold\n');
  install({dest,settings});rollback(dest);assert.match(readFileSync(entry,'utf8'),/old\n$/);
});
test('Stress detects an intermediate width and checks focus return',optional,async t=>{
  const root=temp(t),file=join(root,'a.html');
  writeFileSync(file,'<!doctype html><html lang="en"><title>Fit</title><style>@media(min-width:500px) and (max-width:530px){main{width:850px}}</style><main><h1>Title</h1><button id="open" onclick="document.querySelector(\'dialog\').showModal()">Open</button><dialog><button>Close</button></dialog></main></html>');
  const data={url:pathToFileURL(file).href,ready:'main',out:join(root,'report'),dialogTrigger:'#open'};
  const r=await lab('stress',data);
  assert.ok(r.breaks.includes(512));assert.ok(r.dialog.returned);
  const trace=await lab('trace',{...data,budget:{calls:2}});
  assert.ok(trace.failures.includes('calls'));
});
