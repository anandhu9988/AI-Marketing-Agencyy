// Shared data and helpers for agency.html and client.html.

const SHEET_ID = "1KvlmwEq3FcHmQTZHlFi7RhCakF6beVFyRcMva4ihFWc";
const CSV_URL = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&sheet=Ledger`;
const SHEET_URL = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/edit?usp=sharing`;
const AGENCY_EMAIL = "aimarketingagency.riga@gmail.com";
const TZ = "Europe/Riga";

// The 8 AI employees, numbered and grouped the way the professor's sheet lists them (10 Dec 2026).
// kit = the ai-employees package that does the work. Ledger rows are matched by kit, so rows logged
// under the old role names (e.g. "Content Writer (Social Media Employee)") still land on the right person.
const AGENTS = [
  { n:1, team:"Sales",                 role:"Lead Generator",                 kit:"Sales Employee",                 short:"LG",
    does:"Finds brands that need marketing and adds them as leads (target: 1,000 leads)" },
  { n:2, team:"Sales",                 role:"Lead Closer",                    kit:"GTM Engineer",                   short:"LC",
    does:"Prepares the proposal, sends it and follows up until the lead becomes a client" },
  { n:3, team:"Client delivery",       role:"Project Manager",                kit:"Chief of Staff",                 short:"PM",
    does:"The client's contact person: answers the client chat and checks every run" },
  { n:4, team:"Client delivery",       role:"Client Support",                 kit:"Customer Satisfaction Employee", short:"CS",
    does:"Sorts comments, DMs and emails and drafts replies" },
  { n:5, team:"Strategy",              role:"Brand & Content Strategist",     kit:"SEO/AEO Employee",               short:"BS",
    does:"Researches audiences, competitors and market trends to shape campaign direction and messaging" },
  { n:6, team:"Creative & Production", role:"Creative Director & Copywriter", kit:"Social Media Employee",          short:"CD",
    does:"Guides the visual and conceptual direction; writes headlines, ad copy, scripts and captions" },
  { n:7, team:"Creative & Production", role:"Designer & Video Producer",      kit:"Web Dev Employee",               short:"DV",
    does:"Creates images, posters, reels, ad layouts, web interfaces and brand materials" },
  { n:8, team:"Analytics",             role:"Performance Analyst",            kit:"Ad Manager Employee",            short:"PA",
    does:"Reads ad and engagement numbers and suggests what to change" },
];
const agentByRole = role => AGENTS.find(a => a.role === role);
// Roles that work on a client's brand (the two sales roles work for the agency itself).
const DELIVERY_ROLES = AGENTS.filter(a => a.team !== "Sales").map(a => a.role);

// ---- Subscription plans (prices in EUR per month). Edit here; both dashboards read this. ----
// Plan 1 / 2 / 3 as set by the professor: images or posters plus Instagram reels each month; Plan 3 adds text content.
// checkout: paste a Stripe Payment Link (https://buy.stripe.com/...) to take card payments.
// While it is empty, the checkout is a demo and the agency confirms the plan by email.
const PLANS = [
  { id:"starter", name:"Plan 1", tier:"Starter", price:10, checkout:"", images:5, reels:1, text:false, report:"Monthly report",
    team:["Project Manager", "Creative Director & Copywriter", "Designer & Video Producer"],
    features:["5 images or posters a month", "1 Instagram reel a month", "Made from your logo, details and photos",
              "Chat with your project manager", "Every post waits for your approval", "Monthly report"] },
  { id:"growth", name:"Plan 2", tier:"Growth", price:25, checkout:"", images:10, reels:2, text:false, report:"Weekly report", popular:true,
    team:["Project Manager", "Creative Director & Copywriter", "Designer & Video Producer", "Brand & Content Strategist", "Client Support"],
    features:["Everything in Plan 1", "10 images or posters a month", "2 Instagram reels a month",
              "Content plan from audience and competitor research", "Reply drafts for comments and DMs", "Weekly report"] },
  { id:"pro", name:"Plan 3", tier:"Pro", price:49, checkout:"", images:15, reels:3, text:true, report:"Daily email brief",
    team:["Project Manager", "Creative Director & Copywriter", "Designer & Video Producer", "Brand & Content Strategist", "Client Support", "Performance Analyst"],
    features:["Everything in Plan 2", "15 images or posters a month", "3 Instagram reels a month",
              "Text content: captions, LinkedIn and blog posts, newsletter", "Ad and engagement review every week", "Daily email brief"] },
];
const planById = id => PLANS.find(p => p.id === id);
const planLine = p => `${p.images} images · ${p.reels} reel${p.reels > 1 ? "s" : ""}${p.text ? " · text" : ""}`;

