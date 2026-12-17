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
    stack:project&&Object.keys(project.declared),reuse:project?.markers,
    selected:options.map(d=>d.key),guides:options.map(d=>'dm-'+d.key),approved:saved.direction,
    constraints:{staticOnly:still,protect:saved.protect,palette:saved.palette,type:saved.type,signature:saved.signature},
    alternatives:saved.direction||route.status!=='planned'?[]:alternatives,
    checks:options.map(d=>d.check),guards:options.map(d=>d.guard)};
}
