import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { app, server } from "../src/server.js";
import type { Server } from "node:http";

const API_KEY = "hpi_dev_0000000000000000000000000000000000000000000000000000000000000000";
const BASE = "http://localhost:3099";

let testServer: Server;

beforeAll(async () => {
  testServer = app.listen(3099);
});

afterAll(async () => {
  testServer.close();
  server.close();
});

async function apiFetch(path: string, key = API_KEY) {
  const res = await fetch(`${BASE}${path}`, { headers: { "X-API-Key": key } });
  return { status: res.status, body: await res.json() };
}

describe("Health endpoint", () => {
  it("returns ok without auth", async () => {
    const res = await fetch(`${BASE}/health`);
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body.status).toBe("ok");
    expect(body.mode).toBe("local");
  });
});

describe("Auth middleware", () => {
  it("rejects requests without API key", async () => {
    const res = await fetch(`${BASE}/api/v1/tenders`);
    expect(res.status).toBe(401);
  });

  it("rejects invalid API key", async () => {
    const { status } = await apiFetch("/api/v1/tenders", "invalid_key");
    expect(status).toBe(401);
  });

  it("accepts valid dev API key", async () => {
    const { status } = await apiFetch("/api/v1/tenders");
    expect(status).toBe(200);
  });
});

describe("GET /api/v1/tenders", () => {
  it("returns paginated tenders", async () => {
    const { status, body } = await apiFetch("/api/v1/tenders");
    expect(status).toBe(200);
    expect(body.data.length).toBeGreaterThan(0);
    expect(body.pagination).toBeDefined();
    expect(body.pagination.total).toBeGreaterThan(0);
    expect(body.pagination.page).toBe(1);
  });

  it("filters by source", async () => {
    const { body } = await apiFetch("/api/v1/tenders?source=ted_europa");
    expect(body.data.every((t: any) => t.source === "ted_europa")).toBe(true);
  });

  it("filters by status", async () => {
    const { body } = await apiFetch("/api/v1/tenders?status=open");
    expect(body.data.every((t: any) => t.status === "open")).toBe(true);
  });

  it("filters by category", async () => {
    const { body } = await apiFetch("/api/v1/tenders?category=medical_devices");
    expect(body.data.every((t: any) => t.category === "medical_devices")).toBe(true);
  });

  it("filters by country", async () => {
    const { body } = await apiFetch("/api/v1/tenders?country=US");
    expect(body.data.every((t: any) => t.buyer_country === "US")).toBe(true);
  });

  it("supports search", async () => {
    const { body } = await apiFetch("/api/v1/tenders?search=MRI");
    expect(body.data.length).toBeGreaterThan(0);
    expect(body.data[0].title.toLowerCase()).toContain("mri");
  });

  it("paginates correctly", async () => {
    const { body } = await apiFetch("/api/v1/tenders?page=1&pageSize=3");
    expect(body.data.length).toBe(3);
    expect(body.pagination.pageSize).toBe(3);
  });

  it("rejects invalid filters", async () => {
    const { status } = await apiFetch("/api/v1/tenders?source=invalid");
    expect(status).toBe(400);
  });
});

describe("GET /api/v1/tenders/:id", () => {
  it("returns a single tender", async () => {
    const { body: list } = await apiFetch("/api/v1/tenders?pageSize=1");
    const id = list.data[0].id;
    const { status, body } = await apiFetch(`/api/v1/tenders/${id}`);
    expect(status).toBe(200);
    expect(body.data.id).toBe(id);
  });

  it("returns 404 for missing tender", async () => {
    const { status } = await apiFetch("/api/v1/tenders/00000000-0000-0000-0000-000000000000");
    expect(status).toBe(404);
  });
});

describe("GET /api/v1/awards", () => {
  it("returns paginated awards", async () => {
    const { status, body } = await apiFetch("/api/v1/awards");
    expect(status).toBe(200);
    expect(body.data.length).toBeGreaterThan(0);
    expect(body.pagination.total).toBeGreaterThan(0);
  });

  it("filters by supplier country", async () => {
    const { body } = await apiFetch("/api/v1/awards?supplierCountry=US");
    expect(body.data.every((a: any) => a.supplier_country === "US")).toBe(true);
  });
});

