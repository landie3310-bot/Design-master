import { readFileSync,writeFileSync,readdirSync,mkdirSync } from 'node:fs';
import { join,relative,basename } from 'node:path';
import { createRequire } from 'node:module';
import { contrast } from './quality.mjs';
import { inventory,theme,model } from './design.mjs';
const req=createRequire(import.meta.url);
const read=p=>readFileSync(p,'utf8');
const put=(path,text)=>writeFileSync(path,text,{flag:'wx'});
function scan(root,match,out=[]){
  for(const entry of readdirSync(root,{withFileTypes:true})){
    if(entry.name.startsWith('.')||['dist','build','coverage','node_modules'].includes(entry.name))continue;
    const path=join(root,entry.name);
    if(entry.isDirectory())scan(path,match,out);
    if(entry.isFile()&&match.test(path))out.push(path);
  }
  return out.sort();
}
const leaf=($type,$value)=>({$type,$value});
const dim=v=>leaf('dimension',{value:Math.round(v*1000)/1000,unit:'rem'});
const foreground=hex=>contrast(hex,'#000').ratio>contrast(hex,'#fff').ratio?'#000000':'#ffffff';
export function system({brands,out,ratio=1.25,base=16,unit=4}){
  if(![base,ratio,unit].every(v=>Number.isFinite(v)&&v>0)||ratio<=1||ratio>2||!brands||!Object.keys(brands).length)throw Error('Provide brands and positive scale values');
  const results=[],css=[];
  const font=Object.fromEntries(['xs','sm','md','lg','xl','2xl','3xl'].map((k,i)=>[k,dim(base/16*ratio**(i-2))]));
  const space=Object.fromEntries([0,1,2,3,4,6,8,12,16,24].map(i=>[i,dim(unit*i/16)]));
  for(const [brand,color] of Object.entries(brands)){
    if(!/^[a-z][a-z0-9-]*$/.test(brand))throw Error('Use lowercase brand slugs');
    for(const mode of ['light','dark']){
      const dark=mode==='dark';
      const colors={accent:color,onAccent:foreground(color),surface:dark?'#121416':'#ffffff',ink:dark?'#fafafa':'#151719'};
      const tokens={font,space,color:Object.fromEntries(Object.entries(colors).map(([k,v])=>[k,leaf('color',v)]))};
      const data={name:brand+'-'+mode,tokens,pairs:[['color.ink','color.surface'],['color.onAccent','color.accent']]};
      const r=theme(data);
      if(!r.pass)throw Error('Contrast failed');
      results.push(data);css.push(r.css);
    }
  }
  mkdirSync(out);
  for(const data of results)put(join(out,data.name+'.json'),JSON.stringify(data,null,2));
  put(join(out,'themes.css'),css.join('\n'));
  const vars=(set,prefix)=>Object.fromEntries(Object.keys(set).map(k=>[k,'var(--'+prefix+'-'+k+')']));
  put(join(out,'tailwind.preset.cjs'),'module.exports = '+JSON.stringify({theme:{extend:{
    colors:vars(results[0].tokens.color,'color'),spacing:vars(space,'space'),fontSize:vars(font,'font')}}},null,2));
  return {themes:results.map(x=>x.name),sizes:Object.keys(font).length,spaces:Object.keys(space).length};
}
export function audit({file,themeFile,out}){
  const source=read(file),approved=theme(JSON.parse(read(themeFile)));
  if(!approved.pass)throw Error('Resolve theme contrast first');
  const lookup=new Map(),findings=[];
  for(const [,name,value] of approved.css.matchAll(/--([\w-]+): (#[a-f0-9]+|[\d.]+rem);/gi)){
    const k=value.toLowerCase();
    lookup.set(k,lookup.has(k)?null:name);
  }
  const candidate=source.replace(/\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|url\([^)]*\)|([:;,{\s])(#(?:[\da-f]{6}|[\da-f]{3})|(?:\d*\.)?\d+rem)(?=[\s;,)}!]|$)/gi,(raw,head,val,i)=>{
    if(!val)return raw;
    const key=(val.startsWith('#')&&val.length===4?'#'+[...val.slice(1)].map(k=>k+k).join(''):val).toLowerCase();
    const prefix=source.slice(0,i+1).split(/[;{}]/).at(-1);
    if(!/^\s*[a-z-]+\s*:/i.test(prefix)||prefix.trimStart().startsWith('--'))return raw;
    const token=lookup.get(key);
    findings.push({line:source.slice(0,i).split('\n').length,val,token:token??null});
    return token?head+'var(--'+token+')':raw;
  });
  if(out)put(out,candidate);
  return {findings,changed:source!==candidate,preview:out};
}
export function components({root,query='',out,requiredStates={}}){
  if(!requiredStates||typeof requiredStates!=='object'||Array.isArray(requiredStates)||
    Object.values(requiredStates).some(v=>!Array.isArray(v)||v.some(x=>typeof x!=='string'||!x.trim())))
    throw Error('Provide requiredStates by component name');
  const ts=req('typescript'),all=[],unsupported=[];
  for(const path of scan(root,/\.[jt]sx$/)){
    if(/\.(stories|test|spec)\.[jt]sx$/.test(path))continue;
    const sf=ts.createSourceFile(path,read(path),ts.ScriptTarget.Latest,true);
    if(sf.parseDiagnostics.length){unsupported.push(relative(root,path));continue;}
    const types=new Map();
    for(const s of sf.statements)if(ts.isInterfaceDeclaration(s)||ts.isTypeAliasDeclaration(s))types.set(s.name.text,s.type??s);
    for(const s of sf.statements){
      if(!s.modifiers?.some(m=>m.kind===ts.SyntaxKind.ExportKeyword))continue;
      const isDefault=!!s.modifiers.some(m=>m.kind===ts.SyntaxKind.DefaultKeyword);
      for(const d of ts.isVariableStatement(s)?s.declarationList.declarations:[s]){
        const name=d.name?.getText(sf),fn=d.initializer??d;
        if(!name||!/^[A-Z]\w*$/.test(name)||!fn.parameters||!fn.body)continue;
        const type=fn.parameters[0]?.type,target=types.get(type?.getText(sf))??type;
        const props=(target?.members??[]).filter(p=>ts.isPropertySignature(p)).map(p=>({
          name:p.name.getText(sf),optional:!!p.questionToken,type:p.type?.getText(sf)??'unknown',
          variants:(p.type?.types??[]).filter(v=>v.literal&&ts.isStringLiteral(v.literal)).map(v=>v.literal.text)
        }));
        const tags=[...fn.body.getText(sf).matchAll(/<([a-z][\w-]*)\b/g)].map(m=>m[1]);
        if(!tags.length&&!/<[A-Z]/.test(fn.body.getText(sf)))continue;
        const role=tags[0]??'composite';
        if(![name,role,...props.map(p=>p.name)].join(' ').toLowerCase().includes(query.toLowerCase()))continue;
        all.push({name,path:relative(root,path),isDefault,role,props,unresolved:!!fn.parameters[0]&&!target?.members,
          signature:tags.join('/')+'|'+props.map(p=>p.name).sort().join('/')});
      }
    }
  }
  const similar=all.flatMap((c,i)=>all.slice(i+1).filter(d=>d.signature===c.signature).map(d=>[c.name,d.name]));
  if(out)put(out,JSON.stringify({all,unsupported},null,2));
  const missingStates=[];
  for(const [name,states] of Object.entries(requiredStates)){
    const matches=all.filter(c=>c.name===name);
    if(!matches.length)missingStates.push({name,reason:'not indexed'});
    for(const c of matches){
      const available=new Set(c.props.flatMap(p=>p.type==='boolean'?[p.name]:p.variants));
      const missing=states.filter(x=>!available.has(x));
      if(missing.length)missingStates.push({name,path:c.path,missing,unresolved:c.unresolved});
    }
  }
  return {all,similar,unsupported,missingStates};
}
export function breaking({before,after}){
  const old=JSON.parse(read(before)),next=JSON.parse(read(after)),issues=[];
  if(old.unsupported.length||next.unsupported.length)throw Error('Unparsed components');
  for(const c of old.all){
    const d=next.all.find(v=>v.path===c.path&&v.name===c.name);
    if(!d){issues.push(c.name+' removed');continue;}
    if(d.isDefault!==c.isDefault)issues.push(c.name+' export changed');
    if(c.unresolved||d.unresolved)issues.push(c.name+' inspect unresolved props');
    for(const p of c.props){
      const other=d.props.find(v=>v.name===p.name);
      if(!other||other.type!==p.type||(p.optional&&!other.optional))issues.push(c.name+'.'+p.name+' removed or changed');
    }
    for(const p of d.props)if(!p.optional&&!c.props.some(v=>v.name===p.name))issues.push(c.name+'.'+p.name+' required');
  }
  return {pass:!issues.length,issues};
}
export function stories({root,out}){
  const {all,unsupported}=components({root});
  mkdirSync(out);
  const docs=['# Components'],stories=[];
  for(const [i,c] of all.entries()){
    let path=relative(out,join(root,c.path)).replaceAll('\\','/').replace(/\.[jt]sx$/,'');
    if(!path.startsWith('.'))path='./'+path;
    const init=Object.fromEntries(c.props.filter(p=>!p.optional).map(p=>[p.name,p.variants[0]??({boolean:false,string:c.name,number:1}[p.type]??null)]));
    const states=[init];
    for(const p of c.props)for(const value of (p.type==='boolean'?[true,false]:p.variants))states.push({...init,[p.name]:value});
    const rows=[...new Set(states.map(x=>JSON.stringify(x)))];
    const dest=i+'-'+c.name+'.stories.jsx';
    put(join(out,dest),'import '+(c.isDefault?c.name:'{'+c.name+'}')+' from '+JSON.stringify(path)+';\nexport default { component: '+c.name+' };\n'+rows.map((row,j)=>'export const State'+j+' = { args: '+row+' };').join('\n'));
    docs.push('## '+c.name,c.path,...c.props.map(p=>'- '+p.name+(p.optional?'?':'')+' — '+p.type),c.unresolved?'Review external props.':'');
    stories.push({file:dest,states:rows.length});
  }
  put(join(out,'README.md'),docs.join('\n'));
  return {stories,unsupported};
}
export function resources({root,licenses={},budget}){
  const totals=inventory(root),usage=scan(root,/\.(?:css|[jt]sx?|html|vue|svelte|scss)$/).map(read).join('\n');
  const files=scan(root,/\.(?:png|jpe?g|svg|webp|avif|glb|gltf|woff2?|ttf|mp4)$/i);
  const missing=[],possiblyUnused=[];
  for(const file of files){
    const name=relative(root,file).replaceAll('\\','/');
    if(!usage.includes(basename(file)))possiblyUnused.push(name);
    if(!licenses[name]?.source||!licenses[name]?.license)missing.push(name);
  }
  if(budget!==undefined&&(!Number.isSafeInteger(budget)||budget<0))throw Error('Invalid byte limit');
  return {...totals,possiblyUnused,missing,pass:!missing.length&&(budget===undefined||totals.bytes<=budget)};
}
export async function optimize({file,out,ratio=.6,maxTexture=1024}){
  if(!(ratio>0&&ratio<=1&&Number.isFinite(ratio))||!Number.isInteger(maxTexture)||maxTexture<64||maxTexture>8192)throw Error('Invalid quality bounds');
  const bytes=readFileSync(file),original=model(bytes);
  if(original.external||bytes.toString('ascii',0,4)!=='glTF')throw Error('Use self-contained GLB');
  const [{NodeIO},{dedup,prune,weld,simplify,textureCompress},{MeshoptSimplifier}]=await Promise.all([
    import('@gltf-transform/core'),import('@gltf-transform/functions'),import('meshoptimizer')
  ]);
  const sharp=req('sharp');
  await MeshoptSimplifier.ready;
  const io=new NodeIO();
  const header=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)));
  if(header.extensionsUsed?.length)throw Error('Convert unsupported extensions first');
  const doc=await io.readBinary(new Uint8Array(bytes));
  await doc.transform(dedup(),weld(),simplify({simplifier:MeshoptSimplifier,ratio,error:.001}),
    textureCompress({encoder:sharp,resize:[maxTexture,maxTexture]}),prune());
  const output=Buffer.from(await io.writeBinary(doc)),result=model(output);
  if(result.animations!==original.animations||!result.triangles||result.triangles>original.triangles)throw Error('Unexpected mesh change');
  const keep=output.length<bytes.length;
  const report=await req('gltf-validator').validateBytes(new Uint8Array(keep?output:bytes));
  if(report.issues.numErrors)throw Error('Invalid result');
  put(out,keep?output:bytes);
  return {original,selected:keep?result:original,optimized:keep,visualCheckRequired:true};
}
