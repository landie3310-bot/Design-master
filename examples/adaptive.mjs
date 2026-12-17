export function sceneMetrics(renderer,textures=[]){
  const {calls,triangles}=renderer.info.render;
  let textureBytes=0;
  for(const t of new Set(textures)){
    for(const i of Array.isArray(t.image)?t.image:[t.image]){
      if(!i?.width||!i.height)throw Error('Missing dimensions');
      textureBytes+=Math.ceil(i.width*i.height*4*(t.generateMipmaps?4/3:1));
    }
  }
  return {calls,triangles,textureBytes,estimate:'RGBA8, no compression or driver overhead'};
}
export function qualityController(renderer,onLevel,maxRatio=2){
  let level=2,slow=0,fast=0;
  return ({p95ms,reduced=false})=>{
    if(!Number.isFinite(p95ms)||p95ms<=0)throw Error('Invalid p95');
    slow=p95ms>26?slow+1:0;fast=p95ms<18?fast+1:0;
    const target=reduced?0:slow>=2?Math.max(0,level-1):fast>=5?Math.min(2,level+1):level;
    if(level!==target){
      level=target;slow=fast=0;
      renderer.setPixelRatio(Math.min(maxRatio,[.75,1,2][level]));
      onLevel({lod:2-level,shadows:level===2,postprocessing:level>0});
    }
    return level;
  };
}