// Every new client gets their first FREE_MONTHS months free on any plan; billing starts after that.
const FREE_MONTHS = 2;
const addMonths = (iso, n) => { const d = new Date(iso + "T12:00:00Z"); d.setUTCMonth(d.getUTCMonth() + n); return d.toISOString().slice(0, 10); };

// Clients and their subscriptions. Payment is not connected to a provider yet: status is set by hand.
// freeUntil and renews (next payment date) are worked out from "since".
// login + code: demo client login for the static site (see the note at loginClient below).
const CLIENTS = [
  { id:"firstcommit", name:"First Commit", handle:"@firstcommit.tips", initials:"FC", about:"Tech tips for beginners",
    plan:"starter", status:"active", since:"2026-12-03", login:"firstcommit", code:"FC-2026" },
].map(c => {
  const freeUntil = addMonths(c.since, FREE_MONTHS);
  let renews = freeUntil;
  while (new Date(renews + "T12:00:00Z") <= Date.now()) renews = addMonths(renews, 1);
  return { ...c, freeUntil, renews };
});
const onFree = c => Date.now() < new Date(c.freeUntil + "T12:00:00Z");
// mrr(): what active clients pay now; mrrFull(): what they will pay once every free period has ended
const mrr = () => CLIENTS.filter(c => c.status === "active" && !onFree(c)).reduce((s, c) => s + planById(c.plan).price, 0);
const mrrFull = () => CLIENTS.filter(c => c.status === "active").reduce((s, c) => s + planById(c.plan).price, 0);
const eur = n => "€" + n.toFixed(2);

// Plain-language names for routines a client would recognise.
const PLAIN = {
  "soc-draft-queue":"Drafted Instagram posts",
  "soc-calendar-standup":"Checked the posting calendar",
  "soc-intake-and-voice":"Learned your brand voice",
  "seo-intake-and-map":"Mapped your website and topics",
  "seo-standup":"Planned today's research",
  "seo-calendar-refill":"Filled the content calendar",
  "seo-draft-run":"Checked your site for search engines",
};

// Snapshot of the ledger on 3 Dec 2026 11:15 (used only if the live Sheet can't be read).
const SNAPSHOT = [
  ["Content Writer (Social Media Employee)","soc-calendar-standup","skipped-out-of-window","soc-calendar-standup|2026-11-05|2026-11-05T12:47:20+05:30"],
  ["Content Writer (Social Media Employee)","soc-intake-and-voice: voice/voice.md","partial","soc-intake-and-voice|2026-11|2026-11-05T12:48:36+05:30"],
  ["Lead Researcher (SEO/AEO Employee)","seo-intake-and-map: strategy/properties.md (1 property)","partial","seo-intake-and-map|2026-12|2026-12-03T11:05:26+02:00"],
  ["Lead Researcher (SEO/AEO Employee)","seo-standup: brief-latest.md (2 today, 10 waiting, 2 blocked)","ok","seo-standup|2026-12-03|2026-12-03T11:07:56+02:00"],
  ["Lead Researcher (SEO/AEO Employee)","seo-calendar-refill: calendar/CALENDAR.md (+6 entries)","ok","seo-calendar-refill|2026-W49|2026-12-03T11:10:54+02:00"],
  ["Lead Researcher (SEO/AEO Employee)","seo-draft-run: sitemap.xml (1 URL removed, uncommitted)","ok","seo-draft-run|2026-12-03|2026-12-03T11:11:40+02:00"],
  ["Content Writer (Social Media Employee)","soc-draft-queue: state/soc-draft-queue.json (1)","partial","soc-draft-queue|2026-12-03|2026-12-03T10:59:33+02:00"],
  ["Content Writer (Social Media Employee)","soc-calendar-standup: brief-latest.md (0 due today, 6 missed, 1 blocked)","ok","soc-calendar-standup|2026-12-03|2026-12-03T11:14:06+02:00"],
  ["Content Writer (Social Media Employee)","soc-draft-queue: queue/2026-12-03-instagram.md (1 draft)","ok","soc-draft-queue|2026-12-03|2026-12-03T11:15:38+02:00"],
].map(([agent, task, status, key]) => ({ agent, task, status, key }));

