# Zahid TechX — Portfolio Website

A portfolio site for **Muhammad Zahid** (Zahid TechX · Zahid Lab Web).
Pure HTML + CSS + JavaScript, with no build step. GSAP, ScrollTrigger, Lenis and the fonts are all bundled in the folder, so the site also works offline.

## Run it
- **Quick:** double-click `index.html`.
- **Recommended:** serve the folder so smooth scroll and the voice behave the same as on a live site.
  - VS Code: install the "Live Server" extension, right-click `index.html`, then choose *Open with Live Server*.
  - Or run `python -m http.server 8000` and open http://localhost:8000
- **Go live (free):** drag the whole folder onto https://app.netlify.com/drop, or push it to GitHub and import it on https://vercel.com.

## Folder structure
```
index.html            page structure (all sections)
css/style.css         main design: colours & fonts are at the top in :root
css/swarm.css         cursor-agent system + blueprint "build" look
css/avatar.css        talking avatar + floating mini avatar
css/responsive.css    tablet & mobile layouts
css/fonts.css         self-hosted fonts
js/config.js          <-- ALL your text, links, projects, intro speech
js/render.js          fills the page from config.js
js/swarm.js           the cursor swarm / build intro (from the reference video)
js/avatar.js          avatar drawing, eye/head tracking, voice + lip-sync
js/main.js            smooth scroll, scroll effects, slider, form, etc.
js/vendor/            gsap, ScrollTrigger, lenis (local copies)
assets/img/profile.webp   <-- YOUR PHOTO
assets/img/og-image.jpg   share preview image (WhatsApp / Facebook link preview)
assets/icons/favicon.svg  browser tab icon
assets/fonts/          Anton, Manrope, JetBrains Mono, Caveat
assets/audio/          (optional) your own recorded intro, see below
```

## Change your photo
1. Get a square photo (1000×1000 or larger). A dark background looks best.
2. Name it `profile.webp` and replace `assets/img/profile.webp`.
   - A JPG or PNG works too: put it in `assets/img/` and change `photo:` in `js/config.js`, e.g. `photo: "assets/img/me.jpg"`.
3. Also replace `assets/img/og-image.jpg`. This is the picture shown when someone shares your link.

## Change name, brand, text and links
Open **`js/config.js`**. Everything is in one place:
- `name`, `firstName`, `brand`, `brand2`, `logoLetter`, `tagline`, `heroLine`, `location`
- `roles` (the moving marquee)
- `links` (Telegram, WhatsApp channels, TikTok, Instagram, GitHub): edit `url`, `handle` and `note`
- `projects`: the first 2 are your real ones (ZaidiF-MD, Awan MD); the rest are placeholders (Share FileX removed 2026-12-20 — its site is down)
- `services`, `stats`, `skills`, `tools`, `journey`, `testimonials`: **stats, timeline and testimonials are placeholders. Replace them with real numbers and reviews.**
- `email`: add an email to show it in the contact section
- `formEndpoint`: optional. Paste a free Formspree endpoint (https://formspree.io) to receive form messages by email. If you leave it empty, the visitor's message is copied and your Telegram opens.

The browser tab title and description are at the top of `index.html` (`<title>` and the `meta` tags).

## Change colours
In `css/style.css`, at the very top:
```css
--accent: #ff2a3d;      /* main red */
--accent-2: #ff5a3c;
--accent-rgb: 255, 42, 61;  /* same colour as numbers */
```
For example, change all three to a blue (`#2f7cff` / `#5aa0ff` / `47,124,255`) and the whole site turns blue.

## The talking avatar
- The avatar's head and eyes follow the visitor's cursor. On phones they follow touch and the phone's tilt.
- **Introduce** makes the avatar speak the `intro` text from `config.js`, with mouth movement and live captions.
- The voice comes from the visitor's browser and device, so it sounds a bit different on Windows, Mac, Android and iPhone. The site picks a male English voice automatically (e.g. "Google UK English Male" or "Microsoft Guy"). Visitors can change it with the *Voice* dropdown.
- **Your real voice:** record your intro as an MP3, put it at `assets/audio/intro.mp3`, and set `introAudio: "assets/audio/intro.mp3"` in `config.js`. The avatar then lip-syncs to your recording. For this, the site must be served (http or https), not opened as a file.
- If a device has no voice installed, the avatar still animates and shows the captions.

## The cursor swarm (from the reference video)
- On load, cursor "agents" scan the page. The site appears as a blue blueprint, and the agents select and build every layer while the bottom bar shows *agents · layers · Touring · speed · sound*.
- **Skip** (or the Esc key) finishes it instantly. **Replay** or **Rebuild** runs it again.
- After the build, the swarm becomes the cursor: it trails the mouse, forms a ring when the mouse stops, outlines whatever you hover, scatters on click and sways when you scroll.
- Settings live in `config.js` under `build`:
  - `enabled: false` turns the intro off.
  - `once: true` plays it only on the first visit.
  - `agentsDesktop` / `agentsMobile` set how many agents appear.
  - Add `?nobuild` to the URL to skip it once.
- On phones and tablets the normal touch behaviour is kept and the agents leave after the build. Visitors with "reduce motion" turned on skip the intro.

## Credits
GSAP + ScrollTrigger (GreenSock, free license) · Lenis (MIT) · Fonts: Anton, Manrope, JetBrains Mono, Caveat (SIL Open Font License).


## SEO, privacy & HTTPS deployment

The repository includes `sitemap.xml`, `robots.txt`, JSON-LD, social metadata and a privacy policy. Canonical metadata targets the production domain `https://zahid-intro.vercel.app/` (set 2026-12-20 — the old GitHub Pages URL `https://zahid-md-botz.github.io/m-zahid-portfolio/` is 404, GitHub Pages is not enabled for this repo, so it must never be the canonical again). Update it in `index.html`, `privacy-policy.html`, `sitemap.xml` and `robots.txt` if the production domain ever changes. The consent notice stores only the visitor's Accept/Decline choice in browser local storage.

For Apache hosting, `.htaccess` redirects HTTP requests to HTTPS. `netlify.toml` adds security headers; Netlify's **Force HTTPS** setting should also be enabled in the site's domain settings. For GitHub Pages, enable **Enforce HTTPS** in the repository's Pages settings after HTTPS is available. Static repositories cannot enable that hosting-level toggle through source files alone.
