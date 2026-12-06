/* Renders every list/text on the page from window.SITE (js/config.js) */
(function () {
  const S = window.SITE, I = window.ICONS;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return u; } };

  const parts = S.name.trim().split(/\s+/);
  const binds = {
    name: S.name, firstName: S.firstName, brand: S.brand, brand2: S.brand2,
    brandUpper: S.brand.toUpperCase(), brand2Upper: S.brand2.toUpperCase(),
    firstLine: parts.slice(0, -1).join(' ').toUpperCase() || parts[0].toUpperCase(),
    lastLine: parts.length > 1 ? parts[parts.length - 1].toUpperCase() : '',
    tagline: S.tagline, heroLine: S.heroLine, location: S.location, available: S.available,
    logoLetter: S.logoLetter, linkCount: S.links.length + ' CHANNELS · ALL LIVE',
    photo: S.photo, primaryContact: S.primaryContact
  };
  $$('[data-bind]').forEach((el) => { const v = binds[el.dataset.bind]; if (v != null) el.textContent = v; });
  $$('[data-bind-src]').forEach((el) => { const v = binds[el.dataset.bindSrc]; if (v) el.src = v; });
  $$('[data-bind-href]').forEach((el) => { const v = binds[el.dataset.bindHref]; if (v) el.href = v; });
  $$('[data-icon]').forEach((el) => { el.innerHTML = I.get(el.dataset.icon); });

  const R = {};
  R.heroStats = () => S.stats.slice(0, 3).map((s, i) =>
    `<li class="hs"><span class="hs-n" data-count="${s.value}" data-suffix="${esc(s.suffix)}">0</span><span class="hs-l">${esc(s.label)}</span></li>`).join('');

  R.roleMarquee = () => {
    const one = S.roles.map((r) => `<span class="mq-item">${esc(r)}</span><span class="mq-star">✦</span>`).join('');
    return `<div class="mq-group">${one}</div><div class="mq-group" aria-hidden="true">${one}</div>`;
  };

  const art = {
    bot: `<div class="art art-bot"><div class="chat"><p class="b in">.menu</p><p class="b out">🤖 ZaidiF-MD online<br/>• .sticker • .ytmp3 • .ai</p><p class="b in">.ai write a caption</p><p class="b out typing"><i></i><i></i><i></i></p></div></div>`,
    web: `<div class="art art-web"><div class="aw-side"><i></i><i></i><i></i><i></i></div><div class="aw-main"><div class="aw-kpis"><b></b><b></b><b></b></div><svg viewBox="0 0 200 60" class="aw-chart"><path d="M0 50 L25 42 L50 46 L75 30 L100 34 L125 18 L150 24 L175 10 L200 14" /></svg></div></div>`,
    share: `<div class="art art-share"><div class="drop">${I.get('share')}<span>Drop files to share</span><div class="bar"><i></i></div></div></div>`,
    photo: `<div class="art art-photo"><img src="${esc(S.photo)}" alt="" loading="lazy"/><span class="ph-split"></span></div>`,
    video: `<div class="art art-video"><div class="screen">${I.get('play')}</div><div class="tracks"><i style="--w:62%;--l:4%"></i><i style="--w:40%;--l:30%"></i><i style="--w:75%;--l:12%"></i></div></div>`,
    auto: `<div class="art art-auto"><span class="node n1">Form</span><span class="node n2">Bot</span><span class="node n3">Sheet</span><span class="node n4">Alert</span><svg viewBox="0 0 200 100"><path d="M40 30 C80 30 80 50 100 50 M100 50 C120 50 120 25 160 25 M100 50 C120 50 120 78 160 78"/></svg></div>`
  };
  R.projects = () => S.projects.map((p, i) => {
    const tagName = p.url ? 'a' : 'div';
    const attrs = p.url ? `href="${esc(p.url)}" target="_blank" rel="noopener"` : '';
    return `<${tagName} class="proj ${i === 0 ? 'proj-wide' : ''}" ${attrs} data-magnetic-soft>
      <div class="proj-media"><div class="browser"><span></span><span></span><span></span><em class="mono">${esc(p.url ? host(p.url) : 'coming soon')}</em></div>${art[p.art] || art.web}</div>
      <div class="proj-body">
        <div class="proj-top"><span class="proj-num mono">${String(i + 1).padStart(2, '0')}</span><span class="proj-type mono">${esc(p.type)} · ${esc(p.year)}</span></div>
        <h3 class="proj-title">${esc(p.title)}</h3>
        <p class="proj-desc">${esc(p.desc)}</p>
        <div class="proj-foot"><div class="tags">${p.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>
        ${p.url ? `<span class="proj-go">${I.get('arrow')}</span>` : `<span class="proj-soon mono">placeholder</span>`}</div>
      </div></${tagName}>`;
  }).join('');

  R.logoMarquee = () => {
    const one = S.links.map((l) => `<a class="lg" href="${esc(l.url)}" target="_blank" rel="noopener">${I.get(l.id)}<span>${esc(l.label)}</span></a>`).join('');
    return `<div class="lg-group">${one}</div><div class="lg-group" aria-hidden="true">${one}</div>`;
  };
  R.linkCards = () => S.links.map((l, i) => `
    <a class="link-card lc-${l.id}" href="${esc(l.url)}" target="_blank" rel="noopener" data-magnetic-soft>
      <span class="lc-ic">${I.get(l.id)}</span>
      <span class="lc-txt"><b>${esc(l.label)}</b><em class="mono">${esc(l.handle)}</em><small>${esc(l.note)}</small></span>
      <span class="lc-go">${I.get('arrow')}</span>
    </a>`).join('') +
    `<a class="link-card lc-web" href="https://awan-md.vercel.app" target="_blank" rel="noopener" data-magnetic-soft><span class="lc-ic">${I.get('globe')}</span><span class="lc-txt"><b>Awan MD</b><em class="mono">awan-md.vercel.app</em><small>Web app</small></span><span class="lc-go">${I.get('arrow')}</span></a>` +
    `<a class="link-card lc-web" href="https://share-filex.wuaze.com" target="_blank" rel="noopener" data-magnetic-soft><span class="lc-ic">${I.get('share')}</span><span class="lc-txt"><b>Share FileX</b><em class="mono">share-filex.wuaze.com</em><small>File sharing</small></span><span class="lc-go">${I.get('arrow')}</span></a>`;

  R.services = () => S.services.map((s, i) => `
    <article class="svc" data-magnetic-soft>
      <div class="svc-top"><span class="svc-ic">${I.get(s.icon)}</span><span class="mono svc-n">${String(i + 1).padStart(2, '0')}</span></div>
      <h3>${esc(s.title)}</h3><p>${esc(s.text)}</p>
      <span class="svc-line"></span>
    </article>`).join('');

  R.stats = () => S.stats.map((s) => `<li class="stat"><span class="stat-n" data-count="${s.value}" data-suffix="${esc(s.suffix)}">0</span><span class="stat-l">${esc(s.label)}</span></li>`).join('');

  R.skills = () => S.skills.map((s) => `<div class="skill"><div class="sk-top"><span>${esc(s.name)}</span><span class="mono">${s.level}%</span></div><div class="sk-bar"><i style="--v:${s.level}%"></i></div></div>`).join('');
  R.tools = () => S.tools.map((t) => `<span class="chip">${esc(t)}</span>`).join('');

  R.journey = () => '<div class="tl-line"><i></i></div>' + S.journey.map((j, i) => `
    <div class="tl-item ${i % 2 ? 'r' : 'l'}"><span class="tl-dot"></span>
      <span class="tl-year">${esc(j.year)}</span><h3>${esc(j.title)}</h3><p>${esc(j.text)}</p></div>`).join('');

  R.testimonials = () => S.testimonials.map((t) => `
    <figure class="testi"><span class="q">${I.get('quote')}</span><blockquote>“${esc(t.quote)}”</blockquote>
      <figcaption><span class="av">${esc(t.name.charAt(0))}</span><span><b>${esc(t.name)}</b><em>${esc(t.role)}</em></span></figcaption></figure>`).join('');

  R.contactList = () => {
    const pick = [S.links[0], S.links[2], S.links[5], S.links[4]];
    let html = '';
    if (S.email) html += `<li><a href="mailto:${esc(S.email)}" data-magnetic-soft><span class="cl-ic">${I.get('mail')}</span><span><small class="mono">EMAIL</small><b>${esc(S.email)}</b></span><span class="cl-go">↗</span></a></li>`;
    html += pick.filter(Boolean).map((l) => `<li><a href="${esc(l.url)}" target="_blank" rel="noopener" data-magnetic-soft><span class="cl-ic">${I.get(l.id)}</span><span><small class="mono">${esc(l.label.toUpperCase())}</small><b>${esc(l.handle)}</b></span><span class="cl-go">↗</span></a></li>`).join('');
    html += `<li><div class="cl-static"><span class="cl-ic">${I.get('pin')}</span><span><small class="mono">BASED IN</small><b>${esc(S.location)}</b></span></div></li>`;
    return html;
  };
  R.formChips = () => S.services.map((s, i) => `<label class="fchip"><input type="checkbox" name="svc" value="${esc(s.title)}" ${i === 0 ? 'checked' : ''}/><span>${esc(s.title)}</span></label>`).join('');
  R.socialIcons = () => S.links.filter((l, i, a) => a.findIndex((x) => x.id === l.id) === i)
    .map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener" aria-label="${esc(l.label)}" data-magnetic>${I.get(l.id)}</a>`).join('');

  $$('[data-render]').forEach((el) => { const fn = R[el.dataset.render]; if (fn) el.innerHTML = fn(); });
  const y = $('#year'); if (y) y.textContent = new Date().getFullYear();
})();
