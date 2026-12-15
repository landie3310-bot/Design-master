#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { graph, plan, find } from './planner.mjs';
import { focus, read } from './context.mjs';
import { dirname, resolve } from 'node:path';
import { capture, verify } from './evidence.mjs';
import { report } from './reports.mjs';
import { contrast, tokens, review, scale } from './quality.mjs';

const [command,...args] = process.argv.slice(2);
const help = [
  'Design Master '+graph.orchestrator_version,
  'focus "brief" (same options as plan) | read R32|alias [section|all] [page]',
  'report file.json [rule-or-audit-id] (axe or Lighthouse)',
  'plan "brief" [--route R2+R8] [--domain tweak] [--maturity greenfield|existing|ds-present]',
  'find "terms" | routes | show R22',
  'contrast "#111" "#fff" | scale minPx maxPx fromPx toPx [rootPx]',
  'capture config.json new-directory | review review.json --verify',
  'tokens file.json | review file.json (use - for stdin)'
].join('\n');

function count(lo,hi=lo) {
  if (args.length<lo || args.length>hi) throw Error('Wrong argument count. See --help');
}
function run() {
  switch (command) {
    case undefined: case '--help': case 'help': return help;
    case '--version': return graph.orchestrator_version;
    case 'routes': return Object.entries(graph.routes).map(([id,{name,kind}])=>({id,name,kind}));
    case 'show': {
      count(1);
      const id=args[0].toUpperCase();
      if (!Object.hasOwn(graph.routes,id)) throw Error('Unknown route '+id);
      return graph.routes[id];
    }
    case 'find': return find(args.join(' '));
    case 'read': count(1,3); return read(...args);
    case 'report': {
      count(1,2);
      const data=JSON.parse(readFileSync(args[0]==='-'?0:args[0],'utf8').replace(/^\uFEFF/,''));
      return report(data,args[1]);
    }
    case 'focus':
    case 'plan': {
      const options={}, words=[];
      for (let i=0;i<args.length;i++) {
        const a=args[i];
        if (!a.startsWith('--')) { words.push(a); continue; }
        if (!['--route','--domain','--maturity'].includes(a) || !args[i+1] || args[i+1].startsWith('--'))
          throw Error('Unknown or incomplete option '+a);
        options[a.slice(2)]=args[++i];
      }
      return (command==='focus'?focus:plan)(words.join(' '),options);
    }
    case 'contrast': count(2); return contrast(...args);
    case 'scale': count(4,5); return scale(...args.map(Number));
    case 'capture': {
      count(2);
      return capture(JSON.parse(readFileSync(args[0],'utf8')),args[1]);
    }
    case 'tokens': case 'review': {
      count(1,command==='review'?2:1);
      if(args.length===2 && (args[1]!=='--verify'||args[0]==='-')) throw Error('Use review file.json --verify');
      const input=JSON.parse(readFileSync(args[0]==='-'?0:args[0],'utf8').replace(/^\uFEFF/,''));
      if(command==='tokens') return tokens(input);
      return args[1]?verify(input,dirname(resolve(args[0]))):{...review(input),evidence:'declared only'};
    }
    default: throw Error('Unknown command. See --help');
  }
}
try {
  const result=await run();
  console.log(typeof result==='string'?result:JSON.stringify(result,null,2));
  if (result.pass===false || result.status==='triage') process.exitCode=1;
} catch(e) {
  console.error('dm: '+e.message);
  process.exitCode=2;
}