function parseCSV(text) {
  const rows = []; let row = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"' && text[i+1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; }
    else if (c === '"') q = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
    else if (c !== "\r") cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

function normalise(list) {
  return list.map(r => {
    const parts = (r.key || "").split("|");
    const ts = new Date(parts.pop());
    const s = (r.status || "").toLowerCase();
    const kind = s === "ok" ? "ok" : s === "partial" ? "warn" : s === "failed" ? "bad" : "skip";
    const a = AGENTS.find(x => (r.agent || "").includes("(" + x.kit + ")") || (r.agent || "").startsWith(x.role));
    return { ...r, ts, kind, role: a ? a.role : r.agent, short: a ? a.short : "AI", routine: parts[0] };
  }).filter(r => !isNaN(r.ts)).sort((a, b) => b.ts - a.ts);
}

async function loadLedger() {
  try {
    const res = await fetch(CSV_URL, { cache:"no-store" });
    if (!res.ok) throw new Error(res.status);
    const data = parseCSV(await res.text());
    const head = data.shift().map(h => h.trim().toLowerCase());
    const col = n => head.findIndex(h => h.startsWith(n));
    const iA = col("agent"), iT = col("task"), iS = col("output"), iK = col("key");
    const rows = data.filter(r => r[iK]).map(r => ({ agent:r[iA], task:r[iT], status:r[iS], key:r[iK] }));
    if (!rows.length) throw new Error("empty");
    return { rows: normalise(rows), live: true };
  } catch (e) {
    return { rows: normalise(SNAPSHOT), live: false };
  }
}

const fmt = (d, o) => new Intl.DateTimeFormat("en-GB", { timeZone:TZ, ...o }).format(d);
const fmtTime = d => fmt(d, { day:"numeric", month:"short", hour:"2-digit", minute:"2-digit" });
const fmtDate = d => fmt(new Date(d), { day:"numeric", month:"short", year:"numeric" });
const dayKey = d => fmt(d, { year:"numeric", month:"2-digit", day:"2-digit" });
const ago = d => { const m = Math.round((Date.now() - d) / 60000);
  if (m < 60) return m + " min ago"; const h = Math.round(m / 60); if (h < 48) return h + " h ago"; return Math.round(h / 24) + " days ago"; };
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" }[c]));
const COLORS = { ok:"#4ee28f", warn:"#f5b942", bad:"#ff6b5e", skip:"#6f655d" };
const LABEL = { ok:"ok", warn:"partial", bad:"failed", skip:"skipped" };
const tag = (kind, text) => `<span class="tag ${kind}"><i class="dot ${kind}"></i>${esc(text)}</span>`;

// Running total of runs per day, drawn as a smooth orange area with a hover tooltip.
function areaChart(el, rows, nDays, unit = "runs") {
  const W = Math.max(260, el.clientWidth), H = +(el.dataset.h || 230);
  const P = { l:4, r:40, t:14, b:26 };
  const days = []; for (let i = nDays - 1; i >= 0; i--) days.push(new Date(Date.now() - i * 864e5));
  const keys = days.map(dayKey);
  let total = rows.filter(r => r.ts < days[0] && !keys.includes(dayKey(r.ts))).length;
  const pts = days.map((d, i) => { const n = rows.filter(r => dayKey(r.ts) === keys[i]).length; total += n; return { d, n, total }; });
  const top = Math.max(4, Math.ceil(Math.max(...pts.map(p => p.total)) * 1.2 / 4) * 4);
  const x = i => P.l + (W - P.l - P.r) * i / (pts.length - 1);
  const y = v => P.t + (H - P.t - P.b) * (1 - v / top);
  let line = `M${x(0)},${y(pts[0].total)}`;
  for (let i = 1; i < pts.length; i++) { const mx = (x(i - 1) + x(i)) / 2; line += ` C${mx},${y(pts[i-1].total)} ${mx},${y(pts[i].total)} ${x(i)},${y(pts[i].total)}`; }
  const area = `${line} L${x(pts.length - 1)},${H - P.b} L${x(0)},${H - P.b} Z`;
  let grid = "";
  for (let g = 0; g <= 4; g++) { const v = top * g / 4, yy = y(v);
    grid += `<line x1="${P.l}" x2="${W - P.r + 6}" y1="${yy}" y2="${yy}" stroke="rgba(255,255,255,.06)" stroke-dasharray="${g ? "3 5" : ""}"/>
             <text x="${W}" y="${yy + 4}" fill="#6f655d" font-size="11" text-anchor="end">${v}</text>`; }
  const ticks = Math.min(6, pts.length);
  for (let t = 0; t < ticks; t++) { const i = Math.round(t * (pts.length - 1) / (ticks - 1));
    grid += `<text x="${x(i)}" y="${H - 6}" fill="#6f655d" font-size="11" text-anchor="${t === 0 ? "start" : t === ticks - 1 ? "end" : "middle"}">${fmt(pts[i].d, { day:"numeric", month:"short" })}</text>`; }
  const id = "g" + Math.random().toString(36).slice(2, 8);
  el.innerHTML = `<svg width="${W}" height="${H}">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" style="stop-color:var(--orange)" stop-opacity=".55"/><stop offset=".7" style="stop-color:var(--orange)" stop-opacity=".08"/><stop offset="1" style="stop-color:var(--orange)" stop-opacity="0"/>
    </linearGradient></defs>
    ${grid}
    <path d="${area}" fill="url(#${id})"/>
    <path d="${line}" fill="none" style="stroke:var(--orange2)" stroke-width="2"/>
    <line class="vl" y1="${P.t}" y2="${H - P.b}" stroke="rgba(255,255,255,.25)" stroke-dasharray="3 4" opacity="0"/>
    <circle class="mk" r="6" fill="#fff" style="stroke:var(--orange)" stroke-width="3" opacity="0"/>
    <rect x="0" y="0" width="${W}" height="${H}" fill="transparent"/>
  </svg><div class="tip"></div>`;
  const svg = el.querySelector("svg"), tip = el.querySelector(".tip"), mk = el.querySelector(".mk"), vl = el.querySelector(".vl");
  const show = i => {
    const p = pts[i], cx = x(i), cy = y(p.total);
    mk.setAttribute("cx", cx); mk.setAttribute("cy", cy); mk.setAttribute("opacity", 1);
    vl.setAttribute("x1", cx); vl.setAttribute("x2", cx); vl.setAttribute("opacity", 1);
    tip.innerHTML = `<span>${fmt(p.d, { day:"2-digit", month:"short", year:"numeric" })}</span><b>${p.total} ${unit} total</b><span>${p.n ? "+" + p.n + " that day" : "no runs that day"}</span>`;
    tip.style.left = Math.min(W - 70, Math.max(70, cx)) + "px"; tip.style.top = (cy - 14) + "px"; tip.style.opacity = 1;
  };
  svg.addEventListener("pointermove", e => {
    const bx = e.clientX - svg.getBoundingClientRect().left;
    show(Math.max(0, Math.min(pts.length - 1, Math.round((bx - P.l) / ((W - P.l - P.r) / (pts.length - 1))))));
  });
  svg.addEventListener("pointerleave", () => { tip.style.opacity = 0; mk.setAttribute("opacity", 0); vl.setAttribute("opacity", 0); });
  return pts;
}

// Coloured status strip under the chart (the green/grey timeline in the reference).
function statusStrip(el, legendEl, rows) {
  const c = { ok:0, warn:0, bad:0, skip:0 }; rows.forEach(r => c[r.kind]++);
  el.innerHTML = Object.keys(c).filter(k => c[k]).map(k => `<i style="flex:${c[k]};background:${COLORS[k]}"></i>`).join("") || '<i style="flex:1;background:#2a221c"></i>';
  legendEl.innerHTML = Object.keys(c).map(k => `<span><i class="dot ${k}"></i>${LABEL[k]} <b>${c[k]}</b></span>`).join("");
}

// Vertical bars; the tallest bar is highlighted green.
function barChart(el, items) {
  const max = Math.max(1, ...items.map(i => i.value));
  const hi = items.reduce((b, i, n) => i.value > items[b].value ? n : b, 0);
  el.innerHTML = items.map((it, n) => `<div class="bcol" title="${esc(it.title || it.label)}: ${it.value}">
    <div class="btrack"><div class="bar ${n === hi && it.value ? "hi" : ""}" style="height:${Math.max(3, it.value / max * 100)}%"><span class="v">${it.value}</span></div></div>
    <div class="lbl">${esc(it.label)}</div></div>`).join("");
}

// Stack of all plan cards. Tap (or Enter) a card at the back to bring it to the front.
// info(plan) returns { tag, html } for the card; onSelect(plan) runs whenever the front card changes.
function planStack(el, current, info, onSelect) {
  let order = [current, ...PLANS.map(p => p.id).filter(id => id !== current)];
  el.innerHTML = PLANS.map(p => `<div class="plancard pc-${p.id}" data-id="${p.id}" tabindex="0" role="button" aria-label="Show the ${p.name} plan">
      <div class="ptop"><span class="pname">${p.name.toUpperCase()}</span><span class="ptag"></span></div>
      <div class="chipgfx"></div><div class="pfoot"></div></div>`).join("");
  const cards = [...el.querySelectorAll(".plancard")];
  const paint = () => {
    cards.forEach(c => {
      const rank = order.indexOf(c.dataset.id), p = planById(c.dataset.id), f = info(p);
      c.dataset.rank = rank;
      c.setAttribute("aria-pressed", rank === 0);
      c.querySelector(".ptag").innerHTML = f.tag;
      c.querySelector(".pfoot").innerHTML = f.html;
    });
    if (onSelect) onSelect(planById(order[0]));
  };
  const pick = id => {
    if (order[0] === id) return;
    order = [id, ...order.filter(x => x !== id)];
    paint();
    const front = cards.find(c => c.dataset.id === id);
    front.classList.remove("pop"); void front.offsetWidth; front.classList.add("pop");
  };
  cards.forEach(c => {
    c.addEventListener("click", () => pick(c.dataset.id));
    c.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(c.dataset.id); } });
  });
  paint();
  return pick;
}

