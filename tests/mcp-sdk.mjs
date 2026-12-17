// Optional integration test. Core tests run without npm dependencies.
import assert from 'node:assert/strict';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { config } from '../scripts/capabilities.mjs';
import { focus } from '../scripts/context.mjs';

const client=new Client({name:'design-master-ci',version:'1.0.0'});
const transport=new StdioClientTransport(config().mcpServers['design-master']);
try{
  await client.connect(transport);
  const list=await client.listTools();
  assert.equal(list.tools.length,3);
  const call=async(name,args)=>{
    const r=await client.callTool({name,arguments:args});
    assert.ok(!r.isError);
    return r.content[0].text;
  };
  const brief='Лендинг с 3D, без 3D на мобильном';
  assert.equal(await call('dm_focus',{brief}),focus(brief));
  const args={key:'protocol',section:2};
  const page=await call('dm_read',args);
  const known=page.match(/^known ([0-9a-f]{24})\n/)[1];
  assert.equal(await call('dm_read',{...args,known}),'unchanged '+known);
  assert.equal(JSON.parse(await call('dm_contrast',{foreground:'#000',background:'#fff'})).ratio,21);
  console.log('Official SDK verified all three tools and a conditional read.');
}finally{await client.close();}

const fullClient=new Client({name:'studio-ci',version:'1.0.0'});
try{
  await fullClient.connect(new StdioClientTransport(config('full').mcpServers['design-master']));
  const {tools}=await fullClient.listTools();
  assert.equal(tools.length,11);
  const check=async(name,args)=>{
    const result=await fullClient.callTool({name,arguments:args});
    assert.ok(!result.isError,name);
    return result.content[0].text;
  };
  assert.match(await check('dm_scale',{min:14,max:28,from:320,to:1440}),/clamp/);
  assert.match(await check('dm_theme',{json:'{"tokens":{"ink":{"$type":"color","$value":"#000"}}}'}),/--ink/);
  assert.match(await check('dm_direction',{brief:'Porsche landing'}),/automotive/);
  assert.match(await check('dm_motion',{study:'hero-rise'}),/title/);
  assert.match(await check('dm_timing',{json:JSON.stringify(Array(10).fill(20))}),/"fps":50/);
  assert.match(await check('dm_model',{json:'{"asset":{"version":"2.0"}}'}),/"triangles":0/);
  assert.match(await check('dm_summary',{json:'{"screens":[{"width":390,"captures":{"default":{"file":"a.png","overflow":false,"consoleErrors":0}}}]}'}),/"frames":1/);
  assert.match(await check('dm_search',{query:'landing'}),/R1/);
  console.log('Verified all eight optional tools via SDK.');
}finally{await fullClient.close();}
