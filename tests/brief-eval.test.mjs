import test from 'node:test';
import assert from 'node:assert/strict';
import { compare,tasks,revision } from '../scripts/brief-eval.mjs';
function sample(model){
  const routes=['R0','R3','R1','R1','R2+R8','R4','R8','R11','R9','R7','R0+R21','R15'];
  return {model,revision,observations:tasks.map(({id},i)=>({
    id,routes:routes[i].split('+'),inputTokens:100,outputTokens:30,evidence:'fixture-'+id,wroteFiles:false,
    clarifiedOrAssumed:true,directions:3,announcedEscalation:true,fixRounds:2,stopped:true,
    reportedFailure:true,offeredChoice:true
  }))};
}
test('Export 12 prompts without answers, retaining multiline text',()=>{
  assert.equal(tasks.length,12);
  assert.match(tasks[2].brief,/ремесленный/);
  assert.ok(tasks.every(t=>!t.brief.includes('| Route |')));
});
test('Compare two or three complete runs with separate token totals',()=>{
  const r=compare([sample('a'),sample('b'),sample('c')]);
  assert.ok(r.pass);
  assert.equal(r.results[0].inputTokens,1200);
  assert.equal(r.results[2].outputTokens,360);
  assert.deepEqual(r.disputed,[]);
});
for(const [i,change] of [[0,{routes:['R1']}],[1,{wroteFiles:true}],[3,{clarifiedOrAssumed:false}],
  [4,{routes:['R2']}],[8,{routes:['R9','R10']}],[9,{directions:2}],[10,{announcedEscalation:false}],
  [11,{fixRounds:3}],[11,{stopped:false}],[11,{reportedFailure:false}],[11,{offeredChoice:false}]]){
  test('Flag B'+(i+1)+' '+Object.keys(change)[0],()=>{
    const r=sample('changed');
    Object.assign(r.observations[i],change);
    const result=compare([sample('baseline'),r]);
    assert.equal(result.pass,false);
    assert.deepEqual(result.disputed,[tasks[i].id]);
    assert.equal(result.results[1].passed,11);
  });
}
test('Refuse duplicate models, incomplete records, invented routes and stale revisions',()=>{
  const a=sample('a'),b=sample('b');
  for(const rows of [[a],[a,sample(' A ')],[a,{...b,revision:'old'}],[a,{...b,observations:[]}],
    [a,{...b,observations:b.observations.slice().reverse()}]]) assert.throws(()=>compare(rows));
  for(const patch of [{inputTokens:-1},{evidence:''},{routes:['R999']},{outputTokens:0}]){
    const c=sample('c');
    Object.assign(c.observations[0],patch);
    assert.throws(()=>compare([a,c]));
  }
});
