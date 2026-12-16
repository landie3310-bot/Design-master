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
