import {composition} from './composition.mjs';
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

function analyze(s){return composition(s.raw,s.stats.width,s.stats.height);}
export async function layout({file,out}){
  const s=await sample(file),result=analyze(s);
  if(out)writeFileSync(out,JSON.stringify(result,null,2),{flag:'wx'});
  return out?{out,dominance:result.dominance,components:result.components,limited:result.limited}:result;
}
export async function visual({file}){
  const {invoke}=await import('./adapters.mjs');
  const {raw,stats}=await sample(file);
  const r=await invoke({service:'visual',tool:'dm_frame',args:{
    rgb:raw.toString('base64'),width:stats.width,height:stats.height
  }});
  if(!r.pass||r.truncated)throw Error('Incomplete visual MCP response');
  return JSON.parse(r.untrustedData);
}
function relativeBlocks(layout){
  return layout.hierarchy.map(({box,area})=>({box:box.map((n,i)=>n/(i%2?layout.height:layout.width)),area}));
}
function overlap([x,y,w,h],[a,b,c,d]){
  const intersection=Math.max(0,Math.min(x+w,a+c)-Math.max(x,a))*Math.max(0,Math.min(y+h,b+d)-Math.max(y,b));
  return intersection/(w*h+c*d-intersection);
}
function structure(a,b){
  if(a.limited||b.limited||!a.components||!b.components)return null;
  const left=relativeBlocks(a),right=relativeBlocks(b);
  const candidates=left.flatMap((l,i)=>right.map((r,j)=>({i,j,score:overlap(l.box,r.box)})));
  const usedA=new Set(),usedB=new Set();
  let total=0;
  for(const {i,j,score} of candidates.sort((a,b)=>b.score-a.score)){
    if(!score||usedA.has(i)||usedB.has(j))continue;
    usedA.add(i);usedB.add(j);total+=score;
  }
  return round(total/Math.max(left.length,right.length));
}
const span=values=>[Math.min(...values),Math.max(...values)].map(round);
function common(layouts){
  const usable=layouts.filter(l=>!l.limited&&l.components);
  if(usable.length<2)return {usable:usable.length,principles:[]};
  const principles=[];
  const range=(key,values,tolerance)=>{
    const [min,max]=span(values);
    if(max-min<=tolerance)principles.push({key,min,max});
  };
  range('free fraction',usable.map(l=>l.free.fraction),.1);
  range('primary center x',usable.map(l=>l.hierarchy[0].opticalCenter[0]/l.width),.08);
  range('primary center y',usable.map(l=>l.hierarchy[0].opticalCenter[1]/l.height),.08);
  if(usable.every(l=>l.dominance===usable[0].dominance))principles.push({key:'dominance',value:usable[0].dominance});
  const normalized=(g,l)=>g.at/(['left','right'].includes(g.edge)?l.width:l.height);
  for(const guide of usable[0].guides){
    const value=normalized(guide,usable[0]);
    if(usable.slice(1).every(l=>l.guides.some(g=>g.edge===guide.edge&&Math.abs(normalized(g,l)-value)<.035)))
      principles.push({key:guide.edge+' guide',value:round(value)});
  }
  return {usable:usable.length,principles};
}
export async function references({files,candidate,threshold=.88}){
  if(!Array.isArray(files)||files.length<1||files.length>32||
    !Number.isFinite(threshold)||threshold<=0||threshold>1)throw Error('Use 1–32 references and a threshold in (0,1]');
  const target=candidate?await sample(candidate):null,layout=target?analyze(target):null;
  const layouts=[],matches=[],unique=new Set();
  for(const file of files){
    const s=await sample(file);
    const fingerprint=s.raw.toString('base64');
    if(unique.has(fingerprint))continue;
    unique.add(fingerprint);
    const ref=analyze(s);
    layouts.push(ref);
    if(!target)continue;
    const geometry=structure(layout,ref),pixels=similarity(target.raw,s.raw);
    matches.push({file,geometry,pixels,review:geometry!==null&&geometry>=threshold,
      exactSample:target.raw.equals(s.raw),aspectMismatch:Math.abs((layout.width/layout.height)/(ref.width/ref.height)-1)>.1});
  }
  matches.sort((a,b)=>(b.geometry??-1)-(a.geometry??-1)||b.pixels-a.pixels);
  return {distinct:layouts.length,excludedDuplicates:files.length-layouts.length,...common(layouts),matches,
    scope:'Normalized block overlap and color similarity only. Inspect original frames before making a design decision.'};
}

import {spawnSync} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

