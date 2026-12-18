import { homedir } from 'node:os';
import { join,isAbsolute } from 'node:path';
import { readFileSync,readdirSync,lstatSync } from 'node:fs';
import { createRequire } from 'node:module';
import { config } from './capabilities.mjs';
import { profileNames } from './mcp.mjs';
import { graph } from './planner.mjs';

export const adapters={
  blender:/scene|object|blender|viewport|documentation/i,
  penpot:/penpot|shape|page|component|design|selection/i,
  storybook:/stor(y|ies)|component|manifest/i,
  figma:/get_design_context|get_metadata|get_screenshot/i,
  context7:/resolve.library.id|query.docs|get.library.docs/i,
  shadcn:/registry|registries|component/i,
  github:/get_file_contents|list_commits|search_code|list_issues/i,
  visual:/^dm_frame$/,
  local:/^dm_/
};
const known=['core','lite','web','product','motion','3d','studio','full','assets','visual'];
export function profiles({profile}={}){
  if(profile)return config(profile);
  return Object.fromEntries(known.map(p=>[p,['dm_focus','dm_read','dm_contrast',...profileNames(p)]]));
}
export function tools({home=homedir()}={}){
  const found=[];
  for(const path of ['.agents/skills','.claude/skills','.codex/skills']){
    const dir=join(home,path);
    if(!lstatSync(dir,{throwIfNoEntry:false})?.isDirectory())continue;
    for(const entry of readdirSync(dir,{withFileTypes:true})){
      if(entry.isDirectory()&&lstatSync(join(dir,entry.name,'SKILL.md'),{throwIfNoEntry:false})?.isFile())found.push({path,name:entry.name});
    }
  }
  const duplicates=[...new Set(found.filter(x=>found.some(y=>x.name===y.name&&x.path!==y.path)).map(x=>x.name))];
  const req=createRequire(import.meta.url),pkg=req('../package.json');
  const packages=Object.entries(pkg.dependencies).map(([name,required])=>{
    let actual=null;
    try{actual=req('../node_modules/'+name+'/package.json').version;}catch{}
    return {name,required,actual,match:required===actual};
  });
  return {found,duplicates,packages};
}
export function endpoint(service){
  if(!Object.hasOwn(adapters,service))throw Error('Unknown adapter');
  if(service==='visual')return config('visual').mcpServers['design-master'];
  if(service==='local')return config('assets').mcpServers['design-master'];
  const file=join(homedir(),'.design-master','servers.json');
  if(!lstatSync(file,{throwIfNoEntry:false})?.isFile())throw Error('Set up ~/.design-master/servers.json first');
  const entry=JSON.parse(readFileSync(file,'utf8'))[service];
  if(!entry)throw Error('Service not configured');
  if(entry.url){
    const url=new URL(entry.url);
    if(url.username||url.password||url.search||url.hash||!(url.protocol==='https:'||
      (url.protocol==='http:'&&['127.0.0.1','localhost','[::1]'].includes(url.hostname))))throw Error('Use HTTPS or loopback without embedded credentials');
    return {url,allow:entry.allow,tokenEnv:entry.tokenEnv};
  }
  if(!isAbsolute(entry.command)||!Array.isArray(entry.args)||!entry.args.every(a=>typeof a==='string'))
    throw Error('Use absolute executable and arguments');
  return {command:entry.command,args:entry.args,allow:entry.allow};
}
async function exchange({service,tool,args={},limit=20},invoke){
  if(!Number.isInteger(limit)||limit<1||limit>100)throw Error('Invalid result limit');
  const entry=endpoint(service);
  const {Client}=await import('@modelcontextprotocol/sdk/client/index.js');
  const client=new Client({name:'design-master',version:graph.orchestrator_version},{capabilities:{}});
  let transport;
  if(entry.url){
    const {StreamableHTTPClientTransport}=await import('@modelcontextprotocol/sdk/client/streamableHttp.js');
    const headers={};
    if(entry.tokenEnv){
      if(!/^DM_[A-Z0-9_]+$/.test(entry.tokenEnv)||!process.env[entry.tokenEnv])throw Error('Missing configured DM_ token');
      headers.Authorization='Bearer '+process.env[entry.tokenEnv];
    }
    transport=new StreamableHTTPClientTransport(entry.url,{requestInit:{headers,redirect:'error'}});
  }else{
    const {StdioClientTransport}=await import('@modelcontextprotocol/sdk/client/stdio.js');
    transport=new StdioClientTransport({command:entry.command,args:entry.args,stderr:'ignore'});
  }
  const signal=AbortSignal.timeout(20000);
  try{
    await client.connect(transport,{signal,timeout:10000});
    const names=[];
    let cursor,pages=0;
    do{
      const data=await client.listTools({cursor},{signal,timeout:5000});
      names.push(...data.tools);cursor=data.nextCursor;
      if(++pages>10)throw Error('Too many tool pages');
    }while(cursor);
    const matches=names.filter(x=>adapters[service].test(x.name));
    if(!invoke)return {service,connected:true,count:names.length,matched:matches.length,
      tools:matches.slice(0,limit).map(t=>({name:t.name,required:t.inputSchema.required??[],readOnly:t.annotations?.readOnlyHint===true}))};
    const target=matches.find(x=>x.name===tool);
    if(!target||target.annotations?.readOnlyHint!==true||
       (!['local','visual'].includes(service)&&(!Array.isArray(entry.allow)||!entry.allow.includes(tool)))||
       /execute|python|eval|delete|write|create|update|install|push|shell|run.code/i.test(tool))
      throw Error('Use an explicitly allowed read-only tool');
    const r=await client.callTool({name:tool,arguments:args},undefined,{signal,timeout:10000});
    const text=r.content.filter(c=>c.type==='text').map(c=>c.text).join('\n');
    const cap=service==='visual'?12000:4096;
    return {service,tool,pass:!r.isError,untrustedData:text.slice(0,cap),truncated:text.length>cap};
  }finally{await client.close();}
}
export const connect=input=>exchange(input,false);
export const invoke=input=>exchange(input,true);
export const discover=()=>({supported:Object.keys(adapters),connected:[],hint:'Use connect with a configured service.'});

export async function connections({services}){
  if(!Array.isArray(services)||!services.length||services.length>9||new Set(services).size!==services.length||
    services.some(s=>typeof s!=='string'||!Object.hasOwn(adapters,s)))throw Error('Select distinct supported services');
  const results=[];
  for(const service of services){
    try{
      const r=await connect({service,limit:100});
      results.push({service,state:r.matched?'matched':'no-match',count:r.count,matched:r.matched,
        readOnly:r.tools.filter(t=>t.readOnly).map(t=>t.name).slice(0,8)});
    }catch(error){
      const state=/not configured|Set up/.test(error.message)?'unconfigured':
        /Missing configured/.test(error.message)?'credentials-missing':'unreachable';
      results.push({service,state});
    }
  }
  return {pass:results.every(r=>r.state==='matched'),scope:'tool discovery only',results};
}
