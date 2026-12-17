// Compare decoded Playwright PNGs. No browser, image library or network required.
import { readFileSync,writeFileSync,statSync,realpathSync } from 'node:fs';
import { join,relative,isAbsolute,sep } from 'node:path';
import { crc32,deflateSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { flowEntries } from './flow.mjs';
import { pixels } from './png.mjs';

function chunk(name,data){
  const out=Buffer.alloc(data.length+12);
  out.writeUInt32BE(data.length);
  out.write(name,4);
  data.copy(out,8);
  out.writeUInt32BE(crc32(out.subarray(4,-4)),out.length-4);
  return out;
}

export function encode(width,height,rgba){
  if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||
     width>4096||height>4096||rgba.length!==width*height*4) throw Error('Invalid RGBA dimensions');
  const header=Buffer.alloc(13),stride=width*4;
  header.writeUInt32BE(width);header.writeUInt32BE(height,4);
  header[8]=8;header[9]=6;
  const rows=Buffer.alloc(height*(stride+1));
  for(let y=0;y<height;y++) rgba.copy(rows,y*(stride+1)+1,y*stride,(y+1)*stride);
  return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',header),
    chunk('IDAT',deflateSync(rows)),chunk('IEND',Buffer.alloc(0))]);
}

export function difference(before,after,{tolerance=0,budget=0,map=false}={}){
  if(!Number.isInteger(tolerance)||tolerance<0||tolerance>255||
     !Number.isSafeInteger(budget)||budget<0) throw Error('Invalid tolerance or pixel budget');
  if(before.length<33||after.length<33) throw Error('Incomplete PNG');
  const width=before.readUInt32BE(16),height=before.readUInt32BE(20);
  if(after.readUInt32BE(16)!==width||after.readUInt32BE(20)!==height)
    throw Error('Match viewport size and device scale before comparing');
  let buf;
  pixels(before,width,(line,y)=>{
    if(!buf) buf=Buffer.alloc(width*height*4);
    line.copy(buf,y*width*4);
  });
  let changed=0,peak=0,left=width,top=height,right=-1,bottom=-1;
  pixels(after,width,(line,y)=>{
    for(let i=0;i<line.length;i+=4){
      const offset=y*width*4+i,x=i/4;
      let delta=0;
      for(let c=0;c<4;c++) delta=Math.max(delta,Math.abs(buf[offset+c]-line[i+c]));
      peak=Math.max(peak,delta);
      if(delta>tolerance){
        changed++;
        left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=y;
        if(map) buf.writeUInt32BE(0xff431bff,offset);
      }else if(map){
        const shade=24+Math.round((line[i]+line[i+1]+line[i+2])/12);
        buf[offset]=buf[offset+1]=buf[offset+2]=shade;
        buf[offset+3]=255;
      }
    }
  });
  const bounds=changed?{x:left,y:top,width:right-left+1,height:bottom-top+1}:null;
  const report={width,height,changed,total:width*height,percent:100*changed/(width*height),
    peak,bounds,tolerance,budget,pass:changed<=budget};
  return {report,image:map?encode(width,height,buf):undefined};
}

function load(path,expected){
  const stat=statSync(path);
  if(!stat.isFile()||stat.size>80*1024*1024) throw Error('Invalid screenshot size or type');
  const bytes=readFileSync(path);
  if(expected!==undefined&&createHash('sha256').update(bytes).digest('hex')!==expected)
    throw Error('Screenshot digest mismatch');
  return bytes;
}

function frames(dir){
  const root=realpathSync(dir),out=new Map(),paths=new Set();
  const data=JSON.parse(readFileSync(join(root,'review.json'),'utf8').replace(/^\uFEFF/,''));
  if(!Array.isArray(data.screens)||!data.screens.length) throw Error('Missing capture screens');
  for(const s of data.screens){
    if(!Number.isInteger(s.width)||s.width<1||s.width>4096||!s.captures?.default)
      throw Error('Missing width or default frame');
    const entries=Object.entries(s.captures);
    if(s.interaction) entries.push(['after',s.interaction]);
    const flow=flowEntries(s,data.flowIds);
    const valid=new Set(['default','empty','error','loading','after',...flow.map(([id])=>id)]);
    for(const [state,shot] of [...entries,...flow]){
      const id=s.width+'-'+state;
      if(!valid.has(state)||out.has(id)||
         !shot?.file||isAbsolute(shot.file)||!/^[a-f0-9]{64}$/.test(shot.sha256)) throw Error('Invalid frame '+id);
      const path=realpathSync(join(root,shot.file)),rel=relative(root,path);
      if(isAbsolute(rel)||rel==='..'||rel.startsWith('..'+sep)||paths.has(path)) throw Error('Invalid capture path');
      paths.add(path);
      out.set(id,{path,hash:shot.sha256,width:s.width,motion:shot.reducedMotion,step:state.startsWith('step-')?JSON.stringify([data.flowIds,shot.definition,shot.action,shot.expect,shot.matchesDefault]):null});
    }
  }
  return out;
}

export function compareCaptures(a,b,options){
  const left=frames(a),right=frames(b),changes=[];
  if(left.size!==right.size||[...left.keys()].some(k=>!right.has(k))) throw Error('Capture sets differ');
  for(const [id,x] of left){
    const y=right.get(id);
    if(x.step!==y.step) throw Error('Flow definitions differ for '+id);
    if(x.motion!==y.motion) throw Error('Motion preference differs for '+id);
    const {report}=difference(load(x.path,x.hash),load(y.path,y.hash),options);
    if(report.width!==x.width) throw Error('Unexpected width for '+id);
    if(report.changed) changes.push({id,...report});
  }
  return {pass:changes.every(c=>c.pass),compared:left.size,unchanged:left.size-changes.length,changes};
}

export function diffCommand(args){
  const [a,b,...flags]=args,options={};
  if(!a||!b||flags.length%2) throw Error('Expected two PNGs or two capture directories and option pairs');
  for(let i=0;i<flags.length;i+=2){
    const flag=flags[i],value=flags[i+1];
    if(!['--map','--budget','--tolerance'].includes(flag)||Object.hasOwn(options,flag.slice(2)))
      throw Error('Invalid or duplicate diff option');
    if(flag==='--map'){
      if(!/\.png$/i.test(value)) throw Error('Expected a new PNG map path');
      options.map=value;
    }else{
      if(!/^\d+$/.test(value)) throw Error('Expected a nonnegative integer');
      options[flag.slice(2)]=Number(value);
    }
  }
  if(statSync(a).isDirectory()||statSync(b).isDirectory()){
    if(options.map) throw Error('Use --map with a single PNG pair');
    return compareCaptures(a,b,options);
  }
  const {report,image}=difference(load(a),load(b),options);
  if(image) writeFileSync(options.map,image,{flag:'wx'});
  return report;
}
