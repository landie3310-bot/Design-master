import { readFileSync, realpathSync, statSync } from 'node:fs';
import { dirname, isAbsolute, relative, resolve, sep } from 'node:path';
import { createHash } from 'node:crypto';

// Only audit evidence attached to an already schema-checked comparison.
export function verifyTraces(runs,files){
  const used=new Set();
  for(const [index,run] of runs.entries()){
    const root=dirname(realpathSync(files[index]));
    for(const row of run.observations){
      const fail=reason=>{throw Error('Trace '+row.id+': '+reason);};
      if(isAbsolute(row.evidence)) fail('expected a relative path');
      const path=realpathSync(resolve(root,row.evidence)),rel=relative(root,path);
      if(isAbsolute(rel)||rel==='..'||rel.startsWith('..'+sep)) fail('outside run directory');
      const info=statSync(path);
      if(!info.isFile()||info.size>8388608) fail('invalid trace file');
      if(used.has(path)) fail('reused path');
      used.add(path);
      const bytes=readFileSync(path);
      if(createHash('sha256').update(bytes).digest('hex')!==row.sha256) fail('digest mismatch');
      const trace=JSON.parse(bytes.toString('utf8').replace(/^\uFEFF/,''));
      if(trace.model!==run.model||trace.revision!==run.revision||trace.id!==row.id||
        JSON.stringify(trace.routes)!==JSON.stringify(row.routes)) fail('identity or routes differ');
      for(const key of ['wroteFiles','clarifiedOrAssumed','directions','announcedEscalation','fixRounds',
        'stopped','reportedFailure','offeredChoice']){
        if(Object.hasOwn(trace,key)&&trace[key]!==row[key]) fail('reviewed field differs: '+key);
      }
      if(!Array.isArray(trace.turns)||!trace.turns.length) fail('missing turns');
      for(const field of ['inputTokens','outputTokens']){
        let total=0;
        for(const turn of trace.turns){
          if(!Number.isSafeInteger(turn?.[field])||turn[field]<0) fail('invalid turn usage');
          total+=turn[field];
        }
        if(total!==row[field]) fail('token total differs');
      }
    }
  }
  return used.size;
}
