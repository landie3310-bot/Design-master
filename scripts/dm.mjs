#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { doctor, inspect, explain, toolsFor } from './diagnostics.mjs';
import { dirname, resolve } from 'node:path';

const [command,...args] = process.argv.slice(2);
function count(lo,hi=lo) {
  if (args.length<lo || args.length>hi) throw Error('Wrong argument count. See --help');
}
async function run() {
  if(command==='lab'){
    count(1,2);
    const {lab}=await import('./lab.mjs');
    return lab(args[0],args[1]?JSON.parse(readFileSync(args[1]==='-'?0:args[1],'utf8').replace(/^\uFEFF/,'')):{});
  }
  if(command==='study'){
    count(2,4);
    const {prepare,scoreDir}=await import('./study.mjs');
    if(args[0]==='prepare') return prepare(args[1],...args.slice(2).map(Number));
    if(args[0]==='score'&&args.length===2) return scoreDir(args[1]);
    throw Error('Use study prepare DIR [briefs] [repeats] or study score DIR');
  }
  if(['picture','vector','validate-model'].includes(command)){
    count(command==='validate-model'?1:2);
    const {picture,vector,validateModel}=await import('./optimize.mjs');
    return command==='picture'?picture(...args):command==='vector'?vector(...args):validateModel(...args);
  }
  if(command==='direction'){count(1,2);return (await import('./direction.mjs')).direction(...args);}
  if(['theme','assets','model','matrix','preview','delta'].includes(command)){
    const json=file=>JSON.parse(readFileSync(file,'utf8').replace(/^\uFEFF/,''));
    if(command==='matrix'||command==='preview'||command==='delta'){
      count(2);
      const {matrix,compareMatrix,preview}=await import('./matrix.mjs');
      if(command==='preview') return preview(json(args[0]),args[1]);
      return command==='matrix'?matrix(json(args[0]),args[1]):compareMatrix(...args.map(json));
    }
    const {theme,inventory,model}=await import('./design.mjs');
    if(command==='theme'){
      count(1,2);
      if(args[1]&&args[1]!=='--css') throw Error('Expected --css');
      const result=theme(json(args[0]));
      if(args[1]&&!result.pass) throw Error('Contrast failed. Inspect theme without --css');
      return args[1]?result.css:result;
    }
    count(1);
    return command==='assets'?inventory(args[0]):model(readFileSync(args[0]));
  }
  if(['dispatch','packet','memory','baseline'].includes(command)){
    const studio=await import('./studio.mjs');
    if(command==='dispatch'){count(1);return studio.dispatch(args[0]);}
    if(command==='memory'){count(args[1]==='save'?4:2,args[1]==='save'?4:3);return studio.memory(...args);}
    if(command==='packet'){count(1);return studio.packet(JSON.parse(readFileSync(args[0]==='-'?0:args[0],'utf8')));}
    count(0);
    const local=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
    const {answers,...summary}=studio.baseline(JSON.parse(local('tests/routes.json')),local('SKILL.md'));
    return summary;
  }
  if(command==='check-update'){count(0);return (await import('./updates.mjs')).checkUpdate();}
  if(command==='doctor'){count(0);return doctor();}
  if(command==='inspect'){count(0,1);return inspect(args[0]);}
  if(command==='probe'){count(1);return (await import('./capabilities.mjs')).probe(args[0]);}
  if(command==='mcp-config'){count(0,1);return (await import('./capabilities.mjs')).config(args[0]);}
  const {graph,plan,find}=await import('./planner.mjs');
  const {focus,read}=await import('./context.mjs');
  const help = [
    'Design Master '+graph.orchestrator_version,
    'picture IMAGE NEW_DIR | vector SVG NEW_SVG | validate-model MODEL',
    'lab list | lab ACTION config.json (or - for stdin) · docs/lab.md',
    'study prepare NEW_DIR [briefs] [repeats] | study score DIR',
    'direction "brief" [project]',
    'preview repairs.json NEW_DIR',
    'matrix config.json NEW_DIR | delta old/matrix.json new/matrix.json',
    'theme theme.json [--css] | assets PROJECT | model file.glb',
    'dispatch "brief" | packet pages.json | baseline',
    'memory PROJECT show|history [field] | memory PROJECT save field value',
    'focus "brief" (same options as plan) | read R32|alias [section|all] [page]',
    'report file.json [rule-or-audit-id] (axe or Lighthouse)',
    'plan "brief" [--route R2+R8] [--domain tweak] [--maturity greenfield|existing|ds-present]',
    'check-update | doctor | inspect [directory] | why "brief" | tools "brief" [--project directory]',
    'page key [index|section] [page] [--known hash]',
    'mcp-config [core|lite|web|product|motion|3d|studio|full] | probe browser|mcp|playwright-mcp|chrome-devtools',
    'find "terms" | routes | show R22',
    'diff baseline candidate [--map new.png] [--tolerance 0] [--budget 0]',
    'contrast "#111" "#fff" | scale minPx maxPx fromPx toPx [rootPx]',
    'summary review.json',
    'capture config.json new-directory | review review.json --verify',
    'tokens file.json | review file.json (use - for stdin)'
  ].join('\n');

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
    case 'page': {
      count(1,5);
      const flag=args.indexOf('--known');
      if(flag!==-1&&(flag!==args.length-2||!/^[a-f0-9]{24}$/.test(args[flag+1])))
        throw Error('Expected --known followed by a page hash');
      const fields=flag===-1?args:args.slice(0,flag);
      const [key,section='index',page='1']=fields;
      if(!key||fields.length>3||![page,...(section==='index'?[]:[section])].every(x=>/^[1-9]\d{0,4}$/.test(x)))
        throw Error('Expected page key [index|section] [page] [--known hash]');
      const {readPage}=await import('./mcp.mjs');
      return readPage({key,section:section==='index'?undefined:Number(section),page:Number(page),
        known:flag===-1?undefined:args[flag+1]});
    }
    case 'read': count(1,3); return read(...args);
    case 'report': {
      const {report}=await import('./reports.mjs');
      count(1,2);
      const data=JSON.parse(readFileSync(args[0]==='-'?0:args[0],'utf8').replace(/^\uFEFF/,''));
      return report(data,args[1]);
    }
    case 'tools': case 'why':
    case 'focus':
    case 'plan': {
      const options={}, words=[];
      for (let i=0;i<args.length;i++) {
        const a=args[i];
        if (!a.startsWith('--')) { words.push(a); continue; }
        const known=['--route','--domain','--maturity'].includes(a) || (a==='--project' && command==='tools');
        if (!known || !args[i+1] || args[i+1].startsWith('--'))
          throw Error('Unknown or incomplete option '+a);
        options[a.slice(2)]=args[++i];
      }
      const brief=words.join(' ');
      if(command==='focus') return focus(brief,options);
      const result=plan(brief,options);
      if(command==='why') return explain(result,options);
      if(command==='tools') return toolsFor(result,options.project);
      return result;
    }
    case 'diff': return (await import('./diff.mjs')).diffCommand(args);
    case 'contrast': count(2); return (await import('./quality.mjs')).contrast(...args);
    case 'scale': count(4,5); return (await import('./quality.mjs')).scale(...args.map(Number));
    case 'summary': {
      count(1);
      const {summary}=await import('./flow.mjs');
      return summary(JSON.parse(readFileSync(args[0],'utf8').replace(/^\uFEFF/,'')));
    }
    case 'capture': {
      count(2);
      const {capture}=await import('./evidence.mjs');
      return capture(JSON.parse(readFileSync(args[0],'utf8')),args[1]);
    }
    case 'tokens': case 'review': {
      count(1,command==='review'?2:1);
      if(args.length===2 && (args[1]!=='--verify'||args[0]==='-')) throw Error('Use review file.json --verify');
      const input=JSON.parse(readFileSync(args[0]==='-'?0:args[0],'utf8').replace(/^\uFEFF/,''));
      const {tokens,review}=await import('./quality.mjs');
      if(command==='tokens') return tokens(input);
      const {verify}=await import('./evidence.mjs');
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
