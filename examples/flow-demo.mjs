// Reproducible, offline four-state product picker. No external content or real checkout.
import { pathToFileURL } from 'node:url';
import { mkdirSync,writeFileSync,readFileSync } from 'node:fs';
import { join,resolve } from 'node:path';
import { capture } from '../scripts/evidence.mjs';
import { summary } from '../scripts/flow.mjs';

export const flow=[
  {id:'focus',action:'tab',target:'#open',expect:'focused'},
  {id:'show',action:'enter',target:'#panel',expect:'visible'},
  {id:'select',action:'click',trigger:'#red',target:'#status',expect:'text',contains:'Ember selected'},
  {id:'close',action:'escape',target:'#panel',expect:'hidden'}
];

function fixture(state){
  const copy={empty:'No finishes available',loading:'Checking availability…',error:'Unable to load finishes'};
  return `<!doctype html><html lang="en"><meta charset="utf-8"><title>Forma — Desk light</title>
  <style>
  body{margin:0;background:#f6f3eb;color:#282821;font:18px Arial,sans-serif}
  main{margin:7vh auto;padding:24px;max-width:640px}
  figure{margin:0;background:#e6e2d9;display:grid;place-items:center;height:32vh}
  svg{height:90%;max-width:100%}h1{font-size:clamp(36px,6vw,68px);letter-spacing:-.06em;margin:24px 0}
  button{font:inherit;background:#262622;color:white;border:0;padding:14px 20px;cursor:pointer}
  button:focus-visible{outline:4px solid #1979ae;outline-offset:3px}
  #panel{margin-top:20px}#red{background:#a3341a}output{display:block;margin:20px 0}
  </style><main><figure><svg viewBox="0 0 300 240" aria-label="Desk light" role="img">
  <path d="M68 208H180M124 209L64 113L184 44" fill="none" stroke="#262622" stroke-width="9"/>
  <path id="shade" d="M173 21Q232 9 250 75L158 115Q135 52 173 21Z" fill="#6a7156"/>
  <circle cx="64" cy="113" r="13" fill="#262622"/></svg></figure>
  <h1>Forma / 01</h1>
  ${state==='default'?'<button id="open" aria-expanded="false" aria-controls="panel">Choose finish</button><div id="panel" hidden><button id="red">Ember</button></div><output id="status">Olive selected</output>':copy[state]}
  </main><script>
  const trigger=document.querySelector('#open'), panel=document.querySelector('#panel');
  if(trigger){
    trigger.onclick=()=>{panel.hidden=false;trigger.setAttribute('aria-expanded','true')};
    document.querySelector('#red').onclick=()=>{
      document.querySelector('#shade').setAttribute('fill','#b93d21');
      document.querySelector('#status').textContent='Ember selected';
    };
    document.addEventListener('keydown',event=>{
      if(event.key==='Escape'){panel.hidden=true;trigger.setAttribute('aria-expanded','false');trigger.focus()}
    });
  }
  </script></html>`;
}

export async function demo(dir){
  mkdirSync(dir);
  const states={};
  for(const name of ['default','empty','loading','error']){
    const file=join(dir,name+'.html');
    writeFileSync(file,fixture(name));
    states[name]={url:pathToFileURL(file).href,ready:'main'};
  }
  const config={states,flow,offline:true,widths:[390,1440]};
  writeFileSync(join(dir,'capture.json'),JSON.stringify(config,null,2));
  return capture(config,join(dir,'captures'));
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  if(process.argv.length!==3) throw Error('Use node examples/flow-demo.mjs NEW_DIRECTORY');
  const result=await demo(resolve(process.argv[2]));
  console.log(JSON.stringify({...result,summary:summary(JSON.parse(readFileSync(result.manifest,'utf8')))},null,2));
  if(!result.pass) process.exitCode=1;
}
