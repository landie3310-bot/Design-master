import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync,writeFileSync,readFileSync,mkdirSync,rmSync,existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath,pathToFileURL } from 'node:url';
import { encode,difference,diffCommand } from '../scripts/diff.mjs';
import { capture,digest } from '../scripts/evidence.mjs';
import { focus } from '../scripts/context.mjs';
import { revision,tasks } from '../scripts/brief-eval.mjs';
import { markdown } from '../scripts/run-report.mjs';

const temp=t=>{
  const dir=mkdtempSync(join(tmpdir(),'dm380-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  return dir;
};
const cli=(script,...args)=>spawnSync(process.execPath,[fileURLToPath(new URL('../scripts/'+script+'.mjs',import.meta.url)),...args],
  {encoding:'utf8',timeout:12000});
const base=encode(4,3,Buffer.alloc(48,255));
const bytes=Buffer.alloc(48,255);
bytes[4]=245;bytes[47]=254;
const candidate=encode(4,3,bytes);
test('Exact diff includes alpha, peak and inclusive bounds',()=>{
  const {report,image}=difference(base,candidate,{map:true});
  assert.equal(report.changed,2);
  assert.equal(report.total,12);
  assert.equal(report.peak,10);
  assert.equal(report.pass,false);
  assert.deepEqual(report.bounds,{x:1,y:0,width:3,height:3});
  assert.equal(difference(image,image).report.changed,0);
});
test('Boundary values preserve changed counts and explicit budgets',()=>{
  const r=difference(base,candidate,{tolerance:1,budget:1}).report;
  assert.equal(r.changed,1);assert.equal(r.pass,true);
  assert.deepEqual(r.bounds,{x:1,y:0,width:1,height:1});
  assert.equal(difference(base,candidate,{tolerance:10}).report.bounds,null);
});
for(const opts of [{budget:-1},{budget:1.5},{tolerance:-1},{tolerance:256},{tolerance:0.1}])
  test('Reject '+JSON.stringify(opts),()=>assert.throws(()=>difference(base,base,opts)));
test('No implicit stretching or corrupt input',()=>{
  assert.throws(()=>difference(base,encode(3,4,bytes)),/viewport/);
  assert.throws(()=>difference(base,candidate.subarray(0,-1)));
  assert.throws(()=>difference(base,Buffer.alloc(0)));
  assert.throws(()=>encode(3,3,bytes));
});
test('Diff CLI returns distinct statuses and never overwrites maps',t=>{
  const dir=temp(t),a=join(dir,'a.png'),b=join(dir,'b.png'),map=join(dir,'delta.png');
  writeFileSync(a,base);writeFileSync(b,candidate);
  assert.equal(cli('dm','diff',a,b,'--map',map).status,1);
  assert.ok(existsSync(map));
  assert.equal(cli('dm','diff',a,b,'--map',map).status,2);
  assert.equal(cli('dm','diff',a,b,'--budget','2').status,0);
  assert.equal(cli('dm','diff',a,b,'--budget','3','--budget','4').status,2);
  assert.equal(cli('dm','diff',a,b,'--tolerance','x').status,2);
  assert.throws(()=>diffCommand([a,b,'--map','out.txt']));
  assert.throws(()=>diffCommand([a,b,'--map']));
});
test('Only R33 suggests diff',()=>{
  assert.match(focus('Сравни скриншоты'),/dm.mjs diff/);
  assert.doesNotMatch(focus('Sales dashboard'),/dm.mjs diff/);
});
function pair(t){
  const dir=temp(t);
  const a=join(dir,'a'),b=join(dir,'b');
  for(const d of [a,b]){
    mkdirSync(d);
    writeFileSync(join(d,'default.png'),base);
    writeFileSync(join(d,'error.png'),d===a?base:candidate);
    const shot=(file,buf)=>({file,sha256:digest(buf),reducedMotion:false});
    writeFileSync(join(d,'review.json'),JSON.stringify({screens:[{width:4,captures:{
      default:shot('default.png',base),error:shot('error.png',d===a?base:candidate)}}]}));
  }
  return [a,b];
}
test('Only changed states appear in the report',t=>{
  const folders=pair(t);
  const r=diffCommand(folders);
  assert.equal(r.compared,2);assert.equal(r.unchanged,1);
  assert.equal(r.changes[0].id,'4-error');
  assert.equal(r.pass,false);
  assert.equal(diffCommand([...folders,'--budget','2']).pass,true);
  assert.throws(()=>diffCommand([...folders,'--map','new.png']));
});
for(const [key,change] of [
  ['state mismatch',s=>delete s.captures.error],
  ['missing digest',s=>delete s.captures.error.sha256],
  ['incorrect digest',s=>s.captures.error.sha256=digest(base)],
  ['changed preference',s=>s.captures.error.reducedMotion=true],
  ['outside path',s=>s.captures.error.file='../a/default.png'],
  ['reused path',s=>s.captures.error.file='default.png']
]) test('Reject '+key,t=>{
  const folders=pair(t),file=join(folders[1],'review.json');
  const data=JSON.parse(readFileSync(file));
  change(data.screens[0]);writeFileSync(file,JSON.stringify(data));
  assert.throws(()=>diffCommand(folders));
});
test('Chromium measures a four-pixel move at both widths',{skip:!process.env.DM_BROWSER_TEST},async t=>{
  const root=temp(t),dirs=[];
  for(const x of [30,34]){
    const html=join(root,x+'.html');
    writeFileSync(html,'<!doctype html><main style="position:absolute;background:black;top:10px;left:'+x+'px;width:40px;height:20px"></main>');
    const dir=join(root,'shot'+x);
    dirs.push(dir);
    await capture({offline:true,states:{default:{url:pathToFileURL(html).href,ready:'main'}}},dir);
  }
  const r=diffCommand(dirs);
  assert.equal(r.changes.length,2);
  for(const row of r.changes){
    assert.equal(row.changed,160);
    assert.deepEqual(row.bounds,{x:30,y:10,width:44,height:20});
  }
});
function make(dir,model){
  mkdirSync(dir);
  const routes=['R0','R3','R1','R1','R2+R8','R4','R8','R11','R9','R7','R0+R21','R15'];
  tasks.forEach(({id},i)=>writeFileSync(join(dir,id+'.json'),JSON.stringify({
    id,model,revision,routes:routes[i].split('+'),wroteFiles:false,directions:3,clarifiedOrAssumed:true,
    announcedEscalation:true,fixRounds:2,stopped:true,reportedFailure:true,offeredChoice:true,
    turns:[{inputTokens:17,outputTokens:4},{inputTokens:3,outputTokens:1}],prompt:'private fixture'
  })));
}
test('Collect and verify two synthetic runs, redact report and detect tampering',t=>{
  const root=temp(t),files=[];
  for(const name of ['private-a','private-b']){
    const dir=join(root,name);
    make(dir,name);
    const x=cli('brief-eval','collect',dir);
    assert.equal(x.status,0,x.stderr);
    assert.equal(cli('brief-eval','collect',dir).status,2);
    const output=JSON.parse(x.stdout).output;
    files.push(output);
    assert.doesNotMatch(readFileSync(output,'utf8'),/private fixture/);
  }
  const report=cli('brief-eval','report',...files);
  assert.equal(report.status,0,report.stderr);
  assert.match(report.stdout,/12\/12 \| 240 \| 60 \| 300/);
  assert.match(report.stdout,/Traces checked — 24/);
  assert.doesNotMatch(report.stdout,/private/);
  const data=JSON.parse(readFileSync(files[0]));
  data.observations[1].wroteFiles=true;
  writeFileSync(files[0],JSON.stringify(data));
  assert.equal(cli('brief-eval','report',...files).status,2);
});
for(const patch of [{model:'other'},{id:'B2'},{revision:'stale'},{turns:[]},{turns:[{inputTokens:1,outputTokens:-1}]}])
  test('Refuse incomplete run '+JSON.stringify(patch),t=>{
    const dir=join(temp(t),'input');make(dir,'test');
    const file=join(dir,'B1.json');
    writeFileSync(file,JSON.stringify({...JSON.parse(readFileSync(file)),...patch}));
    assert.equal(cli('brief-eval','collect',dir).status,2);
    assert.equal(existsSync(join(dir,'run.json')),false);
  });
test('Reports require verification',()=>assert.throws(()=>markdown({results:[],briefs:12})));
