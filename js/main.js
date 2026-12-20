/* =====================================================================
   MAIN — smooth scroll, scroll effects, interactions, avatar wiring
   ===================================================================== */
(function () {
  const S = window.SITE;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const html = document.documentElement;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGSAP = !!window.gsap;
  const toast = (m) => window.AVATAR && window.AVATAR.toast(m);

  /* ---------------- smooth scroll (Lenis + GSAP ticker) ---------------- */
  let lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new window.Lenis({ lerp: .1, smoothWheel: true, wheelMultiplier: 1 });
    window.__lenis = lenis;
    if (hasGSAP) {
      gsap.registerPlugin(ScrollTrigger);
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf);
    }
  } else if (hasGSAP) gsap.registerPlugin(ScrollTrigger);

  function goTo(target) {
    const el = typeof target === 'string' ? $(target) : target;
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: -60, duration: 1.4 });
    else el.scrollIntoView({ behavior: 'smooth' });
  }
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href'); if (id.length < 2) return;
    const el = $(id); if (!el) return;
    e.preventDefault(); closeMenu(); goTo(id === '#home' ? document.body : el);
  }));

  /* ---------------- nav ---------------- */
  const nav = $('#nav'), prog = $('#scroll-progress');
  let lastY = 0;
  function onScroll() {
    const y = window.scrollY, max = document.documentElement.scrollHeight - innerHeight;
    nav.classList.toggle('scrolled', y > 40);
    nav.classList.toggle('hidden', y > 400 && y > lastY + 2 && !html.classList.contains('swarm-running') && !$('#mobileMenu').classList.contains('open'));
    if (y < lastY - 2) nav.classList.remove('hidden');
    lastY = y;
    prog.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const sections = $$('main section[id]');
  const navLinks = $$('.nav-links a');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((ents) => ents.forEach((en) => {
      if (en.isIntersecting) navLinks.forEach((l) => l.classList.toggle('active', l.getAttribute('href') === '#' + en.target.id));
    }), { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => io.observe(s));
  }

  /* mobile menu */
  const burger = $('#burger'), menu = $('#mobileMenu');
  function closeMenu() { menu.classList.remove('open'); burger.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); menu.setAttribute('aria-hidden', 'true'); }
  burger.addEventListener('click', () => {
    const o = !menu.classList.contains('open');
    menu.classList.toggle('open', o); burger.classList.toggle('open', o);
    burger.setAttribute('aria-expanded', String(o)); menu.setAttribute('aria-hidden', String(!o));
  });
  $$('a', menu).forEach((a) => a.addEventListener('click', closeMenu));

  /* ---------------- "visible and built" helper ---------------- */
  function whenShown(el, fn) {
    let fired = false;
    const ready = () => !el.closest('.L:not(.built)') && !el.matches('.L:not(.built)');
    const io = new IntersectionObserver((ents) => {
      if (!ents[0].isIntersecting || fired) return;
      if (ready()) { fired = true; io.disconnect(); fn(); }
      else {
        const h = () => { if (!fired && ready()) { fired = true; io.disconnect(); document.removeEventListener('layer:built', h); fn(); } };
        document.addEventListener('layer:built', h);
        addEventListener('swarm:done', h, { once: true });
      }
    }, { threshold: .25 });
    io.observe(el);
  }

  /* counters */
  $$('[data-count]:not(.ten)').forEach((el) => whenShown(el, () => {
    const end = +el.dataset.count, suf = el.dataset.suffix || '';
    if (reduce || !hasGSAP) { el.textContent = end + suf; return; }
    const o = { v: 0 };
    gsap.to(o, { v: end, duration: 1.8, ease: 'power3.out', onUpdate: () => { el.textContent = Math.round(o.v) + suf; } });
  }));
  /* skill bars */
  $$('.skill').forEach((el) => whenShown(el, () => el.classList.add('on')));

  /* ---------------- GSAP scroll effects ---------------- */
  if (hasGSAP && !reduce) {
    gsap.to('.hero-bigword span', { yPercent: 28, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero-photo', { y: 90, scale: .94, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero-left', { y: -60, opacity: .2, ease: 'none', scrollTrigger: { trigger: '.hero', start: '30% top', end: 'bottom top', scrub: true } });
    gsap.fromTo('.foot-big', { xPercent: -8 }, { xPercent: 0, ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: true } });
    gsap.to('.tl-line i', { '--tl': '100%', ease: 'none', scrollTrigger: { trigger: '.timeline', start: 'top 70%', end: 'bottom 60%', scrub: true } });
    $$('.h-xl, .h-xxl').forEach((h) => gsap.fromTo(h, { letterSpacing: '.04em' }, { letterSpacing: '.005em', ease: 'none', scrollTrigger: { trigger: h, start: 'top 95%', end: 'top 40%', scrub: true } }));
    // marquee speeds up with scroll velocity
    if (lenis) {
      const tracks = $$('.marquee-track, .logo-track');
      lenis.on('scroll', (e) => { const v = Math.min(4, 1 + Math.abs(e.velocity) / 12); tracks.forEach((t) => t.getAnimations().forEach((a) => (a.playbackRate = v))); });
    }
  } else $$('.tl-line i').forEach((i) => i.style.setProperty('--tl', '100%'));

  /* reveal fallback when the build intro is skipped */
  function plainReveal() {
    const items = $$('.sec-head, .proj, .svc, .link-card, .stat, .testi, .tl-item, .about-main, .about-side, .avatar-stage, .avatar-copy, .compare, .rr-copy, .contact-left, .contact-list, .reel-card, .cform');
    items.forEach((el) => el.classList.add('rv'));
    const io = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { threshold: .12 });
    items.forEach((el) => io.observe(el));
    if (hasGSAP) gsap.from('.hero-name .line, .hello, .hero-role, .hero-text, .hero-cta, .hero-photo, .hero-right', { y: 60, opacity: 0, duration: 1.2, ease: 'power4.out', stagger: .08, delay: .2 });
  }
  addEventListener('swarm:skipped', () => { if (!reduce) plainReveal(); });

  /* ---------------- pointer effects ---------------- */
  if (fine && !reduce) {
    // magnetic buttons
    $$('[data-magnetic]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * .28, y = (e.clientY - r.top - r.height / 2) * .38;
        el.style.transform = `translate(${x}px, ${y}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transition = 'transform .6s cubic-bezier(.22,1,.36,1)'; el.style.transform = ''; setTimeout(() => (el.style.transition = ''), 600); });
    });
    // spotlight + tilt on cards
    $$('.proj, .svc').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', (e.clientX - r.left) + 'px'); el.style.setProperty('--my', (e.clientY - r.top) + 'px');
        if (el.classList.contains('proj')) {
          const rx = ((e.clientY - r.top) / r.height - .5) * -5, ry = ((e.clientX - r.left) / r.width - .5) * 6;
          el.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
        }
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
    // hero photo 3D tilt
    const hp = $('#heroPhoto img');
    addEventListener('pointermove', (e) => {
      if (window.scrollY > innerHeight) return;
      const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
      hp.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 8}deg)`;
    }, { passive: true });
  }

  /* ---------------- before / after slider ---------------- */
  const cmp = $('#compare');
  if (cmp) {
    const handle = $('.cmp-handle', cmp);
    let drag = false;
    const set = (p) => { p = Math.max(2, Math.min(98, p)); cmp.style.setProperty('--pos', p + '%'); handle.setAttribute('aria-valuenow', Math.round(p)); };
    const fromEvent = (e) => { const r = cmp.getBoundingClientRect(); set(((e.clientX - r.left) / r.width) * 100); };
    cmp.addEventListener('pointerdown', (e) => { drag = true; cmp.setPointerCapture(e.pointerId); fromEvent(e); });
    cmp.addEventListener('pointermove', (e) => { if (drag || (fine && e.pointerType === 'mouse')) fromEvent(e); });
    cmp.addEventListener('pointerup', () => { drag = false; });
    cmp.addEventListener('pointerleave', () => { if (fine) { cmp.style.transition = ''; } });
    handle.addEventListener('keydown', (e) => { const v = +handle.getAttribute('aria-valuenow'); if (e.key === 'ArrowLeft') set(v - 4); if (e.key === 'ArrowRight') set(v + 4); });
    if (hasGSAP && !reduce) { const o = { p: 18 }; whenShown(cmp, () => gsap.fromTo(o, { p: 15 }, { p: 62, duration: 1.8, ease: 'power3.inOut', onUpdate: () => set(o.p) })); }
  }

  /* ---------------- background canvas (particles) ---------------- */
  (function bg() {
    const c = $('#bg-canvas'); if (!c || reduce) return;
    const ctx = c.getContext('2d');
    let w, h, dpr, pts = [], mx = -999, my = -999, run = true;
    const N = innerWidth < 760 ? 34 : 70;
    function size() { dpr = Math.min(2, devicePixelRatio || 1); w = c.width = innerWidth * dpr; h = c.height = innerHeight * dpr; }
    size(); addEventListener('resize', size);
    for (let i = 0; i < N; i++) pts.push({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25, r: Math.random() * 1.6 + .4, red: Math.random() < .35 });
    addEventListener('pointermove', (e) => { mx = e.clientX * dpr; my = e.clientY * dpr; }, { passive: true });
    document.addEventListener('visibilitychange', () => { run = !document.hidden; if (run) requestAnimationFrame(draw); });
    let sy = 0;
    function draw() {
      if (!run) return;
      ctx.clearRect(0, 0, w, h);
      const dy = (window.scrollY - sy) * dpr * .15; sy = window.scrollY;
      for (const p of pts) {
        p.x += p.vx * dpr; p.y += p.vy * dpr - dy;
        if (p.x < 0) p.x = w; if (p.x > w) p.x = 0; if (p.y < 0) p.y = h; if (p.y > h) p.y = 0;
        const d = Math.hypot(p.x - mx, p.y - my);
        if (d < 160 * dpr) { p.x += (p.x - mx) / d * .6; p.y += (p.y - my) / d * .6; }
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * dpr, 0, 6.283);
        ctx.fillStyle = p.red ? 'rgba(255,42,61,.55)' : 'rgba(255,255,255,.28)'; ctx.fill();
      }
      for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
        const a = pts[i], b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 120 * dpr) { ctx.strokeStyle = `rgba(255,60,80,${(1 - d / (120 * dpr)) * .12})`; ctx.lineWidth = dpr * .6; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  })();

  /* ---------------- reel card canvas ---------------- */
  (function reel() {
    const c = $('#reelCanvas'); if (!c) return;
    const ctx = c.getContext('2d');
    let w, h, vis = false, t = 0;
    const size = () => { const r = c.getBoundingClientRect(); w = c.width = r.width * 1.5; h = c.height = r.height * 1.5; };
    size(); addEventListener('resize', size);
    new IntersectionObserver((e) => { vis = e[0].isIntersecting; if (vis) requestAnimationFrame(draw); }).observe(c);
    const streaks = Array.from({ length: 40 }, () => ({ x: Math.random(), y: Math.random(), l: Math.random() * .25 + .05, s: Math.random() * .004 + .001, red: Math.random() < .5 }));
    function draw() {
      if (!vis) return;
      t += 1;
      const g = ctx.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#12060a'); g.addColorStop(1, '#06080f');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 14; i++) { const bx = (i / 14) * w, bh = h * (.2 + .5 * Math.abs(Math.sin(i * 1.7 + t * .01))); ctx.fillStyle = 'rgba(255,255,255,.025)'; ctx.fillRect(bx, h - bh, w / 16, bh); }
      streaks.forEach((s) => {
        s.x += s.s; if (s.x - s.l > 1) { s.x = -s.l; s.y = Math.random(); }
        const gr = ctx.createLinearGradient((s.x - s.l) * w, 0, s.x * w, 0);
        gr.addColorStop(0, 'transparent'); gr.addColorStop(1, s.red ? 'rgba(255,42,61,.9)' : 'rgba(61,139,255,.8)');
        ctx.strokeStyle = gr; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo((s.x - s.l) * w, s.y * h); ctx.lineTo(s.x * w, s.y * h); ctx.stroke();
      });
      requestAnimationFrame(draw);
    }
  })();

  /* ---------------- avatar ---------------- */
  if (window.AVATAR) {
    window.AVATAR.mount($('#avatarMain'));
    window.AVATAR.mount($('#avatarMini'), { mini: true });
    const heroBtn = $('.hero .js-introduce'); if (heroBtn) heroBtn.dataset.scrollTo = '#avatar';
    window.AVATAR.bindUI({
      caption: $('#captionText'), select: $('#voiceSelect'), note: $('#voiceNote'),
      buttons: $$('.js-introduce'), scrollTo: goTo
    });
    const mini = $('#miniAvatar');
    mini.addEventListener('click', () => window.AVATAR.introduce());
    $('#reelCard .play').addEventListener('click', () => window.AVATAR.introduce());
    // mini avatar appears once the visitor leaves the hero
    const showMini = () => mini.classList.toggle('show', window.scrollY > innerHeight * .6 && !html.classList.contains('swarm-running'));
    addEventListener('scroll', showMini, { passive: true });
    addEventListener('swarm:done', () => { showMini(); setTimeout(() => { mini.classList.add('hint'); setTimeout(() => mini.classList.remove('hint'), 5000); }, 2500); });
    addEventListener('swarm:skipped', showMini);
  }

  /* ---------------- contact form ---------------- */
  const form = $('#contactForm');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const svc = fd.getAll('svc').join(', ');
    const msg = `Hi ${S.firstName}! I'm ${fd.get('name')} (${fd.get('contact')}).\nService: ${svc || '—'}\n\n${fd.get('message')}`;
    const note = $('#formNote');
    if (S.formEndpoint) {
      try {
        const r = await fetch(S.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ name: fd.get('name'), contact: fd.get('contact'), services: svc, message: fd.get('message') }) });
        if (!r.ok) throw new Error(r.status);
        note.textContent = '✓ Sent! I will reply soon.'; form.reset(); toast('Message sent — thank you!'); return;
      } catch (err) { /* fall through to Telegram */ }
    }
    try { await navigator.clipboard.writeText(msg); } catch (err) { /* clipboard blocked */ }
    const tgUrl = S.primaryContact + '?text=' + encodeURIComponent(msg);
    toast('Telegram is opening — just hit Send, your message is already written.');
    note.textContent = 'Telegram is opening with your message ready — just press Send.';
    setTimeout(() => window.open(tgUrl, '_blank', 'noopener'), 700);
  });

  /* ---------------- boot the swarm ---------------- */
  function bootSwarm() { if (window.SWARM) window.SWARM.boot(); else $('#loader').classList.add('hide'); }
  const fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  Promise.race([fontsReady, new Promise((r) => setTimeout(r, 1500))]).then(() => requestAnimationFrame(bootSwarm));
  addEventListener('load', () => hasGSAP && ScrollTrigger.refresh());
})();
