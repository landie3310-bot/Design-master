import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync,readFileSync,rmSync,writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath,pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { checkFlow,flowEntries,playFlow,summary } from '../scripts/flow.mjs';
import { capture,verify } from '../scripts/evidence.mjs';
import { compareCaptures } from '../scripts/diff.mjs';
import { collect } from '../scripts/benchmark.mjs';
import { demo,flow } from '../examples/flow-demo.mjs';

const step=flow[0];
function temp(t){
  const root=mkdtempSync(join(tmpdir(),'dm-flow-'));
  t.after(()=>rmSync(root,{recursive:true,force:true}));
  return root;
}
for(const [name,value] of [
  ['empty',[]],['not array',{}],['duplicate',[step,step]],['path',[{...step,id:'../x'}]],
  ['unsupported action',[{...step,action:'evaluate'}]],['extra property',[{...step,script:'x'}]],
  ['click needs trigger',[{...step,action:'click'}]],['no implicit focus',[{...step,trigger:'a'}]],
  ['bad expectation',[{...step,expect:'missing'}]],['text needs content',[{...step,expect:'text'}]],
  ['unused text',[{...step,contains:'text'}]],['invalid bool',[{...step,matchesDefault:'yes'}]],
  ['limit',Array.from({length:13},(_,i)=>({...step,id:'s'+i}))]
]) test('Invalid flow · '+name,()=>assert.throws(()=>checkFlow(value)));

test('All six supported actions and four assertions validate',()=>{
  checkFlow([...flow,{...step,id:'prev',action:'back'},{...step,id:'toggle',action:'space'}]);
});
const shot={file:'a.png',consoleErrors:0,overflow:false,issues:[]};
const frame={...shot,...step,definition:'a'.repeat(64),pass:true};
const screen={width:390,captures:{default:shot},flow:[frame]};
test('Flow entries are ordered and complete',()=>{
  assert.equal(flowEntries(screen,['focus'])[0][0],'step-focus');
  assert.deepEqual(flowEntries({},undefined),[]);
  for(const ids of [undefined,[],['focus','next'],['other']]) assert.throws(()=>flowEntries(screen,ids));
  for(const change of [{pass:false},{failure:'oops'},{overflow:true},{consoleErrors:1},{definition:'bad'}])
    assert.throws(()=>flowEntries({...screen,flow:[{...frame,...change}]},['focus']));
});
test('Reject mixed legacy and flow capture before browser launch',async()=>{
  const interaction={trigger:'a',target:'b',contains:'c'};
  await assert.rejects(capture({states:{default:{url:'file:///test',ready:'main',interaction}},flow},'unused'),/Choose flow/);
});
test('Benchmark validates flows before generating anything',async()=>{
  const args={briefs:['landing'],settings:{},model:'test',repeats:2,flows:[flow],interactions:[]};
  await assert.rejects(collect(args,()=>assert.fail(),'unused'),/either interactions/);
  await assert.rejects(collect({...args,interactions:undefined,flows:[[]]},()=>assert.fail(),'unused'),/1–12/);
});
test('Summary groups advisories without leaking original console contents',()=>{
  const item={...shot,issues:[{kind:'missing-alt',id:'sensitive'}],messages:['sensitive']};
  const r=summary({screens:[{width:390,captures:{default:item,empty:item}}]});
  assert.equal(r.pass,true);
  assert.equal(r.frames,2);
  assert.deepEqual(r.advisories,[{kind:'missing-alt',count:2,first:'390 default'}]);
  assert.doesNotMatch(JSON.stringify(r),/sensitive/);
});
test('Summary rejects incomplete data and catches failed actions',()=>{
  assert.throws(()=>summary({screens:[]}));
  assert.throws(()=>summary({screens:[screen,screen]}));
  assert.equal(summary({screens:[screen],flowIds:['focus','show']}).pass,false);
  assert.equal(summary({screens:[{width:390,captures:{default:{...shot,overflow:true}}}]}).pass,false);
});
test('CLI summary keeps JSON and exit status',t=>{
  const file=join(temp(t),'review.json');
  writeFileSync(file,JSON.stringify({screens:[screen],flowIds:['focus']}));
  const r=spawnSync(process.execPath,[fileURLToPath(new URL('../scripts/dm.mjs',import.meta.url)),'summary',file],{encoding:'utf8'});
  assert.equal(r.status,0,r.stderr);
  assert.equal(JSON.parse(r.stdout).frames,2);
});
test('Already satisfied assertions prevent further actions',async()=>{
  const page={locator:()=>({count:async()=>1,isVisible:async()=>true}),
    screenshot:async()=>Buffer.from('fixture'),evaluate:async()=>({overflow:false,issues:[]})};
  const r=await playFlow(page,flow.slice(1),390,'.','',[]);
  assert.equal(r.length,1);
  assert.equal(r[0].failure,'already satisfied');
});
test('Browser journey and proof checks across both widths',{skip:!process.env.DM_BROWSER_TEST},async t=>{
  const dir=join(temp(t),'demo');
  const r=await demo(dir);
  const review=JSON.parse(readFileSync(r.manifest,'utf8'));
  assert.ok(r.pass,JSON.stringify(summary(review)));
  assert.equal(r.captures,16);
  const out=join(dir,'captures');
  assert.equal(compareCaptures(out,out,{}).unchanged,16);
  for(const key of ['keyboard','reducedMotion','primaryAction','visual','copy'])
    review[key]={pass:true,evidence:'Synthetic fixture'};
  assert.deepEqual(verify(review,out).errors,[]);
  const last=review.screens[0].flow.pop();
  assert.equal(last.id,'close');
  assert.equal(verify(review,out).pass,false);
  writeFileSync(r.manifest,JSON.stringify(review));
  assert.throws(()=>compareCaptures(out,out,{}),/Incomplete flow/);
});

