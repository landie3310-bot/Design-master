import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, rmSync, readFileSync, mkdirSync, symlinkSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';
import { dispatch, memory, packet } from '../scripts/studio.mjs';
import { plan } from '../scripts/planner.mjs';
import { theme, model, inventory } from '../scripts/design.mjs';
import { matrix, widths, compareMatrix, frameStats } from '../scripts/matrix.mjs';

function temp(t){
  const dir=mkdtempSync(join(tmpdir(),'studio-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  return dir;
}
const read=p=>JSON.parse(readFileSync(new URL('../'+p,import.meta.url)));
for(const [id,en,ru] of read('tests/routes.json')) for(const b of [en,ru]){
  test('Dispatch '+id+' '+b,()=>{
    const d=dispatch(b),p=plan(b);
    assert.equal(d.sequence[0],id);
    assert.deepEqual(new Set(d.sequence),new Set(p.routes.map(r=>r.id)));
    assert.deepEqual(d.gates,p.gates);
    assert.equal(d.mode,p.mode);
    assert.equal(dispatch('/plan '+b).mode,'plan');
    assert.equal(dispatch('/plan '+b).policy,'No file edits');
  });
}
for(const [b,ids] of [
  ['Сделай премиальный сайт Porsche с 3D, GSAP, без слопа и проверь производительность',['R1','R32','R14','R34']],
  ['Landing without motion and check performance',['R1','R34']],
  ['Сайт без анимаций и 3D',['R1']],
  ['Landing with GASP timeline',['R1','R14']],
  ['Landing with gsapp',['R1','R14']],
  ['Landing without GSAP and Lighthouse',['R1']]
]) test(b+' (dispatch)',()=>assert.deepEqual(dispatch(b).sequence,ids));

test('Page receipts are content based and overflows remain actionable',()=>{
  const pages=[{key:'protocol'}];
  const a=packet({pages:[...pages,...pages]});
  assert.equal(a.chunks.length,1);
  assert.equal(a.used,Buffer.byteLength(a.chunks[0]));
  assert.equal(packet({pages,known:a.retained}).used,0);
  assert.equal(packet({pages,known:['0'.repeat(24)]}).used,a.used);
  const small=packet({pages,bytes:128});
  assert.equal(small.complete,false);assert.equal(small.pending[0].size,a.used);
});
for(const payload of [{},{pages:[]},{pages:[{key:'protocol',page:0}]},{pages:Array(6).fill({key:'protocol'})},
  {pages:[{key:'protocol'}],known:['bad']},{pages:[{key:'protocol'}],bytes:0}])
  test('Reject bad packet '+JSON.stringify(payload),()=>assert.throws(()=>packet(payload)));

test('Project history and current values are independent',t=>{
  const dir=temp(t);
  assert.deepEqual(memory(dir,'show'),{});
  for(const key of ['direction','palette','signature','protect','reject','component','decision','type']){
    for(const v of ['one','two','two']) memory(dir,'save',key,v);
    assert.equal(memory(dir,'history',key).length,3);
    assert.deepEqual(memory(dir,'show',key)[key],['protect','reject','component'].includes(key)?['one','two']:'two');
  }
  assert.throws(()=>memory(dir,'save','unknown','hello'));
  assert.throws(()=>memory(dir,'save','type','a\nb'));
});
test('Reject links outside memory',{skip:process.platform==='win32'},t=>{
  const dir=temp(t);
  symlinkSync(temp(t),join(dir,'.design-master'));
  assert.throws(()=>memory(dir,'save','type','x'));
});
const input=()=>read('examples/studio-theme.json');
test('Aliases, references, theme scope and contrast',()=>{
  const data=input();
  data.tokens.white={$type:'color',$value:'#fff'};
  const r=theme(data);
  assert.ok(r.pass);assert.deepEqual(r.duplicates,[['ink','white']]);
  assert.match(r.css,/--heading: var\(--ink\)/);
  assert.match(r.css,/--space: 1.5rem/);
  data.tokens.paper.$value='#eee';
  assert.equal(theme(data).pass,false);
});
for(const [name,v] of Object.entries({bad:'red;',cycle:'{heading}',missing:'{invalid}',alpha:{colorSpace:'srgb',components:[0,1,1],alpha:.5}}))
  test('Reject '+name,()=>{
    const x=input(); x.tokens.ink.$value=v;
    assert.throws(()=>theme(x));
  });
test('Reject CSS collisions and selector injection',()=>{
  assert.throws(()=>theme({...input(),name:'"}body{'}));
  const n={$type:'number',$value:0};
  assert.throws(()=>theme({tokens:{a:{b:n},'a-b':n}}));
});
test('Asset inventory finds exact copies and skips dependencies',t=>{
  const dir=temp(t);
  mkdirSync(join(dir,'node_modules'));
  for(const f of ['a.jpg','b.png','node_modules/c.svg','data.txt']) writeFileSync(join(dir,f),'one');
  const r=inventory(dir);
  assert.equal(r.count,2);assert.equal(r.bytes,6);assert.equal(r.duplicates.length,1);
});
for(const [mode,expected] of [[0,0],[4,2],[5,4],[6,4]]) test('glTF and GLB mode '+mode,()=>{
  const doc={asset:{version:'2.0'},accessors:[{count:6}],meshes:[{primitives:[{mode,indices:0}]}],images:[{uri:'x.png'}]};
  const raw=Buffer.from(JSON.stringify(doc));
  const glb=Buffer.alloc(20+Math.ceil(raw.length/4)*4,32);
  glb.write('glTF');glb.writeUInt32LE(2,4);glb.writeUInt32LE(glb.length,8);glb.writeUInt32LE(glb.length-20,12);glb.write('JSON',16);raw.copy(glb,20);
  for(const data of [raw,glb]){
    assert.equal(model(data).triangles,expected);assert.equal(model(data).external,1);
  }
  assert.throws(()=>model(glb.subarray(0,-1)));
});
test('Frame sample handles outliers',()=>{
  const r=frameStats([...Array(18).fill(16),40,80]);
  assert.equal(r.p95ms,40);assert.equal(r.over34ms,2);
  assert.throws(()=>frameStats([0]));
});
test('Matrix keeps outstanding findings and flags new failures',()=>{
  const a={schema:1,conditions:{height:900},rows:widths.map(width=>({width,aria:'a'.repeat(64),image:'b'.repeat(64),blockers:['old'],hints:[]}))};
  const b=structuredClone(a);b.rows[1].blockers=['new'];
  const r=compareMatrix(a,b);
  assert.equal(r.pass,false);assert.deepEqual(r.rows[1].resolved,['old']);
  b.conditions.height=800;assert.throws(()=>compareMatrix(a,b));
  assert.throws(()=>compareMatrix(a,{}));
});
test('Chrome finds a mobile-only defect and verifies the repaired fixture',{skip:!process.env.DM_BROWSER_TEST},async t=>{
  const root=temp(t),html=join(root,'index.html');
  for(const name of ['bad','fixed']){
    writeFileSync(html,'<!doctype html><html lang="en"><title>Matrix</title><style>body{color:black;background:white}'+
      (name==='bad'?'@media(max-width:350px){main{width:800px}}':'')+
      '</style><main><h1>Review</h1><button>'+(name==='bad'?'':'Save')+'</button></main></html>');
    const r=await matrix({url:pathToFileURL(html).href,ready:'main'},join(root,name));
    assert.equal(r.pass,name==='fixed');
  }
  const [a,b]=['bad','fixed'].map(name=>JSON.parse(readFileSync(join(root,name,'matrix.json'))));
  assert.ok(a.rows[0].blockers.includes('overflow'));assert.ok(!a.rows[1].blockers.includes('overflow'));
  assert.ok(a.rows[1].violations.some(v=>v.rule==='button-name'));
  assert.equal(compareMatrix(a,b).remaining,0);
});
