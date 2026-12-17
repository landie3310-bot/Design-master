import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { EventEmitter } from 'node:events';
import { PassThrough } from 'node:stream';
import { fileURLToPath } from 'node:url';
import { session,versions,readPage } from '../scripts/mcp.mjs';
import { config,exchange,probe } from '../scripts/capabilities.mjs';
import { focus,read } from '../scripts/context.mjs';
import { graph,plan } from '../scripts/planner.mjs';
import { toolsFor } from '../scripts/diagnostics.mjs';
import { readFileSync } from 'node:fs';

const rpc=(method,params={},id=1)=>({jsonrpc:'2.0',id,method,params});
const init=(protocolVersion=versions[0])=>rpc('initialize',{protocolVersion,clientInfo:{name:'tests',version:'1'},capabilities:{}});
const ready={jsonrpc:'2.0',method:'notifications/initialized'};
function connected(){
  const s=session();
  s(init());
  assert.equal(s(ready),undefined);
  return s;
}
const call=(name,args)=>rpc('tools/call',{name,arguments:args});
const text=r=>r.result.content[0].text;
const cli=(...args)=>spawnSync(process.execPath,[fileURLToPath(new URL('../scripts/dm.mjs',import.meta.url)),...args],
  {encoding:'utf8',timeout:20000});