// Range buttons ("7 days / 30 days / 90 days").
function bindSeg(el, cb) {
  el.querySelectorAll("button").forEach(b => b.onclick = () => {
    el.querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b)); cb(+b.dataset.v);
  });
}

// Highlight the rail icon (client) or top tab (agency) of the section on screen.
function railSpy() {
  const links = [...document.querySelectorAll(".rail a[href^='#'], .topnav a[href^='#']")];
  const secs = links.map(a => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  const set = () => {
    const tops = secs.map(s => ({ s, top: s.getBoundingClientRect().top }));
    let cur = secs[0];
    if (window.scrollY > 40) {
      const passed = tops.filter(t => t.top < 140).sort((a, b) => b.top - a.top);
      if (passed.length) cur = passed[0].s;
      if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) cur = tops.sort((a, b) => b.top - a.top)[0].s;
    }
    links.forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + cur.id));
  };
  window.addEventListener("scroll", set, { passive:true }); set();
}

function sourceBadge(el, live) {
  el.innerHTML = live ? '<i class="dot ok pulse"></i>Live from Google Sheet' : '<i class="dot warn"></i>Snapshot · 3 Dec 11:15';
}

// =====================================================================================
// Workspace data: client login, brand kit uploads, PM chat, leads and task assignment.
// GitHub Pages has no server, so this is kept in the browser (localStorage). Both dashboards
// are on the same site, so they share it: a message the client sends shows up in the boss
// dashboard in the same browser. To share across devices, these keys can later be moved to
// the Apps Script web app (bridges/sheet-bridge.gs) as extra Sheet tabs.
// =====================================================================================
const store = {
  get(key, seed) {
    try { const v = localStorage.getItem("ama." + key); if (v !== null) return JSON.parse(v); } catch (e) {}
    const s = typeof seed === "function" ? seed() : seed;
    if (s !== undefined) store.set(key, s);
    return s;
  },
  set(key, value) { try { localStorage.setItem("ama." + key, JSON.stringify(value)); return true; } catch (e) { return false; } },
};
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const nowISO = () => new Date().toISOString();
// Re-render when the other dashboard (another tab) changes the shared data.
const onStoreChange = cb => window.addEventListener("storage", e => { if (e.key && e.key.startsWith("ama.")) cb(e.key.slice(4)); });

