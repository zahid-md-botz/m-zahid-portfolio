/* =====================================================================
   TALKING AVATAR
   - SVG character, head + eyes follow the cursor (touch / tilt on phones)
   - Blinks, breathes, micro-saccades, smiles on hover
   - "Introduce": speaks SITE.intro with the Web Speech API and lip-syncs
     (word-boundary visemes + procedural syllables). Optional MP3 mode with
     real amplitude lip-sync (SITE.introAudio).
   ===================================================================== */
(function () {
  const S = window.SITE;
  const NS = 'http://www.w3.org/2000/svg';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  let uid = 0;

  /* ---------------- SVG markup ---------------- */
  function svgMarkup(id) {
    return `
<svg class="av-svg" viewBox="0 0 400 460" xmlns="${NS}" role="img" aria-label="Animated avatar of ${S.name}">
 <defs>
  <radialGradient id="skin${id}" gradientUnits="userSpaceOnUse" cx="192" cy="150" r="140"><stop offset="0" stop-color="#e6ad86"/><stop offset=".55" stop-color="#cc8d63"/><stop offset="1" stop-color="#9c613b"/></radialGradient>
  <linearGradient id="neck${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7d4a2c"/><stop offset=".45" stop-color="#b47750"/><stop offset="1" stop-color="#a86d47"/></linearGradient>
  <linearGradient id="suit${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d1d22"/><stop offset="1" stop-color="#050506"/></linearGradient>
  <linearGradient id="tie${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff4152"/><stop offset="1" stop-color="#9e0d1c"/></linearGradient>
  <linearGradient id="hair${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#26262b"/><stop offset=".5" stop-color="#0d0d10"/><stop offset="1" stop-color="#050506"/></linearGradient>
  <radialGradient id="iris${id}" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#9a6334"/><stop offset=".6" stop-color="#5b3317"/><stop offset="1" stop-color="#2a1608"/></radialGradient>
  <radialGradient id="halo${id}" cx=".5" cy=".5" r=".5"><stop offset=".55" stop-color="rgba(255,42,61,0)"/><stop offset=".86" stop-color="rgba(255,42,61,.20)"/><stop offset="1" stop-color="rgba(255,42,61,0)"/></radialGradient>
  <filter id="glow${id}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7"/></filter>
  <filter id="soft${id}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2"/></filter>
  <clipPath id="eyeL${id}"><path d="M161 160 C167 151 185 151 191 160 C185 167 167 167 161 160Z"/></clipPath>
  <clipPath id="eyeR${id}"><path d="M209 160 C215 151 233 151 239 160 C233 167 215 167 209 160Z"/></clipPath>
  <clipPath id="mouthClip${id}"><path class="av-mclip" d="M-14 0 Z"/></clipPath>
 </defs>

 <g class="av-halo">
  <circle cx="200" cy="190" r="168" fill="url(#halo${id})"/>
  <circle cx="200" cy="190" r="150" fill="none" stroke="#ff2a3d" stroke-width="8" opacity=".55" filter="url(#glow${id})"/>
  <circle cx="200" cy="190" r="150" fill="none" stroke="#ff6b78" stroke-width="2.6"/>
 </g>

 <g class="av-body">
  <path d="M26 470 C30 388 78 344 150 326 L250 326 C322 344 370 388 374 470 Z" fill="url(#suit${id})"/>
  <path d="M30 448 C38 390 82 348 150 328" fill="none" stroke="#ff2a3d" stroke-width="2.4" opacity=".85"/>
  <path d="M370 448 C362 390 318 348 250 328" fill="none" stroke="#ff2a3d" stroke-width="2.4" opacity=".85"/>
  <path d="M158 322 L200 390 L242 322 Z" fill="#0b0b0e"/>
  <path d="M150 326 L198 404 L180 470 L116 470 C122 420 134 368 150 326Z" fill="#131317" stroke="#000" stroke-width="1"/>
  <path d="M250 326 L202 404 L220 470 L284 470 C278 420 266 368 250 326Z" fill="#131317" stroke="#000" stroke-width="1"/>
  <path d="M166 314 L200 352 L186 364 L158 330Z" fill="#1b1b20"/>
  <path d="M234 314 L200 352 L214 364 L242 330Z" fill="#1b1b20"/>
  <path d="M189 346 L211 346 L215 362 L200 371 L185 362 Z" fill="url(#tie${id})"/>
  <path d="M187 369 L213 369 L224 444 L200 468 L176 444 Z" fill="url(#tie${id})"/>
  <path d="M200 371 L200 466" stroke="rgba(0,0,0,.25)" stroke-width="1"/>
  <path d="M268 398 l20 -4" stroke="#2a2a30" stroke-width="2" stroke-linecap="round"/>
 </g>

 <g class="av-neck">
  <path d="M163 256 L237 256 L240 330 Q200 356 160 330 Z" fill="url(#neck${id})"/><path d="M166 262 Q200 292 234 262" stroke="#5a321c" stroke-width="10" opacity=".35" fill="none" filter="url(#soft${id})"/>
 </g>

 <g class="av-head">
  <g class="av-ears">
   <ellipse cx="141" cy="178" rx="12" ry="21" fill="#c4865c"/><ellipse cx="143" cy="179" rx="6" ry="12" fill="#a4653f"/>
   <ellipse cx="259" cy="178" rx="12" ry="21" fill="#c4865c"/><ellipse cx="257" cy="179" rx="6" ry="12" fill="#a4653f"/>
  </g>
  <path class="av-face" d="M142 150 C142 98 168 72 200 72 C232 72 258 98 258 150 L257 198 C254 242 230 274 200 278 C170 274 146 242 143 198 Z" fill="url(#skin${id})"/>
  <path d="M144 196 C148 240 172 270 200 274 C228 270 252 240 256 196 C254 214 250 226 244 232 C236 250 220 262 200 262 C180 262 164 250 156 232 C150 226 146 214 144 196Z" fill="#7b4a30" opacity=".35"/>

  <g class="av-features">
   <!-- beard (cheeks + chin + around the mouth) -->
   <path d="M145 176 C146 236 170 276 200 279 C230 276 254 236 255 176 C252 192 244 200 234 204 C228 207 222 210 214 212 C208 210 204 209 200 210 C196 209 192 210 186 212 C178 210 172 207 166 204 C156 200 148 192 145 176Z" fill="#17110e" opacity=".9"/>
   <path d="M145 176 C152 196 160 200 168 203 M255 176 C248 196 240 200 232 203" stroke="#3b2418" stroke-width="7" opacity=".5" fill="none" filter="url(#soft${id})"/>
   <path d="M188 246 C194 252 206 252 212 246 L214 262 C208 270 192 270 186 262Z" fill="#0c0807" opacity=".9"/>
   <!-- cheeks warmth -->
   <ellipse cx="166" cy="190" rx="13" ry="7" fill="#e07a5f" opacity=".14"/>
   <ellipse cx="234" cy="190" rx="13" ry="7" fill="#e07a5f" opacity=".14"/>

   <!-- eyes -->
   <g class="av-eye av-eye-l">
    <path d="M161 160 C167 151 185 151 191 160 C185 167 167 167 161 160Z" fill="#f1e8e2"/>
    <g clip-path="url(#eyeL${id})"><g class="av-iris"><circle cx="176" cy="159.5" r="7.4" fill="url(#iris${id})"/><circle cx="176" cy="159.5" r="3.4" fill="#0a0605"/><circle cx="178.6" cy="157" r="1.7" fill="#fff" opacity=".9"/></g>
     <path d="M161 160 C167 151 185 151 191 160 L191 150 L161 150Z" fill="#000" opacity=".12"/></g>
    <path d="M160 160 C166 150.5 186 150.5 192 160" fill="none" stroke="#1d120c" stroke-width="2.4" stroke-linecap="round"/>
    <g class="av-lid"><path d="M158 146 L194 146 L194 160 C186 151 166 151 158 160Z" fill="url(#skin${id})"/><path d="M160 160 C166 150.5 186 150.5 192 160" fill="none" stroke="#1d120c" stroke-width="2.4" stroke-linecap="round"/></g>
   </g>
   <g class="av-eye av-eye-r">
    <path d="M209 160 C215 151 233 151 239 160 C233 167 215 167 209 160Z" fill="#f1e8e2"/>
    <g clip-path="url(#eyeR${id})"><g class="av-iris"><circle cx="224" cy="159.5" r="7.4" fill="url(#iris${id})"/><circle cx="224" cy="159.5" r="3.4" fill="#0a0605"/><circle cx="226.6" cy="157" r="1.7" fill="#fff" opacity=".9"/></g>
     <path d="M209 160 C215 151 233 151 239 160 L239 150 L209 150Z" fill="#000" opacity=".12"/></g>
    <path d="M208 160 C214 150.5 234 150.5 240 160" fill="none" stroke="#1d120c" stroke-width="2.4" stroke-linecap="round"/>
    <g class="av-lid"><path d="M206 146 L242 146 L242 160 C234 151 214 151 206 160Z" fill="url(#skin${id})"/><path d="M208 160 C214 150.5 234 150.5 240 160" fill="none" stroke="#1d120c" stroke-width="2.4" stroke-linecap="round"/></g>
   </g>
   <path d="M164 167 C170 170 182 170 188 167 M212 167 C218 170 230 170 236 167" stroke="#8a5434" stroke-width="1" fill="none" opacity=".6"/>

   <!-- brows -->
   <g class="av-brows">
    <path class="av-brow-l" d="M157 141 C166 134.5 181 133 193 136.5 L192.5 141 C182 138.5 169 139 158.5 145Z" fill="#0f0b0a"/>
    <path class="av-brow-r" d="M243 141 C234 134.5 219 133 207 136.5 L207.5 141 C218 138.5 231 139 241.5 145Z" fill="#0f0b0a"/>
   </g>

   <!-- nose -->
   <path d="M196 164 C195 180 191 191 188 198 C193 204 207 204 212 198 C209 191 205 180 204 164" fill="none" stroke="#8a5232" stroke-width="1.7" opacity=".55" stroke-linecap="round"/>
   <path d="M200 168 C201 182 203 190 204 194" stroke="#f4c3a0" stroke-width="2" opacity=".35" fill="none" stroke-linecap="round"/>
   <ellipse cx="193.5" cy="199.5" rx="3.2" ry="1.8" fill="#5a2f1b" opacity=".7"/>
   <ellipse cx="206.5" cy="199.5" rx="3.2" ry="1.8" fill="#5a2f1b" opacity=".7"/>

   <!-- mouth -->
   <g class="av-mouth" transform="translate(200 228) scale(1.22)">
    <path class="av-cavity" d="M-14 0Z" fill="#3d0a0e"/>
    <g clip-path="url(#mouthClip${id})">
     <rect class="av-teeth" x="-12" y="-8" width="24" height="5" rx="1.5" fill="#f2ede6"/>
     <ellipse class="av-tongue" cx="0" cy="9" rx="8" ry="4" fill="#b2434b"/>
    </g>
    <path class="av-lips" d="M-14 0Z" fill="none" stroke="#a3554a" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>
    <path class="av-lowlip" d="M-8 3Z" fill="none" stroke="#b5675a" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>
   </g>
   <!-- moustache -->
   <path class="av-stache" d="M172 216 C181 207 193 207 200 211 C207 207 219 207 228 216 C229 219 226 220 224 219 C216 215 207 216 200 218 C193 216 184 215 176 219 C174 220 171 219 172 216Z" fill="#100a08"/>
  </g>

  <g class="av-hair">
   <path d="M141 154 C132 104 150 64 196 57 C230 51 260 66 266 100 C270 122 264 142 259 158 C255 134 249 120 239 112 C222 118 196 114 172 101 C160 115 151 131 147 158 Z" fill="url(#hair${id})"/>
   <path d="M152 92 C162 58 214 40 252 72 C232 62 204 60 182 72 C170 78 160 86 152 92Z" fill="#2c2c32"/>
   <path d="M170 76 C190 62 222 60 244 74 M162 92 C178 78 206 72 230 80" stroke="#3a3a42" stroke-width="1.6" fill="none" opacity=".8"/>
   <path d="M141 146 C142 162 143 178 146 194 L152 188 C151 174 150 160 150 150Z" fill="#100b09"/>
   <path d="M259 146 C258 162 257 178 254 194 L248 188 C249 174 250 160 250 150Z" fill="#100b09"/>
  </g>
 </g>
</svg>`;
  }

  /* ---------------- shared brain ---------------- */
  const brain = {
    px: innerWidth / 2, py: innerHeight / 3, lastMove: 0, touch: false,
    tilt: null, speaking: false, mouth: { o: 0, w: .5, r: 0, s: .25 }, target: { o: 0, w: .5, r: 0 },
    blink: 0, blinkT: 2, brow: 0, browT: 0, smile: .25, smileT: .25, hover: false,
    wander: { x: 0, y: 0 }, wanderT: 0, instances: [], visQ: [], usingBoundary: false
  };

  /* ---------------- instance ---------------- */
  function mount(host, opts) {
    opts = opts || {};
    const id = ++uid;
    host.innerHTML = svgMarkup(id);
    const svg = host.querySelector('svg');
    if (opts.mini) svg.setAttribute('viewBox', '112 38 176 176');
    const q = (s) => svg.querySelector(s);
    const inst = {
      host, svg, mini: !!opts.mini,
      head: q('.av-head'), features: q('.av-features'), hair: q('.av-hair'), ears: q('.av-ears'),
      body: q('.av-body'), neck: q('.av-neck'), halo: q('.av-halo'),
      irises: svg.querySelectorAll('.av-iris'), lids: svg.querySelectorAll('.av-lid'),
      browL: q('.av-brow-l'), browR: q('.av-brow-r'),
      cavity: q('.av-cavity'), mclip: q('.av-mclip'), lips: q('.av-lips'), lowlip: q('.av-lowlip'),
      teeth: q('.av-teeth'), tongue: q('.av-tongue'), stache: q('.av-stache'),
      lx: 0, ly: 0, visible: true
    };
    host.addEventListener('pointerenter', () => { brain.hover = true; });
    host.addEventListener('pointerleave', () => { brain.hover = false; });
    if ('IntersectionObserver' in window) new IntersectionObserver((e) => { inst.visible = e[0].isIntersecting; }).observe(host);
    brain.instances.push(inst);
    return inst;
  }

  /* ---------------- input ---------------- */
  addEventListener('pointermove', (e) => { brain.px = e.clientX; brain.py = e.clientY; brain.lastMove = performance.now(); brain.touch = e.pointerType === 'touch'; }, { passive: true });
  addEventListener('touchstart', (e) => { const t = e.touches[0]; if (t) { brain.px = t.clientX; brain.py = t.clientY; brain.lastMove = performance.now(); brain.touch = true; } }, { passive: true });
  addEventListener('touchmove', (e) => { const t = e.touches[0]; if (t) { brain.px = t.clientX; brain.py = t.clientY; brain.lastMove = performance.now(); } }, { passive: true });
  function onTilt(e) { if (e.gamma == null) return; brain.tilt = { x: clamp(e.gamma / 30, -1, 1), y: clamp((e.beta - 45) / 30, -1, 1) }; }
  function enableTilt() {
    try {
      if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
        DeviceOrientationEvent.requestPermission().then((s) => { if (s === 'granted') addEventListener('deviceorientation', onTilt); }).catch(() => {});
      } else addEventListener('deviceorientation', onTilt);
    } catch (e) { /* no tilt */ }
  }
  if (matchMedia('(pointer: coarse)').matches) enableTilt();

  /* ---------------- mouth geometry ---------------- */
  function mouthPaths(o, w, r, s) {
    const W = 12.5 + w * 5 - r * 5.5;           // half width
    const H = o * 15;                       // open height
    const cy = -s * 3.2;                    // smile lifts corners
    const top = -H * .3 - .6, bot = H * 1.05 + 1.2 + s * 1.5;
    const cav = `M${-W} ${cy} C${-W * .45} ${top} ${W * .45} ${top} ${W} ${cy} C${W * .55} ${bot} ${-W * .55} ${bot} ${-W} ${cy}Z`;
    const low = `M${-W * .5} ${bot * .78 + 1.6} Q0 ${bot + 2} ${W * .5} ${bot * .78 + 1.6}`;
    return { cav, low, W, H, top, bot };
  }

  /* ---------------- frame loop ---------------- */
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    const t = now / 1000;

    // blink
    brain.blinkT -= dt;
    if (brain.blinkT <= 0) { brain.blink = 1; brain.blinkT = 2 + Math.random() * 4; if (Math.random() < .2) brain.blinkT = .25; }
    brain.blink = Math.max(0, brain.blink - dt * 7);
    const lid = brain.blink > 0 ? Math.sin(brain.blink * Math.PI) : 0;

    // idle wander
    const idle = now - brain.lastMove > 3500;
    brain.wanderT -= dt;
    if (brain.wanderT <= 0) { brain.wander = { x: (Math.random() - .5) * 1.2, y: (Math.random() - .5) * .7 }; brain.wanderT = 1.2 + Math.random() * 2.2; }

    // expression
    brain.smileT = brain.hover ? .9 : brain.speaking ? .45 : .28;
    brain.smile = lerp(brain.smile, brain.smileT, dt * 4);
    brain.browT = brain.hover ? 1 : brain.speaking ? (Math.sin(t * 2.3) > .7 ? .8 : .15) : 0;
    brain.brow = lerp(brain.brow, brain.browT, dt * 6);

    // mouth target
    let tg = brain.target;
    if (brain.speaking) {
      if (brain.visQ.length) {
        while (brain.visQ.length > 1 && brain.visQ[1].at <= now) brain.visQ.shift();
        tg = brain.visQ[0].v;
        if (brain.visQ[0].at + 260 < now && brain.visQ.length === 1) tg = { o: .12, w: .5, r: 0 };
      } else if (brain.audioLevel != null) {
        const a = clamp(brain.audioLevel * 5, 0, 1);
        tg = { o: a, w: .45 + .3 * Math.sin(t * 7), r: a > .6 ? .4 : 0 };
      } else {
        const syl = Math.abs(Math.sin(t * Math.PI * 3.9)) * (.55 + .45 * Math.sin(t * 1.7 + Math.sin(t * 5.1)));
        tg = { o: .12 + .78 * syl, w: .5 + .3 * Math.sin(t * 2.9), r: Math.max(0, Math.sin(t * 1.3)) * .5 };
      }
    } else tg = { o: 0, w: .5, r: 0 };
    const m = brain.mouth, k = Math.min(1, dt * 22);
    m.o = lerp(m.o, tg.o, k); m.w = lerp(m.w, tg.w, k); m.r = lerp(m.r, tg.r, k); m.s = brain.smile;
    const mp = mouthPaths(m.o, m.w, m.r, m.s);

    const breathe = Math.sin(t * 1.6);
    brain.instances.forEach((a) => {
      if (!a.visible) return;
      // look target relative to this avatar
      const rect = a.svg.getBoundingClientRect();
      const cx = rect.left + rect.width * .5, cy = rect.top + rect.height * (a.mini ? .5 : .36);
      let tx, ty;
      if (idle && brain.tilt) { tx = brain.tilt.x; ty = brain.tilt.y; }
      else if (idle) { tx = brain.wander.x; ty = brain.wander.y; }
      else {
        const dx = brain.px - cx, dy = brain.py - cy;
        const range = Math.max(260, Math.min(innerWidth, 900) * .55);
        tx = clamp(dx / range, -1, 1); ty = clamp(dy / range, -1, 1);
      }
      a.lx = lerp(a.lx, tx, dt * 6); a.ly = lerp(a.ly, ty, dt * 6);
      const x = a.lx, y = a.ly;
      const talkNod = brain.speaking ? Math.sin(t * 5.2) * .8 + Math.sin(t * 2.1) * 1.2 : 0;

      a.head.setAttribute('transform', `translate(${x * 9} ${y * 7 + breathe * .8 + talkNod}) rotate(${x * 4 + (brain.speaking ? Math.sin(t * 1.4) * 1.5 : 0)} 200 220)`);
      a.features.setAttribute('transform', `translate(${x * 7} ${y * 5})`);
      a.hair.setAttribute('transform', `translate(${x * 3} ${y * 2.2})`);
      a.ears.setAttribute('transform', `translate(${-x * 4} ${y * 1.5})`);
      a.neck.setAttribute('transform', `translate(${x * 2} 0)`);
      a.body.setAttribute('transform', `translate(${x * 2.5} ${breathe * 1.2}) `);
      a.halo.setAttribute('transform', `translate(${-x * 6} ${-y * 4})`);
      a.irises.forEach((ir) => ir.setAttribute('transform', `translate(${x * 5.2} ${y * 3})`));
      const lidY = 2 + lid * 13 - brain.brow * 1.5 + (y > .3 ? (y - .3) * 4 : 0);
      a.lids.forEach((l) => l.setAttribute('transform', `translate(0 ${lidY - 2})`));
      const bl = -brain.brow * 4.5;
      a.browL.setAttribute('transform', `translate(0 ${bl + lid * 2})`);
      a.browR.setAttribute('transform', `translate(0 ${bl + lid * 2})`);
      a.cavity.setAttribute('d', mp.cav); a.mclip.setAttribute('d', mp.cav); a.lips.setAttribute('d', mp.cav); a.lowlip.setAttribute('d', mp.low);
      a.teeth.setAttribute('x', -mp.W * .75); a.teeth.setAttribute('width', mp.W * 1.5); a.teeth.setAttribute('y', mp.top - 1);
      a.teeth.setAttribute('height', Math.min(6.5, 1 + mp.H * .5));
      a.tongue.setAttribute('cy', mp.bot - 2);
      a.stache.setAttribute('transform', `translate(0 ${-m.o * 2})`);
    });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  /* ---------------- visemes ---------------- */
  const V = {
    a: { o: .95, w: .65, r: 0 }, e: { o: .55, w: 1, r: 0 }, i: { o: .45, w: 1, r: 0 },
    o: { o: .8, w: .3, r: 1 }, u: { o: .5, w: .2, r: 1 }, w: { o: .35, w: .1, r: 1 },
    m: { o: 0, w: .5, r: 0 }, f: { o: .18, w: .7, r: 0 }, t: { o: .35, w: .7, r: 0 },
    s: { o: .22, w: .9, r: 0 }, l: { o: .5, w: .6, r: 0 }, r: { o: .4, w: .35, r: .6 }, x: { o: .4, w: .6, r: 0 }
  };
  const letterMap = { a: 'a', e: 'e', i: 'i', y: 'i', o: 'o', u: 'u', w: 'w', m: 'm', b: 'm', p: 'm', f: 'f', v: 'f', t: 't', d: 't', n: 't', s: 's', z: 's', c: 's', x: 's', l: 'l', r: 'r', h: 'a', g: 'x', k: 'x', j: 's', q: 'w' };
  function queueWord(word, rate) {
    const now = performance.now();
    const letters = word.toLowerCase().replace(/[^a-z]/g, '').split('');
    const per = 68 / (rate || 1);
    brain.visQ = letters.map((c, i) => ({ at: now + i * per, v: V[letterMap[c]] || V.x }));
    brain.visQ.push({ at: now + letters.length * per, v: { o: .1, w: .5, r: 0 } });
  }

  /* ---------------- speech ---------------- */
  const synth = window.speechSynthesis;
  const ui = { btns: [], caption: null, select: null, note: null };
  let voices = [], chosen = null, queue = [], session = 0, captionTimer = null, audioEl = null;
  const PREFERRED = ['Google UK English Male', 'Microsoft Guy Online', 'Microsoft Ryan Online', 'Microsoft Andrew Online', 'Microsoft Christopher Online', 'Microsoft Brian Online', 'Microsoft Eric Online', 'Microsoft Thomas Online', 'Daniel', 'Microsoft David', 'Microsoft Mark', 'Alex', 'Aaron', 'Arthur', 'Rishi', 'Fred', 'Male'];

  function loadVoices() {
    if (!synth) return;
    const all = synth.getVoices();
    voices = all.filter((v) => /^en(-|_|$)/i.test(v.lang));
    if (!voices.length) voices = all;
    const saved = localStorage.getItem('zt-voice');
    chosen = voices.find((v) => v.name === saved) || null;
    if (!chosen) for (const p of PREFERRED) { chosen = voices.find((v) => v.name.toLowerCase().includes(p.toLowerCase())); if (chosen) break; }
    if (!chosen) chosen = voices.find((v) => /en-GB/i.test(v.lang)) || voices[0] || null;
    if (ui.select) {
      ui.select.innerHTML = voices.map((v) => `<option value="${v.name.replace(/"/g, '&quot;')}">${v.name.replace(/Microsoft |Online |\(Natural\)/g, '').trim()} — ${v.lang}</option>`).join('') || '<option>Default voice</option>';
      if (chosen) ui.select.value = chosen.name;
    }
  }
  if (synth) { loadVoices(); synth.onvoiceschanged = loadVoices; }

  function setCaption(sentence, wordIdx) {
    if (!ui.caption) return;
    const words = sentence.split(/\s+/);
    ui.caption.innerHTML = words.map((w, i) => `<span class="${i < wordIdx ? 'said' : i === wordIdx ? 'now' : ''}">${w.replace(/</g, '&lt;')}</span>`).join(' ');
  }
  function setBtns(on) {
    ui.btns.forEach((b) => {
      b.classList.toggle('is-speaking', on);
      const l = b.querySelector('.lbl'); if (l) l.textContent = on ? 'Stop' : 'Introduce';
      const ic = b.querySelector('.ic'); if (ic) ic.innerHTML = window.ICONS.get(on ? 'stop' : 'mic');
    });
    document.documentElement.classList.toggle('avatar-speaking', on);
  }
  function stop() {
    session++;
    if (synth) synth.cancel();
    if (audioEl) { audioEl.pause(); audioEl.currentTime = 0; }
    clearInterval(captionTimer);
    brain.speaking = false; brain.visQ = []; brain.audioLevel = null;
    setBtns(false);
    if (ui.caption) ui.caption.textContent = 'Press “Introduce” to hear my intro again.';
    dispatchEvent(new CustomEvent('avatar:stop'));
  }

  function speakSentence(text, my, done) {
    const u = new SpeechSynthesisUtterance(text);
    if (chosen) { u.voice = chosen; u.lang = chosen.lang; } else u.lang = 'en-US';
    u.rate = 1; u.pitch = /female|zira|samantha|susan|hazel/i.test(chosen && chosen.name || '') ? .8 : .95; u.volume = 1;
    const words = text.split(/\s+/); let wi = 0; let gotBoundary = false;
    const offsets = []; let pos = 0; words.forEach((w) => { offsets.push(text.indexOf(w, pos)); pos = text.indexOf(w, pos) + w.length; });
    setCaption(text, 0);
    u.onstart = () => {
      if (my !== session) return;
      const start = performance.now();
      clearInterval(captionTimer);
      captionTimer = setInterval(() => {      // fallback when the voice gives no word events
        if (gotBoundary || my !== session) return;
        const est = Math.min(words.length - 1, Math.floor((performance.now() - start) / 330));
        if (est !== wi) { wi = est; setCaption(text, wi); }
      }, 90);
    };
    u.onboundary = (e) => {
      if (my !== session || (e.name && e.name !== 'word')) return;
      gotBoundary = true; brain.usingBoundary = true;
      let idx = offsets.findIndex((o, i) => e.charIndex >= o && (i === offsets.length - 1 || e.charIndex < offsets[i + 1]));
      if (idx < 0) idx = wi;
      wi = idx; setCaption(text, wi); queueWord(words[wi] || '', u.rate);
    };
    u.onend = () => { clearInterval(captionTimer); if (my === session) { brain.visQ = []; setTimeout(done, 160); } };
    u.onerror = (e) => { clearInterval(captionTimer); if (my === session && e.error !== 'interrupted' && e.error !== 'canceled') done(); };
    synth.speak(u);
  }

  function introduceTTS() {
    const my = ++session;
    queue = S.intro.slice();
    brain.speaking = true; setBtns(true);
    dispatchEvent(new CustomEvent('avatar:start'));
    synth.cancel();
    if (synth.paused) synth.resume();
    const next = () => {
      if (my !== session) return;
      if (!queue.length) { brain.speaking = false; setBtns(false); if (ui.caption) ui.caption.textContent = 'Thanks for listening! 👇 Scroll down or message me.'; dispatchEvent(new CustomEvent('avatar:stop')); return; }
      speakSentence(queue.shift(), my, next);
    };
    setTimeout(next, 60);
  }

  function introduceAudio() {
    const my = ++session;
    if (!audioEl) {
      audioEl = new Audio(S.introAudio);
      audioEl.crossOrigin = 'anonymous';
      try {
        const AC = window.AudioContext || window.webkitAudioContext; const ctx = new AC();
        const src = ctx.createMediaElementSource(audioEl); const an = ctx.createAnalyser(); an.fftSize = 512;
        src.connect(an); an.connect(ctx.destination);
        const buf = new Uint8Array(an.fftSize);
        audioEl._tick = () => { an.getByteTimeDomainData(buf); let s = 0; for (let i = 0; i < buf.length; i++) { const v = (buf[i] - 128) / 128; s += v * v; } return Math.sqrt(s / buf.length); };
        audioEl._ctx = ctx;
      } catch (e) { audioEl._tick = null; }
    }
    if (audioEl._ctx && audioEl._ctx.state === 'suspended') audioEl._ctx.resume();
    brain.speaking = true; setBtns(true); dispatchEvent(new CustomEvent('avatar:start'));
    const text = S.intro.join(' '); const words = text.split(/\s+/);
    let silentFrames = 0;
    const loop = () => {
      if (my !== session || audioEl.paused) return;
      if (audioEl._tick) { const lv = audioEl._tick(); if (lv < .002) silentFrames++; else silentFrames = 0; brain.audioLevel = silentFrames > 40 ? null : lv; }
      const p = audioEl.duration ? audioEl.currentTime / audioEl.duration : 0;
      const wi = Math.floor(p * words.length); const from = Math.max(0, wi - 8);
      setCaption(words.slice(from, from + 16).join(' '), wi - from);
      requestAnimationFrame(loop);
    };
    audioEl.onended = () => { if (my === session) stop(); };
    audioEl.currentTime = 0;
    audioEl.play().then(loop).catch(() => { audioEl = null; introduceTTS(); });
  }

  /* no voice installed: animated captions + lip movement without audio */
  function introduceSilent() {
    const my = ++session; let si = 0;
    brain.speaking = true; setBtns(true); dispatchEvent(new CustomEvent('avatar:start'));
    const run = () => {
      if (my !== session) return;
      if (si >= S.intro.length) { brain.speaking = false; setBtns(false); if (ui.caption) ui.caption.textContent = 'Thanks for reading! 👇 Scroll down or message me.'; dispatchEvent(new CustomEvent('avatar:stop')); return; }
      const text = S.intro[si++], words = text.split(/\s+/); let wi = 0;
      setCaption(text, 0); clearInterval(captionTimer);
      captionTimer = setInterval(() => {
        if (my !== session) { clearInterval(captionTimer); return; }
        wi++;
        if (wi >= words.length) { clearInterval(captionTimer); setTimeout(run, 300); } else setCaption(text, wi);
      }, 330);
    };
    run();
  }

  function introduce() {
    if (brain.speaking) { stop(); return; }
    enableTilt();
    if (S.introAudio) return introduceAudio();
    if (!synth || !synth.getVoices().length) {
      toast('No speech voice found on this device — showing live captions instead.');
      return introduceSilent();
    }
    introduceTTS();
  }
  function toast(msg) { const t = document.getElementById('toast'); if (!t) return; t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 3200); }

  function bindUI(opts) {
    ui.caption = opts.caption; ui.select = opts.select; ui.btns = opts.buttons || [];
    if (ui.select) {
      loadVoices();
      ui.select.addEventListener('change', () => { chosen = voices.find((v) => v.name === ui.select.value) || chosen; localStorage.setItem('zt-voice', chosen ? chosen.name : ''); if (brain.speaking) { stop(); introduce(); } });
      if (!synth && opts.note) opts.note.textContent = 'Voice is not supported in this browser — captions will be shown instead.';
    }
    ui.btns.forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); if (b.dataset.scrollTo && !brain.speaking) opts.scrollTo && opts.scrollTo(b.dataset.scrollTo); introduce(); }));
  }

  window.addEventListener('pagehide', () => { if (synth) synth.cancel(); });
  window.AVATAR = { mount, introduce, stop, bindUI, brain, toast };
})();
