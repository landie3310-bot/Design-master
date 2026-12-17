import sharp from 'sharp';
import {writeFileSync,readFileSync} from 'node:fs';
const size=96,round=n=>+n.toFixed(3);
const source=file=>sharp(readFileSync(file),{limitInputPixels:50000000}).rotate().flatten({background:'white'}).toColourspace('srgb');
async function sample(file){
  const image=source(file),meta=await image.metadata();
  if(!['png','jpeg','webp','heif'].includes(meta.format))throw Error('Use a raster screenshot');
  const raw=await image.resize(size,size,{fit:'fill'}).removeAlpha().raw().toBuffer();
  const colors=new Map(),edges=Array(size).fill(0),rows=edges.slice(),zones=Array(9).fill(0),gray=[];
  let sum=0,xm=0,ym=0,blank=0;
  for(let i=0;i<size*size;i++){
    const [r,g,b]=raw.subarray(i*3,i*3+3),key=[r,g,b].map(v=>v>>4).join('/');
    const bin=colors.get(key)??{n:0,r:0,g:0,b:0};
    bin.n++;bin.r+=r;bin.g+=g;bin.b+=b;colors.set(key,bin);
    gray.push((r*.2126+g*.7152+b*.0722)/255);
    const x=i%size,y=Math.floor(i/size);
    const dx=x?Math.abs(gray[i]-gray[i-1]):0,dy=y?Math.abs(gray[i]-gray[i-size]):0;
    const w=dx+dy;
    if(w<.025)blank++;
    edges[x]+=dx;rows[y]+=dy;sum+=w;xm+=w*x;ym+=w*y;
    zones[Math.floor(y/32)*3+Math.floor(x/32)]+=w;
  }
  const rotated=meta.orientation>=5,width=rotated?meta.height:meta.width,height=rotated?meta.width:meta.height;
  const palette=[...colors.values()].sort((a,b)=>b.n-a.n).slice(0,6).map(c=>({
    hex:'#'+['r','g','b'].map(k=>Math.round(c[k]/c.n).toString(16).padStart(2,'0')).join(''),share:round(c.n/gray.length)}));
  const rank=a=>a.map((value,i)=>({value,i})).sort((a,b)=>b.value-a.value);
  const peaks=(a,max)=>rank(a).filter(({value,i})=>value>3&&value>=(a[i-1]??0)&&value>(a[i+1]??0)).slice(0,8).map(x=>Math.round(x.i*max/size));
  const center=sum?[round(xm/sum/size),round(ym/sum/size)]:[.5,.5];
  const regions=rank(zones).map(({value,i})=>({share:round(value/(sum||1)),box:[i%3*width/3,Math.floor(i/3)*height/3,width/3,height/3].map(Math.round)}));
  const flat=round(blank/gray.length),findings=[];
  if(!sum||flat>.985)findings.push({rule:'little visible structure',box:[0,0,width,height],check:'Confirm the intended state loaded.'});
  if(Math.abs(center[0]-.5)>.22)findings.push({rule:'horizontal weight',box:regions[0].box,check:'Check intentional asymmetry against the primary action.'});
  if(flat<.32)findings.push({rule:'dense texture',box:regions[0].box,check:'Check text legibility over this region.'});
  if(sum&&regions[0].share-regions[1].share<.025)findings.push({rule:'competing regions',box:regions[1].box,check:'Verify the next reading stop after the focal point.'});
  return {raw,stats:{file,width,height,palette,center,flat,verticalEdges:peaks(edges,width),horizontalEdges:peaks(rows,height),regions,findings}};
}
export async function critique({file}){return (await sample(file)).stats;}
function similarity(a,b){
  let d=0;
  for(let i=0;i<a.length;i++)d+=Math.abs(a[i]-b[i]);
  return round(1-d/(255*a.length));
}
export async function compare({before,after,reference}){
  const [a,b,r]=await Promise.all([sample(before),sample(after),reference?sample(reference):null]);
  return {sameDimensions:a.stats.width===b.stats.width&&a.stats.height===b.stats.height,
    similarity:similarity(a.raw,b.raw),before:a.stats.findings,after:b.stats.findings,
    reference:r?{before:similarity(a.raw,r.raw),after:similarity(b.raw,r.raw)}:undefined,
    flatDelta:round(b.stats.flat-a.stats.flat),reviewRequired:true};
}
export async function duplicates({files,threshold=.97}){
  if(!Array.isArray(files)||files.length>80||!Number.isFinite(threshold)||threshold<0||threshold>1)throw Error('Expected up to 80 files, threshold 0–1');
  const prior=[],pairs=[];
  for(const file of files){
    const s=await sample(file);
    for(const other of prior){
      const score=similarity(other.raw,s.raw);
      if(score>=threshold)pairs.push({a:other.stats.file,b:file,similarity:score});
    }
    prior.push(s);
  }
  return {pairs,scope:'96px normalized RGB similarity, review before deduplicating'};
}
export async function board({files,out}){
  if(!Array.isArray(files)||files.length<2||files.length>12)throw Error('Use 2–12 references');
  const layers=[],stats=[];
  for(const [i,file] of files.entries()){
    const s=await critique({file});stats.push(s);
    const left=24+420*(i%2),top=24+336*Math.floor(i/2);
    layers.push({input:await source(file).resize(396,264,{fit:'contain',background:'#242424'}).png().toBuffer(),left,top});
    for(const [j,c] of s.palette.entries())layers.push({input:{create:{width:66,height:26,channels:3,background:c.hex}},left:left+j*66,top:top+274});
  }
  const png=await sharp({create:{width:864,height:336*Math.ceil(files.length/2),channels:3,background:'#191919'}}).composite(layers).png().toBuffer();
  writeFileSync(out,png,{flag:'wx'});
  const shared=stats[0].palette.filter(c=>stats.slice(1).every(s=>s.palette.some(x=>x.hex===c.hex)));
  return {out,shared,meanFlat:round(stats.reduce((a,b)=>a+b.flat,0)/stats.length),references:stats.map(s=>({file:s.file,center:s.center,palette:s.palette}))};
}
export async function crop({file,out,width,height}){
  if(![width,height].every(x=>Number.isSafeInteger(x)&&x>0&&x<=4096))throw Error('Expected dimensions 1–4096');
  await critique({file});
  const {data,info}=await source(file).resize(width,height,{fit:'cover',position:sharp.strategy.attention}).png().toBuffer({resolveWithObject:true});
  writeFileSync(out,data,{flag:'wx'});
  return {out,width,height,left:info.cropOffsetLeft,top:info.cropOffsetTop};
}
