#!/usr/bin/env node
import {frame} from './composition.mjs';
// Small, read-only MCP stdio endpoint. Only this process owns stdout.
import { once } from 'node:events';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import { graph, plan, find } from './planner.mjs';
import { focus, read } from './context.mjs';
import { explain } from './diagnostics.mjs';
import { contrast } from './quality.mjs';

import { scale } from './quality.mjs';
import { theme, model } from './design.mjs';
import { summary } from './flow.mjs';
import { frameStats } from './matrix.mjs';
import { direction } from './direction.mjs';
import { scenes } from '../examples/motion.mjs';

const profiles={
  core:[],
  visual:['frame'],
  assets:['theme','model','summary','svg','assets'],
  lite:['scale'],
  web:['scale','theme','direction','summary'],
  product:['theme','direction','summary'],
  motion:['motion','timing','direction'],
  '3d':['model','timing','direction'],
  studio:['scale','theme','direction','motion','timing','model','summary'],
  full:['scale','theme','direction','motion','timing','model','summary','search']
};
export function profileNames(profile){
  if(!Object.hasOwn(profiles,profile)) throw Error('Expected '+Object.keys(profiles).join(', '));
  return profiles[profile].map(k=>'dm_'+k);
}

export const versions=['2025-11-25','2025-06-18','2025-03-26','2024-11-05'];
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const string=maxLength=>({type:'string',minLength:1,maxLength});
const positive={type:'integer',minimum:1,maximum:99999};
const tool=(name,description,properties,required)=>({name,description,
  inputSchema:{type:'object',properties,required,additionalProperties:false},
  annotations:{readOnlyHint:true,openWorldHint:false}});
const coreTools=[
  tool('dm_focus','Plan a design brief. Respect plan/review and triage. Use why for routing evidence.',
    {brief:string(3000),route:string(64),domain:string(48),
      maturity:{type:'string',enum:['unknown','existing','greenfield','ds-present']},why:{type:'boolean'}},['brief']),
  tool('dm_read','Read a route or guide by key. Omit section for the index. Send known only for a retained page.',
    {key:string(100),section:positive,page:positive,known:{type:'string',pattern:'^[a-f0-9]{24}$'}},['key']),
  tool('dm_contrast','Compare opaque sRGB hex colors against WCAG contrast thresholds.',
    {foreground:string(7),background:string(7)},['foreground','background'])
];

const jsonTool=(name,description)=>tool('dm_'+name,description,{json:string(24000)},['json']);
const optional=[
  tool('dm_frame','Inspect a 96x96 flattened RGB sample with original dimensions. No URLs or paths.',
    {rgb:string(36864),width:positive,height:positive},['rgb','width','height']),
  tool('dm_svg','Inspect inline SVG metadata without rendering or opening URLs.',{source:string(16000)},['source']),
  jsonTool('assets','Summarize supplied asset manifest [{name,bytes,sha256?}].'),
  tool('dm_scale','Compute a fluid CSS clamp in px and rem.',{min:positive,max:positive,from:positive,to:positive},['min','max','from','to']),
  jsonTool('theme','Check a theme JSON string and emit CSS variables.'),
  tool('dm_direction','Suggest layout directions for a brief. No project access.',{brief:string(3000)},['brief']),
  tool('dm_motion','List motion studies or inspect one GSAP timeline.',{study:string(80)},[]),
  jsonTool('timing','Summarize a JSON array of 10+ frame intervals in ms.'),
  jsonTool('model','Inspect mesh counts in glTF 2 JSON without loading resources.'),
  jsonTool('summary','Group recorded findings in a review JSON string.'),
  tool('dm_search','Rank matching routes and return the first five.',{query:string(150)},['query'])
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
  if(name==='dm_frame')return frame(args);
  if(name==='dm_svg'){
    const s=args.source;
    if(!/<svg[\s>]/i.test(s))throw Error('Expected SVG');
    return {bytes:Buffer.byteLength(s),viewBox:s.match(/\bviewBox=["']([^"']+)["']/)?.[1]??null,
      paths:(s.match(/<path\b/gi)??[]).length,activeContent:/<script\b|\son\w+=|<foreignObject/i.test(s),
      externalRefs:(s.match(/\bhref\s*=\s*['"](?!#)/gi)??[]).length};
  }
  if(name==='dm_assets'){
    const files=JSON.parse(args.json);
    if(!Array.isArray(files)||files.some(x=>typeof x?.name!=='string'||!Number.isSafeInteger(x.bytes)||x.bytes<0))throw Error('Bad manifest');
    const seen=new Set(),duplicates=[];
    for(const file of files)if(/^[a-f0-9]{64}$/.test(file.sha256)){
      if(seen.has(file.sha256))duplicates.push(file.name);
      seen.add(file.sha256);
    }
    return {bytes:files.reduce((n,f)=>n+f.bytes,0),duplicates,largest:files.sort((a,b)=>b.bytes-a.bytes).slice(0,3).map(f=>f.name)};
  }
  if(name==='dm_scale') return scale(args.min,args.max,args.from,args.to);
  if(name==='dm_theme') return theme(JSON.parse(args.json));
  if(name==='dm_direction') return direction(args.brief);
  if(name==='dm_motion'){
    if(!args.study) return Object.keys(scenes);
    if(!Object.hasOwn(scenes,args.study)) throw Error('Unknown study');
    return scenes[args.study];
  }
  if(name==='dm_timing') return frameStats(JSON.parse(args.json));
  if(name==='dm_model') return model(Buffer.from(args.json));
  if(name==='dm_summary') return summary(JSON.parse(args.json));
  if(name==='dm_search') return find(args.query).slice(0,5);
  if(name==='dm_read') return readPage(args);
  if(name==='dm_contrast') return contrast(args.foreground,args.background);
  const {brief,why,...options}=args;
  return why?explain(plan(brief,options),options):focus(brief,options);
}

export function session(profile='core'){
  const enabled=profileNames(profile);
  const tools=coreTools.concat(optional.filter(t=>enabled.includes(t.name)));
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
      const text=e.code?'Reference unavailable. Check the installation.':'Check the input against this tool schema and the Studio guide.';
      return result({isError:true,content:[{type:'text',text}]});
    }
  };
}

// Cap individual frames, skip the rest of an oversized line and recover at LF.
export async function serve(input,output,profile='core'){
  const handle=session(profile);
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
  await serve(process.stdin,process.stdout,process.argv[2]);
