(() => {
  const one = s => document.querySelector(s);
  const all = s => [...document.querySelectorAll(s)];
  const state = { driving:false, ac:true, temp:22, fan:0, volume:45, muted:false, playing:false, track:0, view:'map', route:0, guidance:false };
  const tracks = ['Golden Hour', 'Mountain Light', 'Coastal Drive'];
  const fans = ['Auto', 'Low', 'High'];
  const settings = [
    {name:'Display brightness', path:'Display / Brightness', values:['Auto','Low','Medium','High']},
    {name:'Display theme', path:'Display / Appearance', values:['Auto','Light','Dark']},
    {name:'Audio balance', path:'Sound / Balance', values:['Centre','Front','Rear']},
    {name:'Notification sound', path:'Sound / Notifications', values:['On','Off']},
    {name:'Distance units', path:'System / Units', values:['km','mi']},
    {name:'Driver profile', path:'Profiles / Active profile', values:['Guest','Driver 1','Driver 2']},
    {name:'Privacy sharing', path:'Privacy / Data sharing', values:['Off','On']},
    {name:'Connection status', path:'Connectivity / Status', values:['Connected','Offline']}
  ];
  const values = Object.fromEntries(settings.map(s => [s.name,s.values[0]]));
  const say = text => { one('#demo-message').textContent = text; };
  function sync() {
    all('[data-state]').forEach(b => b.setAttribute('aria-pressed',String((b.dataset.state === 'driving') === state.driving)));
    all('[data-view]').forEach(b => {
      b.setAttribute('aria-pressed',String(b.dataset.view === state.view));
      b.disabled = state.driving && b.dataset.view === 'settings';
    });
    ['map','climate','settings'].forEach(v => { one('#view-'+v).hidden = state.view !== v; });
    one('#speed-value').textContent = state.driving ? '48' : '0';
    one('#gear-state').textContent = state.driving ? 'D · Driving' : 'P · Parked';
    one('#ac-toggle').textContent = state.ac ? '❄ AC ON' : '❄ AC OFF';
    one('#ac-toggle').setAttribute('aria-pressed',String(state.ac));
    one('#quick-temp').textContent = state.temp+'°C';
    one('#fan-toggle').textContent = 'Fan · '+fans[state.fan];
    one('#passenger-track').textContent = tracks[state.track];
    one('#toggle-play').textContent = state.playing ? 'Ⅱ' : '▶';
    one('#toggle-play').setAttribute('aria-label',state.playing ? 'Pause audio' : 'Play audio');
    one('#wheel-mute').setAttribute('aria-pressed',String(state.muted));
    one('#previous-track').disabled = state.driving;
    one('#next-track').disabled = state.driving;
    one('#fan-toggle').disabled = state.driving;
    one('#choose-route').disabled = state.driving || state.guidance;
    one('#start-route').disabled = state.driving;
    one('#route-name').textContent = state.route ? 'Ring road · 22 min' : 'City route · 18 min';
    one('#map-route').setAttribute('d',state.route ? 'M25 140 65 100 95 82 85 60 170 20 310 37 310 5' : 'M25 140 95 82 145 90 210 54 245 55 310 5');
    one('#start-route').textContent = state.guidance ? 'End guidance' : 'Start guidance';
    one('#next-turn').textContent = state.guidance ? (state.route ? '↰ Keep left in 600 m' : '↱ Turn right in 400 m') : 'Route preview';
    one('#driver-turn').textContent = state.guidance ? (state.route ? '◈ Next turn 600 m' : '◈ Next turn 400 m') : '◈ No active route';
    one('#cockpit-stage').classList.toggle('driving',state.driving);
  }
  function setView(view) {
    if (state.driving && view === 'settings') return;
    state.view = view;
    sync();
    say(view === 'settings' ? 'Settings finder · Parked only.' : view === 'climate' ? 'Climate open · Quick controls remain available while driving.' : 'Navigation overview.');
  }
  all('[data-state]').forEach(b => b.addEventListener('click',() => {
    state.driving = b.dataset.state === 'driving';
    if (state.driving && state.view === 'settings') state.view = 'map';
    sync();
    say(state.driving ? 'Driving simulation · Quick AC and temperature controls remain available. Detailed settings are locked.' : 'Parked · Detailed settings are available.');
  }));
  all('[data-view]').forEach(b => b.addEventListener('click',() => setView(b.dataset.view)));
  one('#wheel-climate').addEventListener('click',() => setView('climate'));
  one('#choose-route').addEventListener('click',() => {
    if (state.driving || state.guidance) return;
    state.route = 1-state.route; sync(); say('Route preview changed.');
  });
  one('#start-route').addEventListener('click',() => {
    if (state.driving) return;
    state.guidance = !state.guidance; sync(); say(state.guidance ? 'Guidance started in the simulation.' : 'Guidance ended.');
  });
  one('#ac-toggle').addEventListener('click',() => {
    state.ac = !state.ac; sync(); say('AC '+(state.ac ? 'on' : 'off')+' · Demo only.');
  });
  [['#temp-down',-1],['#temp-up',1]].forEach(([id,delta]) => one(id).addEventListener('click',() => {
    state.temp = Math.min(30,Math.max(16,state.temp+delta)); sync(); say('Driver temperature '+state.temp+'°C'+(state.ac ? '.' : ' saved for when AC is on.'));
  }));
  one('#fan-toggle').addEventListener('click',() => {
    if (state.driving) return;
    state.fan = (state.fan+1)%fans.length; sync(); say('Fan '+fans[state.fan]+'.');
  });
  one('#toggle-play').addEventListener('click',() => {
    state.playing = !state.playing; sync(); say(state.playing ? 'Audio playback simulated.' : 'Playback paused.');
  });
  [['#previous-track',-1],['#next-track',1]].forEach(([id,delta]) => one(id).addEventListener('click',() => {
    if (state.driving) return;
    state.track = (state.track+delta+tracks.length)%tracks.length; sync(); say('Selected '+tracks[state.track]+'.');
  }));
  [['#wheel-down',-5],['#wheel-up',5]].forEach(([id,delta]) => one(id).addEventListener('click',() => {
    state.volume = Math.min(100,Math.max(0,state.volume+delta)); state.muted = false;
    say('Volume '+state.volume+'% · Demo only.');
  }));
  one('#wheel-mute').addEventListener('click',() => {
    state.muted = !state.muted; sync(); say(state.muted ? 'Audio muted.' : 'Audio unmuted.');
  });
  function renderSettings() {
    const query = one('#settings-search').value.trim().toLowerCase();
    const target = one('#settings-results');
    target.replaceChildren();
    const matches = settings.filter(s => (s.name+' '+s.path).toLowerCase().includes(query));
    if (!matches.length) { target.textContent = 'No matches. Try display, sound or units.'; return; }
    matches.forEach(s => {
      const row = document.createElement('div');
      const label = document.createElement('span');
      label.textContent = s.name+' · '+s.path;
      const select = document.createElement('select');
      select.setAttribute('aria-label',s.name);
      s.values.forEach(v => { const option = document.createElement('option'); option.textContent = v; select.append(option); });
      select.value = values[s.name];
      select.addEventListener('change',() => { values[s.name] = select.value; say(s.name+' set to '+select.value+' in the simulation.'); });
      row.append(label,select); target.append(row);
    });
  }
  one('#settings-search').addEventListener('input',renderSettings);
  renderSettings(); sync();
})();
