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

// Preserve text nodes, whitespace and the accessible heading name through cleanup.
export function kinetic(heading,{stagger=45,duration=410}={}){
  if(!/^H[1-6]$/.test(heading.tagName)||heading.children.length||!heading.textContent.trim()||
    !Number.isFinite(stagger)||stagger<0||stagger>120||!Number.isFinite(duration)||duration<100||duration>1200)
    throw Error('Expected a plain heading and bounded timing');
  const doc=heading.ownerDocument;
  const preference=doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)');
  if(preference.matches||!heading.animate)return ()=>{};
  const original=[...heading.childNodes],name=heading.getAttribute('aria-label');
  const words=heading.textContent.split(/(\s+)/u);
  if(words.length>99)throw Error('Use at most 50 words');
  if(name===null)heading.setAttribute('aria-label',heading.textContent);
  const fragments=words.map(word=>{
    if(!word.trim())return doc.createTextNode(word);
    const span=doc.createElement('span');
    span.setAttribute('aria-hidden','true');
    span.style.display='inline-block';
    span.textContent=word;
    return span;
  });
  heading.replaceChildren(...fragments);
  const animations=fragments.filter(n=>n.nodeType===1).map((el,i)=>el.animate([
    {opacity:0,transform:'translateY(.32em)'},{opacity:1,transform:'translateY(0)'}
  ],{duration,delay:Math.min(600,i*stagger),fill:'backwards',easing:'cubic-bezier(.2,.7,.25,1)'}));
  let active=true;
  function dispose(){
    if(!active)return;
    active=false;
    preference.removeEventListener('change',dispose);
    for(const a of animations)a.cancel();
    if(heading.childNodes.length===fragments.length&&fragments.every((el,i)=>heading.childNodes[i]===el))
      heading.replaceChildren(...original);
    if(name===null)heading.removeAttribute('aria-label');
  }
  preference.addEventListener('change',dispose);
  Promise.allSettled(animations.map(a=>a.finished)).then(dispose);
  return dispose;
}
