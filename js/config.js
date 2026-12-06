/* =====================================================================
   SITE CONFIG — edit THIS file to change name, branding, text & links.
   Everything on the page (hero, avatar speech, projects, socials,
   services, stats, timeline, testimonials, footer) is read from here.
   Colours / fonts live in css/style.css  →  :root { --accent ... }
   ===================================================================== */
window.SITE = {
  /* ---------- Identity ---------- */
  name: "Muhammad Zahid",
  firstName: "Zahid",
  brand: "Zahid TechX",          // main brand (logo / nav)
  brand2: "Zahid Lab Web",       // second brand
  logoLetter: "Z",               // big letter in the loader
  tagline: "AI Developer & AI Engineer",
  heroLine: "I build websites, bots and automations that work while you sleep — and I edit the photos and videos that make your brand look real.",
  location: "Pakistan · Working worldwide",
  available: "Available for new projects",

  /* Your photo: replace the file  assets/img/profile.webp  (keep the same name)
     or change the path below. Square image, 1000×1000+ works best. */
  photo: "assets/img/profile.webp",

  roles: [
    "AI Developer", "AI Engineer", "Website Builder", "Automation",
    "Bot Creator", "WhatsApp Automation Bot", "Photo Editor", "Video Editor"
  ],

  /* ---------- Contact ---------- */
  email: "zahidrasool9962@gmail.com",                     // e.g. "hello@zahidtechx.com"  (leave empty to hide)
  formEndpoint: "",              // optional: Formspree / Getform URL. Empty = message is copied & Telegram opens
  primaryContact: "https://t.me/zaiditech68",

  /* ---------- Social & channel links ---------- */
  links: [
    { id: "telegram",  label: "Telegram",          handle: "@zaiditech68",   url: "https://t.me/zaiditech68",  note: "Direct chat — fastest reply" },
    { id: "telegram",  label: "Telegram Channel",  handle: "@zaiditech",     url: "https://t.me/zaiditech",    note: "Updates, bots & releases" },
    { id: "whatsapp",  label: "WhatsApp Channel",  handle: "Zahid TechX",    url: "https://whatsapp.com/channel/0029Vb8oCzoBFLgTZGo3Y240", note: "Official channel #1" },
    { id: "whatsapp",  label: "WhatsApp Channel",  handle: "Zahid Lab Web",  url: "https://whatsapp.com/channel/0029Vb8NgQZ9hXFEVC0an42D", note: "Official channel #2" },
    { id: "tiktok",    label: "TikTok",            handle: "@zahidlabs",     url: "https://www.tiktok.com/@zahidlabs?_r=1&_t=ZN-9AgvcDsmrbC", note: "Edits, reels & tutorials" },
    { id: "instagram", label: "Instagram",         handle: "@zaiditech33",   url: "https://www.instagram.com/zaiditech33?srtk=MXhpMHIxc3NyaHpwOQ==", note: "Design & behind the scenes" },
    { id: "github",    label: "GitHub",            handle: "me9900-say",     url: "https://github.com/me9900-say/ZaidiF-Md", note: "Open-source bots & code" }
  ],

  /* ---------- Projects (first ones are real, rest are placeholders) ---------- */
  projects: [
    { title: "ZaidiF-MD", type: "WhatsApp Multi-Device Bot", year: "2025", url: "https://github.com/me9900-say/ZaidiF-Md",
      desc: "Open-source WhatsApp MD bot — commands, auto-replies, media tools, group management and plugins.", tags: ["Node.js","Baileys","Automation"], art: "bot" },
    { title: "Awan MD", type: "Web App · Bot Dashboard", year: "2025", url: "https://awan-md.vercel.app",
      desc: "Web platform for the Awan MD bot — pairing, deployment and control from one clean interface.", tags: ["Vercel","JavaScript","API"], art: "web" },
    { title: "Share FileX", type: "File Sharing Platform", year: "2025", url: "https://share-filex.wuaze.com",
      desc: "Fast file sharing — upload, get a link, share anywhere. Simple, mobile-first and lightweight.", tags: ["PHP","Storage","UI"], art: "share" },
    { title: "Brand Edit Pack", type: "Photo Editing", year: "2024", url: "",
      desc: "Placeholder — add your best photo manipulation / thumbnail / poster work here.", tags: ["Photoshop","Retouch"], art: "photo" },
    { title: "Reels & Promo Edits", type: "Video Editing", year: "2024", url: "",
      desc: "Placeholder — add your reels, promos or YouTube edits here.", tags: ["Premiere","CapCut","Motion"], art: "video" },
    { title: "Business Automation", type: "Automation Flow", year: "2024", url: "",
      desc: "Placeholder — order alerts, auto-replies, CRM sync and scheduled reports for a client.", tags: ["n8n","APIs","Webhooks"], art: "auto" }
  ],

  /* ---------- Services ---------- */
  services: [
    { icon: "code",    title: "Web Development",       text: "Fast, responsive, SEO-ready websites and web apps — from landing pages to full platforms." },
    { icon: "cpu",     title: "Software Engineering",  text: "Clean architecture, APIs, databases and deployments that scale without drama." },
    { icon: "layout",  title: "Website Builder",       text: "Portfolios, business sites and stores — designed, built and launched end-to-end." },
    { icon: "zap",     title: "Automation",            text: "Repetitive work turned into workflows: forms, sheets, emails, alerts and reports." },
    { icon: "bot",     title: "Bot Creation",          text: "Telegram & Discord bots with commands, payments, admin panels and AI replies." },
    { icon: "whatsapp",title: "WhatsApp Automation",   text: "Multi-device WhatsApp bots — auto-reply, catalog, group tools and broadcast flows." },
    { icon: "image",   title: "Photo Editing",         text: "Retouching, manipulation, thumbnails, posters and brand visuals that stop the scroll." },
    { icon: "film",    title: "Video Editing",         text: "Reels, promos and YouTube edits with motion text, sound design and colour grading." }
  ],

  /* ---------- Stats (placeholders — update with your real numbers) ---------- */
  stats: [
    { value: 50,  suffix: "+", label: "Projects delivered" },
    { value: 20,  suffix: "+", label: "Bots & automations" },
    { value: 3,   suffix: "+", label: "Years building" },
    { value: 100, suffix: "%", label: "Client focus" }
  ],

  skills: [
    { name: "HTML / CSS / JavaScript", level: 94 },
    { name: "Node.js & APIs",          level: 90 },
    { name: "WhatsApp / Telegram Bots",level: 95 },
    { name: "Automation (n8n, scripts)",level: 86 },
    { name: "Photo Editing",           level: 88 },
    { name: "Video Editing",           level: 85 }
  ],
  tools: ["JavaScript","Node.js","React","PHP","Python","Baileys","Telegram API","GSAP","Git","Vercel","Photoshop","Premiere Pro","CapCut","Canva","n8n","Firebase"],

  /* ---------- Journey / timeline (placeholders) ---------- */
  journey: [
    { year: "2026", title: "Zahid TechX — Studio", text: "Websites, bots and automation for clients worldwide." },
    { year: "2025", title: "Zahid Lab Web",        text: "Launched web tools: Awan MD and Share FileX." },
    { year: "2024", title: "WhatsApp Bot Builder", text: "Released ZaidiF-MD, the open-source multi-device bot." },
    { year: "2023", title: "Editor & Creator",     text: "Started photo & video editing for creators and brands." }
  ],

  /* ---------- Testimonials (placeholders) ---------- */
  testimonials: [
    { quote: "The bot replies to our customers 24/7. Orders went up and our team finally sleeps.", name: "Client Name", role: "Online Store Owner" },
    { quote: "Fast delivery, clean website and he explained everything clearly. Highly recommended.", name: "Client Name", role: "Small Business" },
    { quote: "The edits looked premium — our reels started getting real engagement.", name: "Client Name", role: "Content Creator" }
  ],

  /* ---------- AVATAR SPEECH ----------
     Text the avatar says when visitors press "Introduce".
     introAudio: optional MP3 of YOUR OWN voice (e.g. "assets/audio/intro.mp3").
     If set, the avatar lip-syncs to that file instead of the browser voice. */
  introAudio: "",
  intro: [
    "Hi! I'm Muhammad Zahid, the founder of Zahid TechX and Zahid Lab Web.",
    "I'm a developer and engineer who builds modern websites, smart automation and powerful bots, including WhatsApp automation bots that work around the clock.",
    "I'm also a photo editor and video editor, so your brand doesn't just work well, it looks amazing too.",
    "Have a look at my projects below, and when you're ready, message me on Telegram or WhatsApp. Let's build something great together!"
  ],

  /* ---------- MUSIC PLAYER: folder me mp3 daalo ya catbox direct link lagao ---------- */
  music: [
    { title: "Test Track", artist: "Zahid TechX", src: "assets/audio/music/test-track.mp3" }
    /* { title: "Song", artist: "Name", src: "https://files.catbox.moe/xxxxx.mp3" }, */
  ],

  /* ---------- Intro "build" animation (cursor swarm) ---------- */
  build: {
    enabled: false,         // false = skip the agent build intro entirely
    agentsDesktop: 30,
    agentsMobile: 14,
    once: false             // true = only play on the first visit (uses localStorage)
  }
};
