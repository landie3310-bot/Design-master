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
