// Optional single-turn benchmark adapter for a user-selected chat completions endpoint.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export async function generate({brief,seed,model,settings,skill,dir,mode='single-turn'}) {
  if(mode!=='single-turn') throw Error('Choose a multi-turn adapter for agent evaluation');
  const endpoint=new URL(process.env.DM_CHAT_URL);
  if(endpoint.protocol!=='https:' && !(endpoint.protocol==='http:' &&
    ['localhost','127.0.0.1','[::1]'].includes(endpoint.hostname))) throw Error('Use HTTPS or a local model server');
  const prompt='Return one self-contained HTML document with inline CSS and JS. No Markdown fences, network calls or external files. Include <main>.';
  const system=skill?prompt+'\n'+skill.entry+'\nLocal route plan:\n'+skill.plan:prompt;
  const headers={'Content-Type':'application/json'};
  if(process.env.DM_CHAT_KEY) headers.Authorization='Bearer '+process.env.DM_CHAT_KEY;
  const response=await fetch(endpoint,{method:'POST',headers,redirect:'error',signal:AbortSignal.timeout(240000),
    body:JSON.stringify({model,seed,temperature:settings.temperature,max_tokens:settings.maxOutputTokens,
      messages:[{role:'system',content:system},{role:'user',content:brief}]})});
  if(!response.ok) throw Error('Model endpoint returned HTTP '+response.status);
  const result=await response.json();
  const choice=result.choices?.[0];
  const html=choice?.message?.content?.trim();
  if(choice?.finish_reason!=='stop'||!/^<(?:!doctype html|html)/i.test(html)||!/<\/html>$/i.test(html))
    throw Error('Incomplete HTML generation');
  const path=join(dir,'index.html');
  writeFileSync(path,html,{flag:'wx'});
  return {model:result.model,inputTokens:result.usage?.prompt_tokens,outputTokens:result.usage?.completion_tokens,
    url:pathToFileURL(path).href,ready:'main'};
}
