// Generates The Kaur Care Journal: hub (public/journal/index.html) with category
// filter pills + read-time badges, and article pages (public/journal/<slug>.html)
// with full SEO/OpenGraph, calm 999/111 notes and soft mid + bottom CTAs.
// Run: node scripts/generate-journal.mjs
import { writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const SITE = "https://kaurcare.com";
const outDir = join(__dirname, "..", "public", "journal");
mkdirSync(outDir, { recursive: true });

const STYLE = `/* .eyebrow is an alias of the global .eyebrow-label (eyebrow-label.css). .badge and .cat use the same label typography. */
.badge,.ccard .cat{font-family:var(--eyebrow-font,'Plus Jakarta Sans',system-ui,sans-serif);font-style:normal;font-weight:var(--eyebrow-weight,500);font-size:var(--eyebrow-size,.75rem);line-height:1.4;letter-spacing:var(--eyebrow-tracking,.16em);text-transform:uppercase}
:root{--sage:#2D5A47;--sage-d:#234738;--cream:#FAF7F2;--sand:#E8E0D5;--terra:#C87A5A;--ink:#1E293B;--muted:#6b6256}
*{box-sizing:border-box}
body{margin:0;font-family:'Plus Jakarta Sans',system-ui,sans-serif;background:var(--cream);color:var(--ink);line-height:1.68}
a{color:var(--sage)}
img{max-width:100%}
.safety{background:#FBEEE7;color:#8a4b32;border-bottom:1px solid #eeccba;font-size:14px;padding:10px 16px;text-align:center}
.nav{position:sticky;top:0;z-index:40;background:rgba(250,247,242,.95);backdrop-filter:blur(8px);border-bottom:1px solid var(--sand)}
.nav .wrap{max-width:1100px;margin:0 auto;padding:0 20px;height:64px;display:flex;align-items:center;justify-content:space-between}
.brand{display:flex;align-items:center;gap:10px;text-decoration:none}
.brand .emb{width:42px;height:42px;object-fit:contain}
.brand .wm{height:30px;width:auto;display:block}
.navr{display:flex;align-items:center;gap:20px}
.nl{font-size:.9rem;font-weight:600;color:var(--ink);text-decoration:none;border-bottom:1px solid transparent}
.nl:hover{border-bottom-color:var(--terra)}
@media(max-width:640px){.nl{display:none}}
.mark{width:40px;height:40px;border-radius:0 10px 0 10px;background:#FBEEE7;border:1px solid #f0ddd0;display:flex;align-items:center;justify-content:center;overflow:hidden}
.mark img{width:32px;height:32px;object-fit:contain}
.brand b{font-family:'The Seasons','Cormorant Garamond',Georgia,serif;color:var(--sage);font-size:20px;font-weight:600}
.btn{display:inline-block;background:var(--sage);color:#fff;text-decoration:none;font-weight:600;font-size:14px;padding:12px 22px;border-radius:0;border:0;cursor:pointer}
.btn:hover{background:var(--sage-d)}
.btn.alt{background:var(--terra)}
main{max-width:720px;margin:0 auto;padding:40px 20px 10px}
.hub{max-width:1060px}
.eyebrow{color:var(--terra);margin:0 0 10px}
h1{font-family:'The Seasons','Cormorant Garamond',Georgia,serif;color:var(--sage);font-weight:700;letter-spacing:-.02em;font-size:clamp(34px,5.6vw,48px);line-height:1.08;margin:0 0 14px}
h2{font-family:'The Seasons','Cormorant Garamond',Georgia,serif;color:var(--sage);font-weight:600;font-size:24px;margin:34px 0 10px}
h3{font-weight:700;font-size:17px;margin:22px 0 4px}
p,li{color:#3a4148;font-size:17px}
article p,article li{font-size:17.5px}
.lead{font-size:20px;color:var(--muted);line-height:1.55}
.meta{color:var(--muted);font-size:14px;margin:0 0 26px}
.badge{display:inline-block;color:var(--terra)}
.cta{background:#EDF3EF;border:1px solid #d9e6de;border-radius:0 12px 0 12px;box-shadow:0 2px 12px rgba(0,0,0,.06);padding:24px;margin:34px 0}
.cta h2,.cta h3{margin-top:0}
.cta .btn{margin:6px 8px 0 0}
.softcta{background:#fff;border:1px solid var(--sand);border-left:4px solid var(--terra);border-radius:0 12px 0 12px;padding:18px 20px;margin:28px 0}
.softcta p{margin:0 0 10px;font-size:16px}
.tip{background:#fff;border:1px solid var(--sand);border-radius:0 12px 0 12px;padding:16px 18px;margin:20px 0;font-size:16px}
.pills{display:flex;flex-wrap:wrap;gap:8px;margin:26px 0 30px}
.pill{border:1px solid var(--sand);background:#fff;border-radius:0;padding:9px 16px;font-size:14px;font-weight:600;color:#5c564c;cursor:pointer;transition:all .15s}
.pill:hover{border-color:var(--sage)}
.pill.active{background:var(--sage);color:#fff;border-color:var(--sage)}
.grid{display:grid;gap:22px}
@media(min-width:720px){.grid.three{grid-template-columns:repeat(3,1fr)}}
.ccard{display:flex;flex-direction:column;background:#fff;border:1px solid var(--sand);border-radius:0 12px 0 12px;box-shadow:0 2px 12px rgba(0,0,0,.06);padding:22px;text-decoration:none;transition:transform .15s,box-shadow .15s}
.grid .ccard:nth-child(even){border-radius:12px 0 12px 0}
.ccard:hover{transform:translateY(-2px);box-shadow:0 8px 24px rgba(45,90,71,.08)}
.ccard .row{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:8px}
.ccard .cat{color:var(--terra)}
.ccard .rt{font-size:12px;color:var(--muted);background:var(--cream);border:1px solid var(--sand);border-radius:0;padding:3px 9px;white-space:nowrap}
.ccard h3{color:var(--sage);font-family:'The Seasons','Cormorant Garamond',Georgia,serif;font-weight:600;font-size:19px;margin:2px 0 8px;line-height:1.2}
.ccard p{font-size:14.5px;color:var(--muted);margin:0}
a:focus-visible,button:focus-visible{outline:2px solid var(--terra);outline-offset:2px}
.kint{position:relative;height:1px;margin:44px auto 0;max-width:1060px;background:linear-gradient(90deg,transparent,rgba(200,122,90,.7) 8%,rgba(200,122,90,.7) 47%,transparent 47%,transparent 53%,rgba(200,122,90,.7) 53%,rgba(200,122,90,.7) 92%,transparent)}
.kint::after{content:"";position:absolute;left:50%;top:-3px;width:7px;height:7px;background:var(--cream);border:1px solid rgba(200,122,90,.7);transform:translateX(-50%) rotate(45deg)}
footer{background:var(--sage);color:rgba(255,255,255,.86);padding:60px 0 30px;font-size:.9rem}
footer .wrap{max-width:1152px;margin:0 auto;padding:0 20px}
footer a{color:#fff}
footer .cols{display:grid;grid-template-columns:1.4fr 1fr 1fr 1fr;gap:32px}
@media(max-width:900px){footer .cols{grid-template-columns:1fr 1fr}}
@media(max-width:560px){footer .cols{grid-template-columns:1fr}}
footer h4{color:#f0c9b6;margin:0 0 12px}
footer ul{list-style:none;padding:0;margin:0;display:grid;gap:8px}
footer p{color:rgba(255,255,255,.86);font-size:.9rem;margin:0 0 12px}
footer .flogo{display:inline-flex;align-items:center;gap:10px;margin-bottom:12px}
footer .femb{width:44px;height:44px;background:rgba(255,255,255,.92);padding:5px;object-fit:contain}
footer .fwm{height:36px;width:auto}
footer .legal{border-top:1px solid rgba(255,255,255,.25);margin-top:34px;padding-top:22px}
footer .legal p{font-size:.8rem}`;

const head = (title, desc, url) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<link rel="icon" type="image/png" href="/icons/favicon.png" />
<title>${title} | Kaur Care Journal</title>
<meta name="description" content="${desc}" />
<link rel="canonical" href="${url}" />
<meta name="robots" content="index, follow" />
<meta property="og:type" content="article" />
<meta property="og:site_name" content="Kaur Care" />
<meta property="og:title" content="${title}" />
<meta property="og:description" content="${desc}" />
<meta property="og:url" content="${url}" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${title}" />
<meta name="twitter:description" content="${desc}" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
<link rel="stylesheet" href="/eyebrow-label.css" />
<style>${STYLE}</style>
</head>
<body>
<div class="safety">&#9829; Your safety comes first. For a medical emergency or severe symptoms, call <strong>999</strong> or <strong>NHS 111</strong> straight away.</div>
<nav class="nav"><div class="wrap">
<a class="brand" href="/" aria-label="Kaur Care home"><img class="emb" src="/logo-emblem.png" alt="" width="42" height="42" /><img class="wm" src="/consultancy/logo-wordmark.png" alt="Kaur Care" width="125" height="28" /></a>
<span class="navr"><a class="nl" href="/nhs-search">For individuals</a><a class="nl" href="/employers">For employers</a><a class="btn" href="/nhs-search">Find care</a></span>
</div></nav>`;

const footer = `<div class="kint"></div>
<footer><div class="wrap">
<div class="cols">
<div><div class="flogo"><img class="femb" src="/logo-emblem.png" alt="" width="44" height="44" /><img class="fwm" src="/consultancy/logo-wordmark-white.png" alt="Kaur Care" width="138" height="31" /></div>
<p>Helping people understand and use the NHS in England, and supporting the workplaces and organisations around them.</p>
<p><a href="mailto:admin@kaurcare.com">admin@kaurcare.com</a></p></div>
<div><h4 class="eyebrow-label">For you</h4><ul><li><a href="/nhs-search">NHS search</a></li><li><a href="/tools/right-to-choose">Right to Choose letters</a></li><li><a href="/tools/sbar">SBAR GP brief</a></li><li><a href="/tools/pharmacy-first">Pharmacy First checker</a></li><li><a href="/journal">Journal</a></li></ul></div>
<div><h4 class="eyebrow-label">Work with us</h4><ul><li><a href="/employers">For employers</a></li><li><a href="/advisory">Advisory and audits</a></li><li><a href="/employers#book">Book a discovery call</a></li></ul></div>
<div><h4 class="eyebrow-label">Company</h4><ul><li><a href="/about">About</a></li><li><a href="/insights">Insights</a></li><li><a href="/legal">Legal and data protection</a></li><li><a href="/privacy">Privacy</a></li><li><a href="/terms">Terms</a></li></ul></div>
</div>
<div class="legal"><p>Kaur Care is an independent NHS care-navigation tool, not medical advice. In an emergency call 999. For urgent advice call NHS 111.</p><p>&copy; 2026 Kaur Care. All rights reserved.</p></div>
</div></footer>
</body></html>`;

const MIDCTA = `<div class="softcta">
<p><strong>Not sure where to start?</strong> Kaur Care matches your postcode to your same-day NHS pharmacy, Right to Choose and scan options in about ten seconds.</p>
<a class="btn" href="/#find">Find my care options</a>
</div>`;

const cta = `<div class="cta">
<h3>Walk in prepared</h3>
<p>Build a clear 1-page GP brief or a Right to Choose referral letter in a couple of minutes, then take it to your appointment. Free, and your details stay on your device.</p>
<a class="btn" href="/#find">Find my care options</a>
<a class="btn alt" href="/prep-tools">Build a GP brief</a>
</div>`;

const CATS = ["All", "NHS Shortcuts", "ADHD & Autism", "Women's Health", "Chronic Illness", "Parents & Kids", "Adult Health"];
const catSlug = (c) => c.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const articles = [
  {
    slug: "nhs-referral-loop-how-to-get-seen-faster",
    category: "NHS Shortcuts",
    title: "Stuck in the NHS Referral Loop? How to Get Seen and Diagnosed Faster",
    desc: "GP to physio to scan to GP to specialist, months between each step. Here is how the referral loop works, where the real delays are, and the legitimate ways to move faster.",
    read: 6,
    body: `<p class="lead">You know the pattern. You see your GP, who refers you to a physio, who sends you for a scan, whose results go back to your GP, who then refers you to a specialist, with weeks or months between each step. It can take a year or more to get an answer to something that feels like it should take days. Here is why it happens, and the legitimate ways to move faster.</p>
<h2>Why the loop exists</h2>
<p>The NHS triages by clinical urgency. If something is not immediately dangerous, it joins a queue, and there are queues at every stage: for the GP, for physiotherapy, for imaging, and for the specialist who can interpret it. Each handover adds a wait. Add in staff shortages and the backlog, and a straightforward problem can crawl through the system. None of this means you are powerless, it means knowing where the shortcuts are.</p>
<h2>Step 1: Skip the GP entirely where you can</h2>
<p>For a surprising number of everyday problems you do not need the GP at all. NHS Pharmacy First lets a pharmacist assess and treat seven common conditions the same day, free. For many practices you can also now refer yourself directly to physiotherapy without a GP gatekeeping the first appointment. See <a href="/journal/pharmacy-first-12-conditions-uk">what a pharmacist can sort today</a> and ask your surgery whether they offer self-referral for physio.</p>
<h2>Step 2: Use the online front door, and write it well</h2>
<p>Most practices take online requests through the NHS App, eConsult or Patchs, and a clear, complete request is often triaged the same day, no 8 AM phone queue. The quality of what you write genuinely changes how fast you are seen. We break down exactly what to include in <a href="/journal/how-to-write-econsult-nhs-app-message">how to write an online GP form that gets actioned</a>.</p>
${MIDCTA}
<h2>Step 3: Use your Right to Choose to jump the specialist queue</h2>
<p>This is the big one. In England, when your GP refers you for a routine assessment, you have a legal right under the NHS Choice Framework to pick any provider that holds an NHS contract for that service, not just your local hospital. Many have far shorter waits. It is still NHS care and still free. It is especially powerful for the long queues, dermatology, ENT, MSK, scans, and ADHD or autism assessments (see <a href="/journal/nhs-right-to-choose-adhd-autism-guide">how Right to Choose works</a>). Kaur Care points you to the official NHS and CQC directories so you can find a provider and name it to your GP.</p>
<h2>Step 4: Ask for your own results</h2>
<p>A common frustration is waiting weeks for a scan result, then being told you must book another appointment just to hear it. You are entitled to access your own health records, including test and imaging results, through the NHS App or by asking your practice. Having your results in hand means you can prepare properly for the next conversation rather than losing another appointment to simply being told what they say.</p>
<h2>Step 5: Walk into every appointment prepared</h2>
<p>Every stage of the loop is a chance to lose time to a vague conversation. A clear one-page summary of your symptoms, timeline, what you have tried and your questions makes each appointment count. Our guide to <a href="/journal/how-to-prepare-10-minute-gp-appointment">preparing for a 10-minute GP appointment</a> walks through it, and Kaur Care can generate that brief for you.</p>
<h2>A word on urgency</h2>
<p>These shortcuts are for routine, non-urgent problems. If your symptoms are severe or fast-moving, chest pain, trouble breathing, a stiff neck with a high fever, heavy bleeding, sudden weakness or confusion, do not navigate the system, call NHS 111 or 999. And a problem that is not an emergency can still be worth pushing on: if it affects your ability to work, sleep or care for your family, say so clearly, because it helps the system understand the real impact.</p>` + cta,
  },
  {
    slug: "pharmacy-first-12-conditions-uk",
    category: "NHS Shortcuts",
    title: "12 Things You Can Get Sorted at a UK Pharmacy Today (Without the 8 AM GP Queue)",
    desc: "Your local pharmacist can assess and treat a surprising list of everyday conditions, free and often same-day. Here are the seven nationwide NHS Pharmacy First pathways plus five newer ones.",
    read: 4,
    body: `<p class="lead">You wake up, something hurts, and the only plan seems to be the 8 AM phone scramble. For a growing list of everyday conditions, there is a faster route: walk into a pharmacy and be seen the same day, free, no appointment and no GP referral.</p>
<p>This is NHS Pharmacy First in England. Since early 2024 your community pharmacist has been able to assess, and where appropriate supply treatment including some prescription-only medicines, for a defined set of conditions. It is quick, private, and takes real pressure off the GP queue.</p>
<h2>The seven available right now</h2>
<p>These are nationwide. Age and eligibility rules apply, and the pharmacist will check them with you.</p>
<ul>
<li><strong>UTIs</strong> in women aged 16 to 64 with uncomplicated symptoms.</li>
<li><strong>Sore throat</strong> for anyone aged 5 and over.</li>
<li><strong>Earache</strong> in children aged 1 to 17 (this one must be in person).</li>
<li><strong>Sinusitis</strong> for anyone aged 12 and over.</li>
<li><strong>Impetigo</strong> for anyone aged 1 and over.</li>
<li><strong>Infected insect bites</strong> for anyone aged 1 and over.</li>
<li><strong>Shingles</strong> for adults aged 18 and over (get seen early).</li>
</ul>
${MIDCTA}
<h2>Five more being rolled out</h2>
<p>Through late 2026, NHS pharmacy services have been expanding. Depending on your area and pharmacy, you may also be able to get help with adult outer ear infection, children's hay fever, mild to moderate acne, episodic migraine in adults, and mild skin and soft-tissue infections or scabies.</p>
<p>These newer pathways are still being introduced and availability varies, so treat them as "worth asking about" rather than guaranteed. A quick call to your local pharmacy, or a check of current NHS England guidance, confirms what is on offer near you.</p>
<h2>When the pharmacy will send you onward</h2>
<p>Pharmacists are trained to spot when something needs more. Trouble breathing or swallowing, a very high fever, a stiff neck, spreading infection, or simply feeling very unwell are jobs for 111 or 999, not a pharmacy counter. Trust that steer.</p>` + cta,
  },
  {
    slug: "nhs-right-to-choose-adhd-autism-guide",
    category: "ADHD & Autism",
    title: "Stuck on a Long NHS ADHD or Autism Waiting List? How Right to Choose Works in England",
    desc: "Waiting lists for ADHD and autism assessments can run for years. In England you have a legal right to choose a different NHS-funded provider, often with a much shorter wait. Here is how.",
    read: 4,
    body: `<p class="lead">If you have been told the wait for an ADHD or autism assessment is measured in years, you are not imagining it. What far fewer people are told is that in England you have a legal right to choose who assesses you, and that choice can shorten the wait, at no cost to you.</p>
<h2>What Right to Choose is</h2>
<p>Under the NHS Choice Framework in England, when your GP refers you for a routine assessment you can usually ask to be referred to any provider that holds an NHS contract for that service, not only your local one. Several independent providers offer NHS-funded ADHD and autism assessments with shorter waits. You still pay nothing; it is NHS care delivered somewhere with more capacity.</p>
<div class="tip">Right to Choose applies to routine referrals in England. It does not apply in urgent or crisis mental-health situations, and local rules can vary, so confirm current acceptance with your GP and the provider.</div>
<h2>Step by step</h2>
<p><strong>1.</strong> Book a GP appointment and say you would like a referral and want to use your right to choose your provider. <strong>2.</strong> Research a provider that explicitly offers NHS Right to Choose assessments for your age group, and note their details. <strong>3.</strong> Ask the GP to refer you there. <strong>4.</strong> If the practice is unsure, calmly mention the NHS Choice Framework and bring a short written request. <strong>5.</strong> Put it in writing, a clear letter naming the framework, the condition and your chosen provider.</p>
${MIDCTA}
<h2>What to expect</h2>
<p>Waiting times still vary by provider, so compare before you choose. Once referred, the provider will contact you about questionnaires and next steps. Keep a note of dates and who you spoke to. Right to Choose is a route, not a guarantee of a particular outcome, and acceptance can depend on your local Integrated Care Board, but for many people it turns a multi-year wait into a far shorter one.</p>` + cta,
  },
  {
    slug: "how-to-prepare-10-minute-gp-appointment",
    category: "Women's Health",
    title: "How to Prepare for a 10-Minute GP Appointment (Especially for Endo, PCOS & Chronic Symptoms)",
    desc: "Ten minutes is short, especially for endometriosis, PCOS and long-running symptoms. A little preparation can change the outcome. A warm, practical guide.",
    read: 4,
    body: `<p class="lead">Ten minutes is not long, especially when you are in pain and the thing you most wanted to say slips your mind. For conditions like endometriosis and PCOS, which are so often dismissed or delayed, preparation is how you get heard.</p>
<h2>Before you go: get it on one page</h2>
<p>Write your main concern in a sentence, when it started, and how it has changed. Pick the one or two things that matter most and lead with those. Bring dates, measurements and a short symptom diary.</p>
<h2>For endometriosis, PCOS and cycle symptoms</h2>
<p>Specifics help. Note your cycle length and how regular it is. For pain, where it is, a 0 to 10 score at its worst, and how it tracks with your cycle. For bleeding, how heavy (flooding, clots, products used per hour) and the effect on your energy. List what you have already tried, and what you want to discuss, including options like hormonal treatment, a scan or a gynaecology referral. Tiredness with heavy periods is worth flagging, as it can prompt an iron check.</p>
${MIDCTA}
<h2>During the appointment</h2>
<p>Use your first 2 minutes well. Lead with your main concern in the first sentence. Then say what you think it might be, what worries you most and what you are hoping for, and invite your GP's view: "I was hoping we could talk about a scan, but I am open to your advice." Our <a href="/journal/sbar-for-patients-explain-symptoms-gp">SBAR and ICE guide</a> shows how. If a test or treatment is suggested, ask the BRAN questions from Choosing Wisely UK: what are the benefits, what are the risks, what are the alternatives, and what if I do nothing? Ask your questions while you are there. Before you leave, confirm the plan: what happens next, what to watch for, and when to come back or seek urgent help.</p>
<h2>After</h2>
<p>Jot down what was agreed, any medicine names and the follow-up date while it is fresh. If a first appointment does not get you answers, it is reasonable to go back; persistent pain deserves follow-up.</p>` + cta,
  },
  {
    slug: "kids-earache-sore-throat-calm-parent-guide",
    category: "Parents & Kids",
    title: "Kids' Earache, Sore Throat, or Rash: Calm Next Steps for UK Parents",
    desc: "A calm, practical guide for UK parents on earache, sore throat and rashes: what the pharmacy can help with same-day, and the red flags that mean 111 or 999.",
    read: 4,
    body: `<p class="lead">When your child is poorly and miserable, the hardest part is knowing how worried to be. Here is a calm map of the common ones, and where to go for each.</p>
<h2>Earache</h2>
<p>Childhood earache (acute otitis media) is now an NHS Pharmacy First pathway for children aged 1 to 17, assessed in person at the pharmacy, no GP appointment needed. The pharmacist will check it and advise on treatment or pain relief.</p>
<h2>Sore throat</h2>
<p>Sore throat is covered by Pharmacy First for anyone aged 5 and over. Most settle with simple care, and the pharmacist can tell you whether anything more is needed.</p>
<h2>Rashes</h2>
<p>Most childhood rashes are mild. Impetigo and infected insect bites can both be seen at the pharmacy for children aged 1 and over. The one rash to act on immediately is a blotchy rash that does not fade when you press a glass against it, alongside a very unwell child; that is a 999 situation.</p>
${MIDCTA}
<h2>The red flags that mean 111 or 999</h2>
<p>Trust your instinct. Seek urgent help if your child is struggling to breathe, is floppy or very hard to wake, has a stiff neck or dislikes bright light, has a rash that does not fade under a glass, is not drinking or has far fewer wet nappies, or simply seems very unwell to you. NHS 111 is there day and night to help you decide, and 999 is for emergencies.</p>
<h2>Making the pharmacy visit quick</h2>
<p>Bring your child's age, when symptoms started, their temperature, and anything you have already given them. If you are pointed to the GP, the same notes make that visit count.</p>` + cta,
  },
  {
    slug: "mens-health-gp-triage-guide",
    category: "Adult Health",
    title: "A No-Nonsense Guide for Men & Adults: How to Get Sorted at the GP Without the Hassle",
    desc: "A straightforward guide for men and busy adults: what the pharmacy can handle, how to use online GP triage, and how to make an appointment actually count.",
    read: 4,
    body: `<p class="lead">Plenty of us put things off because booking feels like more hassle than the problem. Here is the no-nonsense version of getting sorted, with the least faff.</p>
<h2>Start at the pharmacy for the common stuff</h2>
<p>You can get seen the same day, free, for a sore throat, sinusitis, shingles, infected bites and more under NHS Pharmacy First, no GP appointment and no referral. For adults, newer pharmacy pathways for things like outer ear infection are also being rolled out in many areas; it is worth asking.</p>
<h2>Use the online front door</h2>
<p>Most practices now take online requests through the NHS App, eConsult or Patchs. A clear written request often gets triaged the same day, no 8 AM phone queue. Say what you need, what is happening and since when, what you have tried, and how it is affecting you.</p>
${MIDCTA}
<h2>Do not sit on the things that matter</h2>
<p>Some symptoms are worth a prompt appointment rather than a wait: a new or changing lump, blood where it should not be, unexplained weight loss, a mole that is changing, chest pain on exertion, or problems passing urine. You do not need to self-diagnose; you just need to get it looked at.</p>
<h2>Make the appointment count</h2>
<p>Lead with the real reason you came, even if it is awkward. Note your main symptom, how long, and any questions in advance. Before you leave, confirm the plan and when to follow up. For anything severe or sudden, chest pain, trouble breathing, signs of a stroke, call 999.</p>` + cta,
  },
  {
    slug: "how-to-write-econsult-nhs-app-message",
    category: "NHS Shortcuts",
    title: "NHS App, Patchs, or eConsult: How to Write an Online GP Form That Gets Actioned",
    desc: "Most GP practices take online requests. A clear, well-structured message is far more likely to get a same-day response. Here is exactly what to write.",
    read: 4,
    body: `<p class="lead">The 8 AM phone scramble is not the only way in. Most GP practices in England accept online requests, through the NHS App, eConsult, Patchs or Anima, and a well-written one often gets triaged the same day. The trick is knowing what to put in it.</p>
<h2>Why the written route works</h2>
<p>When a clinician reads a clear, complete request, they can make a decision without phone tag. A vague "please call me" gets queued; a focused brief gets a plan.</p>
<h2>What to include</h2>
<p><strong>One clear ask:</strong> a prescription, referral, advice, sick note or results. One request per submission. <strong>The timeline:</strong> when it started and whether it is better or worse. <strong>Symptoms, specifically:</strong> where, how bad (a 0 to 10 score helps), what changes it. <strong>What you have tried:</strong> remedies, pain relief, previous treatments. <strong>The impact:</strong> what you cannot do right now. <strong>Your preference:</strong> call, face to face, or a message back.</p>
${MIDCTA}
<div class="tip">A simple structure to copy: <strong>What I need</strong> &rarr; <strong>What is happening</strong> (and since when) &rarr; <strong>What I have tried</strong> &rarr; <strong>How it is affecting me</strong> &rarr; <strong>My questions</strong>. That is exactly the shape the Kaur Care GP brief produces.</div>
<h2>Keep it to one issue</h2>
<p>If you have three separate problems, submit them separately or flag which can wait. Triage handles one clear issue far better than a mixed bag.</p>
<h2>When not to use online triage</h2>
<p>Online forms are for non-urgent problems. If symptoms are severe or fast-moving, chest pain, trouble breathing, a stiff neck with high fever, heavy bleeding or confusion, use NHS 111 or call 999.</p>` + cta,
  },
  {
    slug: "cant-get-a-gp-appointment-what-to-do-uk",
    category: "NHS Shortcuts",
    title: "Can't Get a GP Appointment? Your Faster NHS Options in England",
    desc: "When the GP line is always engaged, there are quicker NHS routes you may not have tried. A practical rundown for England.",
    read: 4,
    body: `<p class="lead">If you can never seem to get through, you are not out of options. Several NHS routes are designed exactly for the moments when a GP appointment is hard to come by.</p>
<h2>Start with the pharmacy</h2>
<p>NHS Pharmacy First lets a pharmacist assess and, where appropriate, treat seven common conditions, free and often same-day, with no GP appointment or referral: UTIs (women 16 to 64), sore throat, childhood earache, sinusitis, impetigo, infected insect bites and shingles.</p>
<h2>Use your practice's online front door</h2>
<p>Most practices accept online requests through the NHS App, eConsult or Patchs. A clear written request is often triaged the same day, no phone queue. Say what you need, what is happening and since when, what you have tried, and how it is affecting you.</p>
${MIDCTA}
<h2>NHS 111 for the in-between</h2>
<p>If you are not sure how urgent something is, NHS 111 (online or by phone) assesses symptoms day and night and directs you to the right service, which can include an urgent GP slot, a pharmacy, or an urgent treatment centre.</p>
<h2>Know your Right to Choose</h2>
<p>For routine referrals in England you can ask to be seen by an NHS-funded provider of your choice, which can shorten long waits. And for emergencies, chest pain, trouble breathing, signs of a stroke, always call 999.</p>` + cta,
  },
  {
    slug: "nhs-menopause-perimenopause-help-faster",
    category: "Women's Health",
    title: "Perimenopause & Menopause: How to Get NHS Help Faster",
    desc: "Perimenopause symptoms are often missed or minimised. Here is how to prepare, what to track, and how to get the right NHS conversation sooner.",
    read: 4,
    body: `<p class="lead">Perimenopause can start years before periods stop, and its symptoms, sleep, mood, brain fog, cycle changes, are easy to put down to stress. Preparing well is how you get taken seriously and get help sooner.</p>
<h2>Track before you talk</h2>
<p>Note your main symptoms and how long you have had them, how they affect sleep, mood and work, and any changes to your cycle. A couple of weeks of notes gives the clearest picture.</p>
<h2>Know the options exist</h2>
<p>There are effective approaches, including HRT for many people, as well as lifestyle and non-hormonal options. You do not need to have every answer; you need to open the conversation and ask what is suitable for you.</p>
${MIDCTA}
<h2>Make the appointment count</h2>
<p>Lead with your most troubling symptom. Ask directly about treatment options, including HRT, and what the next steps are. If you do not feel heard, it is reasonable to ask for another appointment or a review.</p>
<h2>When to seek help sooner</h2>
<p>Any unexpected bleeding, bleeding after your periods have stopped, or bleeding between periods should be checked promptly by your GP, as should any symptom that worries you.</p>` + cta,
  },
  {
    slug: "recurrent-uti-women-nhs-routes",
    category: "Women's Health",
    title: "Recurrent UTIs in Women: Faster NHS Routes and What to Track",
    desc: "If UTIs keep coming back, there are quicker NHS routes and useful things to track. A calm, practical guide, not medical advice.",
    read: 4,
    body: `<p class="lead">A one-off UTI is miserable; recurrent ones are exhausting. The good news is there are fast NHS routes, and a few things worth tracking that make appointments more productive.</p>
<h2>For a single, uncomplicated UTI</h2>
<p>Women aged 16 to 64 can often be assessed and treated the same day under NHS Pharmacy First, with no GP appointment. It is not suitable in pregnancy, for men, or if you feel very unwell or have back or flank pain, in which case you will be directed to a GP or NHS 111.</p>
<h2>When they keep coming back</h2>
<p>Recurrent UTIs (several in a year) are worth a longer GP conversation rather than repeat same-day fixes. Your GP can look at prevention and whether any further checks are needed.</p>
${MIDCTA}
<h2>What to track</h2>
<p>Note how many infections you have had in the last 6 to 12 months, any triggers you have spotted, what has helped or not, and how it affects daily life. Bring that summary to your appointment.</p>
<h2>When to seek help sooner</h2>
<p>A high temperature, shivering, back or side pain, or feeling very unwell can signal a more serious kidney infection, contact your GP urgently or call NHS 111. For severe symptoms, call 999.</p>` + cta,
  },
  {
    slug: "childrens-hay-fever-allergy-pharmacy-first",
    category: "Parents & Kids",
    title: "Children's Hay Fever & Allergies: Calm Options for UK Parents",
    desc: "Itchy eyes, sneezing and a streaming nose can wreck a child's summer. A calm guide to the comfort measures and NHS pharmacy routes for parents.",
    read: 4,
    body: `<p class="lead">Hay fever can make a child thoroughly miserable through spring and summer. Most of it can be managed well, and you rarely need to start with the GP.</p>
<h2>Everyday comfort measures</h2>
<p>Simple steps help a lot: keeping windows shut on high-pollen days, a wipe-down and change of clothes after playing outside, and keeping bedding fresh. A pharmacist can advise on suitable options for your child's age.</p>
<h2>Ask the pharmacy first</h2>
<p>Your pharmacist is the ideal first stop for seasonal allergy symptoms and can recommend what is appropriate. NHS pharmacy services for children's hay fever are also being expanded in many areas through 2026, so it is worth asking what is available locally, rather than assuming you need a GP.</p>
${MIDCTA}
<h2>When to see the GP</h2>
<p>Book a GP appointment if symptoms are severe, not controlled by the usual measures, or if your child also has asthma that seems to be flaring. Bring a note of what you have tried.</p>
<h2>The emergency exception</h2>
<p>Hay fever is not dangerous, but a sudden severe allergic reaction is. If a child has swelling of the lips or tongue, difficulty breathing, or becomes floppy or very distressed, call 999 immediately.</p>` + cta,
  },
  {
    slug: "periods-what-is-normal-when-to-see-gp",
    category: "Women's Health",
    title: "Period Problems: What's Normal, and When to See a GP",
    desc: "Cycles vary a lot, so what actually counts as a problem? A calm guide to what is usually normal and the changes worth getting checked.",
    read: 4,
    body: `<p class="lead">Periods are different for everyone, which makes it hard to know when something is worth raising. Here is a calm steer on what is usually within the normal range, and the changes that deserve a GP conversation.</p>
<h2>What is usually normal</h2>
<p>A typical cycle runs anywhere from about 21 to 35 days, with bleeding of two to seven days. Some cramping, mood changes and tiredness around your period are common. Cycles can also shift with stress, travel, weight changes and age.</p>
<h2>Changes worth getting checked</h2>
<p>It is reasonable to see your GP if your periods become much heavier, longer or more painful than usual, if they stop or become very irregular when that is not normal for you, or if pain is interfering with daily life. Bleeding between periods, after sex, or after the menopause should always be checked.</p>
${MIDCTA}
<h2>How to prepare</h2>
<p>Track a couple of cycles: dates, how heavy, pain score at its worst, and the impact on work and sleep. That short summary helps your GP far more than trying to remember on the spot.</p>
<h2>When to seek help sooner</h2>
<p>Soaking through pads or tampons every hour for several hours, feeling faint or very breathless, or severe sudden pelvic pain need prompt help, contact your GP or NHS 111, and call 999 for severe symptoms.</p>` + cta,
  },
  {
    slug: "heavy-periods-menorrhagia-nhs-help",
    category: "Women's Health",
    title: "Heavy Periods (Menorrhagia): NHS Help and What to Track",
    desc: "Heavy menstrual bleeding is common and treatable, and you do not have to just put up with it. What to track and how to get NHS help.",
    read: 4,
    body: `<p class="lead">Heavy periods are more common than most people realise, and they are not something you simply have to endure. There are effective options, and a clear picture of your bleeding makes the conversation quicker.</p>
<h2>What counts as heavy</h2>
<p>It is less about a precise measurement and more about impact: changing protection every hour or two, flooding, passing large clots, needing double protection, or planning your life around your period. Heavy bleeding can also leave you tired, which is worth mentioning.</p>
<h2>What to track before your appointment</h2>
<p>Note how many days you bleed, how often you change protection on the heaviest days, any clots or flooding, your energy levels, and how it affects work and daily life. Two cycles of notes is plenty.</p>
${MIDCTA}
<h2>Getting NHS help</h2>
<p>Your GP can discuss options and whether any checks are useful. Because heavy periods can cause low iron, it is reasonable to ask whether an iron or blood check is appropriate, especially if you feel tired or breathless.</p>
<h2>When to seek help sooner</h2>
<p>Soaking through protection every hour for several hours, feeling faint, or a racing heart need prompt attention, contact your GP or NHS 111 the same day, and 999 for severe symptoms.</p>` + cta,
  },
  {
    slug: "painful-periods-dysmenorrhea-comfort-and-care",
    category: "Women's Health",
    title: "Painful Periods: Comfort Measures and When It's More Than Cramps",
    desc: "Period pain is common, but pain that stops your life is worth checking. Gentle comfort measures and the signs that deserve a GP visit.",
    read: 4,
    body: `<p class="lead">Cramps are a normal part of periods for many people, but pain that regularly keeps you off work, school or your feet is a different matter, and worth raising rather than powering through.</p>
<h2>Everyday comfort</h2>
<p>Many people find relief from a heat pad on the lower tummy or back, gentle movement, staying hydrated and rest. A pharmacist can advise on suitable over-the-counter pain relief and how to take it effectively.</p>
<h2>When it is more than ordinary cramps</h2>
<p>See your GP if period pain is severe, getting worse over time, not helped by the usual measures, or comes with very heavy bleeding, pain during sex, or pain when going to the toilet. Persistent severe pain can be linked to conditions like endometriosis, which are worth investigating.</p>
${MIDCTA}
<h2>How to be heard</h2>
<p>Describe where the pain is, a 0 to 10 score at its worst, how it tracks with your cycle, what you have tried, and the impact on daily life. Being specific helps your GP take it seriously and act.</p>
<h2>When to seek help sooner</h2>
<p>Sudden severe pelvic pain, pain with fever, or feeling faint need prompt help, contact your GP or NHS 111, and call 999 for severe symptoms.</p>` + cta,
  },
  {
    slug: "pcos-symptoms-nhs-diagnosis-guide",
    category: "Women's Health",
    title: "PCOS: Spotting the Signs and Getting an NHS Diagnosis",
    desc: "Polycystic ovary syndrome is common but often missed. The signs to look for and how to approach getting an NHS diagnosis.",
    read: 4,
    body: `<p class="lead">PCOS (polycystic ovary syndrome) is one of the most common hormonal conditions, yet it often takes far too long to name. Knowing the signs helps you have a focused conversation with your GP.</p>
<h2>Common signs</h2>
<p>PCOS can show up as irregular or missing periods, along with things like acne, excess hair growth, weight changes, or difficulty conceiving. It varies a lot from person to person, and not everyone has every symptom.</p>
<h2>Getting a diagnosis</h2>
<p>Diagnosis usually involves your GP reviewing your symptoms and history and arranging some checks, which may include blood tests and sometimes a scan. It is reasonable to ask directly whether PCOS could explain your symptoms.</p>
${MIDCTA}
<h2>What to bring</h2>
<p>Track your cycle length and how irregular it is, any skin, hair or weight changes, family history, and any fertility plans or concerns. A clear summary speeds things up.</p>
<h2>Looking after yourself</h2>
<p>PCOS is manageable, and support exists for the symptoms that bother you most. If periods stop for a long time, or you have concerns about fertility or mood, raise these specifically so they can be addressed. For anything severe or sudden, use NHS 111 or 999.</p>` + cta,
  },
  {
    slug: "endometriosis-getting-diagnosed-faster-uk",
    category: "Women's Health",
    title: "Endometriosis: How to Get Taken Seriously and Diagnosed Faster",
    desc: "Endometriosis diagnosis in the UK can take years. Practical steps to be heard sooner and move towards the right care.",
    read: 5,
    body: `<p class="lead">Endometriosis affects around one in ten women and those assigned female at birth, yet getting a diagnosis can take years. Preparation and persistence genuinely help shorten that journey.</p>
<h2>What it can feel like</h2>
<p>Common experiences include painful periods that disrupt daily life, chronic pelvic pain, pain during or after sex, pain when going to the toilet during your period, and sometimes difficulty conceiving. Pain that is dismissed as "just bad periods" can be worth a closer look.</p>
<h2>Being heard at the GP</h2>
<p>Go in with specifics: where the pain is, how long you have had it, how it tracks with your cycle, a pain score, what you have tried, and the impact on work, study and relationships. Ask clearly whether endometriosis could be the cause and what the next step is.</p>
${MIDCTA}
<h2>If progress stalls</h2>
<p>It is reasonable to return if symptoms continue, to ask about referral to a gynaecologist, and in England to ask about your Right to Choose, which can shorten waits for a specialist assessment. Keeping a symptom diary across a few cycles strengthens your case.</p>
<h2>When to seek help sooner</h2>
<p>Sudden severe pelvic pain, pain with fever or feeling faint need urgent help, contact your GP or NHS 111, and call 999 for severe symptoms.</p>` + cta,
  },
  {
    slug: "pms-pmdd-getting-support",
    category: "Women's Health",
    title: "PMS and PMDD: Getting Support, Not Just 'It's Hormonal'",
    desc: "When the days before your period affect your mood and life, it deserves real support. Understanding PMS, PMDD and how to get help.",
    read: 4,
    body: `<p class="lead">Feeling low, irritable or anxious in the days before your period is common, but when it seriously affects your mood, relationships or ability to function, it deserves proper support rather than a shrug.</p>
<h2>PMS and PMDD</h2>
<p>Premenstrual syndrome (PMS) covers the physical and emotional symptoms many people get before a period. Premenstrual dysphoric disorder (PMDD) is a more severe form, where mood symptoms are intense and disruptive, and it is recognised and treatable.</p>
<h2>Tracking the pattern</h2>
<p>The key clue is timing: symptoms that reliably appear in the run-up to your period and ease once it starts. Tracking your mood and symptoms against your cycle for two or three months gives your GP a clear picture.</p>
${MIDCTA}
<h2>Getting help</h2>
<p>Take your symptom diary to your GP and describe the impact honestly, including on work and relationships. There are approaches that can help, and you are entitled to have the conversation taken seriously.</p>
<h2>An important note</h2>
<p>If you ever have thoughts of harming yourself, please reach out now: call NHS 111 and select the mental health option, contact the Samaritans on 116 123, or call 999 in an emergency. You deserve support straight away.</p>` + cta,
  },
  {
    slug: "irregular-periods-causes-when-to-check",
    category: "Women's Health",
    title: "Irregular Periods: Common Causes and When to Get Checked",
    desc: "Cycles that are all over the place can have many causes, from stress to perimenopause. What is usually behind it and when to see a GP.",
    read: 4,
    body: `<p class="lead">Periods that arrive early, late, or skip a month can be unsettling. Often there is a straightforward explanation, but some changes are worth checking so nothing is missed.</p>
<h2>Common reasons cycles shift</h2>
<p>Stress, significant weight change, intense exercise, travel, some contraception, thyroid issues and approaching perimenopause can all affect regularity. In your 40s, more variable cycles are often an early sign of perimenopause.</p>
<h2>When to see your GP</h2>
<p>Book an appointment if your periods suddenly become very irregular when that is not normal for you, stop for several months (and you are not pregnant or using contraception that does this), or come with other symptoms like significant weight or mood changes. Always get bleeding after the menopause checked.</p>
${MIDCTA}
<h2>What helps the conversation</h2>
<p>Track your cycle dates over a few months, note any other changes, and mention any family history. This helps your GP decide whether checks, such as blood tests, would be useful.</p>
<h2>When to seek help sooner</h2>
<p>Very heavy bleeding, feeling faint, or severe pelvic pain need prompt attention, contact your GP or NHS 111, and 999 for severe symptoms.</p>` + cta,
  },
  {
    slug: "heavy-periods-iron-anaemia-check",
    category: "Women's Health",
    title: "Heavy Periods and Tiredness: The Iron Link Worth Checking",
    desc: "Constant exhaustion with heavy periods is not just 'being busy'. Why heavy bleeding can lower your iron, and what to ask your GP.",
    read: 4,
    body: `<p class="lead">If heavy periods leave you wiped out, breathless on the stairs or struggling to concentrate, it is worth knowing that heavy menstrual bleeding is a common cause of low iron, and that is something your GP can check.</p>
<h2>Why the link matters</h2>
<p>Losing a lot of blood each month can gradually lower your iron stores and lead to iron-deficiency anaemia. Symptoms can creep up slowly: tiredness, looking pale, feeling breathless, headaches, or brittle nails.</p>
<h2>What to ask</h2>
<p>If you have heavy periods and these symptoms, it is reasonable to ask your GP whether a blood test to check your iron levels would be appropriate. Mention how heavy your periods are and how tired you feel, so the two are considered together.</p>
${MIDCTA}
<h2>Helping yourself in the meantime</h2>
<p>A balanced diet with iron-rich foods supports your levels, and a pharmacist can advise on whether an over-the-counter supplement is suitable for you. Do not start high-dose supplements long term without advice, as more is not always better.</p>
<h2>When to seek help sooner</h2>
<p>Severe breathlessness, chest pain, a racing heart or feeling faint need urgent help, contact NHS 111 or call 999 for severe symptoms.</p>` + cta,
  },
  {
    slug: "chronic-illness-advocate-for-yourself-nhs",
    category: "Chronic Illness",
    title: "Living With a Chronic Illness: How to Advocate for Yourself in the NHS",
    desc: "A long-term condition means a long-term relationship with the NHS. Practical, calm ways to stay in control, be heard, and keep your care joined up.",
    read: 5,
    body: `<p class="lead">When you live with a chronic or long-term condition, you are not a one-off appointment, you are in an ongoing relationship with a busy system that does not always join itself up. Advocating for yourself is not being difficult; it is how you get consistent, coordinated care. Here is how to do it with the least stress.</p>
<h2>Keep your own record</h2>
<p>The single most powerful thing you can do is keep a simple personal record: your diagnoses, medicines and doses, key dates, test results and which clinician said what. The NHS App gives you access to much of this, and your own notes fill the gaps. When departments do not talk to each other, your record is the thread that connects them.</p>
<h2>One clear ask per appointment</h2>
<p>Appointments are short. Decide your top one or two priorities beforehand and lead with them. Bring a written summary of your symptoms since last time, what has changed, and your questions. It keeps a rushed appointment focused on what matters to you.</p>
${MIDCTA}
<h2>Ask for coordination</h2>
<p>If several teams are involved, it is reasonable to ask who is overseeing your care overall, whether there is a named contact or care coordinator, and how results and letters will be shared between them and your GP. Ask for copies of clinic letters so nothing falls through the cracks.</p>
<h2>Know your rights</h2>
<p>You are entitled to ask questions, to understand your options, to a second opinion, and in England to use your Right to Choose for a clinically appropriate NHS provider. If you do not understand something, it is always fair to ask the clinician to explain it again.</p>
<h2>Look after the whole of you</h2>
<p>Living with a long-term condition is tiring, and low mood or anxiety are common and valid. Mention them to your GP, they are part of your health, not a distraction from it. If you ever feel unable to cope or have thoughts of harming yourself, reach out now: NHS 111 (mental health option), the Samaritans on 116 123, or 999 in an emergency. For a sudden change in your condition or severe new symptoms, use NHS 111 or 999.</p>` + cta,
  },
  {
    slug: "not-being-believed-long-term-symptoms-gp",
    category: "Chronic Illness",
    title: "When You Feel Dismissed: Getting Taken Seriously About Long-Term Symptoms",
    desc: "Being told it's 'nothing' or 'just stress' when you know something is wrong is exhausting. Calm, practical ways to be heard and move toward answers.",
    read: 5,
    body: `<p class="lead">Few things are more wearing than knowing something is wrong and feeling brushed off. If you have been told it is probably stress, or sent away without a plan more than once, this is not about being pushy, it is about giving the system what it needs to take you seriously.</p>
<h2>Bring evidence, not just a description</h2>
<p>Track your symptoms over a few weeks: when they happen, how severe (a 0 to 10 scale helps), what triggers or eases them, and crucially the impact on your work, sleep and daily life. Patterns on paper are harder to dismiss than a description in a rushed appointment.</p>
<h2>Ask specific, answerable questions</h2>
<p>Questions that move things forward include: "What else could this be?", "What would need to be true for you to investigate further?", "What are we ruling out, and how?", and "What is the plan if this does not improve by a set date?" These invite a next step rather than reassurance.</p>
${MIDCTA}
<h2>Ask for it to be documented</h2>
<p>It is reasonable to ask that your symptoms and your concern are recorded in your notes, including that you asked about further investigation. A clear record helps continuity and makes the next appointment build on this one.</p>
<h2>Use your right to a second opinion</h2>
<p>You can ask for a second opinion, and in England you can use your Right to Choose to be referred to a clinically appropriate NHS provider. A fresh set of eyes is a normal part of medicine, not a criticism of anyone.</p>
<h2>Be kind to yourself, and know the red lines</h2>
<p>Persisting is tiring, and it is not your fault that it is hard. Keep going, bring someone with you if it helps, and do not downplay how it affects you. If symptoms are severe or rapidly worsening, chest pain, trouble breathing, sudden weakness, heavy bleeding, do not wait to be believed, call NHS 111 or 999. And if things feel hopeless, the Samaritans (116 123) are there any time.</p>` + cta,
  },
  {
    slug: "sbar-for-patients-explain-symptoms-gp",
    category: "NHS Shortcuts",
    title: "SBAR for Patients: How to Explain Your Symptoms Clearly in a 10-Minute GP Appointment",
    desc: "Use your first 2 minutes with the GP well. A plain-English version of SBAR, plus your ideas, concerns and expectations (ICE) and the BRAN questions, with an example.",
    read: 6,
    body: `<p class="lead">If you have ever left a GP appointment realising you forgot the one thing that mattered, you are not alone. Clinicians use a simple structure to share information clearly, and you can borrow it for your first 2 minutes with the GP. It is called SBAR, and it works best alongside three things about your own view, known as ICE.</p>
<h2>What is SBAR?</h2>
<p>SBAR stands for Situation, Background, Assessment and Recommendation. It is widely used in healthcare to hand over information safely and quickly, for example when a nurse updates a doctor. Patients are rarely taught it, but the same order works well when you are the one explaining. In this patient version we keep the first three steps, then add your ideas, concerns and expectations. The last step becomes what you are hoping for, said as the start of a conversation rather than a demand.</p>
<h2>Your first 2 minutes, step by step</h2>
<h3>S: Situation (why I am here today)</h3>
<p>One or two sentences, stated first. For example: "I have had headaches most days for two months."</p>
<h3>B: Background (what led up to it)</h3>
<p>When it started, what changed around then, anything that makes it better or worse, and what you have already tried, including medicines and supplements.</p>
<h3>A: Assessment (how it affects me)</h3>
<p>How it affects your sleep, work, energy and daily life, and any pattern you have noticed. Specific details such as "I have missed three days of work this month" are easier to act on than "it is really bad".</p>
${MIDCTA}
<h2>Then share your view: ideas, concerns and expectations (ICE)</h2>
<p>GPs often ask about these three things, sometimes called ICE. Saying them early helps you both focus on what matters to you.</p>
<h3>I: My ideas (what I think it might be)</h3>
<p>You may already have a theory, such as stress, your hormones or a new medicine. Saying it means it can be talked through, even if it turns out to be something else. It is fine not to know.</p>
<h3>C: My concerns (what worries me)</h3>
<p>Name the worry behind the visit, for example: "What worries me most is that it could be something serious." A worry that has been said out loud is easier to talk about.</p>
<h3>E: What I am hoping for (open to your advice)</h3>
<p>Say what would help, then invite your GP's view. This replaces the old "Request" step, so it opens a conversation rather than setting a demand. For example: "I was hoping to understand what is causing this and whether any tests would help, but I am open to your advice." You might be hoping for an examination, a test, a talk about treatment options, a referral, a plan with a follow-up date, or a question about your <a href="/journal/nhs-right-to-choose-adhd-autism-guide">Right to Choose</a>.</p>
<h2>If a test or treatment is suggested, ask BRAN</h2>
<p>Choosing Wisely UK encourages patients to ask four questions, so that you and your clinician can decide together:</p>
<ul>
<li><strong>B: Benefits.</strong> What are the benefits?</li>
<li><strong>R: Risks.</strong> What are the risks?</li>
<li><strong>A: Alternatives.</strong> What are the alternatives?</li>
<li><strong>N: Nothing.</strong> What if I do nothing?</li>
</ul>
<h2>A worked example</h2>
<p><strong>S:</strong> "I have had headaches most days for two months." <strong>B:</strong> "They started after a very stressful period at work. Paracetamol barely helps and they are worst in the afternoon." <strong>A:</strong> "I am missing work and cannot concentrate after lunch, and it is affecting my sleep." <strong>I:</strong> "I have wondered whether it is stress, or my eyes." <strong>C:</strong> "What worries me most is that it could be something serious." <strong>E:</strong> "I was hoping to understand what is causing them and whether any tests would help, but I am open to your advice."</p>
<h2>Make it even easier</h2>
<p>Write your answers down before you go, and bring them as a single page. Handing over a brief means nothing gets lost if the appointment is short. Our guide to <a href="/journal/how-to-prepare-10-minute-gp-appointment">preparing for a 10-minute GP appointment</a> goes further, and the <a href="/prep-tools">Kaur Care brief builder</a> can turn your notes into a clean one-page brief, with your first 2 minutes written out and the BRAN questions included.</p>
<h2>A note on safety</h2>
<p>This approach is about being heard in routine appointments. If symptoms are severe or sudden, such as chest pain, difficulty breathing, signs of a stroke or heavy bleeding, call 999. For urgent advice that is not an emergency, use NHS 111.</p>` + cta,
  },
  {
    slug: "eczema-on-darker-skin-what-it-looks-like",
    category: "Adult Health",
    title: "What Eczema Looks Like on Brown and Black Skin (and Why It Gets Missed)",
    desc: "Eczema is often described as red, but on darker skin it can look purple, grey, brown or ashen. Here is what to look for, why it can be overlooked, and how to be heard.",
    read: 5,
    body: `<p class="lead">Pictures of eczema usually show red, inflamed skin. On brown and black skin it often looks different, which can make it easier to miss or to judge as milder than it feels. Knowing what to look for helps you describe it and ask for the right care.</p>
<h2>How eczema can look on darker skin</h2>
<p>The National Eczema Society notes that on pigmented skin eczema may look pink, red and purple, or like a subtle darkening of your usual skin colour. The NHS also notes that eczema can appear lighter or darker than the surrounding skin. Alongside colour, look for dryness, rough or thickened patches, scaling, and above all itching.</p>
<h2>Where it appears</h2>
<p>In many people the classic pattern is the creases of the elbows and knees. The National Eczema Society notes that in people with darker skin the pattern can be reversed, affecting the fronts of the knees and the outsides of the elbows. Eczema can also affect the face, neck, hands and eyelids.</p>
<h2>Colour changes afterwards</h2>
<p>After a flare, skin can stay lighter or darker than before, which is called post-inflammatory pigmentation change. It is more noticeable on darker skin, can take months to fade, and tends to improve once the eczema is well controlled. It is not caused by moisturiser, and it is worth mentioning to your clinician.</p>
${MIDCTA}
<h2>Why it can be missed or underestimated</h2>
<p>Redness is one of the main ways clinicians judge how inflamed skin is, and it is harder to see on darker skin. Some research suggests the severity of eczema in skin of colour can be underestimated for this reason, and clinical trial guidance encourages assessing inflammation with the underlying skin tone in mind. This does not mean your clinician is not trying. It means it is worth giving them more than colour to go on.</p>
<h2>How to describe it so you are heard</h2>
<ul>
<li><strong>Itch:</strong> how bad it is and whether it wakes you at night.</li>
<li><strong>Feel:</strong> dry, rough, thickened, warm or weeping skin.</li>
<li><strong>Impact:</strong> sleep, work, school, mood and daily life.</li>
<li><strong>Pattern:</strong> where it appears and how often it flares.</li>
<li><strong>What you have tried:</strong> creams, ointments and anything that triggers it.</li>
</ul>
<p>Photos on your phone taken in good natural light over several days can also help. Our guide on <a href="/journal/how-to-prepare-10-minute-gp-appointment">preparing for a 10-minute GP appointment</a> covers how to bring it all together.</p>
<h2>What helps</h2>
<p>Daily moisturising is the foundation for everyone with eczema. Read more in our guide to <a href="/journal/eczema-emollients-affordable-fragrance-free-uk">affordable fragrance-free emollients</a>. If your skin looks infected (weeping, crusting, hot and painful) or you feel unwell, seek medical advice promptly.</p>
<p>This article is general information, not a diagnosis. If you are unsure what a skin change is, see your GP or pharmacist.</p>` + cta,
  },
  {
    slug: "eczema-emollients-affordable-fragrance-free-uk",
    category: "Adult Health",
    title: "Eczema Moisturisers on a Budget: Fragrance-Free Emollients and the Steroid Cream Loop",
    desc: "Moisturising is the foundation of eczema care, and it does not have to be expensive. How to choose fragrance-free emollients, save money in the UK, and get a proper plan for steroid creams.",
    read: 6,
    body: `<p class="lead">If you live with eczema, you have probably been through lots of creams. The good news is that the most important treatment, moisturising, does not need to be expensive or fancy. Here is how to do it well and affordably, and how to avoid getting stuck on repeat steroid prescriptions with no plan.</p>
<h2>Emollients are the foundation</h2>
<p>Emollients are moisturisers designed for dry, eczema-prone skin. NHS guidance recommends using them regularly, at least twice a day, even when your skin looks clear. Apply generously, and within a few minutes of bathing to lock in moisture. Smooth them on in the direction of hair growth rather than rubbing in hard.</p>
<h2>Choosing a fragrance-free one</h2>
<ul>
<li>Choose <strong>fragrance-free</strong> products, as perfume can irritate sensitive skin.</li>
<li>Thicker <strong>ointments</strong> are very moisturising, good for very dry skin and overnight, but greasy.</li>
<li>Lighter <strong>creams</strong> and lotions can be easier for daytime and warmer weather.</li>
<li>Avoid perfumed soaps, bubble baths and hot water. Use lukewarm water and pat dry.</li>
<li>Patch-test a new product on a small area first.</li>
</ul>
<p>Your pharmacist can help you choose, and it is normal to try more than one to find what suits you.</p>
${MIDCTA}
<h2>How to keep the cost down</h2>
<ul>
<li><strong>Buy in bulk.</strong> A large pump tub is usually far cheaper per gram than small tubes.</li>
<li><strong>Try supermarket and pharmacy own-brand fragrance-free options.</strong> Plain emollients work on the same principle regardless of branding.</li>
<li><strong>Ask for a prescription if you use a lot.</strong> Prescriptions are free for children under 16 and for people in other exempt groups in England. Otherwise, check whether a Prescription Prepayment Certificate would save you money, and look up current prices and eligibility on the NHS Business Services Authority website.</li>
<li><strong>Avoid expensive products with big claims.</strong> A higher price does not mean better results for eczema.</li>
</ul>
<h2>The steroid cream loop</h2>
<p>Topical steroids are a normal, effective part of treating eczema flares, usually at the lowest strength that works, for the shortest time, and the mildest ones on the face and delicate skin. The problem some people face is being left on repeat prescriptions for months or years with no review. Ask your GP for a clear plan:</p>
<ul>
<li>Which strength, on which areas, and for how many days.</li>
<li>What to use between flares.</li>
<li>When you will be reviewed, rather than an open-ended repeat.</li>
<li>What the next step is if creams are not holding it, such as other treatments or a referral.</li>
</ul>
<p>If you have used strong steroids for a long time and notice burning, redness or worsening skin after stopping, do not just carry on or stop alone, speak to your GP or a dermatologist. If the wait to see one is long, you may be able to use your <a href="/journal/nhs-right-to-choose-adhd-autism-guide">Right to Choose</a> for an NHS dermatology referral.</p>
<h2>Light therapy: what the evidence says</h2>
<p>For moderate to severe eczema that is not controlled by creams, the NHS can offer phototherapy under dermatology supervision, so ask your GP whether you are a candidate. Home red or LED light devices are heavily marketed, but the evidence for treating eczema is limited. If you are considering one, talk to your GP or dermatologist first and keep up your emollients rather than relying on a device.</p>
<p>See also our guide on <a href="/journal/eczema-on-darker-skin-what-it-looks-like">what eczema looks like on brown and black skin</a>. This is general information, not medical advice.</p>` + cta,
  },
  {
    slug: "pregnant-how-to-self-refer-maternity-uk",
    category: "Women's Health",
    title: "Just Found Out You're Pregnant? How to Self-Refer for NHS Maternity Care",
    desc: "In most areas you can refer yourself to NHS maternity services without seeing a GP. When to book, what to expect, red flags to act on, and why speaking up matters.",
    read: 5,
    body: `<p class="lead">You have taken the test and it is positive. What now? In most parts of England you do not need to see your GP first. You can usually refer yourself directly to your local NHS maternity service, which is often the quickest way to get started.</p>
<h2>How to self-refer</h2>
<p>Most NHS trusts have a self-referral form on their website, usually under "maternity" or "pregnancy". Search for your local trust's maternity self-referral, or ask your GP surgery for the route in your area. You will be asked for details such as your name, date of birth, address, GP and your estimated due date, and you will usually be contacted to arrange your first midwife appointment.</p>
<h2>When to book</h2>
<p>NHS guidance is to contact your midwife or GP as soon as you know you are pregnant, ideally so that your booking appointment happens by about 10 weeks. This is when you will be asked about your health history and offered tests and information on screening and care. If you have an existing health condition, take medicines regularly, or have had complications in a previous pregnancy, tell the service straight away, as you may need extra support. Do not stop prescribed medicines without advice.</p>
${MIDCTA}
<h2>Red flags: do not wait</h2>
<p>Contact your maternity unit or call NHS 111, and call 999 in an emergency, if you notice:</p>
<ul>
<li><strong>A change in your baby's usual movements.</strong> Contact your maternity unit straight away, day or night. Do not wait until the next day.</li>
<li><strong>A severe headache, vision problems, pain just below the ribs, or sudden swelling of the face, hands or feet,</strong> which can be signs of pre-eclampsia.</li>
<li><strong>Vaginal bleeding, severe tummy pain or fluid leaking.</strong></li>
<li><strong>Feeling very unwell, or a strong sense that something is wrong.</strong> Say so clearly and ask to be checked.</li>
</ul>
<h2>Speaking up and feeling heard</h2>
<p>Maternity care should be safe and respectful for everyone. UK data from MBRRACE-UK shows that outcomes are not equal: in recent reports Black women have been around two to three times more likely to die during or soon after pregnancy than white women, and risks are also higher in more deprived areas, although the gap has narrowed in the latest figures. Knowing this is not meant to frighten you. It is a reminder that you are entitled to be listened to, to ask questions and to escalate if you do not feel heard.</p>
<p>Practical steps: write down your questions, bring someone with you if you can, ask for things to be explained again, and ask for your concerns to be recorded in your notes. Organisations such as Five X More, Birthrights and Tommy's offer information and support.</p>
<p>Our <a href="/journal/how-to-prepare-10-minute-gp-appointment">appointment preparation guide</a> and the <a href="/prep-tools">Kaur Care brief builder</a> can help you walk in prepared. This is general information, not medical advice. Always follow the advice of your midwife or doctor.</p>` + cta,
  },
  {
    slug: "baby-red-flags-when-to-call-999-111-uk",
    category: "Parents & Kids",
    title: "Baby Red Flags: When to Call 999, NHS 111 or Your GP (UK Parents' Guide)",
    desc: "A calm guide for new parents on the signs that mean you should get urgent help for a baby, and when to ring 111 or the GP instead. Trust your instincts.",
    read: 5,
    body: `<p class="lead">Newborns and babies can change quickly, and it is hard to know what is normal. This calm guide covers the main signs that mean getting help, and which service to use. The most important rule: you know your baby best, and you will never be wasting anyone's time by asking.</p>
<h2>Call 999 if your baby</h2>
<ul>
<li>Is struggling to breathe, breathing very fast, or has long pauses in breathing.</li>
<li>Is very floppy, limp, hard to wake, or not responding to you.</li>
<li>Has a fit (seizure) that does not stop, or a first-time fit.</li>
<li>Has blue, grey or very pale skin or lips.</li>
<li>Has a rash that does not fade when you press a glass against it.</li>
</ul>
<p>In any emergency, call 999 straight away. Do not wait to see whether things settle.</p>
${MIDCTA}
<h2>Get same-day help (NHS 111 or your GP) if</h2>
<ul>
<li><strong>Your baby is under 3 months and has a temperature of 38°C or higher,</strong> or is 3 to 6 months with a temperature of 39°C or higher. Check the NHS guidance on fever in young children and act promptly.</li>
<li>Your baby is feeding much less than usual, or refusing feeds.</li>
<li>There are signs of dehydration, such as noticeably fewer wet nappies, a dry mouth, or a sunken soft spot on the top of the head.</li>
<li>Your baby is unusually sleepy, irritable, or has a high-pitched or weak cry.</li>
<li>There is persistent vomiting, especially if green, or blood in the stools.</li>
<li>Your baby has jaundice (yellowing of skin or eyes) in the first weeks of life.</li>
</ul>
<h2>Not sure which to use?</h2>
<p>Use NHS 111 online or by phone. They can assess your baby's symptoms and direct you to the right place, and they will tell you if it needs an ambulance. Your health visitor can also help with feeding, sleep, development and general worries between appointments, and your baby's red book (personal child health record) is a useful thing to keep to hand.</p>
<h2>Things that are common and usually settle</h2>
<p>Many babies have blocked noses, sneezing, hiccups, milk spots, occasional spit-up, and irregular sleep patterns. These are common, and a pharmacist can often help with minor problems. See our guide on <a href="/journal/kids-earache-sore-throat-calm-parent-guide">kids' earache, sore throat and rashes</a> and what a <a href="/journal/pharmacy-first-12-conditions-uk">pharmacist can help with</a>.</p>
<h2>Prepare for the call or appointment</h2>
<p>Note down when symptoms started, your baby's temperature, how much they are feeding, wet and dirty nappies, and any rash. Photos can help. Having this ready means you can explain clearly even when you are tired and worried.</p>
<p>This is general information, not medical advice. If you are worried about your baby, seek help.</p>` + cta,
  },
  {
    slug: "how-to-ask-your-gp-for-a-referral-uk",
    category: "NHS Shortcuts",
    title: "How to Ask Your GP for a Referral (and What to Say If They Say No)",
    desc: "A practical UK guide to asking your GP for a specialist referral: what to say, what to bring, how to ask for a refusal in writing, and the routes that skip the GP altogether.",
    read: 5,
    body: `<p class="lead">For most specialist care on the NHS, the GP is the front door. That makes the referral conversation one of the most important ten minutes you will have, and also one of the easiest to lose to nerves. Here is how to ask clearly, what to do if the answer is no, and the routes where you do not need a GP at all.</p>
<h2>Before you ask: get your facts straight</h2>
<p>GPs decide on referrals quickly, so the clearer your picture, the easier the decision. Write down, on one page: what is happening, when it started, how often, what makes it better or worse, what you have already tried, and how it affects your work, sleep and daily life. Our guide to <a href="/journal/how-to-prepare-10-minute-gp-appointment">preparing for a 10-minute GP appointment</a> shows how, and the <a href="/prep-tools">Kaur Care brief</a> builds this page for you.</p>
<h2>Say what you are asking for in one sentence</h2>
<p>Do not leave the request to the end, or hope the GP will suggest it. Say it near the start: <em>"I would like to ask whether I can be referred to a specialist for this, because it has not improved with the treatment we have tried."</em> If you know the service you want, name it, for example dermatology, gynaecology, ENT, or an assessment for ADHD or autism.</p>
${MIDCTA}
<h2>What a good reason sounds like</h2>
<ul>
<li>It has lasted a long time or keeps coming back.</li>
<li>Treatments or self-care you have tried have not worked.</li>
<li>It is getting worse, or it is now affecting your work, sleep, relationships or mental health.</li>
<li>You are worried about a specific possibility and would like it ruled out.</li>
</ul>
<p>Concrete examples carry more weight than general statements. "I have missed three days of work this month" lands better than "it is really bad".</p>
<h2>If the GP says no</h2>
<p>Sometimes there is a good clinical reason: another treatment should be tried first, a test is needed before a specialist can help, or a referral would not change what is done. You are still entitled to understand why. Calmly ask:</p>
<ul>
<li>"What would need to change for you to refer me?"</li>
<li>"Can we agree a follow-up date to review this?"</li>
<li>"Could you note in my record that I asked for a referral and what was decided?"</li>
</ul>
<p>It is reasonable to follow up in writing through your surgery's online form, thanking the GP and restating your request and the reasons. If you remain concerned, you can ask for a <a href="/journal/how-to-get-a-second-opinion-nhs-uk">second opinion</a> or speak to the practice manager. A written request is also much easier for a practice to action than a verbal one. The <a href="/prep-tools">referral letter builder</a> gives you a polite, clear version with a reply deadline.</p>
<h2>Routes that skip the GP</h2>
<p>In many areas you can refer yourself, without a GP, for NHS Talking Therapies, physiotherapy and some musculoskeletal services, sexual health clinics, and pregnancy and maternity care. Availability varies by area, so check your local NHS website or ask your surgery. For everyday ailments, a pharmacist can often help the same day, see <a href="/journal/pharmacy-first-12-conditions-uk">what Pharmacy First covers</a>.</p>
<h2>In England, you may also be able to choose where you go</h2>
<p>When you are referred for a routine first outpatient appointment, you can usually choose between providers, which sometimes means a shorter wait. We explain how in our <a href="/journal/nhs-right-to-choose-letter-template-gp">Right to Choose letter guide</a>.</p>
<h2>When it is not a referral job</h2>
<p>Chest pain, difficulty breathing, signs of a stroke, heavy bleeding, sudden severe pain or sudden confusion need 999 or NHS 111, not a referral conversation. If you have symptoms that could be cancer, tell your GP clearly and say you are worried, as urgent referral routes exist for exactly that.</p>
<p>This is general information, not medical advice. Care differs across the UK, see <a href="/uk-nations">how it varies by nation</a>.</p>` + cta,
  },
  {
    slug: "nhs-right-to-choose-letter-template-gp",
    category: "NHS Shortcuts",
    title: "NHS Right to Choose Letter Template: Free Example to Send to Your GP",
    desc: "A free, copy-and-paste Right to Choose letter for England, with a plain-English explanation of what it means, when it applies and how to follow it up.",
    read: 5,
    body: `<p class="lead">If you are in England and waiting for a routine specialist appointment, you may be able to choose which NHS-funded provider sees you, sometimes with a much shorter wait. Putting your request in writing makes it easier for your GP to action and leaves a record. Here is a free template you can copy, and how to use it.</p>
<h2>What Right to Choose means</h2>
<p>Under the NHS Constitution and the NHS Choice Framework, patients in England who are being referred for a first outpatient appointment have the right to choose the organisation that provides their care, where it is clinically appropriate to refer. The provider must hold an NHS contract for the service, so it stays free. It does not apply in emergencies, and the details differ for some services, so always confirm with your GP and the provider. It is an England-only right: Scotland, Wales and Northern Ireland run their own systems, see <a href="/uk-nations">care across the UK</a>.</p>
<h2>Before you write</h2>
<ol>
<li>Find a provider that explicitly accepts NHS Right to Choose referrals for the service you need and for your area, and confirm with them.</li>
<li>Note their full name and location or website.</li>
<li>Have your NHS number and GP surgery details to hand.</li>
</ol>
${MIDCTA}
<h2>The template</h2>
<p>Copy this, replace the square brackets, and send it through your surgery's online form, the NHS App, or by post.</p>
<div class="tip"><p><strong>Subject: Request for referral under NHS Right to Choose: [service]</strong></p>
<p>Dear [GP's name],</p>
<p>I am writing to ask you to refer me for [service], and to exercise my right to choose the provider of my first outpatient appointment. Under the NHS Constitution and the NHS Choice Framework, patients in England have the right to choose the organisation that provides their care when they are referred for a first outpatient appointment, where it is clinically appropriate to refer.</p>
<p>A brief summary: [what is happening and for how long]. So far I have tried [treatments or self-care]. It is affecting [work, sleep, daily life].</p>
<p>The provider I would like to be referred to is [provider name, location]. I understand they accept NHS Right to Choose referrals for patients in my area, and I will confirm this with them.</p>
<p>Could you please make the referral to my chosen provider, let me know within 14 days that it has been sent, and tell me if you need any further information from me? If you feel a referral is not clinically appropriate, I would be grateful if you could tell me the reason in writing and record my request in my notes, so we can discuss the next steps.</p>
<p>Yours sincerely,<br>[Name], [date of birth], [NHS number]</p></div>
<h2>After you send it</h2>
<ul>
<li>Keep a copy and note the date.</li>
<li>If you have not heard back by your deadline, follow up politely through the same route.</li>
<li>Once the referral is made, ask the provider to confirm they have received it.</li>
<li>If your GP declines, ask for the reason in writing, and see our guide on <a href="/journal/how-to-ask-your-gp-for-a-referral-uk">what to do if the answer is no</a>.</li>
</ul>
<h2>Save the writing</h2>
<p>Kaur Care's <a href="/prep-tools">letter builder</a> fills in a Right to Choose letter like this from your answers, with a reply deadline and a before-you-send checklist, and gives you a PDF to send or print. For ADHD and autism assessments specifically, see our <a href="/journal/nhs-right-to-choose-adhd-autism-guide">Right to Choose guide</a>.</p>
<p>This is general information, not legal or medical advice. Local policies can vary, so confirm current acceptance with your GP and chosen provider.</p>` + cta,
  },
  {
    slug: "how-to-get-a-second-opinion-nhs-uk",
    category: "NHS Shortcuts",
    title: "How to Get a Second Opinion on the NHS (and When to Consider Going Private)",
    desc: "Unsure about a diagnosis or treatment plan? A practical UK guide to asking for a second opinion, what to say, and the private route if you decide to pay.",
    read: 5,
    body: `<p class="lead">If you are unsure about a diagnosis, a treatment plan, or being told nothing more can be done, asking for a second opinion is a normal, reasonable thing to do. Most clinicians understand why patients want one. Here is how to ask, what to expect, and when paying privately is an option.</p>
<h2>Is there a right to a second opinion?</h2>
<p>There is no absolute legal right to a second opinion on the NHS, but a request is commonly agreed when there is a reasonable case for it, particularly for serious or complex conditions. Having a clear reason makes it much more likely. Rules differ across the UK, so check your nation's guidance, see <a href="/uk-nations">care across the UK</a>.</p>
<h2>Good reasons to ask</h2>
<ul>
<li>You have a serious or life-changing diagnosis, or a major treatment is being proposed.</li>
<li>Your symptoms continue and you have not been given a clear explanation.</li>
<li>You were told nothing more can be done and you would like another view on the options.</li>
<li>You have lost confidence in the plan, or in the communication around it.</li>
</ul>
<h2>How to ask</h2>
<ol>
<li><strong>Ask the clinician you are seeing,</strong> your GP or hospital consultant. Say it without blame: "I would like to ask for a second opinion, to be sure I understand all my options."</li>
<li><strong>Explain your reason briefly,</strong> and what you hope a second opinion would help with.</li>
<li><strong>Ask them to make the referral,</strong> and to say who they would suggest, or whether you can name a specialist or centre.</li>
<li><strong>Get it in writing</strong> if you can, and ask for your records and results to be shared with the second doctor.</li>
</ol>
${MIDCTA}
<p>If you prefer to ask in writing, the <a href="/prep-tools">Kaur Care letter builder</a> has a second-opinion option with a polite reply deadline and a request to record any refusal and the reasons.</p>
<h2>If the answer is no</h2>
<p>You can ask what the reasons are and for them to be recorded in your notes. You can also raise it with the practice manager or the hospital's Patient Advice and Liaison Service (PALS), and our guide to <a href="/journal/how-to-complain-nhs-gp-practice-uk">making a complaint</a> covers the formal route if you need it.</p>
<h2>Going private for a second opinion</h2>
<p>You can pay for a second opinion from a private consultant without your GP's agreement, though many specialists will want a GP or consultant letter and your records, so ask for those. A single private consultation often costs in the low hundreds of pounds, and scans or tests are extra, so ask for a full price before you book. Our <a href="/private-care">private care guide</a> explains costs and what to ask. You can often return to the NHS afterwards with the report in hand.</p>
<h2>Make the most of it</h2>
<p>Bring a one-page summary, your questions, copies of results and a list of medicines. Ask the second doctor to explain what is the same as, and different from, the first view. Having a clear page in front of you, like the <a href="/prep-tools">appointment brief</a>, keeps the visit focused.</p>
<p>This is general information, not medical advice. If you are worried about your safety or your symptoms are getting worse quickly, call NHS 111 or 999.</p>` + cta,
  },
  {
    slug: "how-to-complain-nhs-gp-practice-uk",
    category: "NHS Shortcuts",
    title: "How to Complain About Your GP Practice or the NHS (Step by Step, UK)",
    desc: "A calm, practical guide to making an NHS complaint in England: who to contact, what to write, the 12-month time limit, and what to do if you are not satisfied.",
    read: 6,
    body: `<p class="lead">Complaining is not about causing trouble. It is how problems get noticed, fixed, and stopped from happening to someone else. If something has gone wrong, such as a missed diagnosis, being dismissed, a long unexplained delay, or poor communication, you have a clear route. This guide covers England. Scotland, Wales and Northern Ireland have their own processes, so check yours.</p>
<h2>Step 1: Decide what you want</h2>
<p>Do you want an explanation, an apology, a change to your care, or a change to how the service works? Knowing this helps you write clearly and helps the practice respond properly.</p>
<h2>Step 2: Raise it early and informally, if you feel able</h2>
<p>A conversation with the practice manager, or the service's Patient Advice and Liaison Service (PALS) for hospitals, often solves things quickly. It is fine to skip this step if it feels unsafe or you have already tried it.</p>
<h2>Step 3: Make a formal complaint</h2>
<ul>
<li><strong>Who to send it to:</strong> the organisation involved (the practice, hospital or provider), or the organisation that commissions the service, which for GP care is generally your Integrated Care Board (ICB). Some primary care services are handled through NHS England's customer contact centre.</li>
<li><strong>Time limit:</strong> usually within 12 months of the incident, or of when you first became aware of the problem. Time limits can sometimes be extended with good reason.</li>
<li><strong>Format:</strong> you can complain in writing or verbally, and in most cases the organisation must acknowledge it within three working days. They should investigate and send you a written response.</li>
</ul>
${MIDCTA}
<h2>What to write</h2>
<ol>
<li><strong>Facts and dates.</strong> What happened, when, and who was involved, kept plain and in order.</li>
<li><strong>Impact.</strong> What it meant for your health, work or family.</li>
<li><strong>What you want.</strong> An explanation, an apology, a change, a referral.</li>
<li><strong>A reply deadline,</strong> and your contact details.</li>
</ol>
<p>Keep a copy and a note of every call and email. Our <a href="/prep-tools">referral and request letter builder</a> uses the same clear, calm structure, and the <a href="/journal/sbar-for-patients-explain-symptoms-gp">SBAR approach</a> helps you set out events in order.</p>
<h2>Free support</h2>
<p>Independent NHS complaints advocacy is available free in England, and your local <a href="https://www.healthwatch.co.uk" target="_blank" rel="noopener">Healthwatch</a> can point you to it. Citizens Advice can also help you plan what to write.</p>
<h2>If you are not satisfied with the response</h2>
<p>You can take it to the Parliamentary and Health Service Ombudsman (PHSO), which is free and independent, once you have had a final response from the organisation or if the complaint is taking too long. In Scotland, Wales and Northern Ireland the equivalent ombudsman is a different body.</p>
<h2>If you are worried about your care now</h2>
<p>A complaint is about the past. If you are unwell right now, seek care first: NHS 111 for urgent advice, 999 in an emergency. You can also ask for your <a href="/journal/how-to-get-gp-records-test-results-uk">records and results</a> to support your complaint.</p>
<p>This is general information, not legal advice. Details can change, so check current NHS guidance.</p>` + cta,
  },
  {
    slug: "how-to-get-gp-records-test-results-uk",
    category: "NHS Shortcuts",
    title: "How to Get Your GP Records and Test Results (NHS App and Subject Access Request)",
    desc: "You can see your own health record and results. Here is how to use the NHS App, how a free subject access request works, and what to do if something looks wrong.",
    read: 5,
    body: `<p class="lead">Your health record belongs to the story of your care, and you are entitled to see it. Having your own results means fewer wasted appointments, better questions, and a clearer paper trail if you ever need to challenge a decision. Here are the main ways to get them in England.</p>
<h2>1. The NHS App (the quickest)</h2>
<p>If you register for the NHS App, you can usually see test results, medicines, appointments, and, where your practice has switched on online record access, entries in your GP record. Some practices release results as soon as they are filed, and others after a clinician reviews them. If something you expect is missing, ask your practice what is switched on.</p>
<h2>2. Ask your practice for specific information</h2>
<p>You can ask reception, or send an online message, for a particular result, a letter, or a summary of your record. Being specific makes it faster, for example "the blood test results from March" or "the hospital letter about my scan".</p>
${MIDCTA}
<h2>3. A subject access request (SAR)</h2>
<p>You have a legal right to a copy of the personal data an organisation holds about you, including your health record. It is free, and the organisation must usually respond within one month, which can be extended for complex requests. You can ask your practice for your full record, or hospital records through the hospital's records or information governance team. Say what you need, whether a time period or a particular condition, to keep it focused.</p>
<h2>What to do once you have it</h2>
<ul>
<li>Read it with a pen. Note anything unclear, and any facts that look wrong.</li>
<li>Bring a short list of questions to your next appointment.</li>
<li>If something factual is wrong, such as a date, medicine or allergy, ask for it to be corrected, and ask that your view be noted if you and the clinician disagree.</li>
</ul>
<h2>Use it to prepare</h2>
<p>Your results can make the next appointment shorter and sharper. Put the key points on a single page, what the tests showed, your timeline, what you have tried, and what you want to ask, with the <a href="/prep-tools">Kaur Care brief</a>, and see our guide to <a href="/journal/how-to-prepare-10-minute-gp-appointment">preparing for a 10-minute GP appointment</a>. If you are making a <a href="/journal/how-to-complain-nhs-gp-practice-uk">complaint</a> or asking for a <a href="/journal/how-to-get-a-second-opinion-nhs-uk">second opinion</a>, your records are the evidence.</p>
<h2>Privacy matters</h2>
<p>Your record is sensitive. Only use secure routes, such as the NHS App or your practice's official request form, and be careful sharing screenshots. Kaur Care does not see or store anything you type into its tools, and you can read how that works in our <a href="/privacy">privacy page</a>.</p>
<p>This is general information, not legal or medical advice. Rules and processes can differ across the UK.</p>` + cta,
  },
  {
    slug: "nhs-waiting-list-what-to-do-while-you-wait-uk",
    category: "NHS Shortcuts",
    title: "On an NHS Waiting List? What to Do While You Wait (and Your 18-Week Rights)",
    desc: "Long NHS waits are stressful. Here is what you can do while you wait in England: check your referral, track symptoms, know your 18-week right, and when to speak up.",
    read: 6,
    body: `<p class="lead">Being told the wait is months, or longer, is hard, especially when you are in pain or worried. You cannot make the list shorter on your own, but there is a lot you can do to stay safe, stay on track and, in some cases, move faster. This guide is for England.</p>
<h2>Check that your referral is where it should be</h2>
<ul>
<li>Use the NHS App, or ask your GP surgery, to confirm your referral was sent and to which service.</li>
<li>Contact the hospital's booking team to check they have received it and ask for an estimate of the wait.</li>
<li>Look at the "My Planned Care" website for typical waiting times at different hospitals, which can help you decide whether to ask about other providers.</li>
</ul>
<h2>Know your 18-week right</h2>
<p>Under the NHS Constitution, you have the right to start consultant-led treatment within 18 weeks of a referral for a non-urgent condition. When that cannot be met, the NHS should take reasonable steps to offer you alternatives. In practice, many people wait longer, but you are entitled to ask the hospital or your Integrated Care Board what options exist, including a different provider.</p>
${MIDCTA}
<h2>Ask about choosing a different provider</h2>
<p>For routine first outpatient appointments you often have a choice of provider, which can mean a shorter wait. See our <a href="/journal/nhs-right-to-choose-letter-template-gp">Right to Choose letter template</a> and our guide to <a href="/journal/nhs-referral-loop-how-to-get-seen-faster">getting seen faster</a>.</p>
<h2>Track how you are doing</h2>
<p>Keep a simple log of symptoms, flare-ups, and how they affect your work and sleep. It helps you spot a change, and it gives clinicians something concrete if you need an earlier slot. The Kaur Care brief includes a 5-day symptom log that goes straight into your one-page summary.</p>
<h2>Speak up if things get worse</h2>
<p>If your symptoms change, get worse, or new ones appear, tell your GP and ask whether your referral should be updated or made more urgent, and ask them to note it in your record. For anything severe or sudden, use NHS 111 or 999, you should not wait out an emergency.</p>
<h2>Look after yourself in the gap</h2>
<ul>
<li>Ask your pharmacist about symptom relief and self-care, see <a href="/journal/pharmacy-first-12-conditions-uk">what Pharmacy First covers</a>.</li>
<li>Look into free support such as NHS Talking Therapies, which you can often self-refer to.</li>
<li>Charities for your condition often run helplines, forums and advice.</li>
<li>If you are considering paying for private care, our <a href="/private-care">private care guide</a> explains costs and how to return to the NHS afterwards.</li>
</ul>
<h2>Ask to be told if a slot opens up</h2>
<p>Ask the booking team whether they keep a cancellation list and whether you can be added, and make sure they have an up-to-date phone number and your preferred times.</p>
<p>This is general information, not medical advice. Rules differ in Scotland, Wales and Northern Ireland, see <a href="/uk-nations">care across the UK</a>.</p>` + cta,
  },
  {
    slug: "gp-closed-christmas-new-year-where-to-get-help-uk",
    category: "NHS Shortcuts",
    title: "GP Closed Over Christmas and New Year? Where to Get Help (UK)",
    desc: "Your GP surgery may be shut for several days over the holidays. A calm UK guide to repeat prescriptions, pharmacy hours, NHS 111 and when to call 999.",
    read: 5,
    body: `<p class="lead">Over Christmas and New Year, most GP surgeries close on the bank holidays and some run shorter hours in between. That can leave a long gap if you or someone in your family gets unwell, or runs out of medicine. A little planning now makes the holidays much calmer. This guide covers England, and most of it applies across the UK.</p>
<h2>Which days are affected?</h2>
<p>In England and Wales the bank holidays this year are Friday 25 December, Monday 28 December (in place of Boxing Day, which falls on a Saturday) and Friday 1 January. Scotland and Northern Ireland have some different dates, so check your nation's guidance on <a href="/uk-nations">care across the UK</a>. Many surgeries also close early on Christmas Eve and New Year's Eve, so check your own practice's website or phone message.</p>
<h2>1. Order repeat prescriptions now</h2>
<p>This is the most useful thing you can do. Surgeries and pharmacies get very busy before the holidays, and a prescription that normally takes a couple of days can take longer.</p>
<ul>
<li>Order through the NHS App, your surgery's online system or your pharmacy, as early as you can.</li>
<li>Check you have enough of everything to last until the second week of January, including inhalers, contraception and any medicines for children.</li>
<li>If you care for a parent or grandparent, check their medicines too.</li>
</ul>
<h2>2. Check your pharmacy's holiday hours</h2>
<p>Many pharmacies open shorter hours over the holidays, and some close on bank holidays. A few are usually open in each area on bank holidays. You can find pharmacies and their opening times through the NHS website or our <a href="/nhs-search">free NHS search</a>. It is worth knowing your nearest open pharmacy before you need it.</p>
${MIDCTA}
<h2>3. A pharmacist can help with a lot</h2>
<p>Through Pharmacy First, pharmacists in England can assess and, where appropriate, treat seven common conditions without a GP appointment: sinusitis, sore throat, earache, infected insect bites, impetigo, shingles and uncomplicated urinary tract infections in women. Age limits apply to some conditions. Our <a href="/journal/pharmacy-first-12-conditions-uk">Pharmacy First guide</a> explains who can use it, and the <a href="/tools/pharmacy-first">Pharmacy First checker</a> helps you see if it might fit. Pharmacists can also advise on many minor illnesses, such as colds, coughs and mild stomach upsets.</p>
<h2>4. If you run out of medicine</h2>
<p>If you run out of a regular medicine while your surgery is closed, speak to a pharmacist. In some situations they can give an emergency supply of a medicine you are already prescribed. Take your repeat slip or packaging with you if you can. If they cannot help, NHS 111 can advise you on what to do next.</p>
<h2>5. NHS 111 is open every day</h2>
<p>If you are unwell and not sure where to go, use NHS 111 online or call 111. It is available 24 hours a day, including bank holidays. They can tell you whether you need a pharmacy, an urgent treatment centre, an out-of-hours GP, or emergency care, and can sometimes book you in.</p>
<h2>6. Know when to call 999</h2>
<p>Call 999 or go to A&amp;E for a medical emergency, such as:</p>
<ul>
<li>chest pain, or difficulty breathing</li>
<li>signs of a stroke, such as a drooping face, weakness in an arm, or slurred speech</li>
<li>heavy bleeding that will not stop</li>
<li>a seizure, or someone who is unconscious or very hard to wake</li>
<li>a stiff neck with a high temperature, or a rash that does not fade under a glass</li>
</ul>
<p>For babies and young children, our guide to <a href="/journal/baby-red-flags-when-to-call-999-111-uk">baby red flags</a> explains when to call 111 and when to call 999.</p>
<h2>7. Make a simple family plan</h2>
<p>Before the holidays, write a short list on your phone: your nearest open pharmacy, the NHS 111 number, any regular medicines and doses for each family member, and allergies. If you are the person everyone calls when someone feels unwell, this saves a lot of stress. Kaur Care's <a href="/prep-tools">prep tools</a> can keep a one-page summary for each family member, saved on your device only.</p>
<h2>After the holidays</h2>
<p>If something started over the break and has not settled, book a GP appointment once the surgery reopens. Write down when it started, what you tried and what changed, so you can explain it clearly in a short appointment. Our guide to <a href="/journal/how-to-prepare-10-minute-gp-appointment">preparing for a 10-minute GP appointment</a> shows you how.</p>
<p>This is general information, not medical advice. Opening times change over the holidays, so always check locally. If you are worried about your safety or symptoms are getting worse quickly, call NHS 111 or 999.</p>` + cta,
  },
  {
    slug: "nhs-111-or-a-and-e-where-to-go-uk",
    category: "NHS Shortcuts",
    title: "NHS 111, Urgent Treatment Centre or A&E? Where to Go (UK)",
    desc: "Not sure whether you need a pharmacy, your GP, NHS 111, an urgent treatment centre or A&E? A simple UK guide to choosing the right place, fast.",
    read: 5,
    body: `<p class="lead">When you or someone you care for feels unwell, it is not always obvious where to go. Choosing the right place first usually means you are seen sooner, and it keeps A&amp;E free for people who need it most. Here is a simple way to decide.</p>
<h2>Call 999 or go to A&amp;E for emergencies</h2>
<p>Call 999 if someone is seriously ill or injured and their life may be at risk, for example:</p>
<ul>
<li>chest pain, or difficulty breathing</li>
<li>signs of a stroke: a drooping face, weakness in an arm, or slurred speech</li>
<li>heavy bleeding that will not stop</li>
<li>a seizure, or someone who is unconscious or very hard to wake</li>
<li>a severe allergic reaction</li>
</ul>
<h2>NHS 111 when you are not sure</h2>
<p>NHS 111 is available online and by phone, 24 hours a day. Answer a few questions and it tells you where to go, from a pharmacy to an urgent treatment centre or out-of-hours GP. It can sometimes book you in or arrange a call back from a clinician. It is a good first step when your GP is closed or you are unsure how urgent something is.</p>
<h2>Urgent treatment centres for urgent but not life-threatening problems</h2>
<p>Urgent treatment centres, sometimes called walk-in centres or minor injury units, can help with things like sprains, suspected broken bones, minor burns, cuts that need stitches and minor eye injuries. Opening hours and what each one treats vary, so check locally or ask NHS 111.</p>
${MIDCTA}
<h2>Your pharmacy for common illnesses</h2>
<p>Pharmacists can advise on many minor illnesses without an appointment. Through Pharmacy First in England, they can also assess and, where appropriate, treat seven common conditions, including sore throat, earache and uncomplicated urinary tract infections in women. Our <a href="/journal/pharmacy-first-12-conditions-uk">Pharmacy First guide</a> explains who can use it.</p>
<h2>Your GP for ongoing or non-urgent problems</h2>
<p>Use your GP practice for symptoms that are not urgent, long-term conditions, medication reviews and referrals. If you are struggling to get an appointment, our guide on <a href="/journal/cant-get-a-gp-appointment-what-to-do-uk">what to do when you can't get a GP appointment</a> can help.</p>
<h2>A quick way to decide</h2>
<ul>
<li><strong>Life at risk?</strong> Call 999.</li>
<li><strong>Urgent, or not sure?</strong> NHS 111.</li>
<li><strong>Minor injury?</strong> Urgent treatment centre.</li>
<li><strong>Common illness?</strong> Pharmacy.</li>
<li><strong>Ongoing or non-urgent?</strong> Your GP.</li>
</ul>
<p>Our <a href="/nhs-search">NHS search</a> shows the options near your postcode.</p>
<p>This is general information, not medical advice. If you are worried, call NHS 111, and in an emergency call 999.</p>` + cta,
  },
  {
    slug: "how-to-register-with-a-gp-uk",
    category: "NHS Shortcuts",
    title: "How to Register With a GP in England (Even Without Proof of Address)",
    desc: "A simple guide to registering with a GP surgery in England: how to apply online, what to do if you have no ID or proof of address, and what happens next.",
    read: 4,
    body: `<p class="lead">Registering with a GP practice is the first step to most NHS care. It is free, and in England anyone can register with a GP, whatever their immigration status. This guide covers England.</p>
<h2>How to register</h2>
<ol>
<li><strong>Find practices near you</strong> using the NHS website or our <a href="/nhs-search">NHS search</a>. Practices cover a set area, so check yours is inside it.</li>
<li><strong>Apply online</strong> through the practice website, the NHS App or the NHS register with a GP surgery service, or ask at reception for a registration form.</li>
<li><strong>Fill in your details</strong>, including any previous GP and your NHS number if you know it. You do not need your NHS number to register.</li>
<li><strong>Wait for confirmation.</strong> The practice will let you know when you are registered. You may be invited for a new patient check.</li>
</ol>
<h2>No proof of address or ID?</h2>
<p>NHS guidance says you should not be refused registration because you cannot show proof of address, ID or immigration status. Practices may ask for these, but they are not required. If you are refused, ask the practice for the reason in writing.</p>
${MIDCTA}
<h2>Can a practice say no?</h2>
<p>A practice can refuse if you live outside its area, or if its list is officially closed to new patients. It should explain why. You can try another practice, or contact your local Integrated Care Board (ICB) for help finding one.</p>
<h2>Once you are registered</h2>
<ul>
<li>Set up the <strong>NHS App</strong> to book appointments, order repeat prescriptions and see parts of your record.</li>
<li>Tell the practice if you are a carer, so they can support you too.</li>
<li>Read our guide on <a href="/journal/how-to-prepare-10-minute-gp-appointment">preparing for a 10-minute appointment</a>.</li>
</ul>
<p>This is general information. Rules in Scotland, Wales and Northern Ireland are different, see <a href="/uk-nations">care across the UK</a>.</p>` + cta,
  },
  {
    slug: "international-students-nhs-guide-uk",
    category: "NHS Shortcuts",
    title: "NHS Guide for International Students: GP, Pharmacy and Emergencies",
    desc: "New to the UK? How international students can register with a GP, use a pharmacy, get help out of hours and know when to call 999.",
    read: 5,
    body: `<p class="lead">Arriving in the UK to study is exciting, and the NHS can feel confusing at first. Most international students on a visa of more than six months pay the Immigration Health Surcharge, which gives access to NHS care in a similar way to UK residents. Here is how to get set up.</p>
<h2>1. Register with a GP straight away</h2>
<p>Do not wait until you are ill. Register with a GP practice near where you live, and there is often one linked to your university. See our guide on <a href="/journal/how-to-register-with-a-gp-uk">how to register with a GP</a>. You do not need an NHS number to register.</p>
<h2>2. Get the NHS App</h2>
<p>Once registered, the NHS App lets you book appointments, order repeat prescriptions and see test results.</p>
<h2>3. Know where to go</h2>
<ul>
<li><strong>Pharmacy:</strong> advice on minor illnesses, and in England, Pharmacy First for seven common conditions.</li>
<li><strong>Your GP:</strong> non-urgent and ongoing problems, and referrals to specialists.</li>
<li><strong>NHS 111:</strong> online or by phone, 24 hours, when you are not sure where to go.</li>
<li><strong>999 or A&amp;E:</strong> emergencies only.</li>
</ul>
<p>Our guide to <a href="/journal/nhs-111-or-a-and-e-where-to-go-uk">choosing between 111, an urgent treatment centre and A&amp;E</a> explains more.</p>
${MIDCTA}
<h2>4. Prescriptions and other costs</h2>
<p>In England most adults pay a set charge for each prescription item, although some people are exempt. Dental and eye care usually have separate charges. Check the current costs on the NHS website, and ask your university wellbeing team if you are worried about money.</p>
<h2>5. Mental health support</h2>
<p>Your university will usually have a wellbeing or counselling service. In England you can also often refer yourself to NHS Talking Therapies.</p>
<h2>6. Getting the most from appointments</h2>
<p>Appointments are short, often about 10 minutes. Write down your main worry, when it started and what you have tried. You can ask for an interpreter if English is not your first language. Our <a href="/journal/sbar-for-patients-explain-symptoms-gp">SBAR guide</a> helps you explain things clearly.</p>
<p>This is general information, not medical or immigration advice. Check your own visa conditions, and in an emergency call 999.</p>` + cta,
  },
  {
    slug: "caring-for-a-parent-nhs-help-for-carers-uk",
    category: "NHS Shortcuts",
    title: "Caring for a Parent or Grandparent? NHS and Council Help for Carers (UK)",
    desc: "If you help a parent or grandparent with their health, you may be a carer. How to tell their GP, get a carer's assessment and make appointments easier.",
    read: 5,
    body: `<p class="lead">Lots of us help a parent, grandparent or partner with appointments, medicines and phone calls, without ever calling ourselves a carer. If you regularly help someone who could not manage without you, you are a carer, and there is support you can ask for. This guide covers England.</p>
<h2>1. Tell the GP practice you are a carer</h2>
<p>Ask your own GP practice to record that you are a carer. Many practices offer carers extra flexibility, health checks or information. Ask the practice of the person you care for to note you as their carer too.</p>
<h2>2. Get permission to speak for them</h2>
<p>Practices cannot usually share someone's health information with you without their consent. Ask the person you care for whether they are happy to give the practice consent for you to discuss their care. If they cannot make decisions for themselves, a Lasting Power of Attorney for health and welfare may be relevant, so ask for advice early.</p>
<h2>3. Ask for a carer's assessment</h2>
<p>In England, you can ask your local council for a carer's assessment. It looks at how caring affects you and what support could help, such as breaks, equipment or practical help. The person you care for can also ask for a needs assessment.</p>
${MIDCTA}
<h2>4. Make appointments easier</h2>
<ul>
<li>Keep one up-to-date list of their medicines, doses, allergies and conditions.</li>
<li>Write down what has changed since the last appointment, and the one main question.</li>
<li>Ask for an interpreter if English is not their first language, so family do not have to interpret medical conversations.</li>
<li>Before you leave, ask "what happens next, and when?"</li>
</ul>
<p>Kaur Care's <a href="/prep-tools">prep tools</a> can hold a profile for each family member, saved on your device only, so every brief starts filled in.</p>
<h2>5. Look after yourself too</h2>
<p>Caring can be tiring and lonely. Carers' charities and local carers' centres offer advice, support groups and helplines. Talk to your own GP if it is affecting your health.</p>
<p>This is general information, not legal or medical advice. Rules differ in Scotland, Wales and Northern Ireland, see <a href="/uk-nations">care across the UK</a>.</p>` + cta,
  },
  {
    slug: "how-to-order-repeat-prescription-nhs-app",
    category: "NHS Shortcuts",
    title: "How to Order a Repeat Prescription (NHS App, Online or Pharmacy)",
    desc: "A quick guide to ordering repeat prescriptions in England: using the NHS App, choosing a pharmacy, how long it takes and what to do if you run out.",
    read: 4,
    body: `<p class="lead">If you take a regular medicine, ordering it on time saves a lot of stress. Here is how repeat prescriptions work in England, and what to do if you run short.</p>
<h2>Ways to order</h2>
<ul>
<li><strong>The NHS App:</strong> choose your medicines from your repeat list and send the request to your practice.</li>
<li><strong>Your GP practice's online system,</strong> or a paper request slip handed in at the practice.</li>
<li><strong>Your pharmacy:</strong> many pharmacies can order on your behalf, so ask yours.</li>
</ul>
<h2>Nominate a pharmacy</h2>
<p>You can choose a nominated pharmacy, so your prescription is sent there electronically. You can change it at any time through the NHS App or by asking a pharmacy.</p>
<h2>How long does it take?</h2>
<p>Allow a few working days for the practice to approve the request and for the pharmacy to prepare it. Order well before you run out, especially before bank holidays, when practices and pharmacies are busier.</p>
${MIDCTA}
<h2>If you run out</h2>
<p>Speak to a pharmacist. In some situations they can give an emergency supply of a medicine you are already prescribed. If not, NHS 111 can tell you what to do next.</p>
<h2>Saving money</h2>
<p>In England most adults pay a charge for each item, but many people are exempt. If you need a lot of prescriptions, a prescription prepayment certificate may save you money. Check the current prices and exemptions on the NHS website.</p>
<h2>Medication reviews</h2>
<p>Your practice may ask you to have a medication review before reissuing some medicines. It is a good chance to raise side effects or questions. Our <a href="/journal/how-to-prepare-10-minute-gp-appointment">appointment guide</a> helps you prepare.</p>
<p>This is general information, not medical advice. If you are unwell and unsure what to do, call NHS 111, and in an emergency call 999.</p>` + cta,
  },
];