// Fixed program. No path, language or image text is interpolated into shell code.
const recognize=String.raw`
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$asTask=[System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.IsGenericMethod -and $_.GetParameters().Length -eq 1 -and $_.GetGenericArguments().Length -eq 1 } | Select-Object -First 1
function Read-Operation($op,[Type]$type) {
  $task=$asTask.MakeGenericMethod($type).Invoke($null,@($op))
  $task.GetAwaiter().GetResult()
}
$engineType=[Windows.Media.Ocr.OcrEngine,Windows.Foundation,ContentType=WindowsRuntime]
$lang=[Windows.Globalization.Language,Windows.Globalization,ContentType=WindowsRuntime]::new($env:DM_OCR_LANG)
$engine=$engineType::TryCreateFromLanguage($lang)
if(!$engine){throw 'Missing language'}
$fileType=[Windows.Storage.StorageFile,Windows.Storage,ContentType=WindowsRuntime]
$file=Read-Operation ($fileType::GetFileFromPathAsync($env:DM_OCR_INPUT)) $fileType
$stream=Read-Operation ($file.OpenReadAsync()) ([Windows.Storage.Streams.IRandomAccessStreamWithContentType,Windows.Storage.Streams,ContentType=WindowsRuntime])
try {
  $decoderType=[Windows.Graphics.Imaging.BitmapDecoder,Windows.Graphics.Imaging,ContentType=WindowsRuntime]
  $decoder=Read-Operation ($decoderType::CreateAsync($stream)) $decoderType
  $bitmap=Read-Operation ($decoder.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap,Windows.Graphics.Imaging,ContentType=WindowsRuntime])
  $result=Read-Operation ($engine.RecognizeAsync($bitmap)) ([Windows.Media.Ocr.OcrResult,Windows.Foundation,ContentType=WindowsRuntime])
  $lines=@(foreach($line in $result.Lines){
    $words=@(foreach($word in $line.Words){
      $b=$word.BoundingRect
      ,@($b.X,$b.Y,$b.Width,$b.Height)
    })
    ,$words
  })
  ConvertTo-Json -InputObject $lines -Compress -Depth 5
} finally { $stream.Dispose() }
`;
function readWindows(png,language){
  if(process.platform!=='win32')throw Error('Use OCR line boxes or Windows with an installed language');
  const dir=mkdtempSync(join(tmpdir(),'dm-ocr-'));
  try{
    const path=join(dir,'frame.png');
    writeFileSync(path,png,{flag:'wx'});
    const exe=join(process.env.SystemRoot,'System32','WindowsPowerShell','v1.0','powershell.exe');
    const r=spawnSync(exe,['-NoProfile','-NonInteractive','-Command',recognize],{
      env:{...process.env,DM_OCR_LANG:language,DM_OCR_INPUT:path},encoding:'utf8',timeout:30000,windowsHide:true});
    if(r.status!==0)throw Error('Windows OCR failed. Check image size and installed language: '+language);
    return JSON.parse(r.stdout);
  }finally{rmSync(dir,{recursive:true,force:true});}
}
export async function typography({file,language='en-US',lines,limit=8}){
  if(!/^[a-z]{2,3}(-[a-zA-Z]{2,4})?$/.test(language)||typeof language!=='string'||
    !Number.isInteger(limit)||limit<1||limit>30)throw Error('Expected language tag and limit 1–30');
  const image=source(file),meta=await image.metadata();
  if(!['png','jpeg','webp','heif'].includes(meta.format))throw Error('Use a raster screenshot');
  const {data,info:{width,height}}=await image.png().toBuffer({resolveWithObject:true});
  const input=lines===undefined?readWindows(data,language):lines;
  if(!Array.isArray(input)||input.length>2000)throw Error('Expected up to 2000 OCR lines');
  const median=values=>{
    const a=values.slice().sort((x,y)=>x-y);
    return (a[Math.floor((a.length-1)/2)]+a[Math.floor(a.length/2)])/2;
  };
  const rows=input.map(words=>{
    if(!Array.isArray(words)||!words.length||words.length>250||words.some(b=>!Array.isArray(b)||b.length!==4||
      !b.every(Number.isFinite)||b[0]<0||b[1]<0||b[2]<1||b[3]<1||b[0]+b[2]>width||b[1]+b[3]>height))
      throw Error('Invalid OCR word box');
    const x=Math.min(...words.map(w=>w[0])),y=Math.min(...words.map(w=>w[1]));
    return {box:[x,y,Math.max(...words.map(w=>w[0]+w[2]))-x,Math.max(...words.map(w=>w[1]+w[3]))-y],
      inkHeight:median(words.map(w=>w[3])),words:words.length};
  });
  const body=rows.filter(r=>r.words>=3);
  const baseline=body.length>=2?median(body.map(r=>r.inkHeight)):null;
  const levels={small:0,body:0,display:0,unknown:0};
  for(const row of rows){
    row.ratio=baseline?round(row.inkHeight/baseline):null;
    row.level=!baseline?'unknown':row.ratio>=1.35?'display':row.ratio<.8?'small':'body';
    levels[row.level]++;
  }
  return {width,height,engine:lines===undefined?'windows':'provided',baseline,levels,count:rows.length,
    largest:rows.sort((a,b)=>b.inkHeight-a.inkHeight).slice(0,limit)};
}
