#!/usr/bin/env node
// Small, read-only MCP stdio endpoint. Only this process owns stdout.
import { once } from 'node:events';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import { graph, plan } from './planner.mjs';
import { focus, read } from './context.mjs';
import { explain } from './diagnostics.mjs';
import { contrast } from './quality.mjs';

export const versions=['2025-11-25','2025-06-18','2025-03-26','2024-11-05'];
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const string=maxLength=>({type:'string',minLength:1,maxLength});
const positive={type:'integer',minimum:1,maximum:99999};
const tool=(name,description,properties,required)=>({name,description,
  inputSchema:{type:'object',properties,required,additionalProperties:false},
  annotations:{readOnlyHint:true,openWorldHint:false}});
const tools=[
  tool('dm_focus','Plan a design brief. Respect plan/review and triage. Use why for routing evidence.',
    {brief:string(3000),route:string(64),domain:string(48),
      maturity:{type:'string',enum:['unknown','existing','greenfield','ds-present']},why:{type:'boolean'}},['brief']),
  tool('dm_read','Read a route or guide by key. Omit section for the index. Send known only for a retained page.',
    {key:string(100),section:positive,page:positive,known:{type:'string',pattern:'^[a-f0-9]{24}$'}},['key']),
  tool('dm_contrast','Compare opaque sRGB hex colors against WCAG contrast thresholds.',
    {foreground:string(7),background:string(7)},['foreground','background'])
];

function valid(schema,args){
  if(!record(args)||schema.required.some(k=>!Object.hasOwn(args,k))) return false;
  return Object.entries(args).every(([key,v])=>{
    if(!Object.hasOwn(schema.properties,key)) return false;
    const s=schema.properties[key];
    if(s.type==='integer') return Number.isSafeInteger(v)&&v>=s.minimum&&v<=s.maximum;
    if(typeof v!==s.type) return false;
    if(s.type==='string' && (!v.trim()||v.length>s.maxLength||/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(v))) return false;
    return (!s.enum||s.enum.includes(v))&&(!s.pattern||new RegExp(s.pattern).test(v));
  });
}

export function readPage({key,section,page=1,known}){
  let body=read(key,section?.toString(),page.toString());
  if(!section){
    const chars=Array.from(body),size=3200,total=Math.max(1,Math.ceil(chars.length/size));
    if(page>total) throw Error('Invalid index page');
    body='index '+page+'/'+total+'\n'+chars.slice((page-1)*size,page*size).join('');
  }
  const hash=createHash('sha256').update(JSON.stringify([key,section,page,body])).digest('hex').slice(0,24);
  return known===hash?'unchanged '+hash:'known '+hash+'\n'+body;
}

function call(name,args){
  if(name==='dm_read') return readPage(args);
  if(name==='dm_contrast') return contrast(args.foreground,args.background);
  const {brief,why,...options}=args;
  return why?explain(plan(brief,options),options):focus(brief,options);
}

export function session(){
  let phase='new';
  return msg=>{
    const {id,method,params={}}=msg??{};
    const validID=typeof id==='string'||Number.isSafeInteger(id);
    const result=data=>({jsonrpc:'2.0',id,result:data});
    const error=(code,message)=>({jsonrpc:'2.0',id:validID?id:null,error:{code,message}});
    if(!record(msg)||msg.jsonrpc!=='2.0'||typeof method!=='string'||(id!==undefined&&!validID))
      return error(-32600,'Invalid request');
    if(id===undefined){
      if(method==='notifications/initialized'&&phase==='negotiated') phase='ready';
      return;
    }
    if(!record(params)) return error(-32602,'Expected parameters object');
    if(method==='ping') return result({});
    if(method==='initialize'){
      if(phase!=='new') return error(-32600,'Already initialized');
      if(typeof params.protocolVersion!=='string'||!record(params.capabilities)||!record(params.clientInfo)||
        typeof params.clientInfo.name!=='string'||typeof params.clientInfo.version!=='string')
        return error(-32602,'Invalid initialization');
      phase='negotiated';
      return result({protocolVersion:versions.includes(params.protocolVersion)?params.protocolVersion:versions[0],
        capabilities:{tools:{}},serverInfo:{name:'design-master',version:graph.orchestrator_version}});
    }
    if(phase!=='ready') return error(-32002,'Initialize first');
    if(method==='tools/list') return params.cursor===undefined?result({tools}):error(-32602,'Unknown cursor');
    if(method!=='tools/call') return error(-32601,'Unknown method');
    const spec=tools.find(t=>t.name===params.name);
    if(!spec||!valid(spec.inputSchema,params.arguments)) return error(-32602,'Unknown tool or invalid arguments');
    try{
      const answer=call(spec.name,params.arguments);
      return result({content:[{type:'text',text:typeof answer==='string'?answer:JSON.stringify(answer)}]});
    }catch(e){
      const text=e.code?'Reference unavailable. Check the installation.':'Check the route, section, page or color values.';
      return result({isError:true,content:[{type:'text',text}]});
    }
  };
}

// Cap individual frames, skip the rest of an oversized line and recover at LF.
export async function serve(input,output){
  const handle=session();
  let line='',over=false;
  input.setEncoding('utf8');
  for await(const chunk of input){
    const parts=chunk.split('\n');
    for(let i=0;i<parts.length;i++){
      if(!over) line+=parts[i];
      if(line.length>65536){line='';over=true;}
      if(i===parts.length-1) break;
      let reply;
      if(over) reply={jsonrpc:'2.0',id:null,error:{code:-32600,message:'Frame too large'}};
      else if(line.trim()){
        try{reply=handle(JSON.parse(line));}
        catch{reply={jsonrpc:'2.0',id:null,error:{code:-32700,message:'Parse error'}};}
      }
      line='';over=false;
      if(reply&&!output.write(JSON.stringify(reply)+'\n')) await once(output,'drain');
    }
  }
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
  await serve(process.stdin,process.stdout);
