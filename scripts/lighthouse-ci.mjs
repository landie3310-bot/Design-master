// Offline fixture gate. Collect with Lighthouse and run LHCI assertions. Keep the raw evidence local.
import {chromium} from 'playwright';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {spawnSync} from 'node:child_process';
import {mkdirSync,readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {report} from './reports.mjs';

const [prefix,out]=process.argv.slice(2);
if(!prefix||!out)throw Error('Use lighthouse-ci.mjs TOOL_PREFIX NEW_OUTPUT');
const root=resolve(prefix,'node_modules/@lhci/cli');
const read=file=>JSON.parse(readFileSync(file,'utf8'));
if(read(join(root,'package.json')).version!=='0.17.0')throw Error('Install @lhci/cli@0.17.0 in the tool prefix');
mkdirSync(out);

const gate=maxNumericValue=>['error',{maxNumericValue,aggregationMethod:'median'}];
const config={ci:{
  assert:{assertions:{
    'largest-contentful-paint':gate(2500),
    'cumulative-layout-shift':gate(0.1),
    'total-blocking-time':gate(200),
    'categories:accessibility':['error',{minScore:.95}]
  }}
}};
writeFileSync(join(out,'lighthouserc.json'),JSON.stringify(config,null,2),{flag:'wx'});
function run(command){
  const child=spawnSync(process.execPath,[join(root,'src/cli.js'),command,'--config=./lighthouserc.json'],
    {cwd:out,stdio:'inherit',timeout:180000});
  if(child.error)throw child.error;
  if(child.status!==0)throw Error('LHCI '+command+' failed');
}
const dir=join(out,'.lighthouseci');
mkdirSync(dir);
const req=createRequire(join(root,'package.json'));
const {default:lighthouse}=await import(pathToFileURL(req.resolve('lighthouse')).href);
const puppeteer=req('puppeteer-core');
const html=readFileSync(new URL('../examples/gallery.html',import.meta.url));
const server=createServer((request,response)=>{
  response.setHeader('Content-Type','text/html; charset=utf-8');
  if(request.url!=='/'){response.writeHead(404);response.end();return;}
  response.end(html);
});
server.listen(0,'127.0.0.1');
await once(server,'listening');
try{
  const url='http://127.0.0.1:'+server.address().port+'/';
  for(let i=0;i<3;i++){
    const profile=mkdtempSync(join(tmpdir(),'dm-lh-'));
    let context,browser;
    try{
      context=await chromium.launchPersistentContext(profile,{
        executablePath:process.env.CHROME_PATH||process.env.DM_CHROMIUM,
        args:['--remote-debugging-port=0','--remote-debugging-address=127.0.0.1']
      });
      const [port,path]=readFileSync(join(profile,'DevToolsActivePort'),'utf8').trim().split(/\r?\n/);
      browser=await puppeteer.connect({browserWSEndpoint:'ws://127.0.0.1:'+port+path});
      const page=await browser.newPage();
      const {lhr}=await lighthouse(url,{onlyCategories:['performance','accessibility']},undefined,page);
      if(lhr.runtimeError)throw Error(lhr.runtimeError.message);
      writeFileSync(join(dir,'lhr-'+i+'.json'),JSON.stringify(lhr),{flag:'wx'});
    }finally{
      await browser?.disconnect();
      await context?.close();
      rmSync(profile,{recursive:true,force:true,maxRetries:4});
    }
  }
}finally{server.close();}
const runs=readdirSync(dir).filter(p=>/^lhr-.*\.json$/.test(p)).map(p=>{
  const {scores,measurements,warnings}=report(read(join(dir,p)));
  return {scores,measurements,warnings};
});
if(runs.length!==3)throw Error('Expected three reports');
writeFileSync(join(out,'summary.json'),JSON.stringify(runs,null,2),{flag:'wx'});
console.log('Gallery samples',runs.map(({scores,measurements:m})=>({
  ...scores,lcp:m['largest-contentful-paint']?.value,cls:m['cumulative-layout-shift']?.value,tbt:m['total-blocking-time']?.value
})));
run('assert');