for(const version of [...versions,'unknown']) test('MCP negotiation '+version,()=>{
  const r=session()(init(version)).result;
  assert.equal(r.protocolVersion,version==='unknown'?versions[0]:version);
  assert.equal(r.serverInfo.version,graph.orchestrator_version);
  assert.deepEqual(r.capabilities,{tools:{}});
});
test('MCP requires the initialization notification and rejects duplicate initialization',()=>{
  const s=session();
  assert.equal(s(rpc('tools/list')).error.code,-32002);
  assert.equal(s(rpc('initialize')).error.code,-32602);
  s(init());
  assert.equal(s(rpc('tools/list')).error.code,-32002);
  s(ready);
  assert.equal(s(init()).error.code,-32600);
  assert.equal(s(rpc('ping',{},0)).id,0);
  assert.equal(s(rpc('ping',{},'abc')).id,'abc');
  assert.equal(s({jsonrpc:'2.0',method:'notifications/cancelled'}),undefined);
});
test('Only three closed, read-only tools are advertised',()=>{
  const s=connected(),list=s(rpc('tools/list')).result.tools;
  assert.deepEqual(list.map(t=>t.name),['dm_focus','dm_read','dm_contrast']);
  for(const t of list){
    assert.equal(t.annotations.readOnlyHint,true);
    assert.equal(t.annotations.openWorldHint,false);
    assert.equal(t.inputSchema.additionalProperties,false);
  }
  assert.equal(s(rpc('tools/list',{cursor:'x'})).error.code,-32602);
  assert.equal(s(rpc('resources/read')).error.code,-32601);
});
test('Compact answers match the CLI engine on all 70 bilingual route briefs',()=>{
  const cases=JSON.parse(readFileSync(new URL('./routes.json',import.meta.url)));
  const s=connected();
  for(const [,en,ru] of cases) for(const brief of [en,ru]){
    assert.equal(text(s(call('dm_focus',{brief}))),focus(brief));
  }
});
test('Scope, review and conflicts survive MCP transport',()=>{
  const s=connected();
  assert.match(text(s(call('dm_focus',{brief:'Лендинг с 3D, но без 3D на мобильном'}))),/Scope: 3d exclude/);
  assert.match(text(s(call('dm_focus',{brief:'/plan landing'}))),/No file edits/);
  const x=JSON.parse(text(s(call('dm_focus',{brief:'Landing without 3D',route:'R1+R32'}))));
  assert.equal(x.status,'triage');
  assert.equal(JSON.parse(text(s(call('dm_focus',{brief:'Landing with GSAP',why:true})))).routes[1].id,'R14');
});
test('Contrast returns unrounded numeric results',()=>{
  const s=connected();
  assert.equal(JSON.parse(text(s(call('dm_contrast',{foreground:'#000',background:'#ffffff'})))).ratio,21);
  assert.equal(s(call('dm_contrast',{foreground:'bad',background:'#fff'})).result.isError,true);
});
for(const [name,args] of [['capture',{}],['dm_read',{key:'guide',page:0}],['dm_read',{key:'guide',section:'all'}],
  ['dm_read',{key:'guide',known:'bad'}],['dm_focus',{brief:'x'.repeat(3001)}],['dm_focus',{brief:' '}],
  ['dm_focus',{brief:'landing',why:1}],['dm_focus',{brief:'landing',maturity:'invalid'}],
  ['dm_focus',{brief:'landing',project:'.'}],['dm_contrast',{foreground:'#111'}]]){
  test('Reject '+name+' '+JSON.stringify(args).slice(0,38),()=>{
    assert.equal(connected()(call(name,args)).error.code,-32602);
  });
}
test('Read accepts named keys only, never raw filesystem paths',()=>{
  const s=connected();
  for(const key of ['../graph.json','C:\\private','__proto__','constructor','file:///etc/hosts']){
    const r=s(call('dm_read',{key}));
    assert.equal(r.result.isError,true);
    assert.ok(!text(r).includes(key));
  }
});
test('Conditional reads are stateless and tied to the exact page',()=>{
  const s=connected(),a={key:'protocol',section:1};
  const first=text(s(call('dm_read',a)));
  const known=first.split('\n')[0].split(' ')[1];
  assert.ok(first.endsWith(read('protocol','1')));
  assert.equal(readPage({...a,known}),'unchanged '+known);
  assert.equal(readPage(a),first);
  assert.ok(readPage({...a,section:2,known}).startsWith('known '));
  assert.ok(readPage({key:'protocol',known}).startsWith('known '));
  assert.throws(()=>readPage({key:'protocol',page:99999}));
});
test('Bounded index and sections retain continuation information',()=>{
  const first=readPage({key:'protocol'});
  assert.match(first,/index 1\/\d+/);
  assert.ok(Array.from(first).length<3300);
  assert.throws(()=>readPage({key:'protocol',section:1,page:99999}));
});
test('Config is portable JSON with a single absolute Node entry',()=>{
  const x=cli('mcp-config');
  assert.equal(x.status,0);
  assert.deepEqual(JSON.parse(x.stdout),config());
  assert.equal(config().mcpServers['design-master'].command,process.execPath);
  assert.equal(cli('mcp-config','extra').status,2);
});
test('Real stdio session recovers after oversized, malformed and empty frames',()=>{
  const {command,args}=config().mcpServers['design-master'];
  const input=['','{','a'.repeat(67000),...[
    init(),ready,call('dm_focus',{brief:'Сайт с 3D'}),rpc('ping',{},5)].map(x=>JSON.stringify(x))].join('\r\n')+'\n';
  const r=spawnSync(command,args,{input,encoding:'utf8',timeout:10000});
  assert.equal(r.status,0,r.stderr);
  const rows=r.stdout.trim().split('\n').map(l=>JSON.parse(l));
  assert.equal(rows.length,5);
  assert.equal(rows[0].error.code,-32700);
  assert.equal(rows[1].error.code,-32600);
  assert.match(text(rows[3]),/R1\+R32/);
  assert.equal(rows[4].id,5);
});
test('Real child process negotiates, discovers and verifies contrast',async()=>{
  const r=await probe('mcp');
  assert.equal(r.pass,true);
  assert.equal(r.call,'dm_contrast');
  assert.equal(r.tools,3);
  assert.equal(cli('probe','mcp').status,0);
});
test('No arbitrary targets or flags',async()=>{
  await assert.rejects(probe('constructor'));
  assert.equal(cli('probe','https://invalid.example').status,2);
  assert.equal(cli('probe','mcp','--command').status,2);
});
test('MCP opt-out also removes probe recommendations',()=>{
  const names=brief=>toolsFor(plan(brief)).tools.flatMap(t=>t.probes??[]);
  assert.deepEqual(names('3D landing without MCP'),['browser']);
  assert.ok(names('3D landing').includes('playwright-mcp'));
  assert.deepEqual(names('/plan 3D landing'),[]);
});
function peer(){
  const child=new EventEmitter();
  Object.assign(child,{stdin:new PassThrough(),stdout:new PassThrough(),exitCode:0});
  return child;
}
const welcome={protocolVersion:versions[0],serverInfo:{name:'fixture'},capabilities:{tools:{}}};
const frame=(id,result)=>JSON.stringify({jsonrpc:'2.0',id,result})+'\n';
const spec=name=>({name,inputSchema:{type:'object'}});
test('Discovery handles split messages and paginated lists without calling browser tools',async()=>{
  const c=peer(),sent=[];
  c.stdin.on('data',d=>sent.push(JSON.parse(d).method));
  const result=exchange(c,'playwright-mcp');
  const data=frame(1,welcome)+frame(2,{tools:[spec('browser_snapshot')],nextCursor:'two'})+
    frame(3,{tools:[spec('browser_navigate')]});
  c.stdout.write(data.slice(0,15));c.stdout.write(data.slice(15));
  assert.equal((await result).pass,true);
  assert.deepEqual(sent,['initialize','notifications/initialized','tools/list','tools/list']);
});
for(const [reason,response] of [
  ['timeout',''],['malformed reply','not json\n'],['unexpected reply',frame(7,welcome)],
  ['incompatible server',frame(1,{...welcome,capabilities:{}})],
  ['required tool missing',frame(1,welcome)+frame(2,{tools:[]})],
  ['invalid tool',frame(1,welcome)+frame(2,{tools:[{}]})],
  ['response limit','x'.repeat(2097153)]]){
  test('Discovery rejects '+reason,async()=>{
    const c=peer(),r=exchange(c,'mcp',100);
    c.stdout.write(response);
    assert.equal((await r).reason,reason);
  });
}
test('Live browser checks two widths, reduced motion and keyboard',{skip:!process.env.DM_BROWSER_TEST},async()=>{
  const r=await probe('browser');
  assert.equal(r.pass,true,JSON.stringify(r));
  assert.deepEqual(r.pngWidths,[390,1440]);
  assert.ok(r.keyboard&&r.reducedMotion);
});
test('CLI page receipts match MCP and reject ambiguous arguments',()=>{
  const x=cli('page','protocol','2');
  const first=readPage({key:'protocol',section:2});
  assert.equal(x.stdout.trimEnd(),first.trimEnd());
  const known=first.slice(6,30);
  assert.equal(cli('page','protocol','2','--known',known).stdout.trim(),'unchanged '+known);
  assert.equal(cli('page','protocol','index','1').stdout.trimEnd(),readPage({key:'protocol'}).trimEnd());
  assert.equal(cli('page','protocol','-1').status,2);
  assert.equal(cli('page','protocol','--known','bogus').status,2);
  assert.equal(cli('page','protocol','1','2','3').status,2);
});

for(const [profile,names] of Object.entries({
  core:[],lite:['scale'],web:['scale','theme','direction','summary'],product:['theme','direction','summary'],
  motion:['motion','timing','direction'],'3d':['model','timing','direction'],
  studio:['scale','theme','direction','motion','timing','model','summary'],
  full:['scale','theme','direction','motion','timing','model','summary','search']
})){
  test('MCP catalog '+profile,()=>{
    const s=session(profile);
    s(init());s(ready);
    const list=s(rpc('tools/list')).result.tools;
    assert.deepEqual(new Set(list.map(t=>t.name)),new Set(['focus','contrast','read',...names].map(k=>'dm_'+k)));
    const args=config(profile).mcpServers['design-master'].args;
    assert.deepEqual(args.slice(1),profile==='core'?[]:[profile]);
    if(!names.includes('motion')) assert.equal(s(call('dm_motion',{})).error.code,-32602);
    if(names.includes('direction')) assert.equal(s(call('dm_direction',{brief:'Porsche landing',root:'/'})).error.code,-32602);
  });
}
test('Unknown profiles fail closed',()=>{
  for(const name of ['unknown','constructor','__proto__','--full']) assert.throws(()=>config(name));
});
