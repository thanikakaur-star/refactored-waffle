// Generates the Kaur Care consultancy site (static HTML) into public/consultancy/.
// Pages: index (/), employers, advisory, about, legal, insights hub + articles.
// Run: node scripts/generate-consultancy.mjs
// Uses the existing Kaur Care brand palette, defined in public/consultancy/site.css (see DESIGN.md).
import { writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { ARTICLES } from "./consultancy/articles.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const SITE = "https://kaurcare.com";
const out = join(__dirname, "..", "public", "consultancy");
mkdirSync(join(out, "insights"), { recursive: true });

// Only state an ICO registration when a real reference is supplied (ICO_REF=...).
const ICO_REF = (process.env.ICO_REF || "").trim();
const DATA_LINE = ICO_REF
  ? `Kaur Care is registered with the Information Commissioner's Office (ref ${ICO_REF}) and handles personal data under UK GDPR.`
  : "Kaur Care handles personal data under UK GDPR. See our privacy policy for details.";
const TRUST_DATA = ICO_REF ? "ICO registered, UK GDPR compliant" : "UK GDPR aligned data handling";

const DISCLAIMER =
  "Kaur Care provides health navigation, policy literacy, and communication advocacy services. We do not provide clinical diagnosis, medical treatment, or prescribing. Always consult a qualified healthcare professional for medical emergencies or clinical advice. In an emergency call 999. For urgent advice call NHS 111.";

const SERVICES = [
  ["workshop", "Corporate workshop and toolkit"],
  ["start-small", "Start small: lunch and learn, pilot, call bundle or toolkit"],
  ["retainer", "Ongoing staff support"],
  ["audit", "Health equity and pathway audit"],
  ["partner", "Partnership: community, charity or university"],
  ["licence", "Staff licence for the prep tools"],
  ["prep-call", "One-to-one appointment prep call (£19)"],
  ["other", "Something else"],
];

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

const FONTS = `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap">`;
const SVG = (d) => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ARROW = SVG('<path d="M5 12h14M13 6l6 6-6 6"/>');
const CHEV = SVG('<path d="M6 9l6 6 6-6"/>');
const MENU = SVG('<path d="M4 7h16M4 12h16M4 17h16"/>');
const CLOSE = SVG('<path d="M6 6l12 12M18 6L6 18"/>');

function nav() {
  return `<nav class="nav" aria-label="Main"><div class="wrap">
<a class="logo" href="/" aria-label="Kaur Care home"><img class="emblem" src="/logo-emblem.png" alt="" width="40" height="40"><img class="wm" src="/consultancy/logo-wordmark.png" alt="Kaur Care" width="125" height="28"></a>
<div class="links">
<a href="/prep-tools" style="font-weight:700">Appointment brief</a>
<a href="/employers">For Employers</a>
<a href="/advisory">Advisory &amp; Audits</a>
<div class="dropdown"><button class="dd" type="button" aria-expanded="false" aria-haspopup="true">NHS Tools ${CHEV}</button>
<div class="menu" role="menu">
<a role="menuitem" href="/prep-tools">Appointment brief<small>Preview free, £4.99 for the full page</small></a>
<a role="menuitem" href="/tools/right-to-choose">Right to Choose letters<small>Draft a polite written request</small></a>
<a role="menuitem" href="/tools/sbar">SBAR GP brief builder<small>A one-page appointment brief</small></a>
<a role="menuitem" href="/tools/pharmacy-first">Pharmacy First checker<small>Same-day pharmacist help</small></a>
<a role="menuitem" href="/nhs-search">NHS search for individuals<small>Find care near you</small></a>
</div></div>
<a href="/insights">Insights</a>
<a href="/about">About</a>
<a class="btn primary sm" href="/employers#book" data-book="workshop">Book a Discovery Call</a>
</div>
<a class="btn primary sm nav-brief" href="/prep-tools">My brief</a>
<button class="burger" type="button" aria-label="Menu" aria-expanded="false">${MENU}</button>
</div></nav>
<div class="drawer" aria-label="Mobile menu">
<a href="/prep-tools" style="font-weight:700">Appointment brief</a>
<a href="/nhs-search">For Individuals</a>
<a href="/employers">For Employers</a>
<a href="/advisory">Advisory &amp; Audits</a>
<a href="/insights">Insights</a>
<a href="/about">About</a>
<div class="sub">
<span class="kicker" style="margin:14px 0 4px">NHS tools</span>
<a href="/nhs-search">NHS search</a>
<a href="/tools/right-to-choose">Right to Choose letters</a>
<a href="/tools/sbar">SBAR GP brief builder</a>
<a href="/tools/pharmacy-first">Pharmacy First checker</a>
<a href="/journal">Journal</a>
</div>
<a class="btn primary" href="/employers#book" data-book="workshop">Book a Discovery Call</a>
</div>`;
}

function footer() {
  return `<footer><div class="wrap">
<div class="cols">
<div><div class="logo" style="margin-bottom:12px"><img class="emblem" src="/logo-emblem.png" alt="" width="44" height="44"><img class="wm" src="/consultancy/logo-wordmark-white.png" alt="Kaur Care" width="138" height="31"></div>
<p>UK health navigation and policy consultancy for employers, charities and health organisations.</p>
<p><a href="mailto:admin@kaurcare.com">admin@kaurcare.com</a></p></div>
<div><h4>Kaur Pathways</h4><ul><li><a href="/employers">For employers</a></li><li><a href="/advisory">Advisory and audits</a></li><li><a href="/advisory#ekta">Ekta: uniting faith and care</a></li><li><a href="/work-with-us">Partner with us</a></li><li><a href="/work-with-us#prep-call">One-to-one prep call</a></li><li><a href="/employers#book">Book a discovery call</a></li></ul></div>
<div><h4>NHS tools</h4><ul><li><a href="/tools/right-to-choose">Right to Choose letters</a></li><li><a href="/tools/sbar">SBAR GP brief</a></li><li><a href="/tools/pharmacy-first">Pharmacy First checker</a></li><li><a href="/nhs-search">NHS search</a></li></ul></div>
<div><h4>Company</h4><ul><li><a href="/insights">Insights</a></li><li><a href="/about">About</a></li><li><a href="/glossary">Plain-English glossary</a></li><li><a href="/legal">Legal and data protection</a></li><li><a href="/privacy">Privacy</a></li><li><a href="/terms">Terms</a></li></ul></div>
</div>
<div class="legalbox"><p><strong>Scope of service.</strong> ${esc(DISCLAIMER)}</p><p>${esc(DATA_LINE)}</p><p>&copy; ${new Date().getFullYear()} Kaur Care. All rights reserved.</p></div>
</div></footer>`;
}

function formFields(idp) {
  return `<div class="row"><div><label for="${idp}-name">Name</label><input id="${idp}-name" name="name" required autocomplete="name"></div>
<div><label for="${idp}-email">Work email</label><input id="${idp}-email" name="email" type="email" required autocomplete="email"></div></div>
<div class="row"><div><label for="${idp}-company">Company name</label><input id="${idp}-company" name="company" required autocomplete="organization"></div>
<div><label for="${idp}-size">Team size</label><select id="${idp}-size" name="teamSize"><option value="">Select</option><option>1 to 49</option><option>50 to 199</option><option>200 to 499</option><option>500 or more</option><option>Not an employer</option></select></div></div>
<div><label for="${idp}-service">Service interest</label><select id="${idp}-service" name="service">${SERVICES.map(([v, l]) => `<option value="${v}">${l}</option>`).join("")}</select></div>
<div><label for="${idp}-msg">Message</label><textarea id="${idp}-msg" name="message" placeholder="What are you trying to solve?"></textarea></div>
<div class="hp" aria-hidden="true"><label>Leave blank<input name="website" tabindex="-1" autocomplete="off"></label></div>
<button class="btn primary" type="submit">Send enquiry</button>
<div class="status" role="status" aria-live="polite"></div>
<p class="fine">Please do not include any personal health information. We use these details only to reply to your enquiry.</p>`;
}

function modal() {
  return `<div class="modal" id="booking-modal" role="dialog" aria-modal="true" aria-labelledby="bm-title" aria-hidden="true"><div class="box">
<button class="x" type="button" aria-label="Close">${CLOSE}</button>
<h2 id="bm-title" style="font-size:28px">Book a discovery call</h2>
<p class="fine" style="font-size:14.5px">Tell us a little about your organisation. We reply within two working days to arrange a 20-minute call.</p>
<form class="form" data-enquiry>${formFields("bm")}</form>
<p class="fine" style="margin-top:14px">${esc(DISCLAIMER)}</p></div></div>`;
}

// Home page only: most Instagram visitors land on "/" (the employer page). Give
// individuals a clear route to the free search and the paid tools.
const INDIVIDUAL_BAR = `<div class="kc-ind-bar"><span>Here for yourself?</span> <a href="https://buy.stripe.com/14A00i57R85J4qV0Z6cZa00" rel="noopener">Book a 20-minute prep call with a nurse, £19 &rarr;</a> <a href="/nhs-search">Free NHS search</a> <a href="/prep-tools">GP brief from £4.99</a></div>`;
const INDIVIDUAL_POP = `<aside class="kc-ind-pop" id="kc-ind-pop" aria-label="For individuals" hidden>
<button type="button" class="kc-ind-x" aria-label="Close">${CLOSE}</button>
<p class="kc-ind-k">For individuals</p>
<p class="kc-ind-h">Got a GP appointment <em>coming up?</em></p>
<p class="kc-ind-t">Talk it through with a registered nurse (UK) in a 20-minute video call, and leave knowing what to say first and what to ask. Non-clinical, not medical advice.</p>
<p class="kc-ind-p">£19 for 20 minutes. Pay securely, then pick a time.</p>
<a class="btn primary" href="https://buy.stripe.com/14A00i57R85J4qV0Z6cZa00" rel="noopener">Book a prep call</a>
<a class="kc-ind-l" href="/nhs-search">Or start the free NHS search &rarr;</a>
</aside>
<style>
.kc-ind-bar{background:#2D5A47;color:#FAF7F2;text-align:center;font-size:14.5px;padding:9px 16px;display:flex;flex-wrap:wrap;gap:6px 16px;justify-content:center}
.kc-ind-bar a{color:#F0C9B6;font-weight:700;text-decoration:underline;text-underline-offset:3px}
.kc-ind-pop{position:fixed;right:20px;bottom:20px;z-index:60;width:min(360px,calc(100vw - 32px));background:#FFFDF8;border:1px solid #E8E0D5;border-radius:0 22px 0 22px;box-shadow:0 18px 40px rgba(30,42,38,.18);padding:22px 22px 18px;transform:translateY(20px);opacity:0;transition:opacity .35s,transform .35s}
.kc-ind-pop.on{transform:none;opacity:1}
.kc-ind-x{position:absolute;top:10px;right:10px;background:none;border:0;width:36px;height:36px;cursor:pointer;color:#5d6b65}
.kc-ind-k{font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#C87A5A;margin:0 0 6px}
.kc-ind-h{font-family:var(--display,"Cormorant Garamond",serif);font-size:28px;line-height:1.05;color:#2D5A47;margin:0 0 8px}
.kc-ind-h em{color:#C87A5A}
.kc-ind-t{font-size:15px;line-height:1.45;margin:0 0 8px;color:#33433d}
.kc-ind-p{font-size:14px;font-weight:700;color:#2D5A47;margin:0 0 14px}
.kc-ind-pop .btn{display:block;text-align:center;width:100%}
.kc-ind-l{display:block;text-align:center;margin-top:10px;font-size:14px;color:#2D5A47}
@media (max-width:600px){.kc-ind-pop{right:16px;left:16px;bottom:16px;width:auto}}
@media (prefers-reduced-motion:reduce){.kc-ind-pop{transition:none}}
</style>
<script>
(function(){var p=document.getElementById("kc-ind-pop");if(!p)return;var k="kc-ind-pop-closed";
try{if(sessionStorage.getItem(k))return}catch(e){}
var shown=false;function show(){if(shown)return;shown=true;p.hidden=false;requestAnimationFrame(function(){p.classList.add("on")})}
setTimeout(show,6000);
window.addEventListener("scroll",function(){if(window.scrollY>window.innerHeight*0.6)show()},{passive:true});
p.querySelector(".kc-ind-x").addEventListener("click",function(){p.classList.remove("on");setTimeout(function(){p.hidden=true},350);try{sessionStorage.setItem(k,"1")}catch(e){}});
})();
</script>`;

function page({ path, title, description, body, schema, noBanner, type = "website" }) {
  const url = SITE + path;
  const isHome = path === "/";
  return `<!doctype html>
<html lang="en-GB"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="${type}"><meta property="og:site_name" content="Kaur Care"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${url}">
<meta name="theme-color" content="#2D5A47">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">
${FONTS}
<script>document.documentElement.classList.add("js")</script>
<link rel="stylesheet" href="/eyebrow-label.css">
<link rel="stylesheet" href="/consultancy/site.css">
${schema ? `<script type="application/ld+json">${JSON.stringify(schema)}</script>` : ""}
</head><body>

${nav()}
<main id="main">${body}</main>
${footer()}
${modal()}

<script src="/consultancy/site.js" defer></script>
</body></html>`.replaceAll("&rarr;", ARROW);
}

const pathwayCard = `<div class="pcard" aria-label="Illustrative pathway comparison">
<div class="tabs" role="tablist"><button type="button" role="tab" data-tab="std" aria-selected="true">Standard referral</button><button type="button" role="tab" data-tab="nav" aria-selected="false">Navigated pathway</button></div>
<div data-panel="std"><ol>
<li>Attend a short GP appointment without a clear structure, so the main concern can be missed.</li>
<li>Wait for a referral letter, often with no date to chase.</li>
<li>Do not know that a choice of provider may be available.</li>
<li>Chase only when something has already gone wrong.</li></ol></div>
<div data-panel="nav" hidden><ol>
<li><span><span class="tag">SBAR</span>Arrive with a one-page brief for your first 2 minutes: your story in SBAR order (a simple way to say what matters), what you think and what worries you, and what you are hoping for.</span></li>
<li><span><span class="tag">Right to Choose</span>Ask in writing whether you can be seen at a different NHS clinic, where it applies.</span></li>
<li><span><span class="tag">Ref</span>Note the referral date and reference, and diarise a polite chase.</span></li>
<li><span><span class="tag">Work</span>Start the adjustments conversation early, not after a long absence.</span></li></ol></div>
<p class="note">Illustrative only. Navigation does not guarantee a faster appointment, a diagnosis or a particular waiting time.</p></div>`;

function pillar(badge, title, copy, chips, cta, service, alt) {
  return `<article class="card pillar a4${alt ? " alt" : ""}"><span class="badge">${badge}</span><h3>${title}</h3><p>${copy}</p>
<ul class="chips">${chips.map((c) => `<li>${c}</li>`).join("")}</ul>
<a class="btn ghost sm" href="/employers#book" data-book="${service}">${cta}</a></article>`;
}

// ---------- Home ----------
const insightsPreview = ARTICLES.map(
  (a) => `<article class="card"><span class="badge">${esc(a.category)}</span><h3><a href="/insights/${a.slug}" style="text-decoration:none">${esc(a.short)}</a></h3><p class="meta">${a.readMins} min read</p><p>${esc(a.description)}</p><a href="/insights/${a.slug}" style="font-weight:700">Read the article &rarr;</a></article>`
).join("");

const insightsAsym = ARTICLES.map(
  (a, i) => `<article class="card${i === 0 ? " a7" : i === 1 ? " a5 alt" : " a12"}"><span class="badge">${esc(a.category)}</span><h3><a href="/insights/${a.slug}" style="text-decoration:none;color:inherit">${esc(a.short)}</a></h3><p class="meta">${a.readMins} MIN READ</p><p>${esc(a.description)}</p><a href="/insights/${a.slug}" style="font-weight:700">Read the article &rarr;</a></article>`
).join("");

const TOOLS = [
  ["01", "NHS Right to Choose letter generator", "Draft a clear, polite written request to your GP, with a reply deadline.", "/tools/right-to-choose"],
  ["02", "SBAR GP appointment brief builder", "Turn a messy list of worries into a one-page brief you can read out or hand over.", "/tools/sbar"],
  ["03", "Pharmacy First pathway checker", "See which common conditions a pharmacist can help with the same day in England.", "/tools/pharmacy-first"],
];

const home = page({
  path: "/",
  title: "Kaur Care | Get Heard at Your Next NHS Appointment",
  description:
    "Kaur Care makes the NHS easy to understand: a free NHS search, appointment prep tools and £19 prep calls with a registered nurse (UK). For employers and organisations, Kaur Pathways workshops, staff access and audits.",
  schema: {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: "Kaur Care",
    url: SITE,
    description: "UK health navigation and policy consultancy for employers, charities, integrated care boards and health technology teams.",
    areaServed: "GB",
    email: "admin@kaurcare.com",
  },
  body: `
<section class="hero paper" style="min-height:0"><div class="wrap"><div class="grid">
<div class="reveal">
<span class="eyebrow">For you and your family</span>
<h1>Get heard at your <em>next appointment.</em></h1>
<p class="lead">Ten minutes goes fast. Walk in with one clear page that says what is wrong, what worries you and what you want to ask.</p>
<div class="btns"><a class="btn primary" href="/prep-tools">Write my appointment page</a><a class="btn ghost" href="https://buy.stripe.com/14A00i57R85J4qV0Z6cZa00" rel="noopener">Talk it through with a nurse, £19</a></div>

<p style="margin:-14px 0 20px;font-size:16px"><strong>Preview free. £4.99 for the full page.</strong><br>For any concern, for you, your child or someone you care for.</p>
<p style="margin:0 0 8px;font-size:15px">Not sure where to go first? <a href="/nhs-search" style="font-weight:700">Search NHS care near you, free</a></p>
<p style="margin:0 0 22px;font-size:15px">Here for your team? <a href="#organisations" style="font-weight:700">See options for employers</a></p>
<div style="background:#fff;border:1px solid #E8E0D5;border-radius:0 12px 0 12px;padding:8px;margin:0 0 18px;display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:4px"><div style="padding:8px 14px;border-left:2px solid #C87A5A"><strong style="display:block;font-family:var(--display);font-size:1.25rem;color:#2D5A47;font-variant-numeric:lining-nums;line-height:1.2">Registered nurse</strong><span style="font-size:.9rem">Kaur Care was founded by a nurse (UK)</span></div><div style="padding:8px 14px;border-left:2px solid #C87A5A"><strong style="display:block;font-family:var(--display);font-size:1.25rem;color:#2D5A47;font-variant-numeric:lining-nums;line-height:1.2">2,300+ hours</strong><span style="font-size:.9rem">Clinical placement experience</span></div><div style="padding:8px 14px;border-left:2px solid #C87A5A"><strong style="display:block;font-family:var(--display);font-size:1.25rem;color:#2D5A47;font-variant-numeric:lining-nums;line-height:1.2">LSE</strong><span style="font-size:.9rem">MSc Global Health Policy</span></div></div>
<p style="margin:0 0 18px;font-size:14px;color:#5b6660">No sign-up to preview. Navigation help, not medical advice.</p>

</div>
<div class="reveal"><a href="/prep-tools" style="display:block;text-decoration:none;color:inherit;background:#fff;border:1px solid #E8E0D5;border-radius:0 12px 0 12px;box-shadow:0 14px 40px rgba(0,0,0,.09);padding:24px;font-size:.98rem;line-height:1.5">
<p style="margin:0 0 14px;display:flex;justify-content:space-between;gap:10px"><strong style="color:#2D5A47">Your appointment page</strong><span style="font-size:.8rem;color:#A8613F;font-weight:700">Example</span></p>
<p style="margin:0 0 10px"><strong style="display:block;color:#A8613F;font-size:.8rem">Why I am here</strong>Heavy, painful periods for 8 months.</p><p style="margin:0 0 10px"><strong style="display:block;color:#A8613F;font-size:.8rem">How it affects me</strong>Missing work. Exhausted most days.</p><p style="margin:0 0 10px"><strong style="display:block;color:#A8613F;font-size:.8rem">What worries me</strong>That something is being missed.</p><p style="margin:0 0 10px"><strong style="display:block;color:#A8613F;font-size:.8rem">What I am hoping for</strong>To understand the next step. I am open to your advice.</p><p style="margin:0 0 10px"><strong style="display:block;color:#A8613F;font-size:.8rem">What I will ask</strong>What are the benefits, the risks and the other options?</p>
<p style="margin:14px 0 0;color:#2D5A47;font-weight:700">Make yours &rarr;</p></a></div>
</div></div></section>
<div class="kint"></div>

<section id="choose" style="padding:52px 0 0"><div class="wrap">
<p class="kicker">Choose your help</p><h2>Start free. <em>Pay only for what you need.</em></h2>
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:18px;margin-top:24px">
<article class="card" style="display:flex;flex-direction:column;"><span class="kicker">Free</span><h3 style="margin:6px 0 10px">Find where to go</h3><ul style="margin:0 0 20px;padding-left:18px"><li style="margin:6px 0">NHS options near your postcode</li><li style="margin:6px 0">Same-day pharmacy help</li><li style="margin:6px 0">No account needed</li></ul><a class="btn ghost" style="margin-top:auto" href="/nhs-search">Search now</a></article>
<article class="card" style="display:flex;flex-direction:column;border:2px solid #2D5A47"><span class="kicker">£4.99 once</span><h3 style="margin:6px 0 10px">Your appointment page</h3><ul style="margin:0 0 20px;padding-left:18px"><li style="margin:6px 0">What to say in your first 2 minutes</li><li style="margin:6px 0">One clear page to print or paste</li><li style="margin:6px 0">Referral and second opinion letters</li><li style="margin:6px 0">14 day refund if you change your mind</li></ul><a class="btn primary" style="margin-top:auto" href="/prep-tools">Preview mine free</a></article>
<article class="card" style="display:flex;flex-direction:column;"><span class="kicker">£19, 20 minutes</span><h3 style="margin:6px 0 10px">Call with a nurse</h3><ul style="margin:0 0 20px;padding-left:18px"><li style="margin:6px 0">Video call with a registered nurse (UK)</li><li style="margin:6px 0">Plan what to say and what to ask</li><li style="margin:6px 0">Help with navigation, not diagnosis</li><li style="margin:6px 0">Pay, then pick a time on Calendly</li></ul><a class="btn ghost" style="margin-top:auto" href="https://buy.stripe.com/14A00i57R85J4qV0Z6cZa00">Book my call</a></article>
</div>
<p class="fine" style="margin-top:14px">Looking after a family? The <a href="/prep-tools">Family &amp; Women\'s Health Pass</a> is £7.99 a month, with profiles for up to 6 people. Cancel any time.</p>
</div></section>

<section style="padding:52px 0 0" id="how-it-helps"><div class="wrap">
<p class="kicker">How it works</p><h2>Ready in <em>three steps</em></h2>
<ol class="steps" style="margin-top:22px"><li><div><strong>Answer a few questions</strong><br>What is happening, how long, and what worries you.</div></li><li><div><strong>See your opening</strong><br>Read what to say in your first 2 minutes before you pay.</div></li><li><div><strong>Take your page with you</strong><br>Hand it over, read from it, or paste it into an online form.</div></li></ol>
<div class="btns"><a class="btn primary" href="/prep-tools">Write my appointment page</a></div>
</div></section>

<section style="padding:24px 0 0" id="what-people-say"><div class="wrap">
<p class="kicker">What people are saying</p><h2>In their <em>own words</em></h2>
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:18px;margin-top:24px"><figure class="card" style="margin:0"><blockquote style="margin:0;font-family:var(--display);font-weight:600;font-size:1.4rem;line-height:1.3;color:var(--brand)">&ldquo;An amazing effort to empower our Kaurs. In my GP role, I see many women who do not have the knowledge about their health and of the services available to them. Thank you for creating this platform.&rdquo;</blockquote><figcaption style="margin-top:12px;font-size:.85rem;color:#5d6b65">A GP (primary care and family medicine doctor)</figcaption></figure><figure class="card" style="margin:0"><blockquote style="margin:0;font-family:var(--display);font-weight:600;font-size:1.4rem;line-height:1.3;color:var(--brand)">&ldquo;Excellent stuff. This will help doctors and patients so much.&rdquo;</blockquote><figcaption style="margin-top:12px;font-size:.85rem;color:#5d6b65">A doctor training as a GP (primary care and family medicine)</figcaption></figure><figure class="card" style="margin:0"><blockquote style="margin:0;font-family:var(--display);font-weight:600;font-size:1.4rem;line-height:1.3;color:var(--brand)">&ldquo;This is such a fantastic initiative, especially for those that don't have anyone to advocate on their behalf.&rdquo;</blockquote><figcaption style="margin-top:12px;font-size:.85rem;color:#5d6b65">A carer for loved ones</figcaption></figure></div>
<p class="fine" style="margin-top:14px">Comments left on our Instagram, shared without names.</p>
</div></section>

<section style="padding:52px 0 0" id="organisations"><div class="wrap">
<p class="kicker">For employers and organisations</p><h2>Your team is waiting on the NHS. <em>Help them prepare.</em></h2>
<p class="lead">An assistance programme supports wellbeing. We show people how to ask for a referral, use their options and get the most from a short appointment.</p>
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:18px;margin-top:24px">
<article class="card" style="display:flex;flex-direction:column;"><span class="kicker">£295</span><h3 style="margin:6px 0 10px">3 month pilot</h3><ul style="margin:0 0 20px;padding-left:18px"><li style="margin:6px 0">Prep tools for up to 25 staff</li><li style="margin:6px 0">No health data needed from you</li><li style="margin:6px 0">A small first step to test with your team</li></ul><a class="btn ghost" style="margin-top:auto" href="/employers#start-small">Ask about the pilot</a></article>
<article class="card" style="display:flex;flex-direction:column;border:2px solid #2D5A47"><span class="kicker">From £395</span><h3 style="margin:6px 0 10px">Lunch and learn</h3><ul style="margin:0 0 20px;padding-left:18px"><li style="margin:6px 0">30 to 45 minutes online</li><li style="margin:6px 0">Pharmacy First, referral rights and talking to a GP</li><li style="margin:6px 0">Easy to approve, quick to run</li></ul><a class="btn primary" style="margin-top:auto" href="/employers#book">Book a discovery call</a></article>
<article class="card" style="display:flex;flex-direction:column;"><span class="kicker">From £1,500</span><h3 style="margin:6px 0 10px">Corporate workshop</h3><ul style="margin:0 0 20px;padding-left:18px"><li style="margin:6px 0">60 minutes, remote or in person</li><li style="margin:6px 0">Handouts and a manager one-pager</li><li style="margin:6px 0">Right to Choose, neurodiversity and long term conditions</li></ul><a class="btn ghost" style="margin-top:auto" href="/employers#syllabus">See the syllabus</a></article>
</div>
<p style="margin:22px 0 0"><a class="btn primary" href="mailto:admin@kaurcare.com?subject=Free%2020%20minute%20intro%20call%20for%20our%20organisation">Email us for a free 20 minute intro call</a></p>
<p class="fine" style="margin-top:14px">Also: <a href="/employers#start-small">10 nurse prep calls for £250</a>, <a href="/advisory">audits for charities and health teams</a>, <a href="/advisory#ekta">Ekta faith and care sessions</a> and <a href="/work-with-us">partnerships</a>. Prices exclude VAT where it applies.</p>
</div></section>

<section style="padding:52px 0 0"><div class="wrap"><div class="card alt duo">
<div><span class="kicker">Why trust us</span><h2 style="font-size:clamp(1.7rem,3vw,2.3rem)">Ward experience and <em>health policy</em></h2></div>
<div><p style="margin-top:0">Kaur Care was founded by a registered nurse (UK) with more than 2,300 hours of clinical placement experience and an MSc in Global Health Policy from the London School of Economics.</p><a class="btn ghost" href="/about">About Kaur Care</a></div>
</div></div></section>

<section style="padding:52px 0 0" id="questions"><div class="wrap">
<p class="kicker">Before you buy</p><h2>Quick <em>questions</em></h2>
<details class="faq"><summary>Is this medical advice?</summary><p>No. We help you find your way around and say things clearly. We do not diagnose, treat or prescribe.</p></details>
<details class="faq"><summary>What do I see before paying?</summary><p>A preview of what to say in your first 2 minutes. No sign-up needed.</p></details>
<details class="faq"><summary>Can I get a refund?</summary><p>If you change your mind within 14 days of buying a pass, email us and we will refund you. <a href="/terms">Read the terms</a>.</p></details>
<details class="faq"><summary>I have a question first</summary><p>Email <a href="mailto:admin@kaurcare.com?subject=Kaur%20Care%20question">admin@kaurcare.com</a>. We reply within two working days.</p></details>
</div></section>

<section style="padding:52px 0 0" id="contact"><div class="wrap">
<p class="kicker">Contact us</p><h2>Talk to <em>a person</em></h2>
<p class="lead">Email admin@kaurcare.com. We reply within two working days.</p>
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:18px;margin-top:22px">
<article class="card" style="display:flex;flex-direction:column"><span class="kicker">For me</span><h3 style="margin:6px 0 8px">Help with your appointment</h3><p>Ask a question first, or book a 20 minute call with a nurse for £19.</p><div class="btns" style="margin:auto 0 0"><a class="btn primary sm" href="https://buy.stripe.com/14A00i57R85J4qV0Z6cZa00" rel="noopener">Book a £19 call</a><a class="btn ghost sm" href="mailto:admin@kaurcare.com?subject=Kaur%20Care%20question">Email a question</a></div></article><article class="card" style="display:flex;flex-direction:column"><span class="kicker">For my business</span><h3 style="margin:6px 0 8px">A free intro call</h3><p>Email us first with your organisation and what you need. Then we arrange a free 20 minute call.</p><div class="btns" style="margin:auto 0 0"><a class="btn primary sm" href="mailto:admin@kaurcare.com?subject=Free%2020%20minute%20intro%20call%20for%20our%20organisation">Email about my business</a></div></article>
</div></div></section>

<section style="padding:52px 0 0" id="us-canada"><div class="wrap"><div class="card">
<span class="kicker">United States and Canada</span><h3 style="margin:6px 0 8px">Now available in the US and Canada</h3>
<p>Open the search, check your country, enter your ZIP or postal code, then press Find care. The full brief is £4.99, charged in pounds. In an emergency call 911.</p>
<div class="btns" style="margin:0"><a class="btn ghost sm" href="/nhs-search?country=us">Search in the US</a><a class="btn ghost sm" href="/nhs-search?country=ca">Search in Canada</a></div>
</div></div></section>

<section style="padding:44px 0 0"><div class="wrap"><div class="card duo" id="checklist">
<div class="reveal"><span class="kicker">Free download</span><h2 style="font-size:clamp(1.7rem,3vw,2.3rem)">The appointment <em>checklist</em></h2>
<p style="font-size:1rem;max-width:46ch">3 quick things a nurse would do before any appointment. Free, by email.</p></div>
<form class="reveal" id="checklist-form" style="display:grid;gap:10px" novalidate>
<label for="cl-email" style="font-weight:700">Your email</label>
<input id="cl-email" name="email" type="email" autocomplete="email" required placeholder="you@example.com" style="font:inherit;font-size:16px;padding:14px 16px;border:1px solid #E8E0D5;background:#fff">
<label style="display:flex;gap:10px;align-items:flex-start;font-size:14px"><input type="checkbox" name="consent" id="cl-consent" required style="margin-top:3px"> <span>Send me the checklist and occasional NHS tips from Kaur Care. I can unsubscribe at any time. See our <a href="/privacy">privacy policy</a>.</span></label>
<div style="position:absolute;left:-9999px" aria-hidden="true"><label>Leave blank<input name="website" tabindex="-1" autocomplete="off"></label></div>
<button class="btn primary" type="submit">Send me the checklist</button>
<p id="cl-status" role="status" aria-live="polite" style="font-size:15px;margin:0"></p>
</form>
</div></div></section>
<script>
(function(){var f=document.getElementById("checklist-form");if(!f)return;var st=document.getElementById("cl-status");
f.addEventListener("submit",function(e){e.preventDefault();st.textContent="";
var email=f.email.value.trim();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){st.textContent="Please enter a valid email address.";return}
if(!f.consent.checked){st.textContent="Please tick the box so we can email you.";return}
var btn=f.querySelector("button");btn.disabled=true;btn.textContent="Sending...";
fetch("/api/checklist/signup",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email:email,consent:true,website:f.website.value})})
.then(function(r){return r.json().then(function(d){return {ok:r.ok,d:d}})})
.then(function(x){if(x.ok){st.innerHTML='Thank you! Check your inbox, or <a href="'+x.d.download+'" style="font-weight:700">download it now</a>.';f.email.value="";}else{st.textContent=x.d.error||"Something went wrong. Please try again."}})
.catch(function(){st.textContent="Something went wrong. Please try again."})
.finally(function(){btn.disabled=false;btn.textContent="Send me the checklist"})});})();
</script>


<section style="padding:52px 0 64px"><div class="wrap" style="text-align:center">
<h2>Your next appointment deserves <em>a plan</em></h2>
<div class="btns" style="justify-content:center"><a class="btn primary" href="/prep-tools">Write my appointment page</a><a class="btn ghost" href="/employers#book">I am here for my team</a></div>
</div></section>

`,
});

// ---------- Employers ----------
const MODULES = [
  ["Primary care and Pharmacy First", "How primary care is organised in England, what a pharmacist can help with the same day, and when to use NHS 111 or 999."],
  ["Statutory referral rights and Right to Choose", "What patients can ask for when referred, how to make a written request, and what to do when nothing happens."],
  ["SBAR GP communication", "A practical framework for the first 2 minutes with a clinician: a clear story, the patient's own ideas, concerns and expectations, and the BRAN questions for shared decisions."],
  ["Workplace adjustments and fit notes", "How fit notes work, what 'may be fit for work' means in practice, and how managers can agree adjustments."],
];
const FAQS = [
  ["Do you handle employees' health information?", "Workshops do not require any personal health information. For one-to-one support and prep calls, employees opt in individually, and we never share individual details with the employer. We process data under UK GDPR and explain this in writing before any work starts."],
  ["Is this clinical advice?", "No. Kaur Care provides health navigation, policy literacy and communication support. We do not diagnose, treat or prescribe, and we do not replace a GP, occupational health or an employee assistance programme."],
  ["How does this fit with our EAP and occupational health?", "It complements them. An EAP supports wellbeing and occupational health advises on fitness for work. We help employees understand and use NHS routes, and help managers have clearer conversations."],
  ["How are workshops delivered?", "Remote, hybrid or in person anywhere in the UK. Content is adapted to England, and we note where Scotland, Wales and Northern Ireland differ."],
  ["Who is it for?", "HR and wellbeing leads, line managers and employees. Workshops and the start small options suit teams of any size. Ongoing staff support suits employers with several people on long NHS waits."],
  ["How is it priced?", "The start small options have fixed prices. Workshops start from £1,500, and ongoing support is scoped as a fixed-fee proposal after a short discovery call."],
];
const employers = page({
  path: "/employers",
  title: "For Employers | NHS Navigation Workshops & Absence Support | Kaur Pathways by Kaur Care",
  description: "Workshops, start small options from £250 and ongoing staff support that help UK employees navigate NHS referrals, Right to Choose, Pharmacy First and GP communication.",
  schema: {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  },
  body: `
<section class="hero paper" style="min-height:0;padding:56px 0 44px"><div class="wrap">
<span class="eyebrow">Kaur Pathways: for employers</span>
<h1>Help your people use the NHS, so they are back at work sooner and better supported.</h1>
<p class="lead">Practical workshops, easy start small options and ongoing staff support for HR and people leaders. Non-clinical, structured and built around what employees and managers can actually do.</p>
<p class="fine" style="margin-top:14px">Kaur Pathways is the workplace and advisory side of Kaur Care. For every workplace, every faith and none.</p>
<div class="btns" style="display:flex;gap:12px;flex-wrap:wrap;margin-top:22px"><a class="btn primary" href="#book">Book a discovery call</a><a class="btn ghost" href="#syllabus">See the syllabus</a></div>
</div></section>
<div class="kint"></div>

<section id="syllabus"><div class="wrap">
<p class="kicker">60-minute corporate workshop</p><h2>The syllabus</h2>
<p class="lead" style="margin-bottom:26px">Four modules, delivered interactively, with a digital toolkit each attendee keeps.</p>
<ol class="steps">${MODULES.map(([t, d]) => `<li><div><strong>${t}</strong><br><span style="color:var(--muted)">${d}</span></div></li>`).join("")}</ol>
</div></section>

<section style="background:var(--surface)"><div class="wrap">
<p class="kicker">Workplace ROI</p><h2>What earlier returns are worth</h2>
<p class="lead" style="margin-bottom:24px">Long-term absence has a daily cost. Use your own figures to see what returning even one person two weeks earlier would be worth to your organisation.</p>
<div class="split even">
<form class="card form" id="roi" onsubmit="return false">
<div><label for="roi-people">People you could support</label><input id="roi-people" type="number" min="0" value="1" inputmode="numeric"></div>
<div><label for="roi-weeks">Weeks earlier back at work, per person</label><input id="roi-weeks" type="number" min="0" value="2" inputmode="numeric"></div>
<div><label for="roi-cost">Cost of one day of absence (&pound;)</label><input id="roi-cost" type="number" min="0" value="250" inputmode="numeric"></div>
<p class="fine">The &pound;250 is an example. Replace it with your own figure.</p></form>
<div class="card" style="align-self:start"><p class="kicker">Your illustration</p><p id="roi-out" style="font-family:var(--display);font-size:24px;color:var(--brand);line-height:1.3;margin-bottom:10px"></p>
<p id="roi-note" class="mono" style="margin:0 0 12px;color:var(--terra-d)"></p>
<p class="fine">Illustrative arithmetic using your own inputs. It is not a forecast, and Kaur Care cannot guarantee that any employee returns to work by a particular date.</p>
<a class="btn primary sm" href="#book" data-book="workshop" style="margin-top:10px">Request a proposal</a></div>
</div></div></section>

<section class="paper" id="start-small"><div class="wrap">
<p class="kicker">Start small</p><h2>Easy ways to <em>try it first</em></h2>
<p class="lead" style="margin-bottom:24px">Fixed prices, quick to approve and no personal health information needed from you.</p>
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:18px"><article class="card"><span class="kicker">From &pound;395</span><h3 style="margin:6px 0 8px">Lunch and learn</h3><p style="margin:0">A 30 to 45 minute online session on using the NHS well: Pharmacy First, referral rights and talking clearly to a GP.</p></article><article class="card alt"><span class="kicker">From &pound;495</span><h3 style="margin:6px 0 8px">Awareness-day session</h3><p style="margin:0">A themed talk for Women's Health, Menopause Month, Men's Health Week or Carers Week.</p></article><article class="card"><span class="kicker">10 calls for &pound;250</span><h3 style="margin:6px 0 8px">Staff prep call bundle</h3><p style="margin:0">Confidential 20-minute calls with a registered nurse (UK) for staff who want help preparing for an appointment.</p></article><article class="card alt"><span class="kicker">&pound;295 for 3 months</span><h3 style="margin:6px 0 8px">Prep tools pilot</h3><p style="margin:0">Access to the Kaur Care prep tools for up to 25 staff. Larger teams on request, or &pound;500 for up to 50.</p></article><article class="card"><span class="kicker">&pound;195</span><h3 style="margin:6px 0 8px">Manager toolkit</h3><p style="margin:0">A digital pack for line managers: how fit notes work, what to say, NHS routes and a one-page guide.</p></article><article class="card alt"><span class="kicker">From &pound;750</span><h3 style="margin:6px 0 8px">Recorded workshop</h3><p style="margin:0">Our workshop on video for your intranet, for a year, so new starters and shift workers can watch any time.</p></article></div>
<p style="margin-top:26px"><a class="btn primary" href="#book" data-book="start-small">Book a start small option</a></p>
<p class="fine">Prices exclude VAT where it applies. Non-clinical navigation and communication support only.</p>
</div></section>

<section><div class="wrap">
<p class="kicker">Engagement tiers</p><h2>Choose the level of support</h2>
<p class="lead" style="margin-bottom:24px">Every engagement is scoped and priced as a proposal after a short discovery call, so it matches your headcount, format and goals.</p>
<div class="tablewrap"><table>
<tr><th></th><th>Corporate workshop + workshop toolkit</th><th>Ongoing staff support</th></tr>
<tr><td><strong>Best for</strong></td><td>HR and people teams who want every manager and employee to understand NHS routes</td><td>Employers with staff on long NHS waits or long-term absence</td></tr>
<tr><td><strong>Format</strong></td><td>60-minute interactive workshop for HR and employees</td><td>Non-clinical, one-to-one pathway support for employees who opt in</td></tr>
<tr><td><strong>Duration</strong></td><td>One session</td><td>Flexible, agreed with you</td></tr>
<tr><td><strong>Includes</strong></td><td>Workshop toolkit every attendee keeps: handouts and a manager one-pager, plus links to Kaur Care's NHS search and guides</td><td>Pathway mapping and follow-up for each employee who opts in</td></tr>
<tr><td><strong>Privacy</strong></td><td>No personal health information needed</td><td>Opt-in only. Individual details are never shared with the employer</td></tr>
<tr><td><strong>Pricing</strong></td><td>Proposal-based, from &pound;1,500</td><td>Proposal-based</td></tr>
<tr><td></td><td><a class="btn primary sm" href="#book" data-book="workshop">Request a workshop proposal</a></td><td><a class="btn primary sm" href="#book" data-book="retainer">Book a briefing</a></td></tr>
</table></div>
<p class="fine">Looking for patient pathway or health equity audits for a charity, ICB or health technology team? See <a href="/advisory">Advisory &amp; audits</a>.</p>
</div></section>

<section><div class="wrap" style="max-width:820px">
<p class="kicker">HR buyer FAQ</p><h2>Questions HR teams ask</h2>
${FAQS.map(([q, a]) => `<details class="faq"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}
</div></section>

<section id="book" style="background:var(--surface)"><div class="wrap" style="max-width:760px">
<p class="kicker">Workshop &amp; discovery call enquiry</p><h2>Tell us what you need</h2>
<form class="form" data-enquiry>${formFields("emp")}</form>
</div></section>
`,
});

// ---------- Advisory ----------
const advisory = page({
  path: "/advisory",
  title: "Advisory & Audits | Health Equity and Patient Pathway Reviews | Kaur Pathways by Kaur Care",
  description: "Patient experience and access audits for UK charities, integrated care boards and digital health teams: pathway mapping, accessibility review and practical recommendations.",
  body: `
<section class="hero paper" style="min-height:0;padding:56px 0 44px"><div class="wrap">
<span class="eyebrow">Kaur Pathways: advisory &amp; audits</span>
<h1>Health equity and patient pathway audits.</h1>
<p class="lead">For charities, integrated care boards and health technology teams that want to know where patients get lost, and what to change first. Includes a focus on South Asian and other underserved UK communities.</p>
<p class="fine" style="margin-top:14px">Kaur Pathways is the workplace and advisory side of Kaur Care. For every workplace, every faith and none.</p>
<div style="margin-top:22px"><a class="btn primary" href="/employers#book" data-book="audit">Enquire on audits</a></div>
</div></section>
<div class="kint"></div>
<section><div class="wrap">
<p class="kicker">Method</p><h2>Three phases</h2>
<div class="grid3" style="margin-top:24px">
<article class="card"><div class="num">Phase 1</div><h3>Pathway &amp; triage drop-off mapping</h3><p>We walk through the patient journey as a patient would: finding the service, booking, triage questions, referral, communications and follow-up. We map where people drop out or wait without information.</p></article>
<article class="card"><div class="num">Phase 2</div><h3>Cultural &amp; linguistic accessibility review</h3><p>We review language, reading level, formats, interpreting, assumptions about digital access, family involvement and stigma, with input from South Asian and other underserved communities.</p></article>
<article class="card"><div class="num">Phase 3</div><h3>Actionable policy &amp; UX implementation roadmap</h3><p>A short report with prioritised fixes, quick wins and longer-term changes, plus a readout with your team. We separate what you can change this month from what needs wider decisions.</p></article>
</div></div></section>
<section style="background:var(--surface)"><div class="wrap split">
<div><p class="kicker">Who it is for</p><h2>Teams that design or run pathways</h2></div>
<div><ul><li><strong>Charities</strong> supporting patients, carers and communities</li><li><strong>Integrated care boards</strong> and NHS engagement teams</li><li><strong>Digital health start-ups</strong> building patient-facing services</li></ul>
<p><strong>What you receive:</strong> a pathway map, a prioritised list of fixes, example plain-language wording, and a readout.</p>
<p class="fine">Audits are based on materials and walkthroughs you provide. We do not need patient records, and we do not give clinical or legal advice.</p>
<p><a class="btn primary" href="/employers#book" data-book="audit">Enquire on audits</a></p></div>
</div></section>
${ektaSection()}
`,
});

// ---------- Ekta: faith, belief and community (part of the consultancy, shown on home and advisory) ----------
function ektaSection(withButton = true) {
  return `<section id="ekta" class="paper"><div class="wrap"><div class="split">
<div class="reveal"><span class="kicker">Kaur Care Ekta: faith advocacy</span><h2>Ekta: uniting <em>faith</em> and care</h2>
<p class="lead">Ekta means unity. It is Kaur Care's faith advocacy work, because faith and belief shape the choices people make about their health, the questions they ask and whether they trust what they are told.</p></div>
<div class="reveal">
<div class="grid3" style="grid-template-columns:1fr;gap:14px">
<article class="card"><h3>Inclusion workshops</h3><p>Help NHS teams, charities and employers understand how faith and culture can shape appointments, treatment conversations and trust.</p></article>
<article class="card"><h3>Communication reviews</h3><p>Look at patient letters, pathways and outreach through a faith and community lens, part of our patient access audits.</p></article>
<article class="card"><h3>Community conversations</h3><p>Sessions with faith and community groups on how to use the NHS, and what gets in the way.</p></article>
</div>
<p class="fine" style="margin-top:14px">Shaped by work with the LSE Faith Centre, the Beecken Faith and Leadership programme and the Cumberland Lodge Freedom of Religion or Belief programme. Welcoming to every faith and none. Non-clinical, and never religious advice.</p>
${withButton ? `<p><a class="btn primary" href="/employers#book" data-book="audit">Talk to us about Ekta</a></p>` : ""}
</div></div></div></section>`;
}

// ---------- About ----------
const about = page({
  path: "/about",
  title: "About Kaur Care | Founder, Method and Credentials",
  description: "Kaur Care was founded by an NMC-registered nurse with an LSE MSc in Global Health Policy, to turn NHS policy into practical pathways.",
  body: `
<section class="hero paper" style="min-height:0;padding:56px 0 44px"><div class="wrap" style="max-width:860px">
<span class="eyebrow">About</span>
<h1>Clinical reality meets health policy rigour.</h1>
<p class="lead">Kaur Care is a UK health navigation and policy consultancy. We help people and organisations understand how the NHS works, and how to use it.</p>
</div></section>
<div class="kint"></div>
<section><div class="wrap split">
<div><p class="kicker">Founder</p><h2>Nursing and policy, together</h2>
<ul class="creds"><li>Qualified NHS nurse, NMC-registered<small>2,300+ clinical placement hours</small></li><li>MSc Global Health Policy (2026)<small>The London School of Economics (LSE)</small></li></ul></div>
<div>
<p>The founder is a qualified NHS nurse with more than 2,300 hours of clinical placement experience, and holds an MSc in Global Health Policy from the London School of Economics.</p>
<p>Kaur Care was built from a simple observation: most patients are never told how the system is meant to work. Referral rights, choice of provider, same-day pharmacy care and structured communication exist, but people find out late, or not at all.</p>
<h3>Mission</h3>
<p>To close the gap between statutory NHS rights on paper and frontline clinical reality, for workplaces, organisations and individuals, with particular attention to communities the system serves least well.</p>
<h3>Method</h3>
<ul><li><strong>Start from the pathway.</strong> We lead with the exact route, not reassurance.</li><li><strong>Use practical frameworks.</strong> SBAR, Right to Choose and Pharmacy First turn policy into action.</li><li><strong>Stay in scope.</strong> We offer navigation, policy literacy and communication advocacy only.</li><li><strong>Measure what matters.</strong> We tie our work to practical outcomes such as clearer appointments and earlier planning for return to work.</li><li><strong>Test with real users.</strong> Our tools show the thinking in practice.</li></ul>
<p><a class="btn primary" href="/employers#book" data-book="workshop">Book a discovery call</a></p>
</div></div></section>
`,
});

// ---------- Legal ----------
const legal = page({
  path: "/legal",
  title: "Legal, Clinical Scope & Data Protection | Kaur Care",
  description: "Kaur Care's clinical scope disclaimer and UK GDPR data protection information.",
  body: `<div class="prose">
<p class="kicker">Legal</p><h1 style="font-size:40px">Clinical scope &amp; data protection</h1>
<h2>Clinical scope disclaimer</h2>
<p>Kaur Care provides <strong>health navigation, policy literacy and communication advocacy</strong>. We do <strong>not</strong> provide clinical diagnosis, medical treatment or prescribing. Nothing on this website, in our tools, workshops or articles is medical advice. Always speak to your GP, pharmacist, midwife, health visitor, occupational health service or NHS 111 about your health. In an emergency, call 999.</p>
<p>Kaur Care is an independent organisation. We are not the NHS, and we do not represent it. Information is general, focused on England, and may be out of date or different in Scotland, Wales and Northern Ireland.</p>
<h2>Data controller notice</h2>
<p>Kaur Care is the data controller for personal data you give us through this site. ${esc(ICO_REF ? `We are registered with the Information Commissioner's Office (ref ${ICO_REF}).` : "Contact us at admin@kaurcare.com with any data protection question.")}</p>
<h2>Special category data</h2>
<p>Information about a person's health is special category data under UK GDPR. We only handle it where an individual has given explicit, informed consent, for a stated purpose, and we keep it to the minimum needed. Employers are never given an individual's health information. Where an engagement involves it, we agree handling arrangements in writing first.</p>
<h2>UK GDPR and data protection</h2>
<p>${esc(DATA_LINE)}</p>
<ul>
<li><strong>Enquiries.</strong> If you contact us, we use your name, work email, company and message only to reply to you.</li>
<li><strong>Health information.</strong> Please do not send personal health information through our enquiry form. Where an engagement involves it, we agree handling arrangements in writing first, and individuals opt in.</li>
<li><strong>Employers.</strong> We do not share individual employees' details with their employer. Employers receive anonymised, aggregated themes only.</li>
<li><strong>Your rights.</strong> You can ask to see, correct or delete your personal data by emailing <a href="mailto:admin@kaurcare.com">admin@kaurcare.com</a>.</li>
</ul>
<p>Full details of how our consumer tools handle data are in our <a href="/privacy">privacy policy</a> and <a href="/terms">terms</a>.</p>
</div>`,
});


// ---------- Terms ----------
const termsPage = page({
  path: "/terms",
  title: "Terms of Use | Kaur Care",
  description: "The terms for using Kaur Care's website, NHS tools, paid passes and consulting services.",
  body: `<div class="prose">
<p class="kicker">Legal</p><h1 style="font-size:40px">Terms of use</h1>
<p class="meta">Last updated 17 December 2026</p>
<p>These terms explain how you can use Kaur Care. Please read them before you buy a pass or use our tools. If you have a question, email <a href="mailto:admin@kaurcare.com">admin@kaurcare.com</a>.</p>

<h2>1. Who we are</h2>
<p>Kaur Care runs kaurcare.com. In these terms, "we" and "us" mean Kaur Care, and "you" means the person using the site. You can contact us at <a href="mailto:admin@kaurcare.com">admin@kaurcare.com</a>.</p>

<h2>2. What Kaur Care is, and what it is not</h2>
<p>Kaur Care helps people understand and use the NHS in England. We offer health navigation, information and communication tools. We do <strong>not</strong> diagnose, treat or prescribe, and nothing on this site, in our tools, guides, workshops or letters is medical advice.</p>
<p>Always speak to your GP, pharmacist or another healthcare professional about your health. In an emergency, call 999. If you need help and it is not an emergency, contact NHS 111.</p>
<p>Kaur Care is independent. We are not the NHS and we do not represent it. Information is general, focused on England, and may be out of date or different in Scotland, Wales and Northern Ireland.</p>

<h2>3. What you can use without paying</h2>
<p>You can use the NHS search by postcode, the guides and Journal articles, and the Pharmacy First and Right to Choose information without paying.</p>

<h2>4. Paid passes</h2>
<ul>
<li><strong>Fast-Track Pass: £4.99, paid once.</strong> It unlocks the one-page GP brief and the letter builders (Right to Choose, referral and second-opinion letters). It does not renew.</li>
<li><strong>Family &amp; Women's Health Pass: £7.99 a month.</strong> It includes everything in the Fast-Track Pass, plus a saved profile for each family member, up to 6. It renews every month until you cancel.</li>
</ul>
<p>Prices include any taxes that apply. Payments are handled securely by Stripe. We do not see or store your card details.</p>
<p>The letters and briefs are drafts to help you explain your situation. You are responsible for checking what they say before you use them. Using a letter does not guarantee that a GP, hospital or other service will do what it asks.</p>

<h2>5. Cancelling the monthly pass</h2>
<p>You can cancel the Family &amp; Women's Health Pass at any time by emailing <a href="mailto:admin@kaurcare.com">admin@kaurcare.com</a> from the address you paid with. We will stop future payments. You keep access until the end of the month you have already paid for.</p>

<h2>6. Changing your mind and refunds</h2>
<p>If you change your mind within 14 days of buying a pass, email us and we will refund you. If a tool does not work as described, tell us and we will fix it or refund you. This does not affect your legal rights as a consumer.</p>

<h2>7. Your information</h2>
<p>The brief and letter builders run in your browser, so the health details you type into them are not sent to us. At checkout we keep your email, your plan and your search terms so that you can get back in. Our <a href="/privacy">privacy page</a> explains this in full.</p>

<h2>8. Using the site fairly</h2>
<p>Please do not misuse the site, try to break its security, copy it in bulk, or use it to harm anyone. We may suspend access if someone does.</p>

<h2>9. Consulting and workshops</h2>
<p>Workshops, pathway support and audits for organisations are agreed separately, in writing, before any work starts. That written agreement sets out the scope, price and data arrangements, and it takes priority over these terms for that work.</p>

<h2>10. Our content</h2>
<p>The text, design, tools and branding on this site belong to Kaur Care. You may use the letters and briefs you create for your own care, and share our guides by linking to them.</p>

<h2>11. Our responsibility to you</h2>
<p>We work hard to keep information accurate, but NHS services and rules change. We are not responsible for decisions made by the NHS or any other service, or for loss caused by relying on general information instead of professional advice. Nothing in these terms limits our responsibility where the law does not allow it to be limited, including for death or personal injury caused by negligence, or for fraud.</p>

<h2>12. Changes to these terms</h2>
<p>We may update these terms. The date at the top shows when they last changed. If a change affects a pass you are paying for monthly, we will tell you by email before it takes effect.</p>

<h2>13. Law</h2>
<p>These terms are governed by the law of England and Wales. If you live in Scotland or Northern Ireland, you can also bring a claim in your local courts.</p>
</div>`,
});

// ---------- Glossary ----------
const TERMS = [
  ["Health policy", "The rules and decisions about how healthcare is paid for, organised and used, including who can get care, where, and how quickly."],
  ["Primary care", "The first place most people go for health help: GP practices, pharmacies, dentists and opticians."],
  ["Referral", "When your GP asks another NHS service, such as a hospital clinic, to see you."],
  ["Right to Choose", "In England, for a first outpatient appointment, you can often ask your GP to refer you to a different NHS-funded hospital or clinic, where it is clinically appropriate. You have to ask your GP, and it is not a promise of a faster date."],
  ["Pharmacy First", "An NHS England service where pharmacists can advise on, and sometimes treat, a set of common conditions without a GP appointment. Age limits and exclusions apply."],
  ["SBAR", "Situation, Background, Assessment, Recommendation. A four-step way to explain something clearly in a short time. Clinicians use it, and we adapt it for your first 2 minutes with a GP: your story in SBAR order, then your ideas, concerns and expectations (ICE), ending with what you are hoping for while staying open to your GP's advice."],
  ["ICE (ideas, concerns, expectations)", "Three things GPs often ask about: what you think might be going on, what worries you most, and what you are hoping will happen. Sharing them early helps you both focus on what matters to you."],
  ["BRAN", "Four questions from Choosing Wisely UK to ask if a test, treatment or referral is suggested: What are the benefits? What are the risks? What are the alternatives? What if I do nothing?"],
  ["Fit note", "A note from a healthcare professional about whether someone can work. It can say \"not fit for work\" or \"may be fit for work\" with changes, such as a phased return or different duties."],
  ["Self-certification", "In England, an employee can say they were ill for the first seven calendar days without a fit note. After that, employers usually ask for one."],
  ["Reasonable adjustments", "Changes an employer may need to make so that someone with a disability can do their job, under the Equality Act 2010. A formal diagnosis is not always needed first."],
  ["EAP (employee assistance programme)", "A confidential support service, often a phone line or counselling, that some employers pay for. It supports wellbeing. It does not help someone move an NHS referral forward."],
  ["ICB (integrated care board)", "The NHS organisation that plans and buys local health services in an area of England."],
  ["Health navigation", "Helping people understand and use the health services that already exist. It is not diagnosis, treatment or medical advice."],
];
const glossaryPage = page({
  path: "/glossary",
  title: "Plain-English Glossary of NHS Terms | Kaur Care",
  description: "Plain-English explanations of common NHS and workplace health terms in England, including Right to Choose, Pharmacy First, SBAR, fit notes and EAPs.",
  body: `<div class="prose">
<span class="kicker">Glossary</span><h1 style="font-size:clamp(2rem,4.4vw,3rem)">NHS terms, in plain English</h1>
<p class="lead">Short explanations of the words you hear in NHS and workplace health conversations. Written for England, in everyday language.</p>
${TERMS.map(([t, d]) => `<h3 style="font-size:1.1rem">${esc(t)}</h3><p>${esc(d)}</p>`).join("")}
<div class="related"><strong>Want to use these routes?</strong><ul><li><a href="/nhs-search">Search NHS care near you</a></li><li><a href="/tools/right-to-choose">Right to Choose letters</a></li><li><a href="/tools/sbar">One-page GP brief</a></li><li><a href="/employers#book" data-book="workshop">Bring this to your workplace</a></li></ul></div>
<p class="fine">${esc(DISCLAIMER)}</p>
</div>`,
});

// ---------- Insights ----------
const insightsHub = page({
  path: "/insights",
  title: "Insights | NHS Navigation and Health Policy for Employers | Kaur Care",
  description: "Practical articles for HR teams and health organisations on NHS navigation, Right to Choose, fit notes, GP communication and health equity.",
  body: `<section class="hero paper" style="min-height:0;padding:56px 0 44px"><div class="wrap">
<span class="eyebrow">Insights</span><h1>Practical reading for HR and health teams.</h1>
<p class="lead">Plain-English articles on NHS pathways, workplace health and equity. England focus.</p>
<div class="grid3" style="margin-top:30px">${insightsPreview}</div>
<p style="margin-top:26px">Looking for patient guides? See the <a href="/journal">Kaur Care Journal</a>.</p>
</div></section>`,
});

function articlePage(a) {
  const toolLinks = a.tools.map(([n, h]) => `<li><a href="${h}">${esc(n)}</a></li>`).join("");
  return page({
    path: `/insights/${a.slug}`,
    title: `${a.title} | Kaur Care`,
    description: a.description,
    type: "article",
    schema: {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: a.title,
      description: a.description,
      datePublished: a.date,
      author: { "@type": "Organization", name: "Kaur Care" },
      publisher: { "@type": "Organization", name: "Kaur Care", url: SITE },
      mainEntityOfPage: `${SITE}/insights/${a.slug}`,
    },
    body: `<article class="prose">
<p class="kicker"><a href="/insights" style="text-decoration:none;color:inherit">Insights</a> / ${esc(a.category)}</p>
<h1 style="font-size:clamp(30px,4.6vw,44px)">${esc(a.title)}</h1>
<p class="meta">By Kaur Care &middot; ${a.readMins} min read &middot; ${new Date(a.date).toLocaleDateString("en-GB", { year: "numeric", month: "long", day: "numeric" })}</p>
${a.body}
<div class="related"><strong>Related tools and services</strong><ul>${toolLinks}<li><a href="/employers#book" data-book="workshop">Book a discovery call</a></li></ul></div>
<p class="fine">${esc(DISCLAIMER)}</p>
</article>`,
  });
}

// ---------- Partner with us ----------
const partners = page({
  path: "/work-with-us",
  title: "Partner with Kaur Care | Communities, Charities, Universities and Employers",
  description: "Bring Kaur Care to your community, charity, university or workplace, or book a one-to-one appointment prep call.",
  body: `
<section class="hero paper" style="min-height:0;padding:56px 0 44px"><div class="wrap" style="max-width:860px">
<span class="eyebrow">Work with Kaur Care</span>
<h1>Bring easy-to-understand NHS help to <em>your people.</em></h1>
<p class="lead">Kaur Care helps people understand and use the NHS. Organisations can give their members, students or staff access, and individuals can book one-to-one help.</p>
<p><a class="btn primary" href="/employers#book" data-book="partner">Talk to us about a partnership</a></p>
</div></section>
<div class="kint"></div>

<section><div class="wrap">
<div class="reveal"><span class="kicker">For organisations</span>
<h2>Sponsored access for the people you serve</h2>
<p class="lead" style="margin-bottom:34px">You cover the cost, and your members get the Kaur Care prep tools through a private link: the one-page GP brief, referral letters and family profiles. Everything they type stays on their own device.</p></div>
<div class="asym">
<article class="card a7"><div class="num">01</div><h3>Faith and community organisations</h3><p>Places of worship, community centres and cultural associations can offer Kaur Care to their congregation or members, with an optional community session on using the NHS. Welcoming to every faith and none, and delivered through our <a href="/advisory#ekta">Ekta</a> work.</p></article>
<article class="card alt a5"><div class="num">02</div><h3>Charities and support groups</h3><p>For carers, women's health, long-term conditions and South Asian community groups. Give the people you support a clear way to prepare for appointments and ask for the right care.</p></article>
<article class="card a5"><div class="num">03</div><h3>Universities</h3><p>International and first-year students often arrive with no idea how the NHS works. Offer them NHS help that is easy to understand from day one, with an optional welcome-week session.</p></article>
<article class="card alt a7"><div class="num">04</div><h3>Employers: a staff licence</h3><p>Alongside our <a href="/employers">Kaur Pathways workshops</a>, give every employee year-round access to the prep tools. Priced per organisation, with anonymised usage reporting and no individual health information shared with you.</p></article>
</div>
<p style="margin-top:28px"><a class="btn primary" href="/employers#book" data-book="partner">Request a partnership proposal</a></p>
</div></section>

<section class="paper" id="prep-call"><div class="wrap split">
<div><span class="kicker">For individuals</span><h2>One-to-one appointment prep call</h2>
<p class="lead">A 20-minute video call with a registered nurse (UK) to help you get ready for an appointment.</p></div>
<div>
<ul><li>Work out what to say first, and what you are hoping for</li><li>Build your one-page GP brief together</li><li>Understand your options, such as a second opinion or Right to Choose</li><li>Leave with clear next steps and questions to ask</li></ul>
<p><strong>£19 for 20 minutes.</strong> Non-clinical: we do not diagnose, prescribe or give medical advice, and we never replace your GP. In an emergency call 999.</p>
<p><a class="btn primary" href="https://buy.stripe.com/14A00i57R85J4qV0Z6cZa00" rel="noopener">Book a prep call (£19)</a></p>
<p class="fine">You pay securely with Stripe, then choose a time that suits you.</p>
</div></div></section>

<section><div class="wrap">
<div class="reveal"><span class="kicker">Coming in 2027</span>
<h2>More ways to feel ready</h2></div>
<div class="asym">
<article class="card a5"><h3>The Kaur Care appointment notebook</h3><p>An A5 notebook with pages for your medicines, symptom log, SBAR brief and questions to ask. Printed and posted to you, with a printable version too.</p></article>
<article class="card alt a5"><h3>The carer's pack</h3><p>For anyone helping a parent, grandparent or partner through the NHS: checklists, a shared log and the questions to ask on their behalf.</p></article>
<article class="card a5"><h3>How to navigate the NHS: a short course</h3><p>Short videos that explain the routes, your rights and how to prepare, in easy-to-understand language.</p></article>
</div>
<p style="margin-top:24px">Want to hear when these are ready? Email <a href="mailto:admin@kaurcare.com?subject=Tell%20me%20when%20it%27s%20ready">admin@kaurcare.com</a>.</p>
</div></section>
`,
});

const files = [
  ["index.html", home],
  ["work-with-us.html", partners],
  ["employers.html", employers],
  ["advisory.html", advisory],
  ["about.html", about],
  ["legal.html", legal],
  ["terms.html", termsPage],
  ["glossary.html", glossaryPage],
  ["insights/index.html", insightsHub],
  ...ARTICLES.map((a) => [`insights/${a.slug}.html`, articlePage(a)]),
];
for (const [name, html] of files) writeFileSync(join(out, name), html);
console.log(`Wrote ${files.length} pages to public/consultancy/`);