// ---- client login (demo) ----
// A static page cannot keep a secret: anyone can read this file. The login separates the client
// view from the boss view for the course demo; real accounts need a backend (e.g. Firebase Auth).
const SESSION_KEY = "ama.client";
const currentClient = () => { try { return CLIENTS.find(c => c.id === sessionStorage.getItem(SESSION_KEY)) || null; } catch (e) { return null; } };
const loginClient = (login, code) => {
  const c = CLIENTS.find(x => x.login === login.trim().toLowerCase() && x.code === code.trim().toUpperCase());
  if (c) try { sessionStorage.setItem(SESSION_KEY, c.id); } catch (e) {}
  return c || null;
};
const logoutClient = () => { try { sessionStorage.removeItem(SESSION_KEY); } catch (e) {} };

// ---- chat between a client and their Project Manager ----
const chatKey = id => "chat." + id;
const getChat = id => store.get(chatKey(id), () => [
  { id:uid(), from:"pm", ts:"2026-12-03T12:00:00+02:00",
    text:"Hi! I'm your Project Manager at AI Marketing Agency. Upload your logo, company details and any photos in Brand kit, and write here whenever you need something." },
]);
const addChat = (id, from, text) => { const t = getChat(id); t.push({ id:uid(), from, text, ts:nowISO() }); store.set(chatKey(id), t); return t; };
// Draw a chat thread. "me" is the side whose bubbles go on the right.
function renderChat(el, thread, me) {
  el.innerHTML = thread.map(m => `<div class="msg ${m.from === me ? "me" : ""}">
      <div class="bub">${esc(m.text).replace(/\n/g, "<br>")}</div>
      <div class="meta">${m.from === "pm" ? "Project Manager" : "Client"} · ${fmtTime(new Date(m.ts))}</div></div>`).join("")
    || '<div class="dimtxt">No messages yet.</div>';
  el.scrollTop = el.scrollHeight;
}

