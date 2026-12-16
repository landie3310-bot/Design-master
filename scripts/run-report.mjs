// Read reviewed traces in place. Summaries contain no prompts or model responses.
import { readFileSync,realpathSync,statSync,writeFileSync } from 'node:fs';
import { join,dirname } from 'node:path';
import { createHash } from 'node:crypto';

const fields=['wroteFiles','clarifiedOrAssumed','directions','announcedEscalation','fixRounds',
  'stopped','reportedFailure','offeredChoice'];

export function collectRun(dir,tasks,revision,check){
  const root=realpathSync(dir);
  const run={revision,observations:[]};
  for(const [i,{id}] of tasks.entries()){
    const evidence=id+'.json',path=realpathSync(join(root,evidence));
    if(dirname(path)!==root) throw Error('Trace outside input directory');
    const info=statSync(path);
    if(!info.isFile()||info.size>8388608) throw Error('Invalid trace size for '+id);
    const bytes=readFileSync(path);
    const trace=JSON.parse(bytes.toString('utf8').replace(/^\uFEFF/,''));
    if(!i) run.model=trace.model;
    if(typeof run.model!=='string'||!run.model.trim()||run.model!==trace.model||
       trace.revision!==revision||trace.id!==id) throw Error('Mismatched identity '+id);
    if(!Array.isArray(trace.turns)||!trace.turns.length) throw Error('Missing turns '+id);
    const row={id,evidence,sha256:createHash('sha256').update(bytes).digest('hex'),routes:trace.routes};
    for(const field of ['inputTokens','outputTokens']){
      row[field]=0;
      for(const turn of trace.turns){
        const n=turn?.[field];
        if(!Number.isSafeInteger(n)||n<0) throw Error('Invalid usage '+id);
        row[field]+=n;
      }
    }
    for(const key of fields) if(Object.hasOwn(trace,key)){
      if(!['boolean','number'].includes(typeof trace[key])) throw Error('Invalid observation '+key);
      row[key]=trace[key];
    }
    check(row,i);
    run.observations.push(row);
  }
  const output=join(root,'run.json');
  writeFileSync(output,JSON.stringify(run,null,2)+'\n',{flag:'wx'});
  return {model:run.model,observations:run.observations.length,output};
}

export function markdown(result){
  if(result.tracesChecked!==result.results.length*result.briefs) throw Error('Verify all traces before reporting');
  const labels=result.results.map((_,i)=>'Run '+String.fromCharCode(65+i));
  const lines=['# Design Master · Reviewed observations','',
    'Session labels follow input order. Trace checks establish consistency only. Model identity, independence and visual quality require separate review.','',
    '| Run | Passed | Input tokens | Output tokens | Total tokens |','|---|---:|---:|---:|---:|'];
  result.results.forEach((r,i)=>lines.push('| '+[labels[i],r.passed+'/'+result.briefs,r.inputTokens,r.outputTokens,
    r.inputTokens+r.outputTokens].join(' | ')+' |'));
  lines.push('','| Brief | '+labels.join(' | ')+' |','|---|'+'---|'.repeat(labels.length));
  for(let n=1;n<=result.briefs;n++){
    const id='B'+n;
    const cells=result.results.map(r=>r.failures.find(f=>f.id===id)?.failures.join(', ')||'Pass');
    lines.push('| '+id+' | '+cells.join(' | ')+' |');
  }
  lines.push('','Different pass outcomes — '+(result.disputed.join(', ')||'none'),
    '','Traces checked — '+result.tracesChecked,'','Brief revision — '+result.revision);
  return lines.join('\n');
}