describe("GET /api/v1/analytics/stats", () => {
  it("returns dashboard stats", async () => {
    const { status, body } = await apiFetch("/api/v1/analytics/stats");
    expect(status).toBe(200);
    const d = body.data;
    expect(d.totalTenders).toBeGreaterThan(0);
    expect(d.openTenders).toBeGreaterThan(0);
    expect(d.totalAwardValueUsd).toBeGreaterThan(0);
    expect(d.avgContractValueUsd).toBeGreaterThan(0);
    expect(Object.keys(d.tendersByRegion).length).toBeGreaterThan(0);
    expect(Object.keys(d.tendersByCategory).length).toBeGreaterThan(0);
    expect(Object.keys(d.tendersBySource).length).toBeGreaterThan(0);
    expect(d.monthlyTrend.length).toBeGreaterThan(0);
    expect(d.topBuyers.length).toBeGreaterThan(0);
  });
});

describe("GET /api/v1/analytics/benchmarks", () => {
  it("returns benchmarks", async () => {
    const { status, body } = await apiFetch("/api/v1/analytics/benchmarks");
    expect(status).toBe(200);
    expect(body.data.length).toBeGreaterThan(0);
  });

  it("filters by region", async () => {
    const { body } = await apiFetch("/api/v1/analytics/benchmarks?region=Europe");
    expect(body.data.every((b: any) => b.region === "Europe")).toBe(true);
  });
});

describe("GET /api/v1/sources", () => {
  it("returns data source list", async () => {
    const { status, body } = await apiFetch("/api/v1/sources");
    expect(status).toBe(200);
    expect(body.data.length).toBe(6);
    expect(body.data.map((s: any) => s.id)).toContain("ted_europa");
    expect(body.data.map((s: any) => s.id)).toContain("sam_gov");
    expect(body.data.map((s: any) => s.id)).toContain("contracts_finder");
    expect(body.data.map((s: any) => s.id)).toContain("find_a_tender");
  });
});

