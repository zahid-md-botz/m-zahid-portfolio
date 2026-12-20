/* =====================================================================
   AGENT SWARM CURSOR SYSTEM  (recreates the reference video)
   1. "Scanning page…" — black loader, colourful cursor agents fly in.
   2. Blueprint build — the page appears as a blue wireframe; dozens of
      cursor agents fly to every layer, select it (handles + label),
      switch tools (arrow / I-beam / crosshair) and "build" it for real.
      Bottom control bar: agents · layers · progress · Touring · speed ·
      sound · close. Touring auto-scrolls through the whole page.
   3. "Rebuilt by N agents in X s" — Replay.
   4. After the build, the swarm becomes your cursor: it trails your
      mouse, orbits it in a ring when you stop, outlines anything you
      hover, bursts on click and sways with the scroll.
   ===================================================================== */
(function () {
  const S = window.SITE || {};
  const CFG = Object.assign({ enabled: true, agentsDesktop: 30, agentsMobile: 14, once: false }, S.build || {});
  const html = document.documentElement;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = innerWidth < 760;
  const COLORS = ['#5ee7ff', '#ff7eb6', '#ffffff', '#7dd3fc', '#ffb38a', '#a78bfa', '#4ade80', '#fde047', '#ff5a6a', '#38bdf8', '#f0abfc', '#99f6e4', '#fca5a5', '#c4b5fd'];
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------------- DOM scaffolding ---------------- */
  const layer = document.createElement('div');
  layer.className = 'swarm-layer'; layer.setAttribute('aria-hidden', 'true');
  document.body.appendChild(layer);

  const rulers = document.createElement('div');
  rulers.className = 'bp-rulers'; rulers.setAttribute('aria-hidden', 'true');
  rulers.innerHTML = '<div class="bp-ruler-x"></div><div class="bp-ruler-y"></div><div class="bp-guide gx"></div><div class="bp-guide gy"></div>';
  document.body.appendChild(rulers);

  const bar = document.createElement('div');
  bar.className = 'agent-bar'; bar.setAttribute('role', 'status');
  bar.innerHTML = `
    <div class="ab-state ab-scan"><span class="ab-txt">Scanning page<span class="dots"></span></span><span class="ab-track"><i></i></span></div>
    <div class="ab-state ab-build"><span class="ab-faces"></span><span class="ab-txt"><b class="ab-agents">0</b> agents</span><span class="ab-txt ab-layers"><b class="ab-done">0</b> / <span class="ab-total">0</span> layers</span><span class="ab-track"><i class="ab-fill"></i></span></div>
    <div class="ab-state ab-fin"><span class="ab-txt">Rebuilt by <b class="ab-n">0</b> agents in <b class="ab-time">0s</b></span><span class="ab-track full"><i></i></span></div>
    <button class="ab-btn ab-tour is-on" type="button">Touring</button>
    <button class="ab-btn ab-skip" type="button">Skip</button>
    <button class="ab-btn ab-replay" type="button">Replay</button>
    <button class="ab-btn ab-speed" type="button">1x</button>
    <button class="ab-btn ab-icon ab-sound" type="button" aria-label="Sound"></button>
    <button class="ab-btn ab-icon ab-close" type="button" aria-label="Close">${window.ICONS ? window.ICONS.get('x') : '×'}</button>`;
  document.body.appendChild(bar);
  const $b = (s) => bar.querySelector(s);

  /* main cursor (desktop) */
  let cur = null;
  if (fine && !reduce) {
    cur = document.createElement('div');
    cur.className = 'cur-main';
    cur.innerHTML = '<svg viewBox="0 0 24 24"><path d="M3 2 L3 19.5 L7.8 15 L11.2 22.3 L14.6 20.8 L11.3 13.7 L18 13.7 Z"/></svg><span class="cur-tag">you</span>';
    layer.appendChild(cur);
    html.classList.add('has-swarm-cursor');
  }

  /* hover selection frame (follow mode) */
  const hoverSel = makeSel('#ff2a3d');
  hoverSel.classList.add('hover-sel');

  function makeSel(color) {
    const d = document.createElement('div');
    d.className = 'ag-sel'; d.style.setProperty('--c', color);
    d.innerHTML = '<i class="h tl"></i><i class="h tr"></i><i class="h bl"></i><i class="h br"></i><i class="h tm"></i><i class="h bm"></i><span class="ag-lbl"></span>';
    layer.appendChild(d);
    return d;
  }

  /* ---------------- sound ---------------- */
  let actx = null, soundOn = localStorage.getItem('zt-sound') !== 'off';
  function ensureAudio() { if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { actx = null; } } if (actx && actx.state === 'suspended') actx.resume(); }
  ['pointerdown', 'keydown', 'touchstart'].forEach((ev) => addEventListener(ev, ensureAudio, { once: true, passive: true }));
  let lastTick = 0;
  function tick(f, vol) {
    if (!soundOn || !actx || actx.state !== 'running') return;
    const now = actx.currentTime; if (now - lastTick < .035) return; lastTick = now;
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = 'triangle'; o.frequency.setValueAtTime(f || rand(1500, 2600), now);
    o.frequency.exponentialRampToValueAtTime((f || 2000) * .6, now + .05);
    g.gain.setValueAtTime(vol || .025, now); g.gain.exponentialRampToValueAtTime(.0001, now + .06);
    o.connect(g); g.connect(actx.destination); o.start(now); o.stop(now + .07);
  }
  function setSoundIcon() { $b('.ab-sound').innerHTML = window.ICONS ? window.ICONS.get(soundOn ? 'volume' : 'mute') : (soundOn ? '♪' : '×'); }
  setSoundIcon();

  /* ---------------- agents ---------------- */
  const agents = [];
  const ARROW = '<path d="M3 2 L3 19.5 L7.8 15 L11.2 22.3 L14.6 20.8 L11.3 13.7 L18 13.7 Z"/>';
  const IBEAM = '<path d="M8 3 C10 3 11 4 12 5 C13 4 14 3 16 3 M8 21 C10 21 11 20 12 19 C13 20 14 21 16 21 M12 5 V19 M9.5 12 H14.5"/>';
  const CROSS = '<path d="M12 2 V9 M12 15 V22 M2 12 H9 M15 12 H22"/><circle cx="12" cy="12" r="1.6"/>';
  function spawn(x, y) {
    const i = agents.length, c = COLORS[i % COLORS.length];
    const el = document.createElement('div');
    el.className = 'ag'; el.style.setProperty('--c', c);
    el.innerHTML = `<svg class="t-arrow" viewBox="0 0 24 24">${ARROW}</svg><svg class="t-ibeam" viewBox="0 0 24 24">${IBEAM}</svg><svg class="t-cross" viewBox="0 0 24 24">${CROSS}</svg>`;
    layer.appendChild(el);
    const a = {
      i, el, c, x, y, vx: rand(-200, 200), vy: rand(-200, 200), rot: 0,
      state: 'idle', task: null, workEnd: 0, tool: 'arrow',
      k: rand(.75, 1.25), maxV: rand(1500, 2300), phase: rand(0, Math.PI * 2),
      sel: makeSel(c), wx: rand(-1, 1), wy: rand(-1, 1)
    };
    agents.push(a);
    updateFaces();
    return a;
  }
  function setTool(a, t) { if (a.tool === t) return; a.tool = t; a.el.dataset.tool = t; }

  function updateFaces() {
    const f = $b('.ab-faces');
    f.innerHTML = agents.slice(0, 5).map((a) => `<i style="background:${a.c}"></i>`).join('');
    $b('.ab-agents').textContent = agents.length;
  }

  /* ---------------- layers ---------------- */
  const LEAF = ['h1', 'h2', 'h3', 'h4', 'p', 'blockquote', 'figcaption', '.btn', '.tag', '.chip', 'img', '.hero-bigword', '.mq-group', '.lg', '.svc-ic', '.lc-ic', '.lc-txt', '.lc-go', '.proj-go', '.proj-top', '.tl-year', '.tl-dot', '.stat-n', '.stat-l', '.hs-n', '.hs-l', '.skill', '.nav-links a', '.nav .logo', '.status-pill', '.eyebrow', '.browser', '.art', '.cl-ic', '.contact-list b', '.contact-list small', '.cform input', '.cform textarea', '.fchip', '.ten', '.ten-l', '.flame', '.cmp-handle', '.cmp-tag', '.photo-ring', '.photo-tag', '.avatar-host', '.voice-pick', '.sign', '.cta-circle', '.reel-card .play', '.foot-big', '.foot-social a', '.hr-scroll', '.mini-h', '.q', '.testi .av', '.cl-go', '.burger'].join(',');
  const BOX = ['.proj', '.svc', '.link-card', '.testi', '.tl-item', '.red-card', '.cform', '.compare', '.reel-card', '.proj-media', '.stat', '.hs', '.marquee', '.logo-marquee', '.caption-box', '.services', '.contact-list a', '.cl-static'].join(',');
  let layers = [], built = 0, rectFrame = -1, frameNo = 0;

  function collect() {
    const root = document.body;
    const out = [];
    const seen = new Set();
    root.querySelectorAll(BOX).forEach((el) => { if (ok(el)) { seen.add(el); out.push({ el, kind: 'box' }); } });
    root.querySelectorAll(LEAF).forEach((el) => {
      if (seen.has(el) || !ok(el)) return;
      const p = el.parentElement && el.parentElement.closest(LEAF);
      if (p && !p.matches('.burger')) return;              // never nest leaves
      seen.add(el); out.push({ el, kind: el.matches('img,.art,.avatar-host,.photo-ring,.browser,.flame,.cmp-handle') ? 'media' : 'leaf' });
    });
    out.forEach((l) => { l.top = l.el.getBoundingClientRect().top + scrollY; l.claimed = false; l.done = false; });
    out.sort((a, b) => a.top - b.top);
    return out;
    function ok(el) {
      if (el.closest('#loader,.mobile-menu,.mini-avatar,.toast,.swarm-layer,.agent-bar')) return false;
      const r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) return false;
      const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden') return false;
      return true;
    }
  }
  function refreshRects() {
    if (rectFrame === frameNo) return; rectFrame = frameNo;
    for (const l of layers) if (!l.done) l.r = l.el.getBoundingClientRect();
  }
  function inView(r) { return r.bottom > 40 && r.top < innerHeight - 30 && r.right > 0 && r.left < innerWidth; }
  function markBlueprint(on) {
    layers.forEach((l) => {
      l.el.classList.toggle('L', on);
      l.el.classList.toggle('L-' + l.kind, on);
      if (on) l.el.classList.remove('built', 'building');
    });
  }
  function buildLayer(l, instant) {
    if (l.done) return;
    l.done = true; built++;
    l.el.classList.remove('building');
    l.el.classList.add('built');
    if (!instant) l.el.classList.add('just-built');
    l.el.dispatchEvent(new CustomEvent('layer:built', { bubbles: true }));
    setTimeout(() => l.el.classList.remove('just-built'), 900);
  }

  function labelFor(el) {
    const tag = el.tagName.toLowerCase();
    const cls = (el.classList[0] && !/^L/.test(el.classList[0])) ? '.' + el.classList[0] : '';
    return tag + cls;
  }

  /* ---------------- state ---------------- */
  let mode = 'off';           // scan | build | done | follow | off
  let speed = 1, touring = true, tStart = 0, tourBusy = false, finishedAt = 0, lastProgress = 0;
  const mouse = { x: innerWidth / 2, y: innerHeight / 2, t: 0, inside: false, down: false };
  const hist = [];
  let hoverEl = null, scrollVel = 0;

  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    mouse.x = e.clientX; mouse.y = e.clientY; mouse.t = performance.now(); mouse.inside = true;
    if (cur) cur.style.transform = `translate3d(${mouse.x}px,${mouse.y}px,0)`;
  }, { passive: true });
  document.addEventListener('mouseleave', () => { mouse.inside = false; if (cur) cur.classList.add('out'); });
  document.addEventListener('mouseenter', () => { mouse.inside = true; if (cur) cur.classList.remove('out'); });
  addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') return;
    if (cur) cur.classList.add('down');
    if (mode === 'follow') { agents.forEach((a) => { const ang = Math.atan2(a.y - mouse.y, a.x - mouse.x) + rand(-.5, .5); const f = rand(500, 1100); a.vx += Math.cos(ang) * f; a.vy += Math.sin(ang) * f; }); tick(900, .04); }
  });
  addEventListener('pointerup', () => { if (cur) cur.classList.remove('down'); });
  const INTERACTIVE = 'a,button,[data-magnetic],[data-magnetic-soft],input,textarea,select,label,.compare,.cmp-handle';
  document.addEventListener('pointerover', (e) => {
    const t = e.target.closest && e.target.closest(INTERACTIVE);
    if (t && t.closest('.agent-bar,.swarm-layer')) { hoverEl = null; return; }
    hoverEl = t || null;
    if (cur) {
      cur.classList.toggle('hover', !!t);
      cur.classList.toggle('text', !!(t && t.matches('input,textarea,select')));
    }
  });

  /* user scroll interrupts touring */
  function userScrolled() { if (mode === 'build' && touring && !tourBusy) setTouring(false); }
  addEventListener('wheel', userScrolled, { passive: true });
  addEventListener('touchmove', userScrolled, { passive: true });
  addEventListener('keydown', (e) => {
    if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' ', 'Home', 'End'].includes(e.key)) userScrolled();
    if (e.key === 'Escape' && (mode === 'build' || mode === 'scan')) skip();
  });

  function setTouring(v) { touring = v; const b = $b('.ab-tour'); b.classList.toggle('is-on', v); b.textContent = v ? 'Touring' : 'Tour'; }
  $b('.ab-tour').addEventListener('click', () => setTouring(!touring));
  $b('.ab-speed').addEventListener('click', () => { speed = speed === 1 ? 2 : speed === 2 ? 4 : 1; $b('.ab-speed').textContent = speed + 'x'; });
  $b('.ab-sound').addEventListener('click', () => { soundOn = !soundOn; localStorage.setItem('zt-sound', soundOn ? 'on' : 'off'); setSoundIcon(); ensureAudio(); tick(2200, .04); });
  $b('.ab-close').addEventListener('click', () => { if (mode === 'build' || mode === 'scan') skip(); hideBar(); });
  $b('.ab-skip').addEventListener('click', skip);
  $b('.ab-replay').addEventListener('click', replay);

  function showBar(state) { bar.dataset.state = state; bar.classList.add('show'); html.classList.add('bar-open'); }
  function hideBar() { bar.classList.remove('show'); html.classList.remove('bar-open'); }

  const scroller = () => window.__lenis;
  function scrollToY(y, dur, cb) {
    const l = scroller();
    tourBusy = true;
    const done = () => { tourBusy = false; cb && cb(); };
    if (l) l.scrollTo(y, { duration: dur, easing: (t) => 1 - Math.pow(1 - t, 3), onComplete: done, force: true });
    else { window.scrollTo({ top: y, behavior: 'smooth' }); setTimeout(done, dur * 1000 + 50); }
  }
  function lockScroll(v) { const l = scroller(); if (l) { v ? l.stop() : l.start(); } html.classList.toggle('scroll-locked', v); }

  /* ---------------- run ---------------- */
  function start() {
    history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
    mode = 'scan';
    html.classList.add('bp-mode', 'swarm-running');
    layers = collect(); built = 0;
    markBlueprint(true);
    $b('.ab-total').textContent = layers.length;
    showBar('scan');
    lockScroll(true);
    const n0 = small ? 6 : 10;
    const cx = innerWidth / 2;
    for (let i = 0; i < n0; i++) {
      const side = i % 2 ? 1 : -1;
      spawn(cx + side * innerWidth * .55 + rand(-40, 40), innerHeight * rand(.3, .7));
    }
    const scanTime = 1500;
    setTimeout(() => {
      if (mode !== 'scan') return;
      document.getElementById('loader') && document.getElementById('loader').classList.add('hide');
      mode = 'build'; tStart = performance.now(); lastProgress = tStart;
      showBar('build'); lockScroll(false); setTouring(true);
      dispatchEvent(new CustomEvent('swarm:build'));
    }, scanTime);
  }

  function skip() {
    if (mode !== 'build' && mode !== 'scan') return;
    document.getElementById('loader') && document.getElementById('loader').classList.add('hide');
    lockScroll(false);
    if (!tStart) tStart = performance.now();
    const rest = layers.filter((l) => !l.done);
    rest.forEach((l, i) => setTimeout(() => buildLayer(l, i > 80), Math.min(i * 4, 500)));
    setTimeout(finish, Math.min(rest.length * 4, 500) + 60);
    mode = 'build';
  }

  function finish() {
    if (mode === 'done' || mode === 'follow') return;
    mode = 'done'; finishedAt = performance.now();
    agents.forEach((a) => { a.state = 'idle'; a.task = null; a.sel.classList.remove('on'); setTool(a, 'arrow'); });
    $b('.ab-n').textContent = agents.length;
    $b('.ab-time').textContent = ((finishedAt - tStart) / 1000).toFixed(1) + 's';
    showBar('fin');
    html.classList.remove('bp-mode');
    setTimeout(() => {
      layers.forEach((l) => l.el.classList.remove('L', 'L-' + l.kind, 'built', 'building'));
      html.classList.remove('swarm-running');
      dispatchEvent(new CustomEvent('swarm:done'));
    }, 900);
    if (scrollY > innerHeight * .5) scrollToY(0, 2.2);
    try { localStorage.setItem('zt-built', '1'); } catch (e) { /* ignore */ }
    tick(1200, .05); setTimeout(() => tick(1800, .05), 90);
    setTimeout(() => { mode = 'follow'; if (!fine) dismissAgents(); else lightenTrail(); }, 900);
    setTimeout(hideBar, 7000);
  }

  function dismissAgents() {
    agents.forEach((a) => { a.state = 'leave'; a.el.classList.add('leaving'); });
    setTimeout(() => { agents.forEach((a) => { a.el.remove(); a.sel.remove(); }); agents.length = 0; }, 1200);
  }

  /* Light trail: at most 3 small, faint agents following the cursor.
     Zahid's call (2026-12-20): keep the effect, but light — the old
     16–30 agent rainbow ring covered buttons and text. */
  function lightenTrail() {
    while (agents.length > 3) { const a = agents.pop(); a.el.remove(); a.sel.remove(); }
    agents.forEach((a) => { a.el.classList.add('ag-lite'); a.state = 'idle'; a.task = null; a.sel.classList.remove('on'); });
    if (!agents.length && fine && !reduce) {
      for (let i = 0; i < 3; i++) { const a = spawn(mouse.x + rand(-30, 30), mouse.y + rand(-10, 30)); a.el.classList.add('ag-lite'); }
    }
    updateFaces();
  }

  function replay() {
    if (mode === 'build' || mode === 'scan') return;
    hideBar();
    if (!agents.length) { /* re-spawn handled by start */ }
    scrollToY(0, .8, () => {
      mode = 'scan';
      html.classList.add('bp-mode', 'swarm-running');
      layers = collect(); built = 0; markBlueprint(true);
      $b('.ab-total').textContent = layers.length; $b('.ab-done').textContent = 0;
      showBar('build'); setTouring(true);
      if (!agents.length) { for (let i = 0; i < (small ? 6 : 10); i++) spawn(rand(0, innerWidth), innerHeight + 40); }
      mode = 'build'; tStart = performance.now(); lastProgress = tStart;
    });
  }

  /* ---------------- task assignment ---------------- */
  function pickLayer(a) {
    refreshRects();
    let best = null, bs = Infinity;
    for (const l of layers) {
      if (l.done || l.claimed || !l.r || !inView(l.r)) continue;
      const tx = clamp(a.x, l.r.left, l.r.right), ty = clamp(a.y, l.r.top, l.r.bottom);
      const d = Math.hypot(tx - a.x, ty - a.y) + l.r.top * .9 + (l.kind === 'box' ? -120 : 0);
      if (d < bs) { bs = d; best = l; }
    }
    return best;
  }
  function anchorFor(a, l) {
    const r = l.el.getBoundingClientRect();
    if (l.kind === 'leaf') return { x: r.left + Math.min(r.width * .08, 30), y: r.top + r.height * .55, r };
    if (l.kind === 'media') return { x: r.left + r.width * .5, y: r.top + r.height * .5, r };
    return { x: r.right - 6, y: r.top + 6, r };
  }

  /* ---------------- physics ---------------- */
  let last = performance.now();
  function loop(now) {
    frameNo++;
    const rawDt = Math.min(.1, (now - last) / 1000) * (mode === 'build' ? speed : 1); last = now;
    const steps = Math.min(6, Math.max(1, Math.ceil(rawDt / .017)));
    const dt = rawDt / steps;
    const t = now / 1000;
    const lenis = scroller();
    if (lenis) scrollVel = scrollVel * .85 + (lenis.velocity || 0) * .15;

    // spawn more agents during the build
    const maxN = small ? CFG.agentsMobile : CFG.agentsDesktop;
    if ((mode === 'build' || mode === 'scan') && agents.length < maxN && frameNo % 6 === 0) {
      spawn(Math.random() < .5 ? -20 : innerWidth + 20, rand(innerHeight * .2, innerHeight * .9));
    }

    if (mode === 'build') stepBuild(now);

    // targets
    const idleMs = now - mouse.t;
    hist.unshift({ x: mouse.x, y: mouse.y }); if (hist.length > 90) hist.pop();
    const n = agents.length;
    let hr = null;
    if (mode === 'follow' && hoverEl && fine) { hr = hoverEl.getBoundingClientRect(); if (hr.width > innerWidth * .9 || hr.height > innerHeight * .9) hr = null; }
    showHoverSel(hr);

    for (const a of agents) {
      let tx, ty, stiff = 60 * a.k, damp = 10;
      if (a.state === 'leave') { tx = a.x + (a.x < innerWidth / 2 ? -400 : 400); ty = a.y - 300; }
      else if (mode === 'scan') {
        const side = a.i % 2 ? 1 : -1;
        const cx = innerWidth / 2 + side * Math.min(170, innerWidth * .22), cy = innerHeight * .5;
        const ang = t * 2.4 * side + a.i * 1.7;
        tx = cx + Math.cos(ang) * (26 + (a.i % 4) * 9); ty = cy + Math.sin(ang * 1.3) * (22 + (a.i % 3) * 10);
        stiff = 40;
      } else if (mode === 'build') {
        if (a.state === 'fly' || a.state === 'work') {
          const an = anchorFor(a, a.task);
          tx = an.x + (a.state === 'work' && a.task.kind === 'leaf' ? Math.min(an.r.width - 20, (1 - (a.workEnd - now) / a.workDur) * an.r.width * .9) : 0);
          ty = an.y + (a.state === 'work' ? Math.sin(t * 9 + a.phase) * 2 : 0);
          stiff = a.state === 'work' ? 140 : 90 * a.k; damp = a.state === 'work' ? 18 : 12;
        } else {
          // wander in a loose flock while waiting
          const cx = innerWidth * (.5 + .32 * Math.sin(t * .4 + a.i)), cy = innerHeight * (.55 + .25 * Math.cos(t * .5 + a.i * 1.3));
          tx = cx + a.wx * 60; ty = cy + a.wy * 60; stiff = 18;
        }
      } else if (mode === 'done' || mode === 'follow') {
        if (hr) {
          // outline the hovered element
          const per = 2 * (hr.width + hr.height) + 32;
          let d = ((a.i / n) * per + t * 60) % per;
          const L = hr.left - 8, T = hr.top - 8, W = hr.width + 16, H = hr.height + 16;
          if (d < W) { tx = L + d; ty = T; } else if ((d -= W) < H) { tx = L + W; ty = T + d; } else if ((d -= H) < W) { tx = L + W - d; ty = T + H; } else { d -= W; tx = L; ty = T + H - Math.min(d, H); }
          stiff = 90; damp = 13;
        } else if (idleMs > 650 || !mouse.inside) {
          // ring orbit (as at the end of the video)
          const ang = (a.i / n) * Math.PI * 2 + t * .7;
          const rad = 62 + Math.sin(t * 2 + a.i) * 5 + (n > 20 ? 8 : 0);
          tx = mouse.x + Math.cos(ang) * rad; ty = mouse.y + Math.sin(ang) * rad;
          stiff = 30 * a.k; damp = 8;
        } else {
          // comet trail behind the cursor
          const h = hist[Math.min(hist.length - 1, 3 + a.i * 2)] || mouse;
          const off = ((a.i % 5) - 2) * 9;
          tx = h.x + off + Math.sin(t * 3 + a.phase) * 6 + 14; ty = h.y + Math.cos(t * 2.6 + a.phase) * 6 + 18 + (a.i % 3) * 4;
          stiff = 70 * a.k; damp = 11;
        }
      }
      for (let st = 0; st < steps; st++) {
      // spring
      const ax = (tx - a.x) * stiff - a.vx * damp, ay = (ty - a.y) * stiff - a.vy * damp;
      a.vx += ax * dt; a.vy += ay * dt;
      // scroll sway
      if (mode === 'follow' || mode === 'done' || (mode === 'build' && a.state === 'idle')) a.vy -= scrollVel * 26 * dt * 60 * .02;
      // separation
      for (const b of agents) {
        if (b === a) continue;
        const dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
        if (d2 < 260 && d2 > .01) { const f = (260 - d2) * .9; a.vx += dx * f * dt; a.vy += dy * f * dt; }
      }
      const sp = Math.hypot(a.vx, a.vy), mx = a.maxV * (mode === 'build' ? 1 : 1.25);
      if (sp > mx) { a.vx *= mx / sp; a.vy *= mx / sp; }
      a.x += a.vx * dt; a.y += a.vy * dt;
      }
      a.rot += (clamp(a.vx * .012, -22, 22) - a.rot) * .15;
      a.el.style.transform = `translate3d(${a.x}px,${a.y}px,0) rotate(${a.rot}deg)`;
    }
    requestAnimationFrame(loop);
  }

  function stepBuild(now) {
    let working = 0;
    for (const a of agents) {
      if (a.state === 'idle') {
        const l = pickLayer(a);
        if (l) { l.claimed = true; a.task = l; a.state = 'fly'; setTool(a, 'arrow'); }
      }
      if (a.state === 'fly') {
        const an = anchorFor(a, a.task);
        if (!inView(an.r) && !a.task.done) { a.task.claimed = false; a.state = 'idle'; a.task = null; continue; }
        if (Math.hypot(an.x - a.x, an.y - a.y) < 14) {
          a.state = 'work';
          a.workDur = (a.task.kind === 'leaf' ? rand(160, 340) : rand(120, 260)) / speed;
          a.workEnd = now + a.workDur;
          setTool(a, a.task.kind === 'leaf' ? 'ibeam' : a.task.kind === 'media' ? 'cross' : 'arrow');
          a.task.el.classList.add('building');
          a.sel.querySelector('.ag-lbl').textContent = labelFor(a.task.el);
          a.sel.classList.add('on');
          tick();
        }
      }
      if (a.state === 'work') {
        working++;
        const r = a.task.el.getBoundingClientRect();
        a.sel.style.transform = `translate3d(${r.left}px,${r.top}px,0)`;
        a.sel.style.width = r.width + 'px'; a.sel.style.height = r.height + 'px';
        if (now >= a.workEnd) {
          buildLayer(a.task); a.sel.classList.remove('on');
          a.state = 'idle'; a.task = null; lastProgress = now; setTool(a, 'arrow');
        }
      }
    }
    $b('.ab-done').textContent = built;
    $b('.ab-fill').style.transform = `scaleX(${layers.length ? built / layers.length : 1})`;

    // Touring: scroll on when the visible part is finished
    refreshRects();
    let pendingInView = 0, freeInView = 0;
    for (const l of layers) if (!l.done && l.r && inView(l.r)) { pendingInView++; if (!l.claimed) freeInView++; }
    const maxY = document.documentElement.scrollHeight - innerHeight;
    if (built >= layers.length) { finish(); return; }
    if (touring && !tourBusy && (pendingInView === 0 || (freeInView === 0 && pendingInView <= 4))) {
      if (scrollY >= maxY - 4) {
        if (pendingInView) return;
        // whatever is left is off-screen (above) — finish it instantly
        layers.filter((l) => !l.done).forEach((l) => buildLayer(l, true)); finish();
      } else scrollToY(Math.min(maxY, scrollY + innerHeight * .7), .75 / Math.sqrt(speed));
    }
    // safety: if nothing progressed for a while (e.g. user parked mid-page) keep going quietly
    if (!touring && pendingInView === 0 && now - lastProgress > 12000) { layers.filter((l) => !l.done).forEach((l) => buildLayer(l, true)); finish(); }
  }

  function showHoverSel(r) {
    if (!r || !hoverEl || !hoverEl.matches('[data-magnetic-soft],.btn,.compare')) { hoverSel.classList.remove('on'); return; }
    hoverSel.style.transform = `translate3d(${r.left}px,${r.top}px,0)`;
    hoverSel.style.width = r.width + 'px'; hoverSel.style.height = r.height + 'px';
    hoverSel.querySelector('.ag-lbl').textContent = labelFor(hoverEl) + ' · ' + Math.round(r.width) + '×' + Math.round(r.height);
    hoverSel.classList.add('on');
  }

  /* ---------------- boot ---------------- */
  function boot() {
    requestAnimationFrame(loop);
    let seen = false; try { seen = localStorage.getItem('zt-built') === '1'; } catch (e) { /* ignore */ }
    const run = CFG.enabled && !reduce && !(CFG.once && seen) && !/[?&]nobuild/.test(location.search);
    if (run) start();
    else {
      document.getElementById('loader') && document.getElementById('loader').classList.add('hide');
      mode = 'follow';
      lightenTrail();
      dispatchEvent(new CustomEvent('swarm:skipped'));
    }
  }
  window.SWARM = { boot, skip, replay, get mode() { return mode; }, debug() { refreshRects(); const st = {}; agents.forEach((a) => st[a.state] = (st[a.state] || 0) + 1); const iv = layers.filter((l) => !l.done && l.r && inView(l.r)); return { built, total: layers.length, st, inView: iv.length, free: iv.filter((l) => !l.claimed).length, tourBusy, touring, fps: frameNo }; } };
})();
