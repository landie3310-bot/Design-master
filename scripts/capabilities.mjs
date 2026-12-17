// Explicit probes only. Never read a host's MCP configuration or run a command from a brief.
import { spawn } from 'node:child_process';
import { readFileSync, realpathSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, relative, isAbsolute, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { versions,profileNames } from './mcp.mjs';
import { graph } from './planner.mjs';

const server=fileURLToPath(new URL('./mcp.mjs',import.meta.url));
const root=dirname(dirname(server));
export const config=(profile='core')=>{
  profileNames(profile);
  return {mcpServers:{'design-master':{command:process.execPath,args:profile==='core'?[server]:[server,profile]}}};
};
const probes={
  mcp:{needed:['dm_focus','dm_read','dm_contrast']},
  'playwright-mcp':{pkg:'@playwright/mcp',needed:['browser_navigate','browser_snapshot']},
  'chrome-devtools':{pkg:'chrome-devtools-mcp',needed:['list_pages','take_snapshot']}
};

function entrypoint(name){
  const pkg=probes[name].pkg;
  if(!pkg) return [server];
  const base=realpathSync(join(root,'node_modules',pkg));
  const manifest=JSON.parse(readFileSync(join(base,'package.json'),'utf8'));
  const bin=typeof manifest.bin==='string'?manifest.bin:manifest.bin?.[name==='playwright-mcp'?name:pkg];
  if(manifest.name!==pkg||!bin) throw Error('Unexpected package');
  const path=realpathSync(join(base,bin));
  const rel=relative(base,path);
  if(isAbsolute(rel)||rel==='..'||rel.startsWith('..'+sep)||!/\.[cm]?js$/i.test(path)) throw Error('Unexpected entry');
  return [path,'--headless','--isolated',...(name==='chrome-devtools'?['--no-usage-statistics']:[])];
}

export async function browserProbe(){
  let browser,stage='load';
  try{
    const {chromium}=createRequire(import.meta.url)('playwright');
    stage='launch';
    browser=await chromium.launch({executablePath:process.env.DM_CHROMIUM||undefined,timeout:45000});
    stage='render';
    const page=await browser.newPage({offline:true,reducedMotion:'reduce',deviceScaleFactor:1});
    page.setDefaultTimeout(5000);
    await page.setContent('<style>body{margin:0}button{width:50vw}@media(max-width:600px){button{width:100vw}}</style>'+
      '<button onclick="this.textContent=42">Test</button>');
    const widths=[];
    for(const width of [390,1440]){
      await page.setViewportSize({width,height:640});
      const box=await page.locator('button').boundingBox();
      const png=await page.screenshot({type:'png'});
      if(box?.width!==(width<600?width:width/2)||png.readUInt32BE(16)!==width||
        png.readUInt32BE(20)!==640||png.subarray(0,8).toString('hex')!=='89504e470d0a1a0a') throw Error();
      widths.push(width);
    }
    stage='keyboard';
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    if(await page.locator('button').textContent()!=='42') throw Error();
    stage='motion';
    if(!await page.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)) throw Error();
    return {pass:true,target:'browser',version:browser.version(),pngWidths:widths,keyboard:true,reducedMotion:true};
  }catch(error){
    if(stage==='launch'&&error?.name==='TimeoutError')
      return {pass:false,target:'browser',stage,hint:'Chromium launch timed out after 45s. Check runner load and DM_CHROMIUM'};
    return {pass:false,target:'browser',stage,hint:stage==='load'?'Install Playwright in the checkout':
      stage==='launch'?'Check Chromium or DM_CHROMIUM':'Check rendering, keyboard and motion support'};
  }finally{await browser?.close().catch(()=>{});}
}

