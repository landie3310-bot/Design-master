// Pure analysis of fixed-size, flattened RGB. No file or network access.
const N=96, count=N*N;
const round=n=>+n.toFixed(3);
const channel=(rgb,i,k)=>rgb[3*i+k];
const distance=(rgb,i,color)=>Math.max(...color.map((v,k)=>Math.abs(channel(rgb,i,k)-v)));
function background(rgb){
  const bins=new Map(),border=[];
  for(let i=0;i<count;i++){
    const x=i%N,y=Math.floor(i/N);
    if(x&&y&&x<N-1&&y<N-1)continue;
    border.push(i);
    const key=(rgb[i*3]>>4)*256+(rgb[i*3+1]>>4)*16+(rgb[i*3+2]>>4);
    const bin=bins.get(key)??[];
    bin.push(i);bins.set(key,bin);
  }
  const best=[...bins.values()].sort((a,b)=>b.length-a.length)[0];
  const color=[0,1,2].map(k=>Math.round(best.reduce((s,i)=>s+channel(rgb,i,k),0)/best.length));
  return {color,support:round(border.filter(i=>distance(rgb,i,color)<=22).length/border.length)};
}

// Largest rectangle in a binary mask via the histogram of empty column heights.
function emptyBox(mask){
  const heights=new Int32Array(N+1);
  let area=0,box=null;
  for(let y=0;y<N;y++){
    const stack=[];
    for(let x=0;x<=N;x++){
      if(x<N)heights[x]=mask[y*N+x]?0:heights[x]+1;
      while(stack.length&&heights[stack.at(-1)]>heights[x]){
        const h=heights[stack.pop()],left=(stack.at(-1)??-1)+1;
        if(h*(x-left)>area){area=h*(x-left);box=[left,y+1-h,x-left,h];}
      }
      stack.push(x);
    }
  }
  return {area,box};
}

function clusters(mask,weights){
  const seen=new Uint8Array(count),blocks=[];
  for(let start=0;start<count;start++){
    if(!mask[start]||seen[start])continue;
    let x0=N,y0=N,x1=0,y1=0,weight=0,pixels=0,mx=0,my=0;
    const pending=[start];seen[start]=1;
    while(pending.length){
      const i=pending.pop(),x=i%N,y=Math.floor(i/N);
      x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1);
      weight+=weights[i];mx+=(x+.5)*weights[i];my+=(y+.5)*weights[i];pixels++;
      // Bridge one empty sample between letters in the same row.
      for(let dy=-1;dy<=1;dy++)for(let dx=-2;dx<=2;dx++){
        if((dy&&Math.abs(dx)>1)||x+dx<0||x+dx>=N||y+dy<0||y+dy>=N)continue;
        const j=i+dy*N+dx;
        if(mask[j]&&!seen[j]){pending.push(j);seen[j]=1;}
      }
    }
    if(pixels>=4)blocks.push({box:[x0,y0,x1-x0+1,y1-y0+1],pixels,weight,cx:mx/weight,cy:my/weight});
  }
  return blocks.sort((a,b)=>b.weight-a.weight);
}

function guides(blocks,axis,scale){
  const result=[];
  for(const [edge,key] of (axis===0?['left','right']:['top','bottom']).entries()){
    const sorted=blocks.map(({box},i)=>({i,at:box[axis]+edge*box[axis+2]})).sort((a,b)=>a.at-b.at);
    for(let i=0;i<sorted.length;){
      const group=[sorted[i++]];
      while(i<sorted.length&&sorted[i].at-group[0].at<=1)group.push(sorted[i++]);
      if(group.length>=2)result.push({edge:key,at:Math.round(group.reduce((s,r)=>s+r.at,0)*scale/group.length),ranks:group.map(r=>r.i+1)});
    }
  }
  return result.sort((a,b)=>b.ranks.length-a.ranks.length).slice(0,12);
}

