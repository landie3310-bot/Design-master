export const easing={enter:'power3.out',leave:'power2.in',settle:'back.out(1.3)',scrub:'none',soft:'sine.inOut'};
export function sequence(gsap,ScrollTrigger,root,beats){
  if(!Array.isArray(beats)||!beats.length||beats.length>24)throw Error('Use 1–24 beats');
  const targets=Array.from(root.querySelectorAll('[data-beat]')),last=new Map();
  for(const {index,at,seconds,ease} of beats){
    if(!Number.isInteger(index)||!targets[index]||!Number.isFinite(at)||at<0||!Number.isFinite(seconds)||seconds<=0||
      !Object.hasOwn(easing,ease)||(last.get(index)??0)>at)throw Error('Missing target, unknown ease or conflicting beat');
    last.set(index,at+seconds);
  }
  gsap.registerPlugin(ScrollTrigger);
  const media=gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)',()=>{
    const timeline=gsap.timeline({scrollTrigger:{trigger:root,start:'top 85%',end:'bottom 35%',scrub:true,invalidateOnRefresh:true}});
    for(const b of beats)timeline.from(targets[b.index],{opacity:0,yPercent:12,duration:b.seconds,ease:easing[b.ease]},b.at);
  });
  return ()=>media.revert();
}

// Supply a synchronous render callback, e.g. after the next route is ready.
export async function transition(doc,render){
  if(!doc.startViewTransition||doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches)
    return render();
  const view=doc.startViewTransition(render);
  await view.finished;
}

// Animate one feedback group across pointer and keyboard input.
export function feedback(gsap,trigger,targets){
  const media=gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)',()=>{
    const timeline=gsap.timeline({paused:true}).to(targets,{y:-3,stagger:.035,ease:easing.enter,duration:.22});
    const states=new Set();
    const clean=[];
    for(const [event,key,active] of [['focusin','focus',true],['focusout','focus',false],
      ['pointerenter','hover',true],['pointerleave','hover',false],['pointercancel','hover',false]]){
      const listener=e=>{
        if(event==='focusout'&&trigger.contains(e.relatedTarget))return;
        if(active)states.add(key);else states.delete(key);
        if(states.size)timeline.play();else timeline.reverse();
      };
      trigger.addEventListener(event,listener);
      clean.push(()=>trigger.removeEventListener(event,listener));
    }
    return ()=>clean.forEach(f=>f());
  });
  return ()=>media.revert();
}