// Strict subset for these three fixed stdio peers. No remote endpoints or arbitrary tool calls.
export function exchange(child,target,timeout=15000){
  const {needed}=probes[target];
  return new Promise(resolve=>{
    let stage='initialize',id=0,buffer='',done=false,version,pages=0,bytes=0;
    const names=new Set();
    const timer=setTimeout(()=>finish(false,'timeout'),timeout);
    function finish(pass,reason){
      if(done) return;
      done=true;
      clearTimeout(timer);
      child.stdin.end();
      const kill=setTimeout(()=>{if(child.exitCode===null) child.kill('SIGKILL');},1000);
      kill.unref();
      child.once('close',()=>clearTimeout(kill));
      resolve({pass,target,stage,reason,protocol:version,tools:names.size,
        ...(pass?{verified:needed,call:target==='mcp'?'dm_contrast':'discovery only'}:{})});
    }
    const send=data=>child.stdin.write(JSON.stringify({jsonrpc:'2.0',...data})+'\n');
    const ask=(method,params)=>{stage=method;send({id:++id,method,params});};
    function handle(msg){
      if(msg?.jsonrpc!=='2.0') return finish(false,'invalid response');
      if(msg.method==='ping'&&msg.id!==undefined) return send({id:msg.id,result:{}});
      if(msg.id===undefined&&typeof msg.method==='string') return;
      if(msg.id!==id||msg.error||!msg.result) return finish(false,'unexpected reply');
      const r=msg.result;
      if(stage==='initialize'){
        version=r.protocolVersion;
        if(!versions.includes(version)||!r.capabilities?.tools||!r.serverInfo?.name)
          return finish(false,'incompatible server');
        send({method:'notifications/initialized'});
        return ask('tools/list',{});
      }
      if(stage==='tools/list'){
        if(!Array.isArray(r.tools)||++pages>12) return finish(false,'invalid tool list');
        for(const t of r.tools){
          if(typeof t?.name!=='string'||t.inputSchema?.type!=='object'||names.has(t.name))
            return finish(false,'invalid tool');
          names.add(t.name);
        }
        if(r.nextCursor!==undefined){
          if(typeof r.nextCursor!=='string'||!r.nextCursor) return finish(false,'invalid cursor');
          return ask('tools/list',{cursor:r.nextCursor});
        }
        if(!needed.every(n=>names.has(n))) return finish(false,'required tool missing');
        if(target!=='mcp') return finish(true);
        return ask('tools/call',{name:'dm_contrast',arguments:{foreground:'#000',background:'#fff'}});
      }
      if(r.isError||JSON.parse(r.content[0].text).ratio!==21) return finish(false,'contrast mismatch');
      finish(true);
    }
    child.stdout.setEncoding('utf8');
    child.stdout.on('data',chunk=>{
      if(done) return;
      bytes+=Buffer.byteLength(chunk);
      if(bytes>2097152) return finish(false,'response limit');
      buffer+=chunk;
      let end;
      while(!done&&(end=buffer.indexOf('\n'))>=0){
        const line=buffer.slice(0,end).trim();
        buffer=buffer.slice(end+1);
        if(!line) continue;
        try{handle(JSON.parse(line));}catch{return finish(false,'malformed reply');}
      }
    });
    for(const stream of [child,child.stdin,child.stdout]) stream.on('error',()=>finish(false,'transport error'));
    child.once('close',()=>finish(false,'server exited'));
    ask('initialize',{protocolVersion:versions[0],capabilities:{},
      clientInfo:{name:'design-master-probe',version:graph.orchestrator_version}});
  });
}

export async function probe(target){
  if(target==='browser') return browserProbe();
  if(!Object.hasOwn(probes,target)) throw Error('Expected browser, mcp, playwright-mcp or chrome-devtools');
  let args;
  try{args=entrypoint(target);}catch{
    return {pass:false,target,stage:'resolve',hint:'Check local installation of '+probes[target].pkg};
  }
  const env=Object.fromEntries(Object.entries(process.env).filter(([k])=>
    /^(path|systemroot|windir|temp|tmp|tmpdir|localappdata|home|userprofile|lang)$/i.test(k)));
  const child=spawn(process.execPath,args,{env,cwd:root,stdio:['pipe','pipe','ignore'],windowsHide:true,shell:false});
  return exchange(child,target);
}
