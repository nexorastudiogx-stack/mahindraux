(() => {
  const filters = [...document.querySelectorAll('[data-filter]')];
  const cards = [...document.querySelectorAll('.issue-card')];
  filters.forEach(button => button.addEventListener('click', () => {
    const theme = button.dataset.filter;
    filters.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    cards.forEach(card => { card.hidden = theme !== 'All' && card.dataset.theme !== theme; });
    const count = cards.filter(card => !card.hidden).length;
    document.querySelector('#filter-count').textContent = 'Showing '+count+' observation'+(count === 1 ? '' : 's');
  }));
  const networkButtons = [...document.querySelectorAll('[data-network]')];
  const refresh = document.querySelector('#refresh-status');
  const title = document.querySelector('#recovery-title');
  const detail = document.querySelector('#recovery-detail');
  const feedback = document.querySelector('#recovery-feedback');
  let network = 'stale';
  let timer;
  function setNetwork(value) {
    clearTimeout(timer);
    network = value;
    refresh.disabled = false;
    networkButtons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.network === value)));
    title.textContent = value === 'offline' ? 'Vehicle offline' : value === 'online' ? 'Ready to refresh' : 'Last synced 12 min ago';
    detail.textContent = value === 'offline' ? 'The last confirmed status may be out of date.' : 'Refresh to request the latest status.';
    feedback.textContent = 'Sample status · Doors last confirmed locked 12 min ago.';
  }
  networkButtons.forEach(b => b.addEventListener('click', () => setNetwork(b.dataset.network)));
  refresh.addEventListener('click', () => {
    refresh.disabled = true;
    title.textContent = 'Refreshing…';
    detail.textContent = 'Waiting for a response from the simulated vehicle.';
    feedback.textContent = 'Refresh requested · Sample simulation.';
    timer = setTimeout(() => {
      refresh.disabled = false;
      if (network === 'offline') {
        title.textContent = 'Refresh unsuccessful';
        detail.textContent = 'Vehicle offline. Try again when a connection is available.';
        feedback.textContent = 'Last confirmed locked 12 min ago · Status remains unverified.';
      } else {
        title.textContent = 'Updated just now';
        detail.textContent = 'The simulated vehicle returned a fresh status.';
        feedback.textContent = 'Sample status · Doors locked. Confirmed just now.';
      }
    }, 900);
  });
})();
