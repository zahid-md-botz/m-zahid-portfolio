/* Cinematic loader (10-12s) + hanging ID card + music player */
(function () {
  const $ = (s) => document.querySelector(s), S = window.SITE || {};
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* ---------- LOADER ---------- */
  const L = document.createElement('div'); L.id = 'zl';
  L.innerHTML = '<canvas></canvas><div class="zl-box"><div class="zl-txt">Loading</div><div class="zl-pct"><b>0</b><i>%</i></div><div class="zl-bar"><span></span></div></div><button class="zl-skip" type="button">Skip</button>';
  document.body.appendChild(L); document.documentElement.classList.add('zl-lock');
  const cv = L.querySelector('canvas'), g = cv.getContext('2d'); let W, H, D = Math.min(2, devicePixelRatio || 1);
  const size = () => { W = cv.width = innerWidth * D; H = cv.height = innerHeight * D; }; size(); addEventListener('resize', size);
  const N = innerWidth < 700 ? 4 : 6, cur = Array.from({ length: N }, (_, i) => ({ x: Math.random() * W, y: Math.random() * H, tx: 0, ty: 0, c: ['#ff2a3d', '#4da3ff', '#ffd23f', '#3ddc97', '#c084fc', '#ff8a3c'][i % 6], tr: [] }));
  const pick = (a) => { a.tx = (.1 + Math.random() * .8) * W; a.ty = (.12 + Math.random() * .76) * H; };
  cur.forEach(pick); let tmr = 0;
  const DUR = reduce ? 3000 : 11000; let t0 = performance.now(), done = false;
  const ease = (x) => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
  function frame(now) {
    if (done) return; const p = Math.min(1, (now - t0) / DUR), v = Math.round(ease(p) * 100);
    L.querySelector('.zl-pct b').textContent = v; L.querySelector('.zl-bar span').style.transform = `scaleX(${ease(p)})`;
    g.clearRect(0, 0, W, H); tmr += 16; if (tmr > 1400) { tmr = 0; cur.forEach((a) => { if (Math.random() > .4) pick(a); }); }
    cur.forEach((a) => {
      a.x += (a.tx - a.x) * .035; a.y += (a.ty - a.y) * .035; a.tr.push([a.x, a.y]); if (a.tr.length > 18) a.tr.shift();
      g.strokeStyle = a.c; g.globalAlpha = .25; g.lineWidth = 2 * D; g.beginPath(); a.tr.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke();
      g.globalAlpha = .9; g.fillStyle = a.c; g.save(); g.translate(a.x, a.y); g.scale(D * 1.1, D * 1.1);
      g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 17); g.lineTo(4.5, 13); g.lineTo(8, 20); g.lineTo(11, 18.5); g.lineTo(7.5, 12); g.lineTo(13, 12); g.closePath(); g.fill(); g.restore();
    });
    if (p >= 1) return finish(); requestAnimationFrame(frame);
  }
  function finish() { if (done) return; done = true; L.classList.add('out'); document.documentElement.classList.remove('zl-lock'); setTimeout(() => L.remove(), 900); dispatchEvent(new CustomEvent('zl:done')); }
  L.querySelector('.zl-skip').onclick = finish; addEventListener('keydown', (e) => { if (e.key === 'Escape') finish(); });
  requestAnimationFrame(frame);

  /* ---------- HANGING ID CARD ---------- */
  const hero = $('#home'), ph = $('#heroPhoto');
  if (hero && ph) {
    ph.classList.add('has-card');
    const c = document.createElement('div'); c.className = 'zlan';
    c.innerHTML = `<div class="zl-sw"><div class="zl-strap"><span>ZAHID TECHX • ZAHID TECHX • ZAHID TECHX • ZAHID TECHX</span></div><div class="zl-clip"></div>
<div class="zl-card" role="button" tabindex="0" aria-label="Hanging ID card. Tap to flip; drag to swing" aria-pressed="false"><div class="zl-card-inner"><div class="zl-face zl-front"><div class="zl-hole"></div><img src="assets/img/profile.webp" alt="Muhammad Zahid, Zahid Developer, AI Developer and AI Engineer at Zahid TechX — colorful portrait"/><div class="zl-dev">AI DEVELOPER</div><div class="zl-nm">${(S.name || '').toUpperCase()}</div><div class="zl-br mono">${S.brand} · ${S.brand2}</div></div><div class="zl-face zl-back"><div class="zl-hole"></div><img src="assets/img/og-image.jpg" alt="Muhammad Zahid, Zahid Developer, AI Developer and AI Engineer at Zahid TechX — black and white portrait"/><div class="zl-dev">AI ENGINEER</div><div class="zl-nm">${(S.name || '').toUpperCase()}</div><div class="zl-br mono">ZAHID TECHX · BUILDING WHAT'S NEXT</div></div></div></div></div>`;
    hero.appendChild(c);
    const sw = c.firstElementChild, card = c.querySelector('.zl-card'); let a = .5, w = 0, drag = false, moved = false, startX = 0, startY = 0, startA = 0, pid = null, flipped = false, clickTarget = null;
    const setFlip = (value) => { flipped = value; card.classList.toggle('is-flipped', flipped); card.setAttribute('aria-pressed', String(flipped)); };
    sw.addEventListener('pointerdown', (e) => { if (e.button !== undefined && e.button !== 0) return; drag = true; moved = false; pid = e.pointerId; clickTarget = e.target.closest('.zl-card'); startX = e.clientX; startY = e.clientY; startA = a; sw.setPointerCapture(pid); e.preventDefault(); });
    sw.addEventListener('pointermove', (e) => { if (!drag || e.pointerId !== pid) return; const dx = e.clientX - startX, dy = e.clientY - startY; if (Math.abs(dx) + Math.abs(dy) > 8) moved = true; if (moved) { a = Math.max(-1.25, Math.min(1.25, startA + dx / 170 - dy / 110)); w = 0; } });
    const release = (e) => { if (!drag || (e && e.pointerId !== pid)) return; drag = false; pid = null; if (!moved && clickTarget) setFlip(!flipped); clickTarget = null; };
    sw.addEventListener('pointerup', release); sw.addEventListener('pointercancel', release);
    card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setFlip(!flipped); } });
    addEventListener('zl:done', () => { a = .9; });
    let lt = performance.now(); (function loop(n) { const dt = Math.min(.04, (n - lt) / 1000); lt = n;
      if (!drag) { w += (-26 * Math.sin(a) - 2.5 * w) * dt; a += w * dt; }
      sw.style.transform = `rotate(${a}rad)`; requestAnimationFrame(loop); })(lt);
  }

  /* ---------- COOKIE PREFERENCE ---------- */
  const cookieBanner = $('#cookieBanner');
  if (cookieBanner) {
    let choice = null;
    try { choice = localStorage.getItem('zahid-cookie-choice'); } catch (_) {}
    if (!choice) cookieBanner.hidden = false;
    cookieBanner.addEventListener('click', (e) => {
      const button = e.target.closest('[data-cookie-choice]'); if (!button) return;
      try { localStorage.setItem('zahid-cookie-choice', button.dataset.cookieChoice); } catch (_) {}
      cookieBanner.hidden = true;
    });
  }

  /* ---------- MUSIC PLAYER ---------- */
  const list = (S.music || []).filter((m) => m.src), au = new Audio(); au.preload = 'metadata';
  if (!$('#player')) return; let i = 0;
  const fmt = (s) => isFinite(s) ? Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0') : '0:00';
  const ul = $('#plList'), btn = $('#plPlay'), seek = $('#plSeek');
  ul.innerHTML = list.map((m, k) => `<li data-k="${k}"><span>${k + 1}</span><div><b>${m.title}</b><small>${m.artist || ''}</small></div></li>`).join('');
  function load(k, play) { i = (k + list.length) % list.length; const m = list[i]; au.src = m.src; $('#plTitle').textContent = m.title; $('#plArtist').textContent = m.artist || '';
    ul.querySelectorAll('li').forEach((li, j) => li.classList.toggle('on', j === i)); if (play) au.play().catch(() => {}); }
  if (!list.length) { $('#plTitle').textContent = 'Add music in config.js'; return; } load(0);
  btn.onclick = () => au.paused ? au.play().catch(() => {}) : au.pause();
  $('#plNext').onclick = () => load(i + 1, true); $('#plPrev').onclick = () => load(i - 1, true);
  ul.onclick = (e) => { const li = e.target.closest('li'); if (li) load(+li.dataset.k, true); };
  au.onplay = au.onpause = () => { btn.textContent = au.paused ? '▶' : '❚❚'; $('#player').classList.toggle('playing', !au.paused); };
  au.onended = () => load(i + 1, true); au.onloadedmetadata = () => $('#plDur').textContent = fmt(au.duration);
  au.ontimeupdate = () => { $('#plCur').textContent = fmt(au.currentTime); if (au.duration) seek.value = au.currentTime / au.duration * 100; };
  seek.oninput = () => { if (au.duration) au.currentTime = seek.value / 100 * au.duration; };
  $('#plVol').oninput = (e) => au.volume = +e.target.value; au.volume = .8;
})();
