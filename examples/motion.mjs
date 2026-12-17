// Each cue is a target, a GSAP starting state and an optional overlap.
// The target layout is always the authored, fully visible HTML.
export const scenes={
  'hero-rise':[['title',{y:42,opacity:0}],['object',{scale:.8,opacity:0},.17]],
  'hero-split':[['object',{xPercent:55,opacity:0}],['title',{xPercent:-40,opacity:0},.08]],
  'hero-shutter':[['object',{clipPath:'inset(48% 0 48% 0)'}],['title',{y:16,opacity:0},.25]],
  'hero-focus':[['object',{filter:'blur(14px)',scale:1.16}],['caption',{opacity:0},.31]],
  'hero-orbit':[['object',{rotation:-25,transformOrigin:'20% 100%',opacity:0}],['title',{scale:.94},.2]],
  'scroll-pan':[['object',{xPercent:25}],['caption',{x:-18,opacity:0},.25]],
  'scroll-depth':[['title',{y:-45}],['object',{y:70,scale:.88},0]],
  'scroll-chapter':[['caption',{clipPath:'inset(0 100% 0 0)'}],['title',{yPercent:60,opacity:0},.22]],
  'scroll-zoom':[['object',{scale:1.55}],['caption',{y:30,opacity:0},.4]],
  'scroll-turn':[['object',{rotation:65}],['title',{x:-32},0]],
  'type-baseline':[['words',{yPercent:95,opacity:0,stagger:.09}]],
  'type-track':[['title',{letterSpacing:'.16em',opacity:0}]],
  'type-wave':[['words',{y:-22,rotation:6,stagger:.13}]],
  'type-ink':[['words',{color:'#b84827',stagger:.18}]],
  'type-fold':[['words',{rotationX:85,transformPerspective:550,stagger:.1}]],
  'page-curtain':[['panel',{clipPath:'inset(0 0 100% 0)'}]],
  'page-cross':[['panel',{opacity:0}],['object',{x:-28},0]],
  'page-sheet':[['panel',{yPercent:100}],['title',{y:-32},.19]],
  'page-iris':[['panel',{clipPath:'circle(0% at 50% 50%)'}]],
  'micro-confirm':[['button',{scale:.85,ease:'back.out(2)',duration:.32}]],
  'micro-arrow':[['arrow',{x:-12,opacity:0,duration:.25}]],
  'micro-ring':[['button',{boxShadow:'0 0 0 9px #bd4d2a55',duration:.35}]],
  'micro-label':[['caption',{y:8,opacity:0,duration:.23}]],
  'image-slice':[['object',{clipPath:'inset(0 100% 0 0)'}]],
  'image-aperture':[['object',{clipPath:'circle(10% at 20% 75%)'}]],
  'image-saturation':[['object',{filter:'grayscale(100%)',opacity:.35}]],
  'image-lift':[['object',{yPercent:40,skewY:8,opacity:0}]],
  'depth-pivot':[['object',{rotationY:-82,transformPerspective:900}]],
  'depth-card':[['panel',{rotationX:35,transformPerspective:800}],['object',{z:-140},0]],
  'depth-flight':[['object',{z:150,rotationY:38,transformPerspective:700}],['caption',{opacity:0,y:20},.2]]
};

export function mount(gsap,root,name){
  if(!Object.hasOwn(scenes,name)) throw Error('Unknown motion scene');
  const media=gsap.matchMedia();
  let timeline;
  const scroll=name.startsWith('scroll-');
  media.add('(prefers-reduced-motion: no-preference)',()=>{
    timeline=gsap.timeline({paused:scroll,defaults:{duration:.72,ease:'power3.out'}});
    for(const [role,props,at=0] of scenes[name]){
      const nodes=root.querySelectorAll('[data-part="'+role+'"]');
      if(!nodes.length) throw Error('Missing part '+role);
      const phone=matchMedia('(max-width: 600px)').matches;
      const vars={...props};
      if(phone){
        for(const k of ['x','y','xPercent','yPercent','rotation','rotationX','rotationY','z']) if(k in vars) vars[k]*=.45;
        delete vars.filter;
        vars.duration=.36;
      }
      timeline.from(nodes,vars,at);
    }
    const seek=()=>{
      const r=root.getBoundingClientRect();
      timeline.progress(Math.max(0,Math.min(1,(innerHeight-r.top)/(innerHeight+r.height))));
    };
    if(scroll){seek();window.addEventListener('scroll',seek,{passive:true});window.addEventListener('resize',seek);}
    return ()=>{window.removeEventListener('scroll',seek);window.removeEventListener('resize',seek);timeline=undefined;};
  });
  return {seek:n=>timeline?.pause().progress(n),destroy:()=>media.revert()};
}
