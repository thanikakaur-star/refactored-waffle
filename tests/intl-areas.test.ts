import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

type Area = { code: string; area: string; name: string; marketplace?: [string, string] | null; ownMarketplace?: boolean; advice?: string; emergency?: string; find?: [string, string] } | null;
type Shard = { p: Record<string, [string, string, string, [number, number][]]>; c: string[][] };
type Local = { town: string; parts: string; clinics: { name: string; address: string; phone: string; web: string; languages: string; distance: number }[] } | null;
const box: { KCAreas?: { find: (c: string, raw: string) => Area; STATES: Record<string, string[]>; PROVINCES: Record<string, { find: string[]; advice: string }>; place: (d: Shard, key: string, a: Area) => Local } } = {};
new Function("window", readFileSync(join(process.cwd(), "public", "intl-areas.js"), "utf8"))(box);
const areas = box.KCAreas!;
const us = (z: string) => areas.find("us", z);
const ca = (p: string) => areas.find("ca", p);

describe("US ZIP codes", () => {
  // One well-known ZIP code for every state and DC.
  const known = "35203 AL,99501 AK,85001 AZ,72201 AR,93722 CA,80202 CO,06103 CT,19901 DE,20001 DC,33101 FL,30303 GA,96813 HI,83702 ID,60601 IL,46204 IN,50309 IA,66603 KS,40202 KY,70112 LA,04101 ME,21201 MD,02108 MA,48226 MI,55401 MN,39201 MS,63101 MO,59601 MT,68102 NE,89101 NV,03101 NH,08817 NJ,87501 NM,11418 NY,28202 NC,58501 ND,43215 OH,73102 OK,97201 OR,19103 PA,02903 RI,29201 SC,57501 SD,37203 TN,77001 TX,84101 UT,05602 VT,23219 VA,98101 WA,25301 WV,53202 WI,82001 WY";
  it.each(known.split(",").map((x) => x.split(" ")))("%s is in %s", (zip, state) => { expect(us(zip)?.code).toBe(state); });
  it("covers every state and DC in that list", () => { expect(new Set(known.split(",").map((x) => x.slice(6))).size).toBe(51); });
  it("handles territories and the odd ones out", () => {
    expect([us("00901")?.code, us("00802")?.code, us("96910")?.code, us("96950")?.code, us("06390")?.code, us("20101")?.code, us("79901")?.code, us("88510")?.code]).toEqual(["PR", "VI", "GU", "MP", "NY", "VA", "TX", "TX"]);
    expect(us("00901")?.marketplace).toBeNull();
  });
  it("uses 22 state marketplaces and HealthCare.gov for the rest", () => {
    expect(Object.values(areas.STATES).filter((s) => s[2]).length).toBe(22);
    expect(us("77001")?.marketplace?.[0]).toBe("HealthCare.gov");
    expect(us("93722")?.marketplace?.[0]).toBe("Covered California");
  });
  it("accepts ZIP+4 and refuses anything else", () => {
    expect(us(" 93722-1234 ")?.area).toBe("93722");
    for (const bad of ["", "9372", "937222", "ABCDE", "L6P 1A1", "00000", "34012", "<b>1</b>"]) expect(us(bad)).toBeNull();
  });
});

