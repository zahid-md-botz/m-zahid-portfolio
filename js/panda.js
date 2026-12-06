/* Real-feel panda mascot: eyes follow cursor, blinks, waves, munches bamboo, hearts on click, mouth moves while speaking */
(function () {
  const svg = `<svg class="panda" viewBox="0 0 300 340" xmlns="http://www.w3.org/2000/svg">
<defs><radialGradient id="pf" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#dfe3ea"/></radialGradient><radialGradient id="pb" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#3a3a42"/><stop offset="1" stop-color="#121216"/></radialGradient></defs>
<ellipse cx="150" cy="326" rx="95" ry="10" fill="rgba(0,0,0,.45)"/>
<g class="p-body"><ellipse cx="150" cy="248" rx="86" ry="78" fill="url(#pf)"/>
<ellipse cx="80" cy="268" rx="26" ry="38" fill="url(#pb)" transform="rotate(14 80 268)"/>
<g class="p-armR" style="transform-origin:222px 225px"><ellipse cx="226" cy="262" rx="24" ry="38" fill="url(#pb)" transform="rotate(-16 226 262)"/></g>
<ellipse cx="108" cy="318" rx="30" ry="15" fill="url(#pb)"/><ellipse cx="192" cy="318" rx="30" ry="15" fill="url(#pb)"/>
<g class="p-bamboo"><rect x="132" y="262" width="12" height="60" rx="5" fill="#7bc96f" transform="rotate(-8 138 292)"/><rect x="157" y="262" width="12" height="60" rx="5" fill="#6bb860" transform="rotate(8 163 292)"/></g></g>
<g class="p-head" style="transform-origin:150px 150px"><circle cx="82" cy="76" r="30" fill="url(#pb)"/><circle cx="218" cy="76" r="30" fill="url(#pb)"/><circle cx="82" cy="78" r="13" fill="#4a3a44"/><circle cx="218" cy="78" r="13" fill="#4a3a44"/>
<ellipse cx="150" cy="140" rx="104" ry="90" fill="url(#pf)"/>
<ellipse cx="108" cy="134" rx="25" ry="31" fill="#17171c" transform="rotate(22 108 134)"/><ellipse cx="192" cy="134" rx="25" ry="31" fill="#17171c" transform="rotate(-22 192 134)"/>
<g class="p-eyeL"><circle cx="108" cy="134" r="13" fill="#fff"/><circle class="pu" cx="108" cy="134" r="7" fill="#0b0b0e"/><circle class="pu2" cx="105" cy="130" r="2.5" fill="#fff"/></g>
<g class="p-eyeR"><circle cx="192" cy="134" r="13" fill="#fff"/><circle class="pu" cx="192" cy="134" r="7" fill="#0b0b0e"/><circle class="pu2" cx="189" cy="130" r="2.5" fill="#fff"/></g>
<rect class="p-lid" x="80" y="100" width="140" height="0" fill="#17171c"/>
<ellipse cx="150" cy="166" rx="14" ry="10" fill="#17171c"/><ellipse cx="146" cy="163" rx="4" ry="2.4" fill="#555"/>
<ellipse cx="82" cy="168" rx="14" ry="8" fill="#ff8fa3" opacity=".35"/><ellipse cx="218" cy="168" rx="14" ry="8" fill="#ff8fa3" opacity=".35"/>
<path class="p-mouth" d="M132 180 Q150 196 168 180" fill="none" stroke="#17171c" stroke-width="4" stroke-linecap="round"/>
<ellipse class="p-open" cx="150" cy="188" rx="13" ry="0" fill="#7a1f2e"/></g>
<g class="p-hearts"></g></svg>`;
  const $ = (e, s) => e.querySelector(s);
  function mount(host) {
    host.innerHTML = svg;
    const el = host.firstElementChild, head = $(el, '.p-head'), arm = $(el, '.p-armR'), body = $(el, '.p-body'),
      lid = $(el, '.p-lid'), open = $(el, '.p-open'), mouth = $(el, '.p-mouth'), hearts = $(el, '.p-hearts');
    const pu = [...el.querySelectorAll('.pu,.pu2')];
    let mx = 0, my = 0, cx = 0, cy = 0, wave = 0, munch = 0, blink = 0, nextBlink = 2, mo = 0;
    const move = (x, y) => { const r = el.getBoundingClientRect(); mx = Math.max(-1, Math.min(1, (x - (r.left + r.width / 2)) / 400)); my = Math.max(-1, Math.min(1, (y - (r.top + r.height * .4)) / 400)); };
    addEventListener('pointermove', (e) => move(e.clientX, e.clientY), { passive: true });
    function heart() {
      const h = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      h.textContent = '❤'; h.setAttribute('x', 120 + Math.random() * 60); h.setAttribute('y', 40); h.setAttribute('fill', '#ff4d6d'); h.setAttribute('font-size', 22);
      h.style.cssText = 'animation:pHeart 1.6s ease-out forwards'; hearts.appendChild(h); setTimeout(() => h.remove(), 1700);
    }
    el.addEventListener('click', () => { wave = 2.2; for (let i = 0; i < 3; i++) setTimeout(heart, i * 160); });
    el.addEventListener('pointerenter', () => { wave = 1.6; });
    let last = performance.now(), t = 0, idle = 0;
    (function loop(now) {
      const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt; idle += dt;
      const sp = window.AVATAR && window.AVATAR.brain && window.AVATAR.brain.speaking;
      cx += (mx - cx) * .08; cy += (my - cy) * .08;
      const br = Math.sin(t * 1.6) * 2;
      head.style.transform = `translate(${cx * 8}px,${cy * 6 + br}px) rotate(${cx * 5 + (sp ? Math.sin(t * 3) * 2 : 0)}deg)`;
      body.style.transform = `translateY(${-br * .4}px)`;
      pu.forEach((p) => { p.style.transform = `translate(${cx * 5}px,${cy * 4}px)`; });
      nextBlink -= dt; if (nextBlink < 0) { blink = .16; nextBlink = 2 + Math.random() * 3; }
      blink = Math.max(0, blink - dt); lid.setAttribute('height', blink > 0 ? 60 * Math.sin((blink / .16) * Math.PI) : 0);
      if (idle > 9 && !sp && wave <= 0) { munch = 3; idle = 0; wave = Math.random() > .5 ? 2 : 0; }
      wave = Math.max(0, wave - dt); munch = Math.max(0, munch - dt);
      arm.style.transform = wave > 0 ? `rotate(${-70 + Math.sin(t * 12) * 22}deg)` : 'rotate(0)';
      const target = sp ? (Math.sin(t * 14) * .5 + .5) * (.5 + .5 * Math.sin(t * 5.3)) : munch > 0 ? Math.abs(Math.sin(t * 9)) * .55 : 0;
      mo += (target - mo) * .35; open.setAttribute('ry', mo * 14); mouth.style.opacity = mo > .15 ? 0 : 1;
      requestAnimationFrame(loop);
    })(last);
  }
  window.AVATAR.mount = mount;
})();
