// Run in the browser console on a rendered page. No DOM changes or requests.
(() => {
  const issues=[], ids=new Set(), root=document.documentElement;
  const report=(kind,el)=>issues.push({kind,tag:el.localName,id:el.id||null});
  const visible=el=>el.getClientRects().length && getComputedStyle(el).visibility!=='hidden';
  const all=selector=>Array.from(document.querySelectorAll(selector));
  const named=el=>el.getAttribute('aria-label')?.trim() || el.textContent.trim() ||
    el.getAttribute('title')?.trim() || el.labels?.length || el.querySelector('img[alt]:not([alt=""])') ||
    el.getAttribute('aria-labelledby')?.split(/\s+/).some(id=>document.getElementById(id)?.textContent.trim());
  if (!root.lang.trim()) report('missing-language',root);
  if (!document.title.trim()) report('missing-title',root);
  if (!all('main,[role=main]').some(visible)) report('missing-main',root);
  if (!all('h1').some(visible)) report('missing-h1',root);
  for (const el of all('[id]')) {
    if (ids.has(el.id)) report('duplicate-id',el);
    ids.add(el.id);
  }
  let level=0;
  for (const el of all('h1,h2,h3,h4,h5,h6').filter(visible)) {
    const next=Number(el.localName[1]);
    if (next>level+1) report('heading-jump',el);
    level=next;
  }
  for (const el of all('img').filter(visible)) {
    if (!el.hasAttribute('alt')) report('missing-alt',el);
    if (el.complete && !el.naturalWidth) report('broken-image',el);
    if (!el.hasAttribute('width') && getComputedStyle(el).aspectRatio==='auto') report('check-layout-shift',el);
  }
  for (const el of all('[aria-labelledby],[aria-describedby],[aria-controls]')) {
    for (const attr of ['aria-labelledby','aria-describedby','aria-controls']) {
      if (el.getAttribute(attr)?.trim().split(/\s+/).some(id=>!document.getElementById(id)))
        report('broken-'+attr,el);
    }
  }
  for (const el of all('a[href],button,input,textarea,select,[role=button],[tabindex]').filter(visible)) {
    if (el.tabIndex>0) report('positive-tabindex',el);
    if (el.matches('button,a[href],input,textarea,select,[role=button]') && !named(el) &&
        !(el.matches('input[type=submit],input[type=button]') && el.value)) report('check-name',el);
    if (el.matches('a[href="#"]')) report('placeholder-link',el);
    if (el.matches('button,[role=button],input,select') && !el.disabled) {
      const rect=el.getBoundingClientRect();
      if (Math.min(rect.width,rect.height)<24) report('check-target-spacing',el);
    }
  }
  const overflow=root.scrollWidth>root.clientWidth+1;
  if (overflow) for (const el of all('body *').filter(visible)) {
    const r=el.getBoundingClientRect();
    if (r.right>root.clientWidth+1 || r.left < -1) report('check-overflow',el);
  }
  return {width:root.clientWidth,overflow,reducedMotion:matchMedia('(prefers-reduced-motion: reduce)').matches,
    activeTag:document.activeElement?.localName,issues};
})()