// ---- brand kit the client uploads: details, logo, raw images ----
const brandKey = id => "brand." + id;
const getBrand = id => store.get(brandKey(id), null) || { details:{}, logo:null, images:[], savedAt:null };
const saveBrand = (id, kit) => store.set(brandKey(id), { ...kit, savedAt:nowISO() });
const BRAND_FIELDS = [
  ["company", "Company name"], ["web", "Website or Instagram"], ["industry", "Industry"],
  ["offer", "What you sell", true], ["audience", "Who your customers are", true], ["colours", "Brand colours"], ["notes", "Anything else we should know", true],
];
// Shrink an uploaded image so it fits in browser storage (about 5 MB in total).
function shrinkImage(file, max = 900, type = "image/jpeg") {
  return new Promise((ok, fail) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      ok({ id:uid(), name:file.name, src:c.toDataURL(type, .82) });
    };
    img.onerror = () => { URL.revokeObjectURL(url); fail(new Error("Not an image: " + file.name)); };
    img.src = url;
  });
}

// ---- leads: Lead Generator finds them, Lead Closer turns them into clients ----
// Stages follow the professor's columns: lead information → proposal (view / edit / send) → sent → waiting from client → client.
const STAGES = [
  { id:"new",      name:"New lead",            hint:"information" },
  { id:"proposal", name:"Proposal",            hint:"view · edit · send" },
  { id:"sent",     name:"Proposal sent",       hint:"sent by email" },
  { id:"waiting",  name:"Waiting from client", hint:"followed up" },
  { id:"won",      name:"Client",              hint:"signed" },
];
const LEAD_TARGET = 1000;
// Sample leads so the board isn't empty in the demo; they are marked "sample" and use example.com addresses.
const getLeads = () => store.get("leads", () => [
  { id:uid(), sample:true, stage:"new",      name:"Kods Coffee",        contact:"Owner",         email:"hello@example.com", web:"instagram.com/example", industry:"Café",        plan:"starter", notes:"Posts rarely; no reels yet.", created:"2026-12-08" },
  { id:uid(), sample:true, stage:"new",      name:"Daugava Bike Repair", contact:"Manager",      email:"info@example.com",  web:"example.com",          industry:"Local service", plan:"starter", notes:"Wants more spring bookings.", created:"2026-12-09" },
  { id:uid(), sample:true, stage:"proposal", name:"Studio Lumen",       contact:"Photographer",  email:"studio@example.com", web:"example.com",         industry:"Photography", plan:"growth", notes:"Needs reels showing shoots.", created:"2026-12-05" },
  { id:uid(), sample:true, stage:"sent",     name:"Baltic Yoga Loft",   contact:"Founder",       email:"loft@example.com",  web:"example.com",          industry:"Fitness",     plan:"growth", notes:"", created:"2026-12-02", sentAt:"2026-12-07T10:00:00+02:00" },
  { id:uid(), sample:true, stage:"waiting",  name:"Old Town Books",     contact:"Owner",         email:"books@example.com", web:"example.com",          industry:"Retail",      plan:"pro",    notes:"Asked for a call next week.", created:"2026-11-28", sentAt:"2026-12-01T10:00:00+02:00" },
  { id:uid(), sample:false, stage:"won",     name:"First Commit",       contact:"Anandhu, Sudev, Afnan", email:"", web:"instagram.com/firstcommit.tips", industry:"Education", plan:"starter", notes:"Our first client · signed 3 Dec 2026.", created:"2026-12-01" },
]);
const saveLeads = list => store.set("leads", list);
function proposalFor(l) {
  const p = planById(l.plan) || PLANS[0];
  return `Hi ${l.contact || l.name},

Thank you for your time. Here is our proposal for ${l.name}.

What we'll do
- ${p.images} images or posters and ${p.reels} Instagram reel${p.reels > 1 ? "s" : ""} every month${p.text ? ", plus text content (captions, LinkedIn and blog posts, newsletter)" : ""}
- Made from your logo, company details and your own photos, in your brand style
- A project manager you can chat with directly in your client dashboard
- Nothing is posted without your approval

Plan: ${p.name} (${p.tier}), €${p.price} per month
Your first ${FREE_MONTHS} months are free. Cancel any time.

Next step: reply "yes" and we'll send your client dashboard login.

Best regards,
AI Marketing Agency
${AGENCY_EMAIL}`;
}

