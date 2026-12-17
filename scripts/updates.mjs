import { graph } from './planner.mjs';

const repo='landie3310-bot/Design-master';
const endpoint='https://api.github.com/repos/'+repo+'/releases/latest';
const stable=/^(?:0|[1-9]\d{0,8})(?:\.(?:0|[1-9]\d{0,8})){2}$/;

export async function checkUpdate(request=globalThis.fetch,offline=process.env.DM_NO_UPDATE_CHECK==='1'){
  const current=graph.orchestrator_version;
  const core=current.replace(/-alpha\.\d+$/,'');
  if(offline) return {status:'disabled',current};
  const unknown={status:'unavailable',current};
  try{
    const response=await request(endpoint,{redirect:'error',signal:AbortSignal.timeout(2500),
      headers:{Accept:'application/vnd.github+json','User-Agent':'design-master-version-check'}});
    if(!response.ok) return unknown;
    const {tag_name:tag,draft,prerelease}=await response.json();
    if(draft!==false||prerelease!==false||typeof tag!=='string'||!stable.test(core)) return unknown;
    const latest=tag.replace(/^v/,'');
    if(!stable.test(latest)) return unknown;
    const local=core.split('.').map(Number);
    const delta=latest.split('.').map((v,i)=>Number(v)-local[i]).find(n=>n!==0);
    if((!delta&&current===core)||delta<0) return {status:delta?'ahead':'current',current,latest};
    return {status:'update_available',current,latest,url:'https://github.com/'+repo+'/releases/tag/'+tag};
  }catch{return unknown;}
}
