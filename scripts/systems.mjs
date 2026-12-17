import { readFileSync,writeFileSync,readdirSync,mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { realpathSync,statSync } from 'node:fs';
import { join,relative,basename,resolve,dirname,isAbsolute,sep } from 'node:path';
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
function themeIndex(themeFile){
  const catalog=new Map(),approved=theme(JSON.parse(read(themeFile)),catalog);
  if(!approved.pass)throw Error('Resolve theme contrast first');
  const values=new Map(),names=new Set();
  for(const [path,t] of catalog){
    names.add('--'+t.css);
    if(t.alias)continue;
    const key=t.value.toLowerCase();
    if(!values.has(key))values.set(key,[]);
    values.get(key).push({...t,path});
  }
  return {values,names,css:approved.css};
}

function normalizeCss(raw){
  const s=raw.toLowerCase();
  if(/^#[\da-f]{3}$/.test(s))return '#'+[...s.slice(1)].map(k=>k+k).join('');
  if(/^#[\da-f]{6}$/.test(s))return s;
  const dim=s.match(/^([+-]?(?:\d+\.?\d*|\.\d+))(px|rem|ms|s)$/);
  if(dim&&Number.isFinite(+dim[1]))return Number(dim[1])+dim[2];
  const rgb=s.match(/^rgb\(\s*(\d{1,3})(?:\s*,\s*|\s+)(\d{1,3})(?:\s*,\s*|\s+)(\d{1,3})\s*\)$/);
  if(rgb&&rgb.slice(1).every(n=>+n<=255))return '#'+rgb.slice(1).map(n=>(+n).toString(16).padStart(2,'0')).join('');
  return null;
}
function role(property){
  if(/^(?:font(?:-size)?|line-height|letter-spacing|word-spacing)$/.test(property))return 'font';
  if(/^(?:margin|padding|gap|row-gap|column-gap|inset)(?:-|$)/.test(property))return 'space';
}
function inspectCss(source,index,{external=[],fallback=false}={}){
  const css=req('css-tree');
  if(!Array.isArray(external)||external.some(k=>typeof k!=='string'||!/^--[\w-]+$/.test(k))||typeof fallback!=='boolean')
    throw Error('Expected external CSS property names and boolean fallback');
  const ast=css.parse(source,{positions:true,onParseError(err){throw err;}});
  const declarations=new Set(external),edits=[],findings=[];
  css.walk(ast,{visit:'Declaration',enter(node){
    if(node.property.startsWith('--'))declarations.add(node.property);
  }});
  css.walk(ast,{visit:'Declaration',enter(decl){
    const property=decl.property.toLowerCase();
    if(property.startsWith('--')||!this.rule||decl.value.type!=='Value')return;
    css.walk(decl.value,{enter(node){
      if(node.type==='Function'&&node.name.toLowerCase()==='var'){
        const name=node.children.first?.name;
        if(name&&name.startsWith('--')&&!declarations.has(name)&&!index.names.has(name))
          findings.push({property,line:node.loc.start.line,column:node.loc.start.column,val:name,token:null,reason:'unresolved-variable'});
        return css.walk.skip;
      }
      if(node.type==='Function'&&!/^rgb$/i.test(node.name)){
        if(/^(?:url|attr|env|element|paint)$/i.test(node.name))return css.walk.skip;
        return;
      }
      if(!['Hash','Dimension','Function'].includes(node.type))return;
      const {start,end}=node.loc;
      const val=source.slice(start.offset,end.offset),value=normalizeCss(val);
      if(!value)return;
      const matches=index.values.get(value)??[],domain=role(property);
      const compatible=matches.filter(t=>{
        if(t.type!=='dimension')return true;
        const family=t.path.split('.')[0];
        return !['space','font'].includes(family)||family===domain;
      });
      const chosen=compatible.length===1?compatible[0]:null;
      const reason=chosen?(declarations.has('--'+chosen.css)?'shadowed':'matched'):
        compatible.length?'ambiguous':matches.length?'different-role':'unmapped';
      const token=reason==='matched'?chosen.css:null;
      findings.push({property,line:start.line,column:start.column,val,token,reason});
      if(token)edits.push({start:start.offset,end:end.offset,text:'var(--'+token+(fallback?', '+val:'')+')'});
      return css.walk.skip;
    }});
  }});
  let candidate='',offset=0;
  for(const edit of edits){
    if(edit.start<offset)throw Error('Overlapping changes');
    candidate+=source.slice(offset,edit.start)+edit.text;
    offset=edit.end;
  }
  candidate+=source.slice(offset);
  if(edits.length)css.parse(candidate,{onParseError(err){throw err;}});
  return {candidate,findings,replacements:edits.length};
}
export function audit({file,themeFile,out,strict=false,...options}){
  const {candidate,findings,replacements}=inspectCss(read(file),themeIndex(themeFile),options);
  if(out)put(out,candidate);
  return {pass:!strict||!findings.length,findings,replacements,changed:!!replacements,preview:out};
}
const digest=source=>createHash('sha256').update(source).digest('hex');
export function migrate({root,themeFile,out,...options}){
  const base=realpathSync(root),dest=join(realpathSync(dirname(resolve(out))),basename(resolve(out)));
  const rel=relative(base,dest);
  if(!rel||(!isAbsolute(rel)&&rel!=='..'&&!rel.startsWith('..'+sep)))throw Error('Use a fresh destination outside the source tree');
  const index=themeIndex(themeFile);
  const files=scan(base,/\.css$/i);
  if(!files.length||files.length>1000)throw Error('Expected 1–1000 CSS files');
  let total=0;
  const defined=new Set(),css=req('css-tree');
  const inputs=files.map(file=>{
    if((total+=statSync(file).size)>16*1024*1024)throw Error('CSS migration limit is 16 MiB');
    const bytes=readFileSync(file);
    const source=bytes.toString('utf8');
    if(!Buffer.from(source).equals(bytes))throw Error('Expected UTF-8 CSS');
    const ast=css.parse(source,{onParseError(err){throw err;}});
    css.walk(ast,{visit:'Declaration',enter({property}){
      if(property.startsWith('--'))defined.add(property);
    }});
    return {path:relative(base,file),source,bytes};
  });
  const conflicts=[...defined].filter(k=>index.names.has(k));
  if(conflicts.length)throw Error('Existing theme properties require review: '+conflicts.join(', '));
  const changes=inputs.map(({path,source,bytes})=>{
    const {candidate,findings,replacements}=inspectCss(source,index,{fallback:true,...options,external:[...defined,...(options.external??[])]});
    return {path,candidate,findings,replacements,before:digest(bytes),after:digest(candidate)};
  });
  // Parse the entire input before creating any files. The original tree is never edited.
  mkdirSync(dest);
  for(const {path,candidate} of changes){
    const target=join(dest,'styles',path);
    mkdirSync(dirname(target),{recursive:true});put(target,candidate);
  }
  put(join(dest,'tokens.css'),index.css+'\n');
  const records=changes.map(({candidate,...x})=>x);
  put(join(dest,'manifest.json'),JSON.stringify(records,null,2));
  return {out,files:records.length,changed:records.filter(r=>r.replacements).length,
    replacements:records.reduce((n,r)=>n+r.replacements,0),
    review:records.reduce((n,r)=>n+r.findings.filter(f=>!f.token).length,0)};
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
export function resources({root,licenses={},budget,reports=[],allowedLicenses,requireHashes=false}){
  if(!Array.isArray(reports)||reports.length>32||
     (allowedLicenses!==undefined&&(!Array.isArray(allowedLicenses)||!allowedLicenses.every(s=>typeof s==='string'&&s.trim())))||
     typeof requireHashes!=='boolean'||!licenses||Array.isArray(licenses)||typeof licenses!=='object')throw Error('Invalid asset policy');
  if(budget!==undefined&&(!Number.isSafeInteger(budget)||budget<0))throw Error('Invalid byte limit');
  const totals=inventory(root),observed=new Set(),referenced=new Set(),names=new Map();
  for(const path of reports){
    const run=JSON.parse(read(path));
    if(!Array.isArray(run.assets)||!run.assets.every(s=>typeof s==='string')||!Array.isArray(run.rows)||!run.rows.length)
      throw Error('Expected interactions.json recorded with assetRoot');
    for(const name of run.assets)observed.add(name);
  }
  const files=scan(root,/\.(?:png|jpe?g|svg|webp|avif|gif|glb|gltf|woff2?|ttf|ktx2|mp4|webm)$/i);
  const slash=s=>s.replaceAll('\\','/');
  for(const file of files){
    const key=basename(file);
    if(!names.has(key))names.set(key,[]);
    names.get(key).push(slash(relative(root,file)));
  }
  for(const file of scan(root,/\.(?:css|[cm]?[jt]sx?|html|vue|svelte|scss|gltf)$/i)){
    for(const [literal] of read(file).matchAll(/[^\s"'<>(),;=?#\x60]+/g)){
      if(!/\.(?:png|jpe?g|svg|webp|avif|gif|glb|gltf|woff2?|ttf|ktx2|mp4|webm)$/i.test(literal))continue;
      if(/^(?:[a-z]+:|\/\/)/i.test(literal))continue;
      let path;
      try{path=decodeURIComponent(literal);}catch{continue;}
      const resolved=path.startsWith('/')?resolve(root,'.'+path):resolve(dirname(file),path);
      const key=slash(relative(root,resolved)),candidates=names.get(basename(path))??[];
      if(candidates.includes(key))referenced.add(key);
      else if(candidates.length===1)referenced.add(candidates[0]);
    }
  }
  const missing=[],possiblyUnused=[],blocked=[],mismatch=[],unverified=[],loaded=[],unseen=[],dynamic=[];
  const valid=s=>typeof s==='string'&&s.trim().length>0;
  for(const file of files){
    const name=slash(relative(root,file)),row=licenses[name];
    if(observed.has(name)){
      loaded.push(name);
      if(!referenced.has(name))dynamic.push(name);
    }else{
      if(reports.length)unseen.push(name);
      if(!referenced.has(name))possiblyUnused.push(name);
    }
    if(!valid(row?.source)||!valid(row?.license))missing.push(name);
    else if(allowedLicenses&&!allowedLicenses.includes(row.license))blocked.push(name);
    if(!row?.sha256)unverified.push(name);
    else if(!/^[a-f0-9]{64}$/.test(row.sha256)||statSync(file).size>32*1024*1024||
      digest(readFileSync(file))!==row.sha256)mismatch.push(name);
  }
  return {...totals,possiblyUnused,loaded,dynamic,unseen,missing,blocked,mismatch,unverified,
    pass:!missing.length&&!blocked.length&&!mismatch.length&&(!requireHashes||!unverified.length)&&
      (budget===undefined||totals.bytes<=budget)};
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
