import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { graph } from '../scripts/planner.mjs';
import { checkUpdate } from '../scripts/updates.mjs';

const current=graph.orchestrator_version;
const [major,minor,patch]=current.split('-')[0].split('.').map(Number);
const release=(tag_name,fields={})=>async()=>({ok:true,json:async()=>({tag_name,draft:false,prerelease:false,...fields})});
for(const tag of ['v'+[major,minor,patch+1].join('.'),[major,minor+10,0].join('.'),'v'+(major+1)+'.0.0']){
  test('Offer a stable upgrade to '+tag,async()=>{
    const result=await checkUpdate(release(tag,{html_url:'https://invalid.example'}),false);
    assert.deepEqual(result,{status:'update_available',current,latest:tag.replace(/^v/,''),
      url:'https://github.com/landie3310-bot/Design-master/releases/tag/'+tag});
  });
}
test('Stable supersedes its preview, older versions never prompt',async()=>{
  assert.equal((await checkUpdate(release('v'+current.split('-')[0]),false)).status,current.includes('-')?'update_available':'current');
  assert.equal((await checkUpdate(release('v0.99.99'),false)).status,'ahead');
});
test('Ignore drafts, prereleases and malformed tags',async()=>{
  for(const f of [release('v99.0.0',{draft:true}),release('v99.0.0',{prerelease:true}),
    release('v99.0.0-beta'),release('v99.0.0/other'),release('v01.0.0'),release(null)])
    assert.equal((await checkUpdate(f,false)).status,'unavailable');
});
test('Request only public release metadata, no credentials or brief',async()=>{
  let seen;
  await checkUpdate((url,options)=>{seen={url,options};return release(current)();},false);
  assert.equal(seen.url,'https://api.github.com/repos/landie3310-bot/Design-master/releases/latest');
  assert.equal(seen.options.redirect,'error');
  assert.ok(seen.options.signal instanceof AbortSignal);
  assert.deepEqual(Object.keys(seen.options.headers),['Accept','User-Agent']);
  assert.equal(seen.options.body,undefined);
});
test('A timeout, rate limit or broken response cannot block work',async()=>{
  for(const f of [async()=>{throw Error('timeout');},async()=>({ok:false}),async()=>({ok:true,json:()=>{throw Error();}})])
    assert.equal((await checkUpdate(f,false)).status,'unavailable');
});
test('Opt-out skips the request and CLI stays machine-readable',async()=>{
  let calls=0;
  assert.equal((await checkUpdate(()=>calls++,true)).status,'disabled');
  assert.equal(calls,0);
  const file=fileURLToPath(new URL('../scripts/dm.mjs',import.meta.url));
  const r=spawnSync(process.execPath,[file,'check-update'],{encoding:'utf8',env:{...process.env,DM_NO_UPDATE_CHECK:'1'}});
  assert.equal(r.status,0);
  assert.deepEqual(JSON.parse(r.stdout),{status:'disabled',current});
});