// ---- task assignment: who is working on what ----
const TASK_STATUS = { todo:"to do", doing:"working on", done:"done" };
const getTasks = () => store.get("tasks", () => [
  { id:uid(), role:"Lead Generator", task:"Build the lead list: small brands in Riga with weak Instagram (target 1,000)", for:"Agency", due:"2026-12-31", status:"doing" },
  { id:uid(), role:"Lead Closer", task:"Proposal for Studio Lumen (sample lead)", for:"Agency", due:"2026-12-12", status:"doing" },
  { id:uid(), role:"Project Manager", task:"Weekly check-in and chat replies", for:"First Commit", due:"2026-12-11", status:"doing" },
  { id:uid(), role:"Client Support", task:"Sort comments and DMs on @firstcommit.tips", for:"First Commit", due:"2026-12-14", status:"todo" },
  { id:uid(), role:"Brand & Content Strategist", task:"Content calendar for week 49 (6 entries)", for:"First Commit", due:"2026-12-03", status:"done" },
  { id:uid(), role:"Creative Director & Copywriter", task:"Intro post copy: \"Every developer has a first commit\"", for:"First Commit", due:"2026-12-03", status:"done" },
  { id:uid(), role:"Creative Director & Copywriter", task:"Caption and script for tip post #2 (Git basics)", for:"First Commit", due:"2026-12-12", status:"doing" },
  { id:uid(), role:"Designer & Video Producer", task:"Intro post image (001 / Hello, World)", for:"First Commit", due:"2026-12-03", status:"done" },
  { id:uid(), role:"Designer & Video Producer", task:"Reel 1: a first commit in 15 seconds", for:"First Commit", due:"2026-12-15", status:"doing" },
  { id:uid(), role:"Performance Analyst", task:"Connect Instagram insights (needs a professional account)", for:"First Commit", due:"2026-12-18", status:"todo" },
]);
const saveTasks = list => store.set("tasks", list);

// ---- small modal used for lead info, proposals and new tasks ----
function openModal(title, html, onReady) {
  let back = document.getElementById("mback");
  if (!back) {
    back = document.createElement("div"); back.id = "mback"; back.className = "mback";
    back.innerHTML = `<div class="modal" role="dialog" aria-modal="true"><button class="x" aria-label="Close">×</button><h4></h4><div class="mbody"></div></div>`;
    document.body.appendChild(back);
    back.addEventListener("click", e => { if (e.target === back || e.target.closest(".x")) closeModal(); });
    document.addEventListener("keydown", e => { if (e.key === "Escape") closeModal(); });
  }
  back.querySelector("h4").textContent = title;
  back.querySelector(".mbody").innerHTML = html;
  back.classList.add("open");
  if (onReady) onReady(back.querySelector(".mbody"));
  const f = back.querySelector("input, textarea, select"); if (f) setTimeout(() => f.focus(), 80);
}
function closeModal() { const b = document.getElementById("mback"); if (b) b.classList.remove("open"); }
