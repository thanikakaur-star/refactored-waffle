/* US ZIP codes and Canadian postal codes for the care search.
   Works out the state, province or territory from the first characters of the code. This runs in the
   visitor's browser. The town and nearby clinics come from /areas/*.json (built by scripts/build-intl-places.mjs):
   the browser asks for the first two digits (or first letter) only, so the full code never leaves the device.
   Lists checked 30 December 2026:
   - state health departments: usa.gov/state-health
   - state insurance marketplaces: cms.gov list of state-based exchanges, and healthcare.gov
   - provinces: each province's own health pages */
(function (root) {
  // code: [name, state health department, marketplace name, marketplace link]. No marketplace means HealthCare.gov.
  var STATES = {
    AK: ["Alaska", "https://health.alaska.gov/Pages/default.aspx"],
    AL: ["Alabama", "https://www.alabamapublichealth.gov/"],
    AR: ["Arkansas", "https://www.healthy.arkansas.gov/"],
    AZ: ["Arizona", "https://www.azdhs.gov/"],
    CA: ["California", "https://www.cdph.ca.gov/", "Covered California", "https://www.coveredca.com/"],
    CO: ["Colorado", "https://cdphe.colorado.gov/", "Connect for Health Colorado", "https://connectforhealthco.com/"],
    CT: ["Connecticut", "https://portal.ct.gov/dph", "Access Health CT", "https://www.accesshealthct.com/"],
    DC: ["District of Columbia", "https://dchealth.dc.gov/", "DC Health Link", "https://dchealthlink.com/"],
    DE: ["Delaware", "https://www.dhss.delaware.gov/dhss/"],
    FL: ["Florida", "https://www.floridahealth.gov/"],
    GA: ["Georgia", "https://dph.georgia.gov/", "Georgia Access", "https://georgiaaccess.gov/"],
    GU: ["Guam", "https://dphss.guam.gov/dph/"],
    HI: ["Hawaii", "https://health.hawaii.gov/"],
    IA: ["Iowa", "https://hhs.iowa.gov/"],
    ID: ["Idaho", "https://healthandwelfare.idaho.gov/", "Your Health Idaho", "https://www.yourhealthidaho.org/"],
    IL: ["Illinois", "https://dph.illinois.gov/", "Get Covered Illinois", "https://getcovered.illinois.gov/"],
    IN: ["Indiana", "https://www.in.gov/health/"],
    KS: ["Kansas", "https://www.kdhe.ks.gov/"],
    KY: ["Kentucky", "https://www.chfs.ky.gov/agencies/dph/Pages/default.aspx", "kynect", "https://kynect.ky.gov/"],
    LA: ["Louisiana", "https://ldh.la.gov/"],
    MA: ["Massachusetts", "https://www.mass.gov/orgs/department-of-public-health", "Massachusetts Health Connector", "https://www.mahealthconnector.org/"],
    MD: ["Maryland", "https://health.maryland.gov/pages/home.aspx", "Maryland Health Connection", "https://www.marylandhealthconnection.gov/"],
    ME: ["Maine", "https://www.maine.gov/dhhs/programs-services/health-prevention-services", "CoverME.gov", "https://www.coverme.gov/"],
    MI: ["Michigan", "https://www.michigan.gov/mdhhs/keep-mi-healthy"],
    MN: ["Minnesota", "https://www.health.state.mn.us/", "MNsure", "https://www.mnsure.org/"],
    MO: ["Missouri", "https://health.mo.gov/index.php"],
    MP: ["Northern Mariana Islands", "https://www.chcc.health/"],
    MS: ["Mississippi", "https://msdh.ms.gov/"],
    MT: ["Montana", "https://dphhs.mt.gov/publichealthinthe406"],
    NC: ["North Carolina", "https://www.ncdhhs.gov/"],
    ND: ["North Dakota", "https://www.hhs.nd.gov/health"],
    NE: ["Nebraska", "https://dhhs.ne.gov/Pages/public-health.aspx"],
    NH: ["New Hampshire", "https://www.dhhs.nh.gov/programs-services/health-care"],
    NJ: ["New Jersey", "https://www.nj.gov/health/", "Get Covered New Jersey", "https://www.nj.gov/getcoverednj/"],
    NM: ["New Mexico", "https://www.nmhealth.org/", "BeWell New Mexico", "https://www.bewellnm.com/"],
    NV: ["Nevada", "https://dpbh.nv.gov/", "Nevada Health Link", "https://www.nevadahealthlink.com/"],
    NY: ["New York", "https://www.health.ny.gov/", "NY State of Health", "https://nystateofhealth.ny.gov/"],
    OH: ["Ohio", "https://odh.ohio.gov/home"],
    OK: ["Oklahoma", "https://oklahoma.gov/health.html"],
    OR: ["Oregon", "https://www.oregon.gov/OHA/PH/Pages/index.aspx", "ExploreHealthOR.gov", "https://explorehealthor.gov/"],
    PA: ["Pennsylvania", "https://www.health.pa.gov/Pages/default.aspx", "Pennie", "https://www.pennie.com/"],
    PR: ["Puerto Rico", "https://www.salud.pr.gov/"],
    PW: ["Palau", "https://www.palaugov.pw/executive-branch/ministries/health/"],
    RI: ["Rhode Island", "https://health.ri.gov/", "HealthSource RI", "https://www.healthsourceri.com/"],
    SC: ["South Carolina", "https://dph.sc.gov/"],
    SD: ["South Dakota", "https://doh.sd.gov/"],
    TN: ["Tennessee", "https://www.tn.gov/health.html"],
    TX: ["Texas", "https://www.dshs.texas.gov/"],
    UT: ["Utah", "https://dhhs.utah.gov/"],
    VA: ["Virginia", "https://www.vdh.virginia.gov/", "Virginia's Insurance Marketplace", "https://www.marketplace.virginia.gov/"],
    VI: ["U.S. Virgin Islands", "https://doh.vi.gov/"],
    VT: ["Vermont", "https://www.healthvermont.gov/", "Vermont Health Connect", "https://healthconnect.vermont.gov/"],
    WA: ["Washington", "https://doh.wa.gov/", "Washington Healthplanfinder", "https://www.wahealthplanfinder.org/"],
    WI: ["Wisconsin", "https://www.dhs.wisconsin.gov/"],
    WV: ["West Virginia", "https://dhhr.wv.gov/Pages/default.aspx"],
    WY: ["Wyoming", "https://health.wyo.gov/"]
  };
  // These are not in the HealthCare.gov marketplace.
  var NO_MARKETPLACE = ["GU", "MP", "PR", "PW", "VI"];
  // First three digits of a ZIP code: "from-to state".
  var ZIP3 = ("005 NY,006-007 PR,008 VI,009 PR,010-027 MA,028-029 RI,030-038 NH,039-049 ME,050-054 VT,055 MA,056-059 VT,060-069 CT,070-089 NJ,"
    + "100-149 NY,150-196 PA,197-199 DE,200 DC,201 VA,202-205 DC,206-212 MD,214-219 MD,220-246 VA,247-268 WV,270-289 NC,290-299 SC,"
    + "300-319 GA,320-339 FL,341-342 FL,344 FL,346-347 FL,349 FL,350-352 AL,354-369 AL,370-385 TN,386-397 MS,398-399 GA,"
    + "400-427 KY,430-459 OH,460-479 IN,480-499 MI,500-528 IA,530-532 WI,534-535 WI,537-549 WI,550-551 MN,553-567 MN,569 DC,570-577 SD,580-588 ND,590-599 MT,"
    + "600-620 IL,622-629 IL,630-631 MO,633-641 MO,644-658 MO,660-662 KS,664-679 KS,680-681 NE,683-693 NE,"
    + "700-701 LA,703-708 LA,710-714 LA,716-729 AR,730-731 OK,733 TX,734-741 OK,743-749 OK,750-770 TX,772-799 TX,"
    + "800-816 CO,820-831 WY,832-838 ID,840-847 UT,850-853 AZ,855-857 AZ,859-860 AZ,863-865 AZ,870-871 NM,873-884 NM,885 TX,889-891 NV,893-895 NV,897-898 NV,"
    + "900-908 CA,910-928 CA,930-961 CA,967-968 HI,969 GU,970-979 OR,980-986 WA,988-994 WA,995-999 AK").split(",").map(function (x) {
      var p = x.split(" "), r = p[0].split("-"); return [Number(r[0]), Number(r[1] || r[0]), p[1]];
    });
  // Whole ZIP codes that do not follow their first three digits.
  var ZIP5 = { "06390": "NY", "20588": "MD", "20598": "VA", "72643": "MO", "73960": "TX", "83414": "WY", "96940": "PW", "96950": "MP", "96951": "MP", "96952": "MP" };

  var L811 = "call 811";
  // find: how to look for a family doctor. advice: who to call for health advice that is not an emergency.
  var PROVINCES = {
    AB: { name: "Alberta", find: ["Alberta Find a Provider", "https://albertafindaprovider.ca/"], about: "Search near you for who is taking new patients. You can filter by the doctor's language.", advice: L811, adviceLink: ["Health Link 811", "https://www.albertahealthservices.ca/info/page12630.aspx"] },
    BC: { name: "British Columbia", find: ["Health Connect Registry", "https://www.healthlinkbc.ca/health-connect-registry"], about: "Register to be matched with a family doctor or nurse practitioner. Have your Personal Health Number ready.", advice: L811, adviceLink: ["HealthLink BC 8-1-1", "https://www.healthlinkbc.ca/"] },
    MB: { name: "Manitoba", find: ["Family Doctor Finder", "https://www.gov.mb.ca/health/familydoctorfinder/"], about: "Register to be matched with a family doctor or nurse practitioner.", advice: "call Health Links on 1-888-315-9257 (204-788-8200 in Winnipeg)", adviceLink: ["Health Links \u2013 Info Sant\u00e9", "https://misericordia.mb.ca/programs/phcc/health-links-info-sante/"] },
    NB: { name: "New Brunswick", find: ["NB Health Link", "https://nbhealthlink.ca/"], about: "For people without a family doctor or nurse practitioner. This service is moving to the health authorities, so call 811 if you are not sure where to register.", advice: L811 },
    NL: { name: "Newfoundland and Labrador", find: ["Patient Connect NL", "https://www.gov.nl.ca/hcs/patient-connect-nl/"], about: "Register if you do not have a family doctor or nurse practitioner. Have your MCP card ready.", advice: L811, adviceLink: ["811 HealthLine", "https://www.811healthline.ca/"] },
    NS: { name: "Nova Scotia", find: ["Need a Family Practice Registry", "https://www.nshealth.ca/clinics-programs-and-services/need-family-practice-registry"], about: "Register if you do not have a family doctor or nurse practitioner.", advice: L811, adviceLink: ["811 Nova Scotia", "https://811.novascotia.ca/"] },
    NT: { name: "the Northwest Territories", find: ["Find a health centre in the Northwest Territories", "https://gnwt.ca/your-government/contacts-and-points-service/find-health-centre-northwest-territories"], about: "Your community health centre is usually the first place to go.", advice: L811, adviceLink: ["NWT 811", "https://www.hss.gov.nt.ca/en/services/811"] },
    NU: { name: "Nunavut", find: ["Nunavut health services", "https://www.gov.nu.ca/en/department-health/health-care-service-delivery"], about: "Your community health centre is usually the first place to go.", advice: "call your community health centre",
      emergency: "Nunavut has no 911 service. For the RCMP, dial the first three digits of your local phone number, then 1111. Fire and ambulance numbers are different in each community, so save yours now.", emergencyLink: ["Contact the Nunavut RCMP", "https://rcmp.ca/en/nunavut/corporate-information/contact-nunavut-rcmp"] },
    ON: { name: "Ontario", find: ["Health Care Connect", "https://www.ontario.ca/page/find-family-doctor-or-nurse-practitioner"], about: "Register online, or by phone on 811, to be matched with a family doctor or nurse practitioner.", advice: L811, adviceLink: ["Health811", "https://health811.ontario.ca/"] },
    PE: { name: "Prince Edward Island", find: ["Provincial Patient Registry", "https://www.princeedwardisland.ca/en/service/find-a-family-doctor-or-nurse-practitioner"], about: "Join the waiting list for a family doctor or nurse practitioner.", advice: L811 },
    QC: { name: "Quebec", find: ["Qu\u00e9bec Family Doctor Finder", "https://www.quebec.ca/en/health/finding-a-resource/quebec-family-doctor-finder"], about: "Join the waiting list for a family doctor. You need a valid health insurance card.", advice: L811, adviceLink: ["Info-Sant\u00e9 811", "https://www.quebec.ca/en/health/finding-a-resource/info-sante-811"] },
    SK: { name: "Saskatchewan", find: ["Health care services in Saskatchewan", "https://www.saskatchewan.ca/residents/health/accessing-health-care-services"], about: "We could not find an official list of doctors taking new patients, so call clinics directly to ask.", advice: L811, adviceLink: ["HealthLine 811", "https://www.saskatchewan.ca/residents/health/accessing-health-care-services/healthline"] },
    YT: { name: "Yukon", find: ["Find a primary care provider", "https://yukon.ca/en/find-a-doctor"], about: "Apply to be matched with a doctor or nurse practitioner in the Whitehorse area.", advice: L811, adviceLink: ["Yukon HealthLine 811", "https://yukon.ca/en/811"] }
  };
  var POSTAL = { A: "NL", B: "NS", C: "PE", E: "NB", G: "QC", H: "QC", J: "QC", K: "ON", L: "ON", M: "ON", N: "ON", P: "ON", R: "MB", S: "SK", T: "AB", V: "BC", Y: "YT" };

  function usArea(raw) {
    var m = String(raw || "").trim().match(/^(\d{5})(?:[- ]?\d{4})?$/); if (!m) return null;
    var zip = m[1], n = Number(zip.slice(0, 3)), code = ZIP5[zip] || "";
    if (!code) for (var i = 0; i < ZIP3.length; i++) if (n >= ZIP3[i][0] && n <= ZIP3[i][1]) { code = ZIP3[i][2]; break; }
    // The rest of 969 is not part of the United States (Marshall Islands and Micronesia).
    if (code === "GU" && Number(zip) > 96932) code = "";
    if (!code) return null;
    var s = STATES[code], own = !!s[2], none = NO_MARKETPLACE.indexOf(code) > -1;
    return { country: "us", code: code, area: zip, name: code === "DC" ? "Washington, DC" : code === "VI" ? "the U.S. Virgin Islands" : code === "MP" ? "the Northern Mariana Islands" : s[0],
      dept: s[1], ownMarketplace: own, marketplace: none ? null : own ? [s[2], s[3]] : ["HealthCare.gov", "https://www.healthcare.gov/"] };
  }
  // A full postal code (K1A 0B1) or just its first half (K1A).
  function caArea(raw) {
    var pc = String(raw || "").toUpperCase().replace(/[\s-]/g, "");
    if (!/^[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z](\d[ABCEGHJ-NPRSTV-Z]\d)?$/.test(pc)) return null;
    var f = pc.slice(0, 3), code = pc[0] === "X" ? (/^X0[ABC]$/.test(f) ? "NU" : /^(X0[EG]|X1A)$/.test(f) ? "NT" : "") : POSTAL[pc[0]];
    if (!code) return null;
    var p = PROVINCES[code], o = { country: "ca", code: code, area: pc.length > 3 ? f + " " + pc.slice(3) : f };
    for (var k in p) o[k] = p[k];
    o.list = LISTS[code] || null; o.language = LANGUAGE[code] || [code === "NU" ? "Ask for an interpreter when you call your community health centre or book a visit." : ANYWHERE]; o.ask = ASK;
    return o;
  }
  // Where each province's clinic list comes from: [heading, line under it, source name, source link].
  var CALL = "Call first: some need an appointment, and hours can change.";
  var LISTS = {
    AB: ["Urgent care centres", "For problems that cannot wait but are not life-threatening.", "Alberta Health Services", "https://www.albertahealthservices.ca/findhealth/service.aspx?id=1003853"],
    BC: ["Walk-in clinics", CALL, "HealthLink BC walk-in clinic list, Open Government Licence \u2013 British Columbia", "https://www2.gov.bc.ca/gov/content/data/open-data/open-government-licence-bc"],
    MB: ["Walk-In Connected Care clinics", "For health needs you did not expect, when your usual clinic is not available. Call to check the hours.", "Winnipeg Regional Health Authority", "https://wrha.mb.ca/wait-times/walk-in-connected-care/"],
    NB: ["Health centres", "Most need an appointment. Call first and ask if they can see you.", "Horizon Health Network", "https://horizonnb.ca/facilities/"],
    NL: ["Clinics and health centres", "Call first and ask if they can see you.", "NL Health Services", "https://nlhealthservices.ca/contact-us/phone-directory/"],
    NS: ["Urgent treatment centres", "For problems that cannot wait but are not life-threatening. Most need you to call for an appointment.", "Nova Scotia Health", "https://www.nshealth.ca/urgenttreatmentcentre"],
    NT: ["Clinics", "Call first and ask if they can see you.", "Government of the Northwest Territories", "https://gnwt.ca/your-government/contacts-and-points-service/find-health-centre-northwest-territories"],
    ON: ["Community health centres", "Set up for people who find it hard to get care, including newcomers and people without health insurance. Call first and ask if they can see you.", "Government of Ontario", "https://www.ontario.ca/page/community-health-centres"],
    PE: ["Walk-in clinics", CALL, "Government of Prince Edward Island", "https://www.princeedwardisland.ca/en/information/health-pei/walk-in-clinics"],
    QC: ["Local health centres (CLSC)", "Many services need an appointment. This list has no phone numbers, so call 811 before you go.", "Qu\u00e9bec Ministry of Health and Social Services, Donn\u00e9es Qu\u00e9bec, CC BY 4.0", "https://www.donneesquebec.ca/recherche/dataset/51998b55-7d4c-4381-8c20-0ac1cd9c1b87"],
    SK: ["Clinics and health centres", "Call first and ask if they can see you.", "Saskatchewan Health Authority and the community clinics\u2019 own sites", "https://www.saskhealthauthority.ca/facilities-locations"]
  };
  // Help in Punjabi and other languages: [text, then links]. Only what the service itself, or an official directory, says.
  var ASK = "Say the name of your language in English, for example \u201cPunjabi\u201d, and ask for an interpreter. It helps to have an English speaker with you for the first minute.";
  var LANGUAGE = {
    AB: ["Health Link on 811 can bring an interpreter onto the call, in over 240 languages. Alberta Find a Provider lets you search for doctors by language, and Punjabi is on the list. Punjabi Community Health Services Calgary also supports families.", ["Search doctors by language", "https://albertafindaprovider.ca/find-a-doc/map"], ["Call PCHS Calgary: 587-999-9312", "tel:+15879999312"]],
    BC: ["Call 8-1-1 for translation in over 130 languages. In Surrey, the South Asian Health Centre works in Punjabi, Hindi and Urdu, and takes calls from people without a family doctor. Roshni Clinic (alcohol and drug support, age 19 and over) also works in Punjabi.", ["Call South Asian Health Centre: 604-591-5751", "tel:+16045915751"], ["Call Roshni Clinic: 604-953-6190", "tel:+16049536190"], ["Fraser Health South Asian health", "https://www.fraserhealth.ca/health-topics-a-to-z/south-asian-health"]],
    MB: ["Health Links \u2013 Info Sant\u00e9 has interpreters in more than 200 languages, day and night.", ["Call Health Links: 1-888-315-9257", "tel:+18883159257"]],
    NS: ["811 can use an interpreter for many languages."],
    NT: ["811 is available in English and French, with translation for the official languages of the Northwest Territories. For Punjabi, ask your health centre for an interpreter when you book."],
    ON: ["Call 811 (Health811) and ask for an interpreter: it covers many languages by phone. Punjabi Community Health Services (Mississauga and Brampton) and Indus Community Services also have staff who speak Punjabi.", ["Call PCHS: 905-677-0889", "tel:+19056770889"], ["Call Indus: 905-275-2369", "tel:+19052752369"], ["PCHS website", "https://pchs4u.com/"]],
    SK: ["HealthLine 811 has translation in over 100 languages."]
  };
  var ANYWHERE = "Ask for an interpreter when you call 811 or book a visit. We could not confirm which languages this area offers.";
  var CHECKED = "30 December 2026", cache = {};
  // The town (and neighbourhoods) for a code, with the nearest official clinics. Gives null if the list has no such code.
  function local(a) {
    var us = a.country === "us", key = us ? a.area.slice(0, 5) : a.area.slice(0, 3), url = "/areas/" + a.country + "-" + key.slice(0, us ? 2 : 1) + ".json";
    cache[url] = cache[url] || fetch(url).then(function (r) { if (!r.ok) throw new Error(String(r.status)); return r.json(); });
    return cache[url].then(function (d) { return place(d, key, a); }, function () { delete cache[url]; return null; });
  }
  function place(d, key, a) {
    var v = d.p[key]; if (!v) return null;
    var m = /^(.*?)\s*\((.*)\)/.exec(v[0]), town = (m ? m[1] : v[0]).replace(/( British Columbia| Manitoba| New Brunswick| Newfoundland & Labrador| Nova Scotia| Ontario| Prince Edward Island| Saskatchewan)? Provincial Government$/, ""), parts = m ? m[2].split(" / ").join(", ") : v[1];
    // Large northern areas are named after the territory itself.
    if (/^Outer |Nunavut|Northwest Territories|Yukon/.test(town)) { parts = m ? "Includes " + parts : ""; town = ""; }
    return { town: town, parts: parts, checked: CHECKED, clinics: v[3].map(clinic), punjabi: (v[4] || []).map(clinic) };
    function clinic(n) { var c = d.c[n[0]]; return { name: c[0], address: (c[1] ? c[1] + ", " : "") + c[2] + ", " + (c[3] + " " + c[4]).trim(), phone: c[5], web: c[6], languages: c[7] || "", distance: n[1] }; }
  }
  root.KCAreas = { local: local, place: place, find: function (country, raw) { return country === "ca" ? caArea(raw) : usArea(raw); }, STATES: STATES, PROVINCES: PROVINCES };
})(typeof window !== "undefined" ? window : globalThis);
