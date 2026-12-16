(() => {
  const preference=matchMedia('(prefers-reduced-motion: reduce)');
  const fine=matchMedia('(hover: hover) and (pointer: fine)');
  if(!('IntersectionObserver' in window)||!Element.prototype.animate)return;
  const selectors=[
    '.section-intro','.evidence','.principle','.metric','.surround-research article',
    '.issue-card','.test-list details','.recovery-lab','.spatial-shell',
    '.surround-lab','.demo-shell','.wire-screen','.persona-panel',
    '.section .subheading','.section .research-card'
  ].join(',');
  const nodes=[...document.querySelectorAll(selectors)].filter(el=>!el.closest('.panorama'));
  const active=new Set();
  const observer=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if(!entry.isIntersecting)return;
      observer.unobserve(entry.target);
      const el=entry.target;
      if(preference.matches)return;
      const compact=innerWidth<=760;
      const index=Number(el.dataset.motionIndex||0);
      const animation=el.animate([
        {opacity:.72,transform:'perspective(1000px) translateY('+(compact?9:20)+'px) rotateX('+(compact?1.5:4)+'deg)'},
        {opacity:1,transform:'perspective(1000px) translateY(0) rotateX(0deg)'}
      ],{duration:compact?420:620,delay:Math.min(index,3)*45,easing:'cubic-bezier(.2,.7,.2,1)'});
      active.add(animation);
      animation.finished.then(()=>active.delete(animation),()=>active.delete(animation));
    });
  },{threshold:.08,rootMargin:'0px 0px -3% 0px'});
  const siblingIndex=new Map();
  nodes.forEach(el=>{
    const index=siblingIndex.get(el.parentElement)||0;
    siblingIndex.set(el.parentElement,index+1);
    el.dataset.motionIndex=String(index);
    el.classList.add('motion-depth');
    observer.observe(el);
  });
  // Fine-pointer depth is limited to non-interactive cards.
  document.querySelectorAll('.surround-research article,.principle,.metric').forEach(el=>{
    el.classList.add('motion-tilt');
    el.addEventListener('pointermove',e=>{
      if(preference.matches||!fine.matches||innerWidth<=760)return;
      const r=el.getBoundingClientRect();
      el.style.setProperty('--tilt',((e.clientY-r.top)/r.height-.5)*-3+'deg');
    });
    el.addEventListener('pointerleave',()=>el.style.removeProperty('--tilt'));
  });
  preference.addEventListener('change',()=>{
    if(preference.matches){active.forEach(a=>a.cancel());active.clear();}
  });
})();
