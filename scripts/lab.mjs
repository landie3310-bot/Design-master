import { readFileSync, writeFileSync, realpathSync, renameSync, lstatSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { dispatch, memory } from './studio.mjs';
import { read } from './context.mjs';
import { inspect } from './diagnostics.mjs';
import { graph,normalize } from './planner.mjs';

export const groups={lab:['handoff','compose','calibrate','retrieve','usage','snapshot','restore','archive','drift'],
  pixels:['typography','layout','references','visual','critique','compare','duplicates','board','crop'],
  systems:['system','components','breaking','stories','audit','migrate','resources','optimize'],
  fieldwork:['gpuMemory','blindGallery','deviceKit','deviceReport','reviewPacket','studyReport'],
  stress:['pinpoint','theme','zoom','keyboard','focusRepair','interact','consistency','stress','repair','trace','report'],
  adapters:['connections','discover','invoke','profiles','connect','tools']};
export async function lab(action,input={}){
  if(action==='list')return groups;
  const name=Object.keys(groups).find(k=>groups[k].includes(action));
  if(!name||!input||typeof input!=='object'||Array.isArray(input))throw Error('Use lab list and a JSON object');
  if(name==='lab')return ({handoff,compose,calibrate,retrieve,usage,snapshot,restore,archive,drift})[action](input);
  return (await import('./'+name+'.mjs'))[action](input);
}
const hash=x=>createHash('sha256').update(x).digest('hex');
const terms=x=>new Set(normalize(x).split(' ').filter(k=>k.length>1));
const concepts=[
  [/one[- ]pager|lead generation page|промостраниц[а-я]*|одностраничник[а-я]*/giu,'landing'],
  [/reporting console|панел[ьи] (?:управления|аналитики)/giu,'dashboard'],
  [/shopping basket|оплат[аыу] заказа/giu,'checkout'],
  [/screen reader|экранн[а-я]+ диктор[а-я]*/giu,'accessibility'],
  [/тр[её]хмерн[а-я]*|three[- ]dimensional/giu,'3d'],
  [/анимаш[а-я]*|gsaap|джисап/giu,'gsap'],
  [/без использования|исключая|за исключением/giu,'без'],
  [/but not|except for|excluding/giu,'without']
];
const enrich=s=>concepts.reduce((x,[re,v])=>x.replace(re,v),s);
function band(p){return !p.sequence?'unknown':p.otherMatches.length?'competing':p.sequence.length>1?'multiple':'single';}
function calibrationKey(brief){
  if(typeof brief!=='string'||brief.length>6000||!normalize(brief).trim())throw Error('Invalid calibration brief');
  return normalize(enrich(brief)).trim();
}
function calibrate({observations,holdout}){
  const bins={},seen=new Set(),groups=new Set();
  function evaluate(list,test){
    if(!Array.isArray(list)||!list.length||list.length>2000)throw Error('Include 1–2000 labeled observations');
    return list.map(({brief,expected,group})=>{
      const key=calibrationKey(brief);
      if(!Object.hasOwn(graph.routes,expected)||seen.has(key))throw Error('Unknown label or duplicate');
      seen.add(key);
      if(holdout!==undefined){
        if(typeof group!=='string'||!group.trim()||group.length>120)throw Error('Supply a source group per example');
        const id=group.trim().toLowerCase().normalize('NFC');
        if(test&&groups.has(id))throw Error('Overlapping calibration and holdout groups');
        if(!test)groups.add(id);
      }
      const p=dispatch(enrich(brief));
      return {key:band(p),hit:Number(p.sequence?.[0]===expected)};
    });
  }
  for(const {key,hit} of evaluate(observations,false)){
    const row=bins[key]??={n:0,hits:0};
    row.n++;row.hits+=hit;
    row.empirical=row.hits/row.n;
  }
  if(holdout===undefined)return bins;
  const rows=evaluate(holdout,true),byBand={};
  let scored=0,loss=0,hits=0;
  for(const {key,hit} of rows){
    const row=byBand[key]??={n:0,hits:0,predicted:bins[key]?.n>=10?bins[key].empirical:null};
    row.n++;row.hits+=hit;hits+=hit;
    if(row.predicted!==null){scored++;loss+=(row.predicted-hit)**2;}
  }
  for(const row of Object.values(byBand)){
    row.observed=row.hits/row.n;
    row.gap=row.predicted===null?null:row.predicted-row.observed;
  }
  return {bins,holdout:{n:rows.length,hits,scored,unscored:rows.length-scored,brier:scored?loss/scored:null,byBand}};
}
// Keep task identities even when independent jobs share a route.
function schedule(tasks,dependencies){
  const graph=new Map();
  for(const [i,t] of tasks.entries()){
    let parent;
    for(const route of t.sequence){
      const id=(i+1)+':'+route;
      graph.set(id,new Set(parent?[parent]:[]));
      parent=id;
    }
  }
  if(!Array.isArray(dependencies)||dependencies.length>512)throw Error('Use up to 512 dependency pairs');
  for(const pair of dependencies){
    if(!Array.isArray(pair)||pair.length!==2||pair.some(id=>!graph.has(id)))throw Error('Unknown dependency node');
    graph.get(pair[1]).add(pair[0]);
  }
  const waves=[];
  while(graph.size){
    const ready=[...graph.keys()].filter(k=>!graph.get(k).size);
    if(!ready.length)throw Error('Cyclic route dependency');
    waves.push(ready);
    for(const key of ready)graph.delete(key);
    for(const deps of graph.values())for(const key of ready)deps.delete(key);
  }
  return waves;
}

const vocabulary='landing dashboard checkout lighthouse scrolltrigger accessibility animation typography portfolio wireframe prototype onboarding responsive android blender figma лендинг анимация доступность прототип типографика портфолио дашборд'.split(' ');
function near(a,b){
  if(Math.abs(a.length-b.length)>1)return false;
  if(a.length<b.length)return near(b,a);
  let i=0;
  while(i<b.length&&a[i]===b[i])i++;
  if(a.length>b.length)return a.slice(i+1)===b.slice(i);
  return a.slice(i+1)===b.slice(i+1)||(a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2));
}
function correct(text,fixTypos,changes){
  return text.replace(/[\p{L}\d_./:@-]+/gu,token=>{
    const word=token.toLowerCase();
    if(!/^\p{L}{5,16}$/u.test(word)||vocabulary.includes(word))return token;
    const matches=vocabulary.filter(x=>near(word,x));
    if(matches.length!==1)return token;
    changes.push({token,suggestion:matches[0],applied:fixTypos===true});
    return fixTypos===true?matches[0]:token;
  });
}
// Shared concept labels bridge brief vocabulary and English specialist pages.
// Use observed page co-occurrence for expansion. Never discard a page on similarity alone.
const topics=[
  ['vehicle','car','cars','automotive','vehicle','авто','автомобил*','машин*','транспорт*'],
  ['detail','finish','texture','material','tactile','фактур*','материал*','текстур*'],
  ['type','typeface','font','typography','lettering','типограф*','шрифт*','кегль'],
  ['motion','movement','animation','timing','движени*','анимац*','моушен'],
  ['scale','size','sizing','scale','размер*','масштаб*'],
  ['hierarchy','priority','hierarchy','dominant','focal','акцент*','иерархи*','доминант*'],
  ['space','whitespace','spacing','margin','padding','gutters','отступ*','поля','воздух'],
  ['access','accessibility','a11y','accessible','доступност*','доступн*'],
  ['focus','keyboard','focus','tabbing','клавиатур*','фокус*'],
  ['screen','viewport','screen','breakpoint','экрана','экран','адаптив*'],
  ['color','colour','color','palette','цвет*','палитр*'],
  ['image','photograph','photo','image','picture','фото*','изображени*'],
  ['action','cta','action','button','кнопк*','действи*'],
  ['price','pricing','cost','price','цен*','стоимост*'],
  ['product','product','item','товар*','продукт*'],
  ['reference','reference','references','inspiration','референс*','образец'],
  ['test','testing','test','verify','verification','check','audit','проверк*','проверь','тест*'],
  ['retain','keep','preserve','retain','сохрани*','остав*'],
  ['use','use','apply','использу*','примен*']
];
const ignored=new Set('the for with and this that those which from into have your only when each как или для при что его это эти'.split(' '));
function features(text){
  const words=new Set();
  for(const word of terms(enrich(text))){
    if(ignored.has(word))continue;
    const topic=topics.find(row=>row.some(v=>v.endsWith('*')?word.startsWith(v.slice(0,-1)):word===v));
    words.add(topic?'@'+topic[0]:word);
  }
  return words;
}
function related(query,items){
  const q=features(query),freq=new Map(),pages=[...items.values()];
  const docs=pages.map(item=>{
    const words=features(item.body);
    for(const word of words)freq.set(word,(freq.get(word)??0)+1);
    return words;
  });
  const weight=w=>Math.log(1+pages.length/(freq.get(w)??1));
  const connections=new Map();
  const links=docs.map(words=>{
    const anchors=[...q].filter(w=>words.has(w));
    if(anchors.length)for(const w of words){
      if(q.has(w)||freq.get(w)<2||freq.get(w)>pages.length*.5||w.length<4)continue;
      connections.set(w,(connections.get(w)??0)+anchors.length/Math.sqrt(words.size));
    }
    return anchors;
  });
  const bridges=[...connections].sort((a,b)=>b[1]*weight(b[0])-a[1]*weight(a[0])).slice(0,12);
  for(const [i,item] of pages.entries()){
    const anchors=links[i],shared=bridges.filter(([w])=>docs[i].has(w)).map(([w])=>w);
    if(!anchors.length&&!item.score&&shared.length<3)continue;
    const direct=anchors.reduce((n,w)=>n+weight(w),0);
    item.basis=item.score?'literal':anchors.length?'concept':'related';
    item.score+=direct+(anchors.length ? .08 : .025)*shared.length;
  }
}
function nearNotes(notes){
  const sets=notes.map(s=>s.length>4096?new Set():features(s)),pairs=[];
  for(let i=0;i<notes.length;i++)for(let j=0;j<i;j++){
    const a=sets[i],b=sets[j];
    if(Math.min(a.size,b.size)<3||notes[i].trim()===notes[j].trim())continue;
    const qualifiers=note=>normalize(note).split(' ').filter(x=>/^(?:not|never|no|without|avoid|не|нет|без|нельзя)$|[0-9]/.test(x)).join(' ');
    if(qualifiers(notes[i])!==qualifiers(notes[j]))continue;
    const common=[...a].filter(k=>b.has(k)).length,score=common/(a.size+b.size-common);
    if(score>=.75)pairs.push({indexes:[j,i],similarity:+score.toFixed(3)});
  }
  return pairs.sort((a,b)=>b.similarity-a.similarity).slice(0,10);
}
function handoff({brief,dependencies,bytes=2048,notes=[],reviewDuplicates=false,approvedDuplicates=[]}){
  if(!Number.isInteger(bytes)||bytes<128||bytes>65536||!Array.isArray(notes)||notes.length>100||
    notes.some(x=>typeof x!=='string'||!x.trim()||x.length>65536))throw Error('Expected 128–65536 bytes and up to 100 text notes');
  const plan=compose({brief,dependencies});
  const payload={brief,status:plan.status,policy:plan.policy,waves:plan.waves,conflicts:plan.conflicts,
    constraints:plan.tasks.map(({mode,policy,preserve,excluded,scopes,migrations,gates})=>
      ({mode,policy,preserve,excluded,scopes,migrations,gates})),notes:[]};
  const size=()=>Buffer.byteLength(JSON.stringify(payload));
  if(size()>bytes)throw Error('Constraints require at least '+size()+' bytes');
  if(!Array.isArray(approvedDuplicates)||approvedDuplicates.length>10)
    throw Error('Expected up to ten duplicate approvals');
  const review=reviewDuplicates||approvedDuplicates.length?nearNotes(notes):[];
  const approvals=new Map(),merged=[],retained=new Set();
  if(review.length){
    const revision=hash(JSON.stringify([brief,dependencies,notes]));
    for(const pair of review)pair.id=hash(revision+':'+pair.indexes.join(':'));
  }
  for(const id of approvedDuplicates){
    const pair=review.find(x=>x.id===id);
    if(!pair)throw Error('Unknown or stale duplicate approval');
    const [keep,drop]=pair.indexes;
    if(approvals.has(drop)||approvals.has(keep)||retained.has(drop))
      throw Error('Conflicting duplicate approvals');
    retained.add(keep);
    approvals.set(drop,keep);
  }
  const seen=new Set(),pending=[],included=new Set(),deferred=new Set();
  for(const [index,note] of notes.entries()){
    if(seen.has(note)){included.add(index);continue;}
    if(deferred.has(note))continue;
    const keep=approvals.get(index);
    if(included.has(keep)){merged.push([keep,index]);continue;}
    payload.notes.push(note);
    if(size()>bytes){payload.notes.pop();deferred.add(note);pending.push(index);}
    else{seen.add(note);included.add(index);}
  }
  return {payload,used:size(),pending,...(reviewDuplicates?{review}:{}),...(approvedDuplicates.length?{merged}:{})};
}
function compose({brief,project,previous=[],observations,dependencies=[],fixTypos=false,examples}){
  if(typeof brief!=='string'||!brief.trim()||brief.length>6000)throw Error('Provide a brief');
  const corrections=[],paths=[];
  // A file named motion.tsx must not activate or exclude motion.
  const source=brief;
  brief=brief.replace(/(?<![\p{L}\d_.-])(?:[\p{L}\d_.-]+[\\/])*[\p{L}\d_-]+\.(?:html?|[cm]?[jt]sx?|vue|svelte|css|scss|svg|webp|png|glb|json|md)(?![\p{L}\d_.-])/giu,path=>{
    paths.push(path);return ' ';
  });
  if(!brief.trim())brief=source;
  brief=correct(brief,fixTypos,corrections);
  const base=dispatch(enrich(brief)),passive=['plan','review'].includes(base.mode);
  const stack=project?inspect(project):null;
  const calibration=observations?calibrate({observations}):{};
  const parts=brief.split(/\s*(?:\n+|;|\bseparately\b|отдельно[: ]+)\s*/iu).map(s=>s.trim()).filter(Boolean);
  if(!parts.length)throw Error('Empty request');
  if(observations){
    const targets=new Set([source,brief,...parts].map(calibrationKey));
    if(observations.some(o=>targets.has(calibrationKey(o.brief))))throw Error('Calibration includes the current request');
  }
  const predict=examples===undefined?null:learn(examples);
  const tasks=parts.map(part=>{
    const p=dispatch(enrich(part)),confidence=calibration[band(p)];
    const learned=predict?.(part);
    return {...p,...(learned?{learned:{...learned,disagrees:learned.route!==p.sequence?.[0]}}:{}),...(passive?{mode:base.mode,policy:'No file edits'}:{}),band:band(p),
      confidence:confidence?.n>=10?confidence:null,
      reuse:stack?Object.keys(stack.declared).filter(k=>!['three','gsap'].includes(k)||
        p.sequence?.includes(k==='three'?'R32':'R14')):[]};
  });
  const sequence=[...new Set(tasks.flatMap(t=>t.sequence??[]))];
  const blocked=tasks.some(t=>!t.sequence)||base.conflicts?.length>0;
  const waves=blocked?[]:schedule(tasks,dependencies);
  return {tasks,sequence,waves,corrections,paths,removed:previous.filter(k=>!sequence.includes(k)),added:sequence.filter(k=>!previous.includes(k)),
    status:blocked?'triage':'planned',policy:passive||blocked?'No file edits':'Respect each task mode',conflicts:base.conflicts};
}
function retrieve({query,keys,bytes=4096,known=[],semantic=false}){
  if(!query?.trim()||!Array.isArray(keys)||!keys.length||keys.length>5||!Number.isInteger(bytes)||bytes<128||bytes>65536)throw Error('Use 1–5 keys and 128–65536 bytes');
  const q=terms(enrich(query)),index=new Map(),items=new Map(),retained=new Set(known);
  for(const key of new Set(keys)){
    const labels=read(key).split('\n').slice(1);
    for(const [i,title] of labels.entries()){
      const section=String(i+1),first=read(key,section);
      const n=Number(first.split('\n')[0].match(/1\/(\d+)$/)?.[1]??1);
      for(let page=1;page<=n;page++){
        const body=(page===1?first:read(key,section,String(page))).split('\n').slice(1).join('\n');
        const id=hash(body.trim()).slice(0,24);
        if(items.has(id))continue;
        items.set(id,{key,section,page,id,title,body,score:0});
        for(const word of terms(enrich(title+' '+body))){
          if(!index.has(word))index.set(word,[]);
          index.get(word).push(id);
        }
      }
    }
  }
  for(const word of q) for(const id of index.get(word)??[]){
    const item=items.get(id);
    item.score+=(terms(item.title).has(word)?3:1)*Math.log(1+items.size/index.get(word).length);
  }
  if(semantic===true)related(query,items);
  let used=0;
  const pages=[],pending=[],suggestions=[];
  for(const {body,score,...meta} of [...items.values()].sort((a,b)=>b.score-a.score)){
    if(!score||retained.has(meta.id))continue;
    if(meta.basis==='related'){
      if(suggestions.length<2&&!/Preamble/i.test(meta.title))suggestions.push({key:meta.key,section:meta.section,page:meta.page});
      continue;
    }
    const size=Buffer.byteLength(body);
    if(used+size<=bytes){pages.push({...meta,body});used+=size;}
    else pending.push({...meta,size});
  }
  return {used,pages,...(suggestions.length?{suggestions}:{}),remaining:pending.length,next:pending.slice(0,3),requiresPrerequisiteReview:true};
}
function usage({turns,limit,imageLimit,previous=[]}){
  if(!Array.isArray(turns)||!turns.length||![limit,imageLimit].every(n=>Number.isSafeInteger(n)&&n>=0))throw Error('Specify measured turns and token budgets');
  const sum=k=>turns.reduce((total,row)=>{
    if(!Number.isSafeInteger(row[k])||row[k]<0)throw Error('Missing or invalid '+k);
    return total+row[k];
  },0);
  const input=sum('inputTokens'),output=sum('outputTokens'),images=sum('imageTokens');
  if(turns.some(t=>t.imageTokens>t.inputTokens))throw Error('Image tokens must already be in input');
  const ids=turns.map(t=>hash(JSON.stringify(t)).slice(0,24));
  return {input,output,images,total:input+output,remaining:limit-input-output,imageRemaining:imageLimit-images,
    changed:ids.flatMap((id,i)=>previous[i]===id?[]:[{i,id}]),turns:ids.length};
}
const defaults=['DESIGN.md','package.json','tokens.json'];
function profile(root,watch=[]){
  const dir=join(realpathSync(root),'.design-master');
  const rows=memory(root,'history');
  const files={};
  if(!Array.isArray(watch)||watch.length>128)throw Error('Use up to 128 project paths');
  let total=0;
  for(const path of new Set([...defaults,...watch])){
    if(typeof path!=='string'||path.length>300||path.split('/').some(k=>!/^[-\p{L}\d_][-\p{L}\d_. ]*$/u.test(k)||/[. ]$/.test(k)||k==='__proto__'))
      throw Error('Expected a relative project path without hidden folders');
    let file=realpathSync(root),stat;
    for(const part of path.split('/')){
      file=join(file,part);
      stat=lstatSync(file,{throwIfNoEntry:false});
      if(!stat)break;
      if(stat.isSymbolicLink())throw Error('No links in watched paths');
    }
    if(stat&&(!stat.isFile()||stat.nlink!==1||(total+=stat.size)>32*1024*1024))throw Error('Expected single-link files up to 32 MiB total');
    files[path]=stat?hash(readFileSync(file)):null;
  }
  return {dir,files,rows:Array.isArray(rows)?rows:[]};
}
function snapshot({root,out,watch}){
  const {files,rows}=profile(root,watch),data={schema:1,files,rows};
  writeFileSync(out,JSON.stringify({...data,digest:hash(JSON.stringify(data))},null,2),{flag:'wx',mode:0o600});
  return {out,records:rows.length};
}
function load(file){
  const {digest,...data}=JSON.parse(readFileSync(file,'utf8'));
  if(data.schema!==1||!Array.isArray(data.rows)||digest!==hash(JSON.stringify(data)))throw Error('Invalid snapshot');
  return data;
}
function drift({root,file}){
  const previous=load(file),now=profile(root,Object.keys(previous.files).filter(p=>!defaults.includes(p)));
  return {changed:Object.keys(now.files).filter(k=>previous.files[k]!==now.files[k]),historyChanged:JSON.stringify(now.rows)!==JSON.stringify(previous.rows)};
}
function archive({root,out,watch}){
  const {dir,rows}=profile(root);
  if(!rows.length)throw Error('No memory');
  const stats=snapshot({root,out,watch});
  const file=join(dir,'decisions.jsonl');
  renameSync(file,file+'.archive-'+hash(JSON.stringify(rows)).slice(0,12)+'-'+Date.now());
  return stats;
}
function restore({root,file}){
  const {dir}=profile(root),data=load(file);
  const text=data.rows.map(r=>{
    if(!['direction','palette','type','signature','protect','reject','component','decision'].includes(r.key)||
       typeof r.value!=='string'||!r.value.trim()||r.value.length>500||/[\u0000-\u001f]/.test(r.value))throw Error('Invalid decision');
    return JSON.stringify(r);
  }).join('\n')+'\n';
  if(Buffer.byteLength(text)>1048576||!data.rows.length)throw Error('Invalid history size');
  mkdirSync(dir,{recursive:true,mode:0o700});
  writeFileSync(join(dir,'decisions.jsonl'),text,{flag:'wx',mode:0o600});
  return {restored:data.rows.length};
}

