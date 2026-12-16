(() => {
  const shell = document.querySelector('.spatial-shell');
  if (!shell) return;
  const stage = shell.querySelector('.spatial-stage');
  const buttons = [...shell.querySelectorAll('[data-spatial-mode]')];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  function select(mode) {
    shell.classList.toggle('is-flat', mode === 'flat');
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.spatialMode === mode)));
    if (mode === 'flat') stage.style.removeProperty('--spatial-y');
  }
  buttons.forEach(b => b.addEventListener('click', () => select(b.dataset.spatialMode)));
  if (reduced.matches || !window.CSS || !CSS.supports('transform-style', 'preserve-3d')) select('flat');
  stage.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || reduced.matches || shell.classList.contains('is-flat')) return;
    const r = stage.getBoundingClientRect();
    stage.style.setProperty('--spatial-y', (-7 + ((e.clientX - r.left) / r.width - .5) * 9) + 'deg');
  });
  stage.addEventListener('pointerleave', () => stage.style.removeProperty('--spatial-y'));
  if ('IntersectionObserver' in window && !reduced.matches) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          if (!shell.classList.contains('is-flat') && stage.animate)
            stage.querySelector('.spatial-entrance').animate([{opacity:.55,transform:'translateY(10px)'},{opacity:1,transform:'translateY(0)'}],{duration:600,easing:'ease-out'});
          observer.disconnect();
        }
      });
    }, {threshold:.25});
    observer.observe(stage);
  }
})();