// Count columns only when at least two rows repeat the same tracks.
function grid(blocks,sx,sy){
  const rows=[];
  for(const {box:[x,y,w]} of blocks.slice().sort((a,b)=>a.box[1]-b.box[1])){
    if(!rows.length||y-rows.at(-1).top>1)rows.push({top:y,cells:[]});
    rows.at(-1).cells.push({x,w});
  }
  for(const row of rows)row.cells.sort((a,b)=>a.x-b.x);
  const candidates=[];
  for(const row of rows){
    if(row.cells.length<2||row.cells.some((c,i)=>i&&c.x<=row.cells[i-1].x+row.cells[i-1].w))continue;
    const matches=rows.filter(r=>r.cells.length===row.cells.length&&r.cells.every((c,i)=>
      Math.abs(c.x-row.cells[i].x)<=1&&Math.abs(c.w-row.cells[i].w)<=1));
    if(matches.length<2)continue;
    candidates.push({columns:row.cells.length,rows:matches.map(r=>Math.round(r.top*sy)),
      tracks:row.cells.map(c=>[Math.round(c.x*sx),Math.round(c.w*sx)]),
      gutters:row.cells.slice(1).map((c,i)=>Math.round((c.x-row.cells[i].x-row.cells[i].w)*sx))});
  }
  return candidates.sort((a,b)=>b.columns*b.rows.length-a.columns*a.rows.length)[0]??null;
}

export function composition(rgb,width,height){
  if(!(rgb instanceof Uint8Array)||rgb.length!==count*3||![width,height].every(x=>Number.isSafeInteger(x)&&x>0&&x<=100000))
    throw Error('Expected 96×96 RGB and positive source dimensions');
  const bg=background(rgb),mask=new Uint8Array(count),weights=new Float32Array(count);
  let occupied=0;
  for(let i=0;i<count;i++){
    const d=distance(rgb,i,bg.color);
    if(d<=22)continue;
    mask[i]=1;occupied++;
    let edge=0;
    for(const j of [i%N?i-1:i,i>=N?i-N:i])
      for(let k=0;k<3;k++)edge=Math.max(edge,Math.abs(channel(rgb,i,k)-channel(rgb,j,k)));
    weights[i]=(d+.7*edge)/255;
  }
  const sx=width/N,sy=height/N;
  function scale([x,y,w,h]){
    const left=Math.floor(x*sx),top=Math.floor(y*sy);
    return [left,top,Math.min(width,Math.ceil((x+w)*sx))-left,Math.min(height,Math.ceil((y+h)*sy))-top];
  }
  const blocks=clusters(mask,weights),top=blocks.slice(0,12),empty=emptyBox(mask);
  const sum=blocks.reduce((s,b)=>s+b.weight,0);
  const hierarchy=top.map(({box,weight,cx,cy,pixels},i)=>({
    rank:i+1,box:scale(box),area:round(pixels/count),share:round(weight/sum),
    opticalCenter:[Math.round(cx*sx),Math.round(cy*sy)],
    opticalOffset:[Math.round((cx-box[0]-box[2]/2)*sx)||0,Math.round((cy-box[1]-box[3]/2)*sy)||0]
  }));
  const limited=bg.support<.55||occupied/count>.82;
  const dominance=limited?'uncertain':!blocks.length?'none':
    blocks.length>1&&blocks[0].weight<1.35*blocks[1].weight?'competing':'single';
  return {width,height,background:bg,limited,dominance,components:blocks.length,hierarchy,
    free:limited?null:{fraction:round(1-occupied/count),largest:empty.box?scale(empty.box):null,share:round(empty.area/count)},
    guides:limited?[]:[...guides(top,0,sx),...guides(top,1,sy)],
    grid:limited?null:grid(top,sx,sy),
    precision:[Math.ceil(sx),Math.ceil(sy)]};
}

export function frame({rgb,width,height}){
  if(typeof rgb!=='string'||rgb.length!==36864||/[^A-Za-z0-9+/]/.test(rgb))throw Error('Use base64 RGB samples');
  return composition(Buffer.from(rgb,'base64'),width,height);
}