// Learn per-route terms from local examples. Suggestions cannot grant write access.
function learn(examples){
  if(!Array.isArray(examples)||examples.length<2||examples.length>500)throw Error('Provide 2–500 examples');
  const docs=new Map(),frequency=new Map(),seen=new Set();
  for(const {brief,expected} of examples){
    const key=calibrationKey(brief);
    if(!Object.hasOwn(graph.routes,expected)||seen.has(key))throw Error('Unknown label or duplicate');
    seen.add(key);
    const words=features(brief);
    const row=docs.get(expected)??{n:0,counts:new Map()};
    for(const word of words){
      row.counts.set(word,(row.counts.get(word)??0)+1);
      frequency.set(word,(frequency.get(word)??0)+1);
    }
    row.n++;docs.set(expected,row);
  }
  if(docs.size<2)throw Error('Provide contrasting routes');
  return brief=>{
    if(seen.has(calibrationKey(brief)))return null;
    const words=features(brief),scores=[];
    for(const [route,{n,counts}] of docs){
      let score=0,support=0;
      for(const word of words){
        const hits=counts.get(word)??0,all=frequency.get(word)??0;
        if(hits<2)continue;
        const lift=Math.log(((hits+1)/(n+2))/((all-hits+1)/(examples.length-n+2)));
        if(lift>0){score+=lift;support++;}
      }
      if(support>=2)scores.push({route,support,score});
    }
    scores.sort((a,b)=>b.score-a.score);
    if(!scores.length||scores[0].score-(scores[1]?.score??0)<.5)return null;
    return {route:scores[0].route,support:scores[0].support};
  };
}
