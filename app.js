(() => {
  const one = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const write = (selector, value) => { one(selector).textContent = value; };

  function tabs(selector, panel, render) {
    const buttons = all(selector);
    function select(index, focus = false) {
      buttons.forEach((button, i) => {
        button.setAttribute('aria-selected', String(i === index));
        button.tabIndex = i === index ? 0 : -1;
      });
      one(panel).setAttribute('aria-labelledby', buttons[index].id);
      render(index);
      if (focus) buttons[index].focus();
    }
    buttons.forEach((button, index) => {
      button.addEventListener('click', () => select(index));
      button.addEventListener('keydown', event => {
        const target = {
          ArrowRight: (index + 1) % buttons.length,
          ArrowLeft: (index + buttons.length - 1) % buttons.length,
          Home: 0, End: buttons.length - 1
        }[event.key];
        if (target !== undefined) {
          event.preventDefault();
          select(target, true);
        }
      });
    });
    select(0);
  }

  const personas = [
    ['AM', 'Anika Mehta', 'Daily city commuter · Bengaluru', '“Give me the next turn and keep the rest out of my way.”', 'Start navigation quickly and adjust cabin comfort with minimal steps.', 'Repeated menu searches in stop-and-go traffic.'],
    ['RS', 'Rohan Shah', 'Weekend road-trip driver · Pune', '“Before we leave, I want to know the route and the car are ready.”', 'Review the route, cabin settings and vehicle status before a long trip.', 'Switching between screens to check readiness and compare routes.'],
    ['NK', 'Neha Kulkarni', 'Shared-car household · Mumbai', '“When I get the car back, I need to understand what changed.”', 'Check vehicle status in the companion view and restore familiar settings.', 'Unclear sync status and difficulty distinguishing personal settings from shared settings.']
  ];
  tabs('[data-persona]', '#persona-panel', index => {
    const [avatar, name, role, quote, goal, friction] = personas[index];
    ['#persona-avatar', '#persona-name', '#persona-role', '#persona-quote', '#persona-goal', '#persona-friction']
      .forEach((selector, i) => write(selector, [avatar, name, role, quote, goal, friction][i]));
  });

  const wires = [
    { steps: [['01 · Overview', 'Map + destination', 'Search destination'], ['02 · Review', 'Route preview', 'Compare routes'], ['03 · Start', 'Next manoeuvre', 'Start guidance']], note: 'Navigation hypothesis · Keep the next manoeuvre prominent and move route editing into the parked flow.' },
    { steps: [['01 · Overview', 'Cabin status', 'Open climate'], ['02 · Adjust', 'Temperature + fan', 'Adjust zone'], ['03 · Confirm', 'Updated setting', 'Return to overview']], note: 'Climate hypothesis · Make frequent adjustments visible and show immediate feedback after each change.' },
    { steps: [['01 · Overview', 'Now playing', 'Open media'], ['02 · Browse', 'Playlist list', 'Choose track'], ['03 · Control', 'Track + progress', 'Play / pause']], note: 'Media hypothesis · Keep playback controls close and reserve browsing for the parked state.' }
  ];
  tabs('[data-wire]', '#wire-panel', index => {
    const wire = wires[index];
    one('#wire-flow').innerHTML = wire.steps.map(([title, content, action]) =>
      `<div><p class="wire-step">${title}</p><div class="wire-screen" aria-label="${content}, ${action}">
      <div class="wire-head"><i></i><i></i><i></i></div><div class="wire-content">
      <div class="wire-side"><i></i><i></i><i></i></div><div class="wire-main">
      <div class="wire-block">${content}</div><div class="wire-block action">${action}</div>
      </div></div></div></div>`).join('');
    write('#wire-note', wire.note);
  });

  function updateScroll() {
    const range = document.documentElement.scrollHeight - innerHeight;
    one('#progress').style.width = `${range > 0 ? scrollY / range * 100 : 0}%`;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches && scrollY < innerHeight) {
      one('.hero').style.setProperty('--drift', `${Math.max(0, scrollY) * .13}px`);
    }
  }
  let pending = false;
  addEventListener('scroll', () => {
    if (!pending) {
      pending = true;
      requestAnimationFrame(() => { updateScroll(); pending = false; });
    }
  }, { passive: true });
  addEventListener('resize', updateScroll);
  updateScroll();
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    }), { threshold: 0.08 });
    all('.section .section-intro, .section .evidence, .section .principle, .section .metric').forEach(element => {
      element.classList.add('reveal');
      observer.observe(element);
    });
  }
})();