describe("Canadian postal codes", () => {
  const known: [string, string][] = [["A1C 5S7", "NL"], ["B3H 0A1", "NS"], ["C1A 4P3", "PE"], ["E3B 5H1", "NB"], ["G1R 4S9", "QC"], ["H2Y 1C6", "QC"], ["J8X 3X7", "QC"], ["K1A 0B1", "ON"], ["L6P 1A1", "ON"], ["M5V 2T6", "ON"], ["N6A 3N7", "ON"], ["P3E 5J1", "ON"], ["R3C 4T3", "MB"], ["S7K 1J5", "SK"], ["T3J 0G7", "AB"], ["V3W 1A1", "BC"], ["X0A 0H0", "NU"], ["X1A 2N2", "NT"], ["Y1A 1B2", "YT"]];
  it.each(known)("%s is in %s", (pc, prov) => { expect(ca(pc)?.code).toBe(prov); });
  it("accepts lower case, no space, or just the first half", () => { expect(ca("t3j0g7")?.area).toBe("T3J 0G7"); expect(ca("l6p")?.code).toBe("ON"); });
  it("refuses anything else", () => { for (const bad of ["", "L6", "93722", "D1A 1A1", "L6P 1A", "X9X 9X9", "SW1A 1AA"]) expect(ca(bad)).toBeNull(); });
  it("does not send Nunavut to 911 or Manitoba to 811", () => {
    expect(ca("X0A 0H0")?.emergency).toContain("no 911"); expect(ca("X0A 0H0")?.advice).not.toContain("811");
    expect(ca("R3C 4T3")?.advice).toContain("Health Links"); expect(ca("M5V 2T6")?.emergency).toBeUndefined();
  });
  it("has all 13 provinces and territories, with secure links", () => {
    expect(Object.keys(areas.PROVINCES).length).toBe(13);
    const links = JSON.stringify(areas).match(/https?:[^"]+/g) ?? []; expect(links.length).toBeGreaterThan(90); for (const l of links) expect(l.startsWith("https://")).toBe(true);
  });
});

describe("towns and nearby clinics", () => {
  const dir = join(process.cwd(), "public", "areas"), files = readdirSync(dir);
  const shards = files.map((f) => ({ cc: f.slice(0, 2), key: f.slice(3, -5), d: JSON.parse(readFileSync(join(dir, f), "utf8")) as Shard }));
  const local = (code: string, cc: "us" | "ca") => { const a = areas.find(cc, code), k = code.slice(0, cc === "us" ? 5 : 3); return areas.place(shards.find((s) => s.cc === cc && s.key === k.slice(0, cc === "us" ? 2 : 1))!.d, k, a); };
  it("agrees with our state and province lookup for every code in the list", () => {
    const wrong: string[] = []; let n = 0;
    for (const s of shards) for (const [code, v] of Object.entries(s.d.p)) { n++; const a = areas.find(s.cc, code); if ((a ? a.code : "MH") !== v[2]) wrong.push(`${code} ${a?.code} ${v[2]}`); }
    expect(n).toBeGreaterThan(42000); expect(wrong).toEqual([]);
  });
  it("only has usable phone numbers, web links and distances", () => {
    for (const s of shards) { for (const c of s.d.c) { if (c[3] !== "QC" || c[5]) expect(c[5]).toMatch(/^\d{3}-\d{3}-\d{4}$/); // Quebec's list has no phone numbers
      if (c[6]) expect(c[6]).toMatch(/^https?:\/\/[a-z0-9.-]+\.[a-z]{2,}/i); } for (const v of Object.values(s.d.p)) for (const [i, km] of v[3]) if (!s.d.c[i] || km > 60 || (km < 1 && (s.cc === "us" || km !== 0))) throw new Error(v[0]); }
  });
  it("names the exact town and area", () => {
    expect(local("93722", "us")).toMatchObject({ town: "Fresno", parts: "Fresno County" }); expect(local("93722", "us")!.clinics.length).toBeGreaterThan(1);
    expect(local("T3J 0G7", "ca")).toMatchObject({ town: "Calgary" }); expect(local("T3J", "ca")!.parts).toContain("Martindale");
    expect(local("X0A", "ca")).toMatchObject({ town: "", parts: "Includes Iqaluit" }); expect(local("V3W", "ca")!.clinics.some((c) => c.languages.includes("Punjabi"))).toBe(true);
  });
  it("has named clinics in every big Canadian city, all in the right province", () => {
    const cities: [string, string][] = [["V6B 1A1", "BC"], ["V3W 1A1", "BC"], ["V2T 1A1", "BC"], ["V8W 1A1", "BC"], ["T3J 0G7", "AB"], ["T5J 0A1", "AB"], ["R3C 4T3", "MB"], ["S4P 3Y2", "SK"], ["S7K 0A1", "SK"], ["M5V 2T6", "ON"], ["L6P 1A1", "ON"], ["L5B 1A1", "ON"], ["K1A 0B1", "ON"], ["L8P 1A1", "ON"], ["N6A 1A1", "ON"], ["N9A 1A1", "ON"], ["H2Y 1C6", "QC"], ["G1R 4S9", "QC"], ["J8X 3X7", "QC"], ["E3B 5H1", "NB"], ["E2L 1A1", "NB"], ["C1A 4P3", "PE"], ["A1C 5S7", "NL"]];
    for (const [pc, prov] of cities) { const c = local(pc, "ca")!.clinics; expect(c.length, pc).toBeGreaterThan(0); for (const x of c) expect(x.address, pc).toContain(", " + prov); }
  });
  it("shows clinics that list Punjabi around Vancouver, and tidy town names", () => {
    for (const pc of ["V3W 1A1", "V5X 1A1"]) { const p = local(pc, "ca") as unknown as { punjabi: { languages: string }[] }; expect(p.punjabi.length, pc).toBeGreaterThan(0); for (const c of p.punjabi) expect(c.languages).toContain("Punjabi"); }
    expect(local("R3C", "ca")!.town).toBe("Winnipeg"); expect(local("V8W", "ca")!.town).toBe("Victoria Central");
  });
  it("names the source of every province's clinic list, and has language help everywhere", () => {
    for (const s of shards.filter((x) => x.cc === "ca")) for (const [code, v] of Object.entries(s.d.p)) { const a = ca(code) as unknown as { list: string[] | null; language: unknown[]; ask: string }; if (v[3].length) expect(a.list?.length, code).toBe(4); expect(a.language.length, code).toBeGreaterThan(0); expect(a.ask).toContain("Punjabi"); }
  });
  it("does not treat the Marshall Islands or Micronesia as Guam", () => { expect(us("96960")).toBeNull(); expect(us("96941")).toBeNull(); expect(us("96910")?.code).toBe("GU"); });
});
