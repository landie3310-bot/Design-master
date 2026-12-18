import {readdirSync,readFileSync,writeFileSync,mkdirSync,statSync,realpathSync,lstatSync} from 'node:fs';
import {join,resolve,relative,isAbsolute,sep} from 'node:path';
import {createHash} from 'node:crypto';
import {scoreDir} from './study.mjs';
const hash=data=>createHash('sha256').update(data).digest('hex');
const read=file=>JSON.parse(readFileSync(file,'utf8'));
const write=(file,data)=>writeFileSync(file,JSON.stringify(data,null,2),{flag:'wx'});
const text=x=>typeof x==='string'&&x.trim().length>0&&x.length<=512;

// Serialized as an isolated, dependency-free browser module. No network or field values.
function mount(revision){
  const frames=[],gpu=[],focus=[],losses=[];
  let last=0,start=0,hidden=false;
  const viewport=()=>({width:innerWidth,height:innerHeight,visible:visualViewport?.height??innerHeight});
  const initial=viewport();
  const canvas=document.querySelector('canvas');
  function lost(){losses.push(performance.now());}
  canvas?.addEventListener('webglcontextlost',lost);
  function tick(now){
    if(!start)start=now;
    if(last&&now>last)frames.push(now-last);
    last=now;
    if(frames.length<600&&now-start<15000)requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  function visibility(){if(document.hidden)hidden=true;}
  document.addEventListener('visibilitychange',visibility);
  function inspect(e){
    const field=e.target;
    if(!field.matches('textarea,input,[contenteditable=true]'))return;
    const before=viewport();
    setTimeout(()=>{
      if(document.activeElement!==field)return;
      const after=viewport(),top=visualViewport?.offsetTop??0,r=field.getBoundingClientRect();
      const hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
      focus.push({before:before.visible,after:after.visible,covered:r.bottom>top+after.visible||r.top<top||!field.contains(hit)});
    },800);
  }
  document.addEventListener('focusin',inspect);
  function measure(gl,draw){
    const ext=gl.getExtension('EXT_disjoint_timer_query_webgl2');
    if(!ext||gpu.length>=120||gl.getQuery(ext.TIME_ELAPSED_EXT,gl.CURRENT_QUERY))return draw();
    const q=gl.createQuery();
    if(!q)return draw();
    gl.beginQuery(ext.TIME_ELAPSED_EXT,q);
    try{return draw();}finally{
      gl.endQuery(ext.TIME_ELAPSED_EXT);
      let tries=0;
      function poll(){
        if(gl.isContextLost()||gl.getParameter(ext.GPU_DISJOINT_EXT)||++tries>120){gl.deleteQuery(q);return;}
        if(!gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE)){requestAnimationFrame(poll);return;}
        const ms=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6;
        if(ms>0&&gpu.length<120)gpu.push(ms);
        gl.deleteQuery(q);
      }
      requestAnimationFrame(poll);
    }
  }
  function finish(device){
    document.removeEventListener('focusin',inspect);
    document.removeEventListener('visibilitychange',visibility);
    canvas?.removeEventListener('webglcontextlost',lost);
    const data={revision,device,initial,frames,gpu,focus,hidden,losses:losses.length,
      canvas:canvas?[canvas.width,canvas.height]:null};
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
    a.download='device.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  }
  return {measure,finish};
}
export function deviceKit({out,revision}){
  if(!text(revision)||!/^[a-zA-Z0-9._-]+$/.test(revision))throw Error('Use a build identifier');
  const code='export const probe=('+mount.toString()+')('+JSON.stringify(revision)+');\n';
  writeFileSync(out,code,{flag:'wx'});
  return {revision,sha256:hash(code)};
}
export function deviceReport({files,revision,minFps=30}){
  if(!text(revision)||!Array.isArray(files)||!files.length||files.length>32||
    !Number.isFinite(minFps)||minFps<1||minFps>240)throw Error('Invalid capture settings');
  const seen=new Set(),positive=x=>Number.isFinite(x)&&x>0;
  const p95=a=>a.length?a.slice().sort((x,y)=>x-y)[Math.ceil(.95*a.length)-1]:null;
  const rows=files.map(file=>{
    const data=read(file),{device,frames,gpu,initial,focus,hidden,canvas,losses}=data;
    const id=hash(JSON.stringify(data));
    if(data.revision!==revision||!text(device)||seen.has(id)||!Array.isArray(frames)||frames.length<60||
      frames.length>600||!frames.every(positive)||!Array.isArray(gpu)||gpu.length>120||!gpu.every(positive)||
      ![initial?.width,initial?.height,initial?.visible].every(positive)||hidden!==false||
      !Number.isSafeInteger(losses)||losses<0||!Array.isArray(focus)||focus.some(f=>!positive(f.before)||
        !positive(f.after)||typeof f.covered!=='boolean')||
      (canvas!==null&&(!Array.isArray(canvas)||canvas.length!==2||!canvas.every(positive))))throw Error('Invalid, duplicate or interrupted capture');
    seen.add(id);
    const fps=1000*frames.length/frames.reduce((a,b)=>a+b,0);
    const keyboard=focus.filter(f=>f.before-f.after>80);
    return {device,id,fps:+fps.toFixed(1),frameP95:p95(frames),gpuP95:p95(gpu),gpuSamples:gpu.length,
      canvas,losses,keyboard:keyboard.length?keyboard.some(f=>f.covered)?'covered':'visible':'unobserved',
      meetsFrameBudget:fps>=minFps&&losses===0};
  });
  return {revision,rows,scope:'Self-reported device, frame intervals and optional GPU draw time. No VRAM measurement.'};
}

function evidence(root,name){
  if(!text(name)||isAbsolute(name)||name.split(/[\\/]/).some(s=>s==='..'||!s))throw Error('Use relative evidence paths');
  const base=realpathSync(root),file=resolve(base,name),rel=relative(base,realpathSync(file));
  if(isAbsolute(rel)||rel==='..'||rel.startsWith('..'+sep)||lstatSync(file).isSymbolicLink()||
     !statSync(file).isFile()||!statSync(file).size||statSync(file).size>33554432)throw Error('Invalid evidence file');
  return readFileSync(file);
}
function checked(root,ref){
  const bytes=evidence(root,ref?.file);
  if(hash(bytes)!==ref.sha256)throw Error('Evidence digest mismatch');
  return bytes;
}
export function reviewPacket({root,author,reviewer,frame,decisions,access,assets=[],client}){
  if(!text(author)||!text(reviewer)||author.trim().toLowerCase()===reviewer.trim().toLowerCase())
    throw Error('Provide a separate reviewer');
  const png=checked(root,frame);
  if(png.subarray(0,8).toString('hex')!=='89504e470d0a1a0a')throw Error('Expected PNG frame');
  const failures=[],pending=[];
  function verdict(key){
    const row=decisions?.[key];
    if(!row||!text(row.reason)||row.frame!==frame.sha256||!['accept','reject'].includes(row.status))pending.push(key);
    else if(row.status==='reject')failures.push(key);
  }
  for(const key of ['subject','composition','final'])verdict(key);
  if(access){
    const report=JSON.parse(checked(root,access));
    if(report.evidence!=='hashes checked'||!report.pass)failures.push('automation');
    const required='1.1.1 1.3.1 1.4.3 1.4.4 1.4.10 2.1.1 2.1.2 2.4.3 2.4.7 2.4.11 2.5.8 3.3.1 3.3.2 4.1.2'.split(' ');
    for(const id of required){
      const match=report.checks.filter(row=>row[0]===id);
      if(match.length!==1||match[0][2]==='fail')failures.push(id);
      else if(match[0][2]!=='sampled')verdict(id);
    }
  }
  if(!Array.isArray(assets)||assets.length>500)throw Error('Invalid asset records');
  for(const asset of assets){
    checked(root,asset);checked(root,asset.document);
    if(!text(asset.license)||!text(asset.source)||asset.sha256===asset.document.sha256)throw Error('Missing license record');
    verdict('license:'+asset.sha256+':'+asset.document.sha256);
  }
  if(client){
    checked(root,client.permission);
    if(!text(client.project)||!text(client.outcome)||client.permission.sha256===frame.sha256)throw Error('Missing case details');
    verdict('publish:'+client.permission.sha256);
  }
  return {pass:!pending.length&&!failures.length,failures,pending,frame:frame.sha256,
    assets:assets.length,access:!!access,client:!!client,scope:'Recorded decisions only. Identities, rights and conformance require human verification.'};
}

export async function blindGallery({dir,out}){
  const {default:sharp}=await import('sharp');
  const job=read(join(dir,'private/key.json'));
  if(job.n<12||job.tasks.length!==job.n*job.repeats*3)throw Error('Need at least twelve complete triples');
  const entries=[],seen=new Set();
  mkdirSync(out);
  const blind=read(join(dir,'blind/ratings.json'));
  for(const {id,brief} of blind){
    if(!/^[a-f0-9-]{36}$/.test(id)||!text(brief)||!job.tasks.some(t=>t.id===id)||seen.has(id))throw Error('Invalid blind assignment');
    seen.add(id);
    const images=[];
    for(const width of [390,1440]){
      const name=id+'-'+width+'.png';
      const source=evidence(join(dir,'private/screens'),name);
      const img=sharp(source,{limitInputPixels:16000000});
      const meta=await img.metadata();
      if(meta.format!=='png'||meta.width!==width||meta.height!==900)throw Error('Screenshot dimensions or format changed');
      const clean=await img.png().toBuffer();
      writeFileSync(join(out,name),clean,{flag:'wx'});
      images.push({file:name,sha256:hash(clean)});
    }
    entries.push({id,brief,images});
  }
  if(entries.length!==job.tasks.length)throw Error('Incomplete blind set');
  const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const html='<!doctype html><meta charset="utf-8"><title>Blind evaluation</title><style>body{max-width:1440px;margin:auto;font:18px system-ui}article{padding:2rem 0;border-bottom:1px solid}img{max-width:100%;height:auto}</style>'+
    entries.map(e=>'<article><code>'+e.id+'</code><h2>'+escape(e.brief)+'</h2>'+e.images.map(i=>'<img loading="lazy" src="'+i.file+'" alt="Rendered sample">').join('')+'</article>').join('');
  writeFileSync(join(out,'index.html'),html,{flag:'wx'});
  write(join(out,'manifest.json'),entries);
  return {count:entries.length,manifest:hash(readFileSync(join(out,'manifest.json')))};
}
export function studyReport({dir,gallery,manifest,out,reviewer,operator}){
  if(!text(reviewer)||!text(operator)||reviewer.trim().toLowerCase()===operator.trim().toLowerCase())throw Error('Need separate evaluator');
  const rows=JSON.parse(checked(gallery,{file:'manifest.json',sha256:manifest}));
  const ratings=read(join(dir,'blind/ratings.json'));
  if(!Array.isArray(rows)||rows.length!==ratings.length||new Set(rows.map(r=>r.id)).size!==rows.length)throw Error('Incomplete evidence');
  const seen=new Set();
  for(const row of rows){
    if(!ratings.some(r=>r.id===row.id&&r.brief===row.brief)||row.images.length!==2)throw Error('Wrong assignment');
    for(const [i,image] of row.images.entries()){
      if(image.file!==row.id+'-'+[390,1440][i]+'.png'||seen.has(image.sha256))throw Error('Duplicate or mismatched run image');
      checked(gallery,image);seen.add(image.sha256);
    }
  }
  const score=scoreDir(dir);
  if(score.n<12)throw Error('Minimum twelve briefs');
  const report={...score,manifest,scope:'Paired samples, blind ratings supplied by operator. Independence requires external confirmation.'};
  if(out)write(out,report);
  return report;
}

// https://docs.kernel.org/gpu/drm-usage-stats.html
// Keep clients separate: different clients can account for shared buffers.
export function gpuMemory({pid,files}){
  if((pid===undefined)===(files===undefined))throw Error('Choose a Linux PID or saved fdinfo files');
  const live=pid!==undefined;
  if(live&&(process.platform!=='linux'||!Number.isSafeInteger(pid)||pid<1))throw Error('Expected a positive Linux PID');
  if(!live&&(!Array.isArray(files)||!files.length||files.length>256))throw Error('Expected 1–256 fdinfo snapshots');
  const dir=live?'/proc/'+pid+'/fdinfo':null;
  const paths=live?readdirSync(dir).filter(x=>/^\d+$/.test(x)).map(x=>join(dir,x)):files;
  const clients=new Map();
  let unreadable=0;
  for(const path of paths){
    let body;
    try{
      const meta=lstatSync(path);
      if(!meta.isFile()||meta.size>1048576)throw Error('Invalid snapshot');
      body=readFileSync(path,'utf8');
    }catch(error){
      if(!live)throw error;
      unreadable++;continue;
    }
    const driver=body.match(/^drm-driver:[ \t]*([\w.-]+)[ \t]*$/m)?.[1];
    const client=body.match(/^drm-client-id:[ \t]*(\d+)[ \t]*$/m)?.[1];
    const device=body.match(/^drm-pdev:[ \t]*([\da-f:.]+)[ \t]*$/mi)?.[1]??null;
    if(!driver||!client)continue;
    const key=JSON.stringify([driver,device,client]);
    const regions=new Map();
    for(const [,kind,region,value,unit] of body.matchAll(/^drm-(resident|memory)-([\w.-]+):[ \t]*(\d+)(?:[ \t]+(KiB|MiB))?[ \t]*$/gm)){
      if(kind==='memory'&&(driver!=='amdgpu'||regions.has(region)))continue;
      const bytes=Number(value)*(unit==='MiB'?1048576:unit==='KiB'?1024:1);
      if(!Number.isSafeInteger(bytes))throw Error('Invalid memory counter');
      regions.set(region,bytes);
    }
    if(!regions.size)continue;
    const record={driver,client,device,resident:Object.fromEntries(regions),vramBytes:regions.get('vram')??null};
    const prior=clients.get(key);
    if(prior&&JSON.stringify(prior.resident)!==JSON.stringify(record.resident))throw Error('Conflicting counters, retry with one snapshot per client');
    clients.set(key,record);
  }
  const rows=[...clients.values()];
  return {source:live?'linux-fdinfo':'saved-fdinfo',unreadable,clients:rows,
    vramAvailable:rows.some(r=>r.vramBytes!==null),scope:'Per DRM client, including shared buffers. Not page-specific.'};
}