describe("POST /api/v1/signup/free", () => {
  async function postJson(path: string, body: unknown) {
    const res = await fetch(`${BASE}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return { status: res.status, body: await res.json() };
  }

  it("rejects an invalid email", async () => {
    const { status } = await postJson("/api/v1/signup/free", { email: "not-an-email" });
    expect(status).toBe(400);
  });

  it("issues a free key that actually authenticates", async () => {
    const email = `signup-test-${Date.now()}@example.com`;
    const { status, body } = await postJson("/api/v1/signup/free", { email });
    expect(status).toBe(200);
    expect(body.apiKey).toMatch(/^hpi_/);
    expect(body.tier).toBe("free");

    // The whole point: the returned key must work on an authed endpoint.
    const { status: authStatus } = await apiFetch("/api/v1/tenders", body.apiKey);
    expect(authStatus).toBe(200);
  });

  it("returns 409 for a duplicate email", async () => {
    const email = `dup-test-${Date.now()}@example.com`;
    await postJson("/api/v1/signup/free", { email });
    const { status } = await postJson("/api/v1/signup/free", { email });
    expect(status).toBe(409);
  });
});

describe("Static serving", () => {
  it("serves the marketing site at /", async () => {
    const res = await fetch(`${BASE}/`);
    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html).toContain("Kaur Care");
    expect(html).not.toContain("HealthProcure");
  });

  it("serves the Kaur Care health topics page at /health-topics", async () => {
    const res = await fetch(`${BASE}/health-topics`);
    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html).toContain('id="h-periods"');
  });

  it("serves the Private care page at /private-care", async () => {
    const res = await fetch(`${BASE}/private-care`);
    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html).toContain('id="private-care"');
  });

  it("serves the UK nations page at /uk-nations", async () => {
    const res = await fetch(`${BASE}/uk-nations`);
    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html).toContain('id="uk-nations"');
  });

  it("serves the PDF export script and its brand fonts", async () => {
    const js = await fetch(`${BASE}/kc-pdf.js`);
    expect(js.status).toBe(200);
    expect(await js.text()).toContain("kcPdf");
    for (const f of ["Fraunces-SemiBold", "PlusJakartaSans-Regular", "PlusJakartaSans-Bold"]) {
      const res = await fetch(`${BASE}/fonts/${f}.ttf`);
      expect(res.status).toBe(200);
      expect((await res.arrayBuffer()).byteLength).toBeGreaterThan(5000);
    }
  });

  it("restore access: rejects a bad email, and answers the same for any valid one", async () => {
    const post = (email: string) =>
      fetch(`${BASE}/api/fast-track/restore`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
    expect((await post("thani")).status).toBe(400);
    const a = await post("nobody-here@example.com");
    expect(a.status).toBe(200);
    expect((await a.json()).ok).toBe(true);
  });

  it("restore access: refuses an invalid or forged link", async () => {
    const res = await fetch(`${BASE}/api/fast-track/restore/redeem?token=not-a-real-token`);
    expect(res.status).toBe(400);
  });

  it("serves How it works and What's covered from the home page", async () => {
    for (const p of ["/how-it-works", "/whats-covered"]) {
      const res = await fetch(`${BASE}${p}`);
      expect(res.status).toBe(200);
      expect(await res.text()).toContain('id="how"');
    }
  });

  it("serves the journal hub and the new guides", async () => {
    const slugs = [
      "how-to-ask-your-gp-for-a-referral-uk",
      "nhs-right-to-choose-letter-template-gp",
      "how-to-get-a-second-opinion-nhs-uk",
      "how-to-complain-nhs-gp-practice-uk",
      "how-to-get-gp-records-test-results-uk",
      "nhs-waiting-list-what-to-do-while-you-wait-uk",
    ];
    const hub = await (await fetch(`${BASE}/journal`)).text();
    for (const slug of slugs) {
      expect(hub).toContain(`/journal/${slug}`);
      const res = await fetch(`${BASE}/journal/${slug}`);
      expect(res.status).toBe(200);
      const html = await res.text();
      expect(html).toContain("<title>");
      expect(html).toContain("/prep-tools");
    }
  });

  it("keeps /health as the JSON health check", async () => {
    const res = await fetch(`${BASE}/health`);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.status).toBe("ok");
  });

  it("serves the Kaur Care terms at /terms", async () => {
    const res = await fetch(`${BASE}/terms`);
    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html).toContain("Terms of use");
    expect(html).toContain("Kaur Care");
    expect(html).not.toContain("HealthProcure");
  });

  it("closes the HealthProcure pages: they redirect to the home page", async () => {
    for (const path of ["/dashboard", "/b2b", "/products", "/docs", "/blog", "/blog/any-post", "/tenders", "/tenders/medical-devices-tenders-uk", "/changelog", "/support"]) {
      const res = await fetch(`${BASE}${path}`, { redirect: "manual" });
      expect(res.status, path).toBe(301);
      expect(res.headers.get("location"), path).toBe("/");
    }
  });

  it("serves sitemap.xml as XML, not HTML", async () => {
    const res = await fetch(`${BASE}/sitemap.xml`);
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type") ?? "").toContain("xml");
    const body = await res.text();
    expect(body.startsWith("<?xml")).toBe(true);
    expect(body).toContain("<urlset");
  });

  it("serves robots.txt as plain text", async () => {
    const res = await fetch(`${BASE}/robots.txt`);
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type") ?? "").toContain("text/plain");
    const body = await res.text();
    expect(body).toContain("Sitemap:");
  });

});

describe("Admin leads endpoint", () => {
  it("is gated behind admin auth (no token => not 200)", async () => {
    const res = await fetch(`${BASE}/api/admin/leads`);
    expect([401, 403, 503]).toContain(res.status);
  });

  it("gates the email-enrich endpoint too", async () => {
    const res = await fetch(`${BASE}/api/admin/leads/enrich?company=Acme`);
    expect([401, 403, 503]).toContain(res.status);
  });
});

describe("Public tenders feed (SEO pages data source)", () => {
  it("returns a JSON data array without auth and accepts filters", async () => {
    const res = await fetch(`${BASE}/api/v1/public-tenders?category=medical_devices&region=United%20Kingdom`);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(Array.isArray(body.data)).toBe(true);
  });
});

describe("Consultancy site", () => {
  it("serves the consultancy front door at / and keeps the app for Stripe/restore return links", async () => {
    const home = await fetch(`${BASE}/`);
    expect(home.status).toBe(200);
    expect(await home.text()).toContain("UK health navigation");
    for (const q of ["?session_id=cs_test_1&unlocked=1", "?restore=abc", "?partner=x"]) {
      const res = await fetch(`${BASE}/${q}`);
      expect(res.status).toBe(200);
      expect(await res.text()).toContain("data-kc");
    }
  });

  it("serves the consultancy pages, insights and the tool routes", async () => {
    for (const p of ["/employers", "/advisory", "/about", "/legal", "/glossary", "/insights", "/insights/beyond-fit-notes-sbar-gp-communication"]) {
      const res = await fetch(`${BASE}${p}`);
      expect(res.status, p).toBe(200);
      expect(await res.text(), p).toContain("/consultancy/site.css");
    }
    for (const p of ["/nhs-search", "/tools/right-to-choose", "/tools/sbar", "/tools/pharmacy-first"]) {
      const res = await fetch(`${BASE}${p}`);
      expect(res.status, p).toBe(200);
      expect(await res.text(), p).toContain("data-kc");
    }
  });

  it("opens the homepage with two doors: individuals first, then organisations", async () => {
    const home = await (await fetch(`${BASE}/`)).text();
    expect(home).toContain('href="/nhs-search"');
    expect(home).toContain("Get heard at your");
    expect(home).toContain("Here for your <em>organisation?</em>");
    expect(home.indexOf("Get heard at your")).toBeLessThan(home.indexOf("Here for your <em>organisation?</em>"));
  });

  it("states the clinical scope in every page footer", async () => {
    const res = await fetch(`${BASE}/employers`);
    expect(await res.text()).toContain("do not provide clinical diagnosis, medical treatment, or prescribing");
  });
});

describe("POST /api/consultancy/enquiry", () => {
  const post = (body: unknown) =>
    fetch(`${BASE}/api/consultancy/enquiry`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

  it("rejects a missing name, a bad email and a missing company", async () => {
    expect((await post({ email: "a@b.co", company: "Acme" })).status).toBe(400);
    expect((await post({ name: "A", email: "nope", company: "Acme" })).status).toBe(400);
    expect((await post({ name: "A", email: "a@b.co" })).status).toBe(400);
  });

  it("pretends success for the honeypot and sends nothing", async () => {
    const res = await post({ name: "Bot", email: "bot@example.com", company: "Spam", website: "http://spam" });
    expect(res.status).toBe(200);
    expect((await res.json()).ok).toBe(true);
  });
});

describe("POST /api/checklist/signup", () => {
  const post = (body: unknown) =>
    fetch(`${BASE}/api/checklist/signup`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

  it("rejects an invalid email", async () => {
    const res = await post({ email: "not-an-email", consent: true });
    expect(res.status).toBe(400);
  });

  it("requires consent", async () => {
    const res = await post({ email: "someone@example.com" });
    expect(res.status).toBe(400);
  });

  it("returns the checklist link when the email and consent are valid", async () => {
    const res = await post({ email: "someone@example.com", consent: true });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.download).toBe("/downloads/kaur-care-appointment-checklist.pdf");
  });

  it("serves the checklist PDF", async () => {
    const res = await fetch(`${BASE}/downloads/kaur-care-appointment-checklist.pdf`);
    expect(res.status).toBe(200);
  });
});
