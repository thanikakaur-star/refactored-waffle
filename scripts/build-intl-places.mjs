/* Builds public/areas/*.json: the town for every US ZIP code and Canadian postal area, with the nearest official clinics.
   Run: node scripts/build-intl-places.mjs <folder>. The folder needs, freshly downloaded:
   - hrsa.csv  Health Center Service Delivery and Look-Alike Sites, data.hrsa.gov (US government)
   - bc.csv    Walk-in Clinics in BC, catalogue.data.gov.bc.ca (Open Government Licence - British Columbia)
   - canada-clinics.json  clinics copied from each province's own pages (sources in PROVINCES in public/intl-areas.js); kept in scripts/
   - us.txt, ca.txt, PR.txt, VI.txt, GU.txt and MP.txt  postal code files, download.geonames.org/export/zip (CC BY 4.0, credit GeoNames)
   Then update CHECKED in public/intl-areas.js. */
import fs from "node:fs";
import path from "node:path";

const dir = process.argv[2], out = path.join(process.cwd(), "public", "areas");
const csv = (file) => {
  const s = fs.readFileSync(path.join(dir, file), "utf8").replace(/^\uFEFF/, ""), rows = []; let row = [], cell = "", q = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) { if (c === '"') { if (s[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"') q = true; else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n") { row.push(cell.replace(/\r$/, "")); rows.push(row); row = []; cell = ""; } else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const head = rows.shift(); return rows.filter((r) => r.length >= head.length - 1).map((r) => Object.fromEntries(head.map((h, i) => [h, (r[i] || "").trim()])));
};
const places = (file) => fs.readFileSync(path.join(dir, file), "utf8").trim().split("\n").map((l) => l.split("\t"))
  .map((c) => ({ code: c[1].slice(0, c[0] === "CA" ? 3 : 5), place: c[2].trim(), st: c[0] === "US" || c[0] === "CA" ? c[4] : c[0], fips: c[6], y: Number(c[9]), x: Number(c[10]) }));
// Canada: centre points from Natural Resources Canada (scripts/canada-areas.json); the GeoNames ones can be 20 km out in cities.
const centres = JSON.parse(fs.readFileSync(path.join(process.cwd(), "scripts", "canada-areas.json"), "utf8"));
const phone = (v) => { const d = v.replace(/\D/g, "").replace(/^1(?=\d{10})/, "").slice(0, 10); return d.length === 10 ? `${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}` : ""; };
// http:// when the list gives no scheme: the clinic's own site then moves people to https if it has it.
const web = (v) => { const u = /^https?:\/\//i.test(v) ? v : v ? "http://" + v : ""; try { const p = new URL(u); return /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(p.hostname) && !p.username ? p.href : ""; } catch { return ""; } };
const km = (a, b) => { const r = Math.PI / 180, h = Math.sin((b.y - a.y) * r / 2) ** 2 + Math.cos(a.y * r) * Math.cos(b.y * r) * Math.sin((b.x - a.x) * r / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)); };

// Open to the public all year: no school, shelter, mobile, office-only, pharmacy-only or dental-only sites.
const SKIP = /school|elementary|\bacademy\b|student|campus|shelter|mobile|\bvan\b|admin|\boffices?\b|jail|correction|detention|pharmacy|dental|dentist|\bwic\b|warehouse|billing|call center/i;
const hrsa = csv("hrsa.csv"), county = {};
for (const r of hrsa) county[r["State and County Federal Information Processing Standard Code"]] = r["Complete County Name"];
const seen = new Set();
const us = hrsa.filter((r) => r["Site Status Description"] === "Active" && r["Health Center Location Type Description"] === "Permanent" && !/School|Violence/.test(r["Health Center Service Delivery Site Location Setting Description"]) && !SKIP.test(r["Site Name"]))
  .map((r) => ({ y: Number(r["Geocoding Artifact Address Primary Y Coordinate"]), x: Number(r["Geocoding Artifact Address Primary X Coordinate"]), row: [r["Site Name"], r["Site Address"], r["Site City"], r["Site State Abbreviation"], r["Site Postal Code"].slice(0, 5), phone(r["Site Telephone Number"]), web(r["Site Web Address"])] }))
  .filter((c) => c.x && c.y && c.row[5]).filter((c) => { const k = c.row[1].toLowerCase() + c.row[4]; return seen.has(k) ? false : seen.add(k); });
const bc = csv("bc.csv").filter((r) => r.SV_NAME === "Walk-in Clinic")
  .map((r) => ({ y: Number(r.LATITUDE), x: Number(r.LONGITUDE), row: [r.RG_NAME.replace(/\bClinc\b/, "Clinic"), [r.STREET_NUMBER, r.STREET_NAME, r.STREET_TYPE, r.STREET_DIRECTION].filter(Boolean).join(" "), r.CITY, "BC", r.POSTAL_CODE, phone(r.PHONE_NUMBER), web(r.WEBSITE), r.LANGUAGE] })).filter((c) => c.x && c.y && c.row[5])
  // The same clinic is sometimes listed twice under two names.
  .filter((c) => { const k = c.row[5] + c.row[4]; return seen.has(k) ? false : seen.add(k); });

// The other provinces: read by hand from each province's own list, with positions from the list or Natural Resources Canada's address search.
const canada = JSON.parse(fs.readFileSync(path.join(process.cwd(), "scripts", "canada-clinics.json"), "utf8"))
  .map((c) => ({ y: c.y, x: c.x, row: [c.name, c.address, c.city, c.prov, c.postal, c.phone, web(c.web)] }));

const near = (p, list, steps) => {
  const all = []; for (const c of list) if (Math.abs(c.y - p.y) < 1.2 && Math.abs(c.x - p.x) < 2.4) { const d = km(p, c); if (d <= steps[1]) all.push([d, c]); }
  all.sort((a, b) => a[0] - b[0]);
  // Canada: stay in the same province, because health cards and lists are provincial. A clinic in the same postal area always counts; distance 0 means "in your postal area".
  if (list[0].row[4].length !== 5) {
    const same = list.filter((c) => c.row[4].slice(0, 3) === p.code && !all.slice(0, 4).some((a) => a[1] === c)).map((c) => [0, c]), own = all.filter((a) => a[1].row[3] === p.st);
    const near4 = own.filter((a) => a[0] <= steps[0]).slice(0, 4); return near4.length ? near4 : [...same.slice(0, 3), ...own.filter((a) => !same.some((c) => c[1] === a[1]))].slice(0, same.length ? 3 : 2);
  }
  const close = all.filter((a) => a[0] <= steps[0]); return (close.length ? close.slice(0, 4) : all.slice(0, 2));
};
const shard = (rows, key, list, steps, unit, extra) => {
  const files = {};
  for (const p of rows) {
    const f = (files[key(p)] ||= { p: {}, c: [], i: new Map() }); if (f.p[p.code]) continue;
    const add = ([d, c]) => { if (!f.i.has(c)) { f.i.set(c, f.c.length); f.c.push(c.row); } return [f.i.get(c), d ? Math.max(1, Math.round(d / unit)) : 0]; }, n = near(p, list, steps).map(add);
    // Clinics that list Punjabi, so they are not hidden behind closer ones that do not.
    const punjabi = list.filter((c) => /Punjabi/.test(c.row[7] || "")).map((c) => [km(p, c), c]).filter((a) => a[0] <= steps[0]).sort((a, b) => a[0] - b[0]).slice(0, 3).map(add);
    f.p[p.code] = [p.place, extra(p), p.st, n, ...(punjabi.length ? [punjabi] : [])];
  }
  return files;
};
const usp = ["us", "PR", "VI", "GU", "MP"].flatMap((f) => places(f + ".txt")).filter((p) => /^[A-Z]{2}$/.test(p.st)), stateFips = {};
for (const r of hrsa) stateFips[r["Site State Abbreviation"]] = r["State FIPS Code"];
const files = {
  us: shard(usp, (p) => p.code.slice(0, 2), us, [40.2, 96.6], 1.609, (p) => { const c = county[(stateFips[p.st] || "??") + p.fips] || ""; return / County$| Parish$| Borough$| Municipio$/.test(c) ? c : ""; }),
  ca: shard(places("ca.txt").map((p) => (centres[p.code] ? { ...p, y: centres[p.code][0], x: centres[p.code][1] } : p)), (p) => p.code[0], [...bc, ...canada], [25, 60], 1, () => ""),
};
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
let total = 0, big = 0;
for (const [cc, set] of Object.entries(files)) for (const [k, f] of Object.entries(set)) { const s = JSON.stringify({ p: f.p, c: f.c }); total += s.length; big = Math.max(big, s.length); fs.writeFileSync(path.join(out, `${cc}-${k}.json`), s); }
console.log(`${usp.length} ZIP codes, ${us.length} US health centers, ${bc.length} BC clinics, ${canada.length} in other provinces, ${(total / 1e6).toFixed(1)} MB in total, biggest file ${Math.round(big / 1e3)} KB`);
