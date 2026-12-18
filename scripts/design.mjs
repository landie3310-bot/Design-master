import { contrast } from './quality.mjs';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, extname } from 'node:path';

function literal(type,v,resolve){
  const part=(kind,value)=>{
    const ref=typeof value==='string'&&value.match(/^\{([^{}]+)\}$/);
    if(!ref)return literal(kind,value,resolve);
    const item=resolve(ref[1]);
    if(item.type!==kind)throw Error('Composite alias type mismatch');
    return item.value;
  };
  if(type==='strokeStyle'&&['solid','dashed','dotted','double','groove','ridge','inset','outset'].includes(v))return v;
  if(type==='border'&&v)return [part('dimension',v.width),part('strokeStyle',v.style),part('color',v.color)].join(' ');
  if(type==='transition'&&v)return [part('duration',v.duration),part('cubicBezier',v.timingFunction),part('duration',v.delay)].join(' ');
  if(type==='shadow'){
    const layers=Array.isArray(v)?v:[v];
    if(!layers.length||layers.length>32)throw Error('Invalid shadow');
    return layers.map(layer=>{
      if(!layer||typeof layer!=='object'||layer.inset!==undefined&&typeof layer.inset!=='boolean')throw Error('Invalid shadow');
      const blur=part('dimension',layer.blur);
      if(parseFloat(blur)<0)throw Error('Negative blur');
      return (layer.inset?'inset ':'')+[part('dimension',layer.offsetX),part('dimension',layer.offsetY),
        blur,part('dimension',layer.spread),part('color',layer.color)].join(' ');
    }).join(', ');
  }
  if(type==='gradient'&&Array.isArray(v)&&v.length>=2&&v.length<=256){
    let last=-1;
    return 'linear-gradient('+v.map(stop=>{
      const position=Number(part('number',stop.position));
      if(position<0||position>1||position<last)throw Error('Invalid gradient stop');
      last=position;
      return part('color',stop.color)+' '+(position*100)+'%';
    }).join(', ')+')';
  }
  if(type==='typography'&&v){
    const size=part('dimension',v.fontSize),height=part('number',v.lineHeight);
    if(parseFloat(size)<=0||+height<=0)throw Error('Invalid type scale');
    return part('fontWeight',v.fontWeight)+' '+size+'/'+height+' '+part('fontFamily',v.fontFamily);
  }
  if(type==='color'){
    if(typeof v==='string'&&/^#(?:[a-f0-9]{3}|[a-f0-9]{6})$/i.test(v))
      return v.length===4?'#'+[...v.slice(1)].map(c=>c+c).join('').toLowerCase():v.toLowerCase();
    if(v?.colorSpace==='srgb'&&Array.isArray(v.components)&&v.components.length===3&&
       v.components.every(x=>Number.isFinite(x)&&x>=0&&x<=1)&&(v.alpha===undefined||v.alpha===1))
      return '#'+v.components.map(c=>Math.round(c*255).toString(16).padStart(2,'0')).join('');
  }
  if(type==='dimension'&&Number.isFinite(v?.value)&&['px','rem'].includes(v.unit)) return v.value+v.unit;
  if(type==='duration'&&Number.isFinite(v?.value)&&v.value>=0&&['ms','s'].includes(v.unit))return v.value+v.unit;
  if(type==='fontWeight'&&Number.isInteger(v)&&v>=1&&v<=1000)return String(v);
  if(type==='fontFamily'){
    const families=typeof v==='string'?[v]:v;
    if(Array.isArray(families)&&families.length&&families.every(s=>typeof s==='string'&&/^[\p{L}\d][\p{L}\d ._-]{0,99}$/u.test(s)))
      return families.map(s=>['serif','sans-serif','monospace','system-ui','cursive','fantasy'].includes(s)?s:JSON.stringify(s)).join(', ');
  }
  if(type==='cubicBezier'&&Array.isArray(v)&&v.length===4&&v.every(Number.isFinite)&&[v[0],v[2]].every(x=>x>=0&&x<=1))
    return 'cubic-bezier('+v.join(', ')+')';
  if(type==='number'&&Number.isFinite(v)) return String(v);
  throw Error('Unsupported or invalid '+type);
}

// Expand local group inheritance before resolving token aliases. Never dereference a URL.
function expand(tokens){
  const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
  const stack=new Set(),cache=new Map();
  let budget=50000;
  function merge(base,override,depth){
    if(depth>64||--budget<0)throw Error('Excessive group expansion');
    if(!record(base)||!record(override)||Object.hasOwn(base,'$value')||Object.hasOwn(override,'$value'))return override;
    const out=Object.assign(Object.create(null),base);
    for(const [k,v] of Object.entries(override))out[k]=k.startsWith('$')?v:merge(out[k],v,depth+1);
    return out;
  }
  function visit(node,depth){
    if(!record(node)||depth>64||--budget<0)throw Error('Invalid or excessive token tree');
    if(stack.has(node))throw Error('Cyclic group extension');
    if(cache.has(node))return cache.get(node);
    if(Object.hasOwn(node,'$ref')){
      if(Object.keys(node).some(k=>!['$ref','$type','$description'].includes(k)))throw Error('Ambiguous pointer');
      return {$type:node.$type,$value:{$ref:node.$ref}};
    }
    if(Object.hasOwn(node,'$value')){
      if(Object.hasOwn(node,'$root')||Object.hasOwn(node,'$extends'))throw Error('A token cannot extend a group');
      return node;
    }
    stack.add(node);
    let base;
    if(Object.hasOwn(node,'$extends')){
      const match=typeof node.$extends==='string'&&node.$extends.match(/^\{([a-zA-Z0-9_.-]+)\}$/);
      if(!match)throw Error('Expected local group reference');
      let target=tokens;
      for(const key of match[1].split('.')){
        if(!key||!record(target)||!Object.hasOwn(target,key))throw Error('Missing extended group');
        target=target[key];
      }
      if(!record(target)||Object.hasOwn(target,'$value'))throw Error('Expected a group');
      base=visit(target,depth+1);
    }
    const local=Object.create(null);
    for(const [k,v] of Object.entries(node)){
      if(k==='$extends')continue;
      if(k==='$root'&&(!record(v)||!Object.hasOwn(v,'$value')))throw Error('Expected a root token');
      local[k]=k.startsWith('$')&&k!=='$root'?v:visit(v,depth+1);
    }
    const result=merge(base,local,depth);
    stack.delete(node);cache.set(node,result);
    return result;
  }
  return visit(tokens,0);
}

export function theme({tokens,pairs=[],name='root'},catalog){
  const valid=k=>typeof k==='string'&&/^[a-zA-Z0-9_-]+$/.test(k);
  if(!valid(name)||!Array.isArray(pairs)) throw Error('Invalid theme');
  const leaves=new Map(),names=new Set(),cache=new Map(),groups=new Map();
  let visits=0;
  function walk(group,path=[],kind){
    if(++visits>20000||path.length>64)throw Error('Excessive token expansion');
    if(!group||typeof group!=='object'||Array.isArray(group)) throw Error('Invalid token group');
    const type=group.$type??kind;
    if(Object.hasOwn(group,'$value')){
      const css=path.map(k=>k==='$root'?'root':k).join('-');
      if(!css||names.has(css)||Object.keys(group).some(k=>!k.startsWith('$'))) throw Error('Ambiguous token '+css);
      leaves.set(path.join('.'),{type,v:group.$value,css}); names.add(css);return;
    }
    for(const [k,v] of Object.entries(group)){
      if(k.startsWith('$')&&k!=='$root')continue;
      if(k!=='$root'&&!valid(k))throw Error('Invalid token key');
      walk(v,[...path,k],type);
    }
  }
  walk(pointers(expand(tokens)));
  if(!leaves.size) throw Error('No tokens');
  function get(k,path=[]){
    if(cache.has(k)) return cache.get(k);
    if(path.length>256||!leaves.has(k)||path.includes(k)) throw Error('Missing or cyclic token '+k);
    const {type,v,css}=leaves.get(k);
    const ref=typeof v==='string'&&v.match(/^\{([^{}]+)\}$/);
    const source=ref?get(ref[1],[...path,k]):null;
    if(source&&type&&source.type!==type) throw Error('Alias type mismatch');
    const resolve=key=>get(key,[...path,k]);
    const value=source?.value??literal(type,v,resolve);
    if(type==='typography'&&!source){
      const tracking=css+'-letter-spacing';
      if(names.has(tracking))throw Error('Ambiguous token '+tracking);
      names.add(tracking);
      const ref=typeof v.letterSpacing==='string'&&v.letterSpacing.match(/^\{([^{}]+)\}$/);
      const spacing=ref?resolve(ref[1]):{type:'dimension',value:literal('dimension',v.letterSpacing)};
      if(spacing.type!=='dimension')throw Error('Invalid letter spacing');
      extra.push('  --'+tracking+': '+spacing.value+';');
    }
    if(source?.type==='typography'){
      const tracking=css+'-letter-spacing';
      if(names.has(tracking))throw Error('Ambiguous token '+tracking);
      names.add(tracking);
      extra.push('  --'+tracking+': var(--'+source.css+'-letter-spacing);');
    }
    const result={type:type??source.type,css,value,declaration:source?'var(--'+source.css+')':value};
    cache.set(k,result);
    if(catalog instanceof Map)catalog.set(k,{...result,alias:!!source});
    if(!source){
      const id=type+':'+value;
      if(!groups.has(id)) groups.set(id,[]);
      groups.get(id).push(k);
    }
    return result;
  }
  const extra=[];
  const lines=[...leaves.keys()].map(k=>{const t=get(k);return '  --'+t.css+': '+t.declaration+';'});
  lines.push(...extra);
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

// Resolve local value pointers after inheritance. Preserve whole-token aliases.
function pointers(root){
  let remaining=100000;
  const stack=new Set();
  function visit(node,depth,whole=false){
    if(depth>96||--remaining<0)throw Error('Excessive pointer expansion');
    if(!node||typeof node!=='object')return node;
    if(stack.has(node))throw Error('Cyclic pointer');
    stack.add(node);
    let result;
    if(Object.hasOwn(node,'$ref')){
      if(Object.keys(node).length!==1||typeof node.$ref!=='string'||!node.$ref.startsWith('#/'))
        throw Error('Expected local JSON pointer');
      const path=decodeURIComponent(node.$ref.slice(2)).split('/').map(k=>{
        if(/~(?![01])/.test(k))throw Error('Invalid pointer escape');
        return k.replaceAll('~1','/').replaceAll('~0','~');
      });
      const at=path.indexOf('$value');
      if(at<1||path.length>96||!path.slice(0,at).every(k=>k==='$root'||/^[\w-]+$/.test(k)))
        throw Error('Expected token value pointer');
      let value=root;
      for(const k of path){
        if(!value||typeof value!=='object'||!Object.hasOwn(value,k)||
           (Array.isArray(value)&&!/^(0|[1-9]\d*)$/.test(k)))throw Error('Missing pointer target');
        value=value[k];
      }
      result=whole&&at===path.length-1?'{'+path.slice(0,at).join('.')+'}':visit(value,depth+1);
    }else if(Array.isArray(node))result=node.map(v=>visit(v,depth+1));
    else{
      result=Object.create(null);
      for(const [key,value] of Object.entries(node)){
        result[key]=key.startsWith('$')&&!['$value','$root'].includes(key)?value:visit(value,depth+1,key==='$value');
      }
    }
    stack.delete(node);
    return result;
  }
  return visit(root,0);
}
