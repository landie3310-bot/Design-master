// Opaque sRGB only. Compare the unrounded ratio.
function luminance(hex) {
  if (typeof hex !== 'string' || !/^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(hex))
    throw Error('Expected opaque #rgb or #rrggbb: '+hex);
  const expanded = hex.length===4 ? [...hex.slice(1)].map(c=>c+c).join('') : hex.slice(1);
  const rgb = expanded.match(/../g).map(s=>parseInt(s,16)/255)
    .map(c=>c<=0.04045 ? c/12.92 : ((c+0.055)/1.055)**2.4);
  return rgb[0]*0.2126 + rgb[1]*0.7152 + rgb[2]*0.0722;
}

export function contrast(a,b) {
  const x = luminance(a), y = luminance(b);
  const ratio = (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05);
  return {ratio, aa:ratio>=4.5, largeAA:ratio>=3, nonText:ratio>=3, aaa:ratio>=7, largeAAA:ratio>=4.5};
}

const record = x=>x && typeof x==='object' && !Array.isArray(x);
const label = x=>typeof x==='string' && x.trim().length>0;
const list = (x,k)=> {
  if (!Array.isArray(x) || !x.length) throw Error('Expected non-empty '+k);
  return x;
};

export function tokens(input) {
  const errors = [], pairs = [], resolved = new Map(), leaves = new Map();
  function visit(group,prefix='',type) {
    if (!record(group)) throw Error('Invalid group '+prefix);
    for (const [k,v] of Object.entries(group)) {
      if (k.startsWith('$')) continue;
      const name = prefix ? prefix+'.'+k : k;
      if (!label(k) || /[.{}]/.test(k) || !record(v)) throw Error('Invalid token path '+name);
      const kind = v.$type ?? group.$type ?? type;
      if (Object.hasOwn(v,'$value')) {
        if (Object.keys(v).some(key=>!key.startsWith('$'))) errors.push(name+' mixes group and value');
        leaves.set(name,{value:v.$value,kind});
      } else visit(v,name,kind);
    }
  }
  visit(input.tokens);
  if (!leaves.size) throw Error('No token leaves');
  function resolve(key,stack=[]) {
    if (resolved.has(key)) return resolved.get(key);
    if (stack.includes(key)) throw Error('Cycle '+[...stack,key].join(' -> '));
    const leaf = leaves.get(key);
    if (!leaf) throw Error('Missing token '+key);
    const alias = typeof leaf.value==='string' && leaf.value.match(/^\{([^{}]+)\}$/);
    const target = alias ? resolve(alias[1],[...stack,key]) : leaf;
    if (leaf.kind && target.kind && leaf.kind!==target.kind) throw Error('Type mismatch '+key);
    const result = {kind:leaf.kind ?? target.kind,value:target.value};
    if (result.kind==='color') luminance(result.value);
    if (result.value==null) throw Error('Empty value '+key);
    resolved.set(key,result);
    return result;
  }
  for (const key of leaves.keys()) {
    try { resolve(key); } catch (e) { errors.push(key+': '+e.message); }
  }
  for (const pair of list(input.pairs,'pairs')) {
    if (!Array.isArray(pair) || ![2,3].includes(pair.length)) throw Error('Expected [foreground, background, minimum?]');
    const [fg,bg,min=4.5]=pair;
    if (![fg,bg].every(label) || !Number.isFinite(min) || min<1 || min>21) throw Error('Invalid contrast pair');
    try {
      const colors = [fg,bg].map(k=>{
        const {kind,value}=resolve(k);
        if (kind && kind!=='color') throw Error('Not a color '+k);
        return value;
      });
      const {ratio} = contrast(...colors);
      pairs.push({fg,bg,min,ratio,pass:ratio>=min});
      if (ratio<min) errors.push(fg+' on '+bg+' below '+min);
    } catch (e) { errors.push(e.message); }
  }
  return {pass:!errors.length,count:leaves.size,pairs,errors};
}

export function review(input) {
  const errors=[];
  const check=(ok,message)=>{if (!ok) errors.push(message);};
  const screens=list(input.screens,'screens');
  const widths=new Set();
  for (const [i,s] of screens.entries()) {
    if (!record(s) || !Number.isSafeInteger(s.width) || s.width<1) throw Error('Invalid screen '+i);
    widths.add(s.width);
    check(label(s.evidence),s.width+' missing capture reference');
    check(s.consoleErrors===0,s.width+' console not clean or unchecked');
    check(s.overflow===false,s.width+' overflow or unchecked');
    for (const state of ['default','empty','error','loading'])
      check(label(s.states?.[state]),s.width+' missing '+state+' evidence');
  }
  check(widths.size>=2,'Need two distinct viewport widths');
  for (const key of ['keyboard','reducedMotion','primaryAction','visual','copy'])
    check(input[key]?.pass===true && label(input[key].evidence),key+' failed or missing evidence');
  for (const c of input.constraints ?? []) check(label(c.name) && c.met===true && label(c.evidence),'Unmet constraint '+c.name);
  check(Number.isInteger(input.fixRounds) && input.fixRounds>=0 && input.fixRounds<=2,'Expected 0–2 fix rounds');
  return {pass:!errors.length,widths:[...widths],errors};
}

export function scale(min,max,from,to,root=16) {
  if (![min,max,from,to,root].every(n=>Number.isFinite(n)&&n>0) || min>max || from>=to)
    throw Error('Expected positive min <= max, from < to and positive root');
  const slope=(max-min)/(to-from), offset=(min-from*slope)/root;
  const round=n=>+n.toFixed(6);
  return 'clamp('+round(min/root)+'rem, '+round(offset)+'rem + '+round(100*slope)+'vw, '+round(max/root)+'rem)';
}
