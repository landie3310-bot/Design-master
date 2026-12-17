import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { direction } from '../scripts/direction.mjs';
import { memory } from '../scripts/studio.mjs';
import { preview } from '../scripts/matrix.mjs';
import { scenes,mount } from '../examples/motion.mjs';

function tmp(t){
  const path=mkdtempSync(join(tmpdir(),'creative-'));
  t.after(()=>rmSync(path,{recursive:true,force:true}));
  return path;
}
for(const [id,en,ru] of [
  ['automotive','automotive','автомобиль'],['luxury','luxury','премиальный'],['portfolio','portfolio','портфолио'],
  ['spatial','spatial','пространственный'],['creative','creative developer','экспериментальный'],
  ['webgl','Three.js','3д'],['kinetic','motion typography','кинетическая типографика'],
  ['brand','brand identity','айдентика'],['story','storytelling','сторителлинг'],['cinematic','cinematic','кинематограф']
]) for(const b of ['Landing '+en,'Лендинг '+ru]) test('Direction '+b,()=>{
  const d=direction(b);
  assert.ok(d.selected.includes(id)); assert.equal(d.alternatives.length,2);
  assert.ok(d.checks.length&&d.guards.length);
  assert.equal(direction('/plan '+b).policy,'No file edits');
});
test('Honor exclusions and saved direction',t=>{
  const root=tmp(t);
  const d=direction('Сайт Porsche без 3D и анимаций',root);
  assert.deepEqual(d.selected,['automotive']);assert.ok(d.constraints.staticOnly);
  assert.equal(existsSync(join(root,'.design-master')),false);
  memory(root,'save','reject',d.alternatives[0]);
  assert.equal(direction('Сайт Porsche',root).alternatives.length,1);
  memory(root,'save','direction','Catalogue');
  assert.equal(direction('Сайт Porsche',root).approved,'Catalogue');
  assert.deepEqual(direction('Сайт Porsche',root).alternatives,[]);
});
for(const [name,steps] of Object.entries(scenes)) test('Motion contract '+name,()=>{
  assert.ok(steps.length);
  for(const [role,vars,at=0] of steps){
    assert.ok(['title','words','caption','object','arrow','panel','button'].includes(role));
    assert.ok(Object.keys(vars).length&&at>=0);
  }
  assert.equal(Object.values(scenes).filter(s=>JSON.stringify(s)===JSON.stringify(steps)).length,1);
});
test('Unknown scene fails before loading the engine',()=>assert.throws(()=>mount(null,null,'missing')));
for(const rule of [{id:'logo',fix:'fit'},{id:'a,b',fix:'fit'},{id:'ok',fix:'invalid'}])
  test('Reject unsafe patch '+JSON.stringify(rule),async t=>{
    const dest=join(tmp(t),'run');
    await assert.rejects(preview({rules:[rule],protectedIds:['logo']},dest));
    assert.ok(!existsSync(dest));
  });
const browser={skip:process.env.DM_BROWSER_TEST!=='1'};
test('Preview eliminates overflow and leaves HTML intact',browser,async t=>{
  const dir=tmp(t),file=join(dir,'local.html');
  const content='<!doctype html><html lang="en"><title>Fit</title><main id="box" style="width:800px"><h1>Fit</h1></main></html>';
  writeFileSync(file,content);
  const result=await preview({url:pathToFileURL(file).href,ready:'main',rules:[{id:'box',fix:'fit'}]},join(dir,'run'));
  assert.ok(result.pass);assert.equal(result.delta.remaining,0);
  assert.ok(existsSync(join(dir,'run','candidate.css')));
  assert.equal(readFileSync(file,'utf8'),content);
});
test('Every timeline moves and reverts on desktop and phone',browser,async()=>{
  const {chromium}=await import('playwright');
  const instance=await chromium.launch({executablePath:process.env.DM_CHROMIUM||undefined});
  try{
    for(const width of [390,1440]){
      const page=await instance.newPage({viewport:{width,height:900}});
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      await page.route('**/*',r=>{
        const path=new URL(r.request().url()).pathname;
        if(!['/examples/motion.html','/examples/motion.mjs','/node_modules/gsap/dist/gsap.min.js'].includes(path)) return r.abort();
        return r.fulfill({body:readFileSync(new URL('..'+path,import.meta.url)),contentType:path.endsWith('html')?'text/html':'text/javascript'});
      });
      await page.goto('http://localhost/examples/motion.html');
      await page.waitForFunction(()=>window.study!==undefined,null,{timeout:5000});
      for(const name of Object.keys(scenes)){
        const result=await page.evaluate(name=>{
          const el=document.querySelector('select');
          const snap=()=>[...document.querySelectorAll('[data-part]')].map(e=>{
            const c=getComputedStyle(e);
            return [c.transform,c.opacity,c.filter,c.clipPath,c.letterSpacing,c.color,c.boxShadow].join('/');
          }).join('|');
          window.study.destroy();const initial=snap();
          el.value=name;el.onchange();window.study.seek(0);const start=snap();
          window.study.seek(1);const end=snap();window.study.destroy();
          return [start!==end,initial===snap()];
        },name);
        assert.deepEqual(result,[true,true],name+' '+width);
      }
      await page.emulateMedia({reducedMotion:'reduce'});
      await page.waitForTimeout(100);
      assert.equal(await page.evaluate(()=>{
        const s=document.querySelector('select');
        for(const o of s.options){
          s.value=o.value;s.onchange();window.study.seek(0);
          if([...document.querySelectorAll('[data-part]')].some(n=>n.style.length)) return false;
        }
        return true;
      }),true);
      assert.deepEqual(errors,[]);
      await page.close();
    }
  }finally{await instance.close();}
});
