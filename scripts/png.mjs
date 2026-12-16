// Playwright screenshot profile: 8-bit RGB/RGBA, non-interlaced, at most 4096².
import { crc32, inflateSync } from 'node:zlib';
import { createHash } from 'node:crypto';

function paeth(a,b,c){
  const p=a+b-c,x=Math.abs(p-a),y=Math.abs(p-b),z=Math.abs(p-c);
  return x<=y&&x<=z?a:y<=z?b:c;
}

export function pixels(bytes,width,consume){
  if(bytes.subarray(0,8).toString('hex')!=='89504e470d0a1a0a') throw Error('invalid PNG');
  let pos=8,channels,height,ended=false,closed=false;
  const blocks=[];
  while(pos+12<=bytes.length){
    const len=bytes.readUInt32BE(pos),end=pos+8+len;
    if(end+4>bytes.length) throw Error('truncated PNG');
    const type=bytes.toString('latin1',pos+4,pos+8);
    const data=bytes.subarray(pos+8,end);
    if(crc32(bytes.subarray(pos+4,end))!==bytes.readUInt32BE(end)) throw Error('PNG checksum mismatch');
    if(pos===8){
      if(type!=='IHDR'||len!==13||data.readUInt32BE(0)!==width) throw Error('invalid PNG or width');
      height=data.readUInt32BE(4);
      if(!width||!height||width>4096||height>4096||data[8]!==8||![2,6].includes(data[9])||
        data[10]||data[11]||data[12]) throw Error('unsupported screenshot format');
      channels=data[9]===2?3:4;
    }else if(type==='IDAT'){
      if(closed) throw Error('split image data');
      blocks.push(data);
    }else if(type==='IEND'){
      if(len||end+4!==bytes.length) throw Error('invalid end of image');
      ended=true;
    }else{
      if(!/^[a-z][A-Za-z]{3}$/.test(type)||['acTL','tRNS'].includes(type)) throw Error('unsupported PNG chunk');
      if(blocks.length) closed=true;
    }
    pos=end+4;
  }
  if(!ended||!blocks.length) throw Error('incomplete PNG');
  const stride=width*channels,size=height*(stride+1);
  const raw=inflateSync(Buffer.concat(blocks),{maxOutputLength:size});
  if(raw.length!==size) throw Error('invalid scanline count');
  const hash=createHash('sha256').update(width+'x'+height+':');
  let prev=Buffer.alloc(stride);
  const rgba=Buffer.alloc(width*4,255);
  for(let y=0;y<height;y++){
    const start=y*(stride+1),filter=raw[start],line=raw.subarray(start+1,start+stride+1);
    if(filter>4) throw Error('invalid PNG filter');
    for(let i=0;i<stride&&filter;i++){
      const left=i<channels?0:line[i-channels],up=prev[i],corner=i<channels?0:prev[i-channels];
      line[i]+=filter===1?left:filter===2?up:filter===3?(left+up)>>1:paeth(left,up,corner);
    }
    if(channels===3){
      for(let i=0,j=0;i<stride;i+=3,j+=4){
        rgba[j]=line[i];rgba[j+1]=line[i+1];rgba[j+2]=line[i+2];
      }
    }
    const decoded=channels===3?rgba:line;
    hash.update(decoded);
    if(consume) consume(decoded,y,height);
    prev=line;
  }
  return hash.digest('hex');
}
