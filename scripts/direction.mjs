import { readFileSync } from 'node:fs';
import { intent,plan } from './planner.mjs';
import { memory } from './studio.mjs';
import { inspect } from './diagnostics.mjs';
const catalog=JSON.parse(readFileSync(new URL('../orchestrator/directions.json',import.meta.url)));
export function direction(brief,root){
  const route=plan(brief);
  const {words,excluded}=intent(brief);
  const selected=catalog.filter(d=>new RegExp(d.cues,'iu').test(words.join(' ')));
  const saved=root?memory(root,'show'):{};
  const project=root?inspect(root):undefined;
  const still=excluded.some(x=>/^(motion|animation|анимац|моуш)/.test(x));
  const options=selected.filter(d=>!still||!['cinematic','kinetic'].includes(d.key));
  const primary=options[0];
  const choices=primary?.concepts??[
    'Build the hierarchy from one user action and one concrete piece of evidence. Test the headline at the narrowest width.',
    'Begin with the working object. Let the visitor inspect a realistic state before reading the explanation.'
  ];
  const alternatives=choices.filter(s=>!saved.reject?.includes(s));
  return {mode:route.mode,policy:route.policy,status:route.status,
    conflicts:route.conflicts,reason:route.reason,excluded:route.excluded,preserve:route.preserve,scopes:route.scopes,
    emotion:emotionGoal(words,excluded),
    stack:project&&Object.keys(project.declared),reuse:project?.markers,
    selected:options.map(d=>d.key),guides:options.map(d=>'dm-'+d.key),approved:saved.direction,
    constraints:{staticOnly:still,protect:saved.protect,palette:saved.palette,type:saved.type,signature:saved.signature},
    alternatives:saved.direction||route.status!=='planned'?[]:alternatives,
    checks:options.map(d=>d.check),guards:options.map(d=>d.guard)};
}

const goals=[
  ['calm',/^(calm|serene|tranquil|soothing|спокойн.*|умиротвор.*|безмятежн.*)$/u,
    'Give one action room and keep the reading order stable. Check for competing accents.'],
  ['energy',/^(energetic|bold|dynamic|energizing|энергич.*|динамич.*|дерзк.*)$/u,
    'Use a strong scale jump and directional composition. Check that the action stays legible at rest.'],
  ['trust',/^(trust|trustworthy|reassuring|довер.*|надежн.*)$/u,
    'Put verifiable evidence beside the decision. Check that terms and consequences are visible first.'],
  ['play',/^(playful|fun|whimsical|игрив.*|весел.*)$/u,
    'Use one unexpected visual detail. Check that it does not disguise a control.'],
  ['warmth',/^(warm|welcoming|friendly|cozy|уютн.*|дружелюб.*|тепл.*)$/u,
    'Use a human detail and conversational labels. Check that instructions stay precise.'],
  ['awe',/^(awe|wonder|majestic|восхищ.*|величеств.*)$/u,
    'Reveal scale with a familiar reference. Check that the subject still reads on a narrow screen.']
];
function emotionGoal(words,excluded){
  const found=goals.flatMap(([goal,re,check])=>{
    const cue=words.find(w=>re.test(w));
    return cue?[{goal,cue,check,conflict:excluded.some(w=>re.test(w))}]:[];
  });
  if(!found.length)return undefined;
  return {status:found.length>1||found[0].conflict?'review':'suggested',options:found};
}
