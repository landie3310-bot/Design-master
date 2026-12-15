import { randomInt } from 'node:crypto';
import { mkdirSync, copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { focus } from './context.mjs';
import { capture } from './evidence.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const json=path=>JSON.parse(readFileSync(path,'utf8'));
const write=(path,data)=>writeFileSync(path,JSON.stringify(data,null,2)+'\n',{flag:'wx'});
const fields=['task','hierarchy','craft','responsive','usability'];
const mean=list=>list.reduce((a,b)=>a+b,0)/list.length;
const validCount=x=>Number.isSafeInteger(x)&&x>=0;

export async function collect(config,generate,out) {
  const {briefs,repeats,model,settings}=config;
  if(!Array.isArray(briefs)||!briefs.length||briefs.some(x=>typeof x!=='string'||!x.trim())||
    !Number.isInteger(repeats)||repeats<2||!model||!settings) throw Error('Need briefs, model, settings and at least two repetitions');
  mkdirSync(out);
  const blind=join(out,'blind'),privateDir=join(out,'private');
  mkdirSync(blind);mkdirSync(privateDir);
  write(join(privateDir,'config.json'),config);
  const pairs=[];
  const blank=()=>Object.fromEntries(fields.map(f=>[f,null]));
  for(const [index,brief] of briefs.entries()) for(let repeat=0;repeat<repeats;repeat++){
    const plan=focus(brief);
    if(typeof plan!=='string') throw Error('Unresolved brief '+index);
    const id='pair-'+(pairs.length+1), seed=index*repeats+repeat;
    const skill=randomInt(2)?'A':'B';
    const order=randomInt(2)?['A','B']:['B','A'];
    const runs={};
    for(const letter of order) {
      const dir=join(privateDir,id+'-'+letter);
      mkdirSync(dir);
      // The adapter must start a clean session without global or project skills.
      const result=await generate({brief,seed,model,settings:structuredClone(settings),dir,
        skill:letter===skill?{root,entry:readFileSync(join(root,'SKILL.md'),'utf8'),plan}:null});
      const {inputTokens,outputTokens}=result;
      if(result.model!==model||!validCount(inputTokens)||!validCount(outputTokens)||!inputTokens||!outputTokens)
        throw Error('Expected actual model ID and full nonzero token counts');
      const snapshot=await capture({offline:true,states:{default:{url:result.url,ready:result.ready}}},join(dir,'captures'));
      const screens=json(snapshot.manifest).screens;
      for(const s of screens) copyFileSync(join(dir,'captures',s.evidence),join(blind,id+'-'+letter+'-'+s.width+'.png'));
      runs[letter]={inputTokens,outputTokens,pass:snapshot.pass};
    }
    write(join(privateDir,id+'.json'),{id,skill,seed,runs,order,brief});
    pairs.push({id,brief,A:blank(),B:blank()});
  }
  write(join(blind,'scores.json'),pairs);
}

export function score(pairs,keys) {
  if(!pairs.length||pairs.length!==keys.length||new Set(pairs.map(p=>p.id)).size!==pairs.length) throw Error('Incomplete pairs');
  const rows=pairs.map((pair,i)=>{
    const key=keys[i];
    if(pair.id!==key.id||pair.brief!==key.brief||!['A','B'].includes(key.skill)) throw Error('Mismatched blind key');
    const summarize=letter=>{
      const values=fields.map(f=>pair[letter][f]);
      if(values.some(n=>!Number.isInteger(n)||n<1||n>5)) throw Error('Score every dimension 1–5');
      const run=key.runs[letter];
      return {rating:mean(values),tokens:run.inputTokens+run.outputTokens,pass:run.pass};
    };
    const withSkill=summarize(key.skill),control=summarize(key.skill==='A'?'B':'A');
    return {id:pair.id,withSkill,control,delta:withSkill.rating-control.rating};
  });
  const stats=k=>({rating:mean(rows.map(r=>r[k].rating)),meanTokens:mean(rows.map(r=>r[k].tokens)),
    cleanCaptures:rows.filter(r=>r[k].pass).length});
  return {count:rows.length,wins:rows.filter(r=>r.delta>0).length,ties:rows.filter(r=>!r.delta).length,
    losses:rows.filter(r=>r.delta<0).length,withSkill:stats('withSkill'),control:stats('control'),rows};
}

if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const [cmd,out,config,adapter]=process.argv.slice(2);
  if(cmd==='collect') {
    const {generate}=await import(pathToFileURL(resolve(adapter)).href);
    await collect(json(config),generate,resolve(out));
  } else if(cmd==='score') {
    const spec=json(join(out,'private','config.json'));
    const keys=Array.from({length:spec.briefs.length*spec.repeats},(_,i)=>json(join(out,'private','pair-'+(i+1)+'.json')));
    console.log(JSON.stringify(score(json(join(out,'blind','scores.json')),keys),null,2));
  } else throw Error('Use collect OUT CONFIG ADAPTER or score OUT');
}
