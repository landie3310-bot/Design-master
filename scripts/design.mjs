import { contrast } from './quality.mjs';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, extname } from 'node:path';

function literal(type,v){
  if(type==='color'){
    if(typeof v==='string'&&/^#(?:[a-f0-9]{3}|[a-f0-9]{6})$/i.test(v))
      return v.length===4?'#'+[...v.slice(1)].map(c=>c+c).join('').toLowerCase():v.toLowerCase();
    if(v?.colorSpace==='srgb'&&Array.isArray(v.components)&&v.components.length===3&&
       v.components.every(x=>Number.isFinite(x)&&x>=0&&x<=1)&&(v.alpha===undefined||v.alpha===1))
      return '#'+v.components.map(c=>Math.round(c*255).toString(16).padStart(2,'0')).join('');
  }
  if(type==='dimension'&&Number.isFinite(v?.value)&&['px','rem'].includes(v.unit)) return v.value+v.unit;
  if(type==='number'&&Number.isFinite(v)) return String(v);
  throw Error('Unsupported or invalid '+type);
}

export function theme({tokens,pairs=[],name='root'}){
  const valid=k=>typeof k==='string'&&/^[a-zA-Z0-9_-]+$/.test(k);
  if(!valid(name)||!Array.isArray(pairs)) throw Error('Invalid theme');
  const leaves=new Map(),names=new Set(),cache=new Map(),groups=new Map();
  function walk(group,path=[],kind){
    if(!group||typeof group!=='object'||Array.isArray(group)) throw Error('Invalid token group');
    if(Object.hasOwn(group,'$extends')||Object.hasOwn(group,'$root')) throw Error('Unsupported group feature');
    const type=group.$type??kind;
    if(Object.hasOwn(group,'$value')){
      const css=path.join('-');
      if(!css||names.has(css)||Object.keys(group).some(k=>!k.startsWith('$'))) throw Error('Ambiguous token '+css);
      leaves.set(path.join('.'),{type,v:group.$value,css}); names.add(css);return;
    }
    for(const [k,v] of Object.entries(group)){
      if(k.startsWith('$')) continue;
      if(!valid(k)) throw Error('Invalid token key');
      walk(v,[...path,k],type);
    }
  }
  walk(tokens);
  if(!leaves.size) throw Error('No tokens');
  function get(k,path=[]){
    if(cache.has(k)) return cache.get(k);
    if(!leaves.has(k)||path.includes(k)) throw Error('Missing or cyclic token '+k);
    const {type,v,css}=leaves.get(k);
    const ref=typeof v==='string'&&v.match(/^\{([^{}]+)\}$/);
    const source=ref?get(ref[1],[...path,k]):null;
    if(source&&type&&source.type!==type) throw Error('Alias type mismatch');
    const value=source?.value??literal(type,v);
    const result={type:type??source.type,css,value,declaration:source?'var(--'+source.css+')':value};
    cache.set(k,result);
    if(!source){
      const id=type+':'+value;
      if(!groups.has(id)) groups.set(id,[]);
      groups.get(id).push(k);
    }
    return result;
  }
  const lines=[...leaves.keys()].map(k=>{const t=get(k);return '  --'+t.css+': '+t.declaration+';'});
  const checks=pairs.map(pair=>{
    if(!Array.isArray(pair)||![2,3].includes(pair.length)) throw Error('Bad contrast pair');
    const [fg,bg,min=4.5]=pair;
    if(!Number.isFinite(min)||min<1||min>21) throw Error('Bad threshold');
    const {ratio}=contrast(get(fg).value,get(bg).value);
    return {fg,bg,min,ratio,pass:ratio>=min};
  });
  const selector=name==='root'?':root':'[data-theme="'+name+'"]';
  return {pass:checks.every(x=>x.pass),checks,duplicates:[...groups.values()].filter(g=>g.length>1),
    css:selector+' {\n'+lines.join('\n')+'\n}'};
}

export function inventory(root){
  const files=[],byHash=new Map(),totals=new Map();
  function scan(dir){
    for(const e of readdirSync(dir,{withFileTypes:true})){
      if(e.name.startsWith('.')||['node_modules','dist','build','coverage'].includes(e.name)) continue;
      const path=join(dir,e.name);
      if(e.isDirectory()){scan(path);continue;}
      const ext=extname(e.name).toLowerCase();
      if(!e.isFile()||!/^\.(png|jpe?g|avif|webp|svg|gif|woff2?|ttf|glb|gltf|ktx2|mp4|webm)$/.test(ext)) continue;
      const bytes=statSync(path).size;
      const file=relative(root,path);
      files.push({file,bytes});totals.set(ext,(totals.get(ext)||0)+bytes);
      if(bytes>32*1024*1024) continue;
      const id=createHash('sha256').update(readFileSync(path)).digest('hex');
      if(!byHash.has(id)) byHash.set(id,[]);
      byHash.get(id).push(file);
    }
  }
  scan(root);
  return {count:files.length,bytes:files.reduce((s,f)=>s+f.bytes,0),byType:Object.fromEntries(totals),
    largest:files.sort((a,b)=>b.bytes-a.bytes).slice(0,10),duplicates:[...byHash.values()].filter(g=>g.length>1),
    unhashed:files.filter(f=>f.bytes>32*1024*1024).map(f=>f.file)};
}

export function model(bytes){
  let json=bytes;
  if(bytes.length>=4&&bytes.toString('ascii',0,4)==='glTF'){
    if(bytes.length<20||bytes.readUInt32LE(4)!==2||bytes.readUInt32LE(8)!==bytes.length||
       bytes.toString('ascii',16,20)!=='JSON'||bytes.readUInt32LE(12)>bytes.length-20) throw Error('Invalid GLB header');
    json=bytes.subarray(20,20+bytes.readUInt32LE(12));
  }
  const doc=JSON.parse(json.toString('utf8'));
  if(doc?.asset?.version!=='2.0') throw Error('Expected glTF 2.0');
  let triangles=0,primitives=0,other=0;
  for(const mesh of doc.meshes??[]) for(const p of mesh.primitives){
    primitives++;
    const idx=p.indices??p.attributes?.POSITION;
    const count=doc.accessors?.[idx]?.count;
    if(!Number.isSafeInteger(idx)||idx<0||!Number.isSafeInteger(count)||count<1) throw Error('Invalid primitive accessor');
    const mode=p.mode??4;
    if(mode===4){
      if(count%3) throw Error('Incomplete triangles');
      triangles+=count/3;
    }else if(mode===5||mode===6) triangles+=Math.max(0,count-2);
    else other++;
  }
  return {bytes:bytes.length,triangles,primitives,nonTrianglePrimitives:other,
    ...Object.fromEntries(['meshes','textures','materials','animations','nodes','skins','cameras'].map(k=>[k,doc[k]?.length??0])),
    external:[...(doc.buffers??[]),...(doc.images??[])].filter(x=>x.uri&&!x.uri.startsWith('data:')).length};
}