test('Flow failure at first action keeps one frame and stops',async()=>{
  let presses=0;
  const page={locator:()=>({count:async()=>0,isVisible:async()=>false}),
    keyboard:{press:async()=>{presses++;throw Error('fixture');}},
    screenshot:async()=>Buffer.from('fixture'),evaluate:async()=>({overflow:false,issues:[]})};
  const shots=await playFlow(page,flow,390,'.','',[]);
  assert.equal(presses,1);
  assert.equal(shots.length,1);
  assert.equal(shots[0].failure,'action failed');
});
test('Repeated controls are grouped without logging private values',()=>{
  const noisy={...shot,issues:Array.from({length:100},()=>({kind:'check-name',id:'sensitive'}))};
  const r=summary({screens:[{width:390,captures:{default:noisy}}]});
  assert.equal(r.advisories[0].count,100);
  assert.ok(JSON.stringify(r).length<300);
});
test('Paired flow evaluation saves numbered blind frames',{skip:!process.env.DM_BROWSER_TEST},async t=>{
  const dir=join(temp(t),'pairs');
  await collect({model:'fixture',settings:{},briefs:['Landing page'],repeats:2,flows:[flow.slice(0,2)]},async args=>{
    const file=join(args.dir,'fixture.html');
    writeFileSync(file,'<!doctype html><main><button id="open" onclick="document.querySelector(\'#panel\').hidden=false">Open</button><div id="panel" hidden>Open now</div></main>');
    return {model:'fixture',inputTokens:10,outputTokens:20,ready:'main',url:pathToFileURL(file).href};
  },dir);
  for(const id of ['pair-1','pair-2']){
    const row=JSON.parse(readFileSync(join(dir,'private',id+'.json')));
    for(const label of ['A','B']){
      assert.equal(row.runs[label].interaction,true);
      for(const width of [390,1440]) for(const i of [1,2])
        assert.ok(readFileSync(join(dir,'blind',id+'-'+label+'-'+width+'-step-'+i+'.png')).length>64);
    }
  }
});