for (const a of articles) {
  const url = `${SITE}/journal/${a.slug}`;
  const page = `${head(a.title, a.desc, url)}
<main>
<article>
<p class="eyebrow">${a.category}</p>
<h1>${a.title}</h1>
<p class="meta">${a.read} min read &middot; The Kaur Care Journal</p>
${a.body}
</article>
</main>
${footer}`;
  writeFileSync(join(outDir, `${a.slug}.html`), page);
}

// Hub with category filter pills + read-time badges
const pills = CATS.map((c, i) => `<button class="pill${i === 0 ? " active" : ""}" data-cat="${c === "All" ? "all" : catSlug(c)}" onclick="filterCat(this)">${c}</button>`).join("\n");
const cards = articles.map((a) => `<a class="ccard" data-cat="${catSlug(a.category)}" href="/journal/${a.slug}">
<div class="row"><span class="cat">${a.category}</span><span class="rt">${a.read} min</span></div>
<h3>${a.title}</h3>
<p>${a.desc}</p>
</a>`).join("\n");

const hub = `${head("The Kaur Care Journal", "Warm, practical guides to getting NHS care faster: Pharmacy First, Right to Choose, eConsults, women's health and preparing for your GP appointment.", `${SITE}/journal`)}
<main class="hub">
<p class="eyebrow">The Kaur Care Journal</p>
<h1>Everyday care, explained simply</h1>
<p class="lead">Easy-to-read guides to getting the care you need faster, from same-day pharmacy help to using your NHS Right to Choose.</p>
<div class="pills">
${pills}
</div>
<div id="grid" class="grid three">
${cards}
</div>
${cta}
</main>
${footer.replace("</body></html>", "")}
<script>
function filterCat(btn){
  document.querySelectorAll('.pills .pill').forEach(function(p){p.classList.remove('active');});
  btn.classList.add('active');
  var cat = btn.getAttribute('data-cat');
  document.querySelectorAll('#grid .ccard').forEach(function(c){
    c.style.display = (cat === 'all' || c.getAttribute('data-cat') === cat) ? '' : 'none';
  });
}
</script>
</body></html>`;
writeFileSync(join(outDir, "index.html"), hub);

console.log(`Journal built: ${articles.length} articles + hub`);
console.log(`  <url><loc>${SITE}/journal</loc><changefreq>weekly</changefreq><priority>0.8</priority></url>`);
for (const a of articles) console.log(`  <url><loc>${SITE}/journal/${a.slug}</loc><changefreq>monthly</changefreq><priority>0.7</priority></url>`);
