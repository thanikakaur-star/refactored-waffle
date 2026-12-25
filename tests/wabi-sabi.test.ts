import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const pub = join(__dirname, "..", "public");

describe("Wabi-sabi geometry on the NHS tools and Journal", () => {
  it("the shared stylesheet sets sharp controls and asymmetric cards", () => {
    const css = readFileSync(join(pub, "wabi-sabi.css"), "utf8");
    expect(css).toContain("0 12px 0 12px");
    expect(css).toContain("12px 0 12px 0");
    expect(css).toMatch(/\.pill[\s\S]*border-radius:0 !important/);
  });

  it("the NHS tools app links the stylesheet", () => {
    const html = readFileSync(join(pub, "fast-track.html"), "utf8");
    expect(html).toContain('href="/wabi-sabi.css"');
  });

  it("Journal pages use sharp buttons and no pill or large-radius cards", () => {
    const dir = join(pub, "journal");
    const files = readdirSync(dir).filter((f) => f.endsWith(".html"));
    expect(files.length).toBeGreaterThan(0);
    for (const f of files) {
      const html = readFileSync(join(dir, f), "utf8");
      const style = html.match(/<style>([\s\S]*?)<\/style>/)?.[1] ?? "";
      expect(style, f).not.toContain("9999px");
      expect(style, f).not.toMatch(/border-radius:(20|22|16|14|12)px;/);
      expect(style, f).toContain("0 12px 0 12px");
    }
  });
});

describe("Patient search results", () => {
  it("never shows procurement supplier records to patients", () => {
    const html = readFileSync(join(pub, "fast-track.html"), "utf8");
    expect(html).not.toContain("Services commissioned in the NHS for this category");
    expect(html).not.toContain("commissioning data");
  });
});

describe("Free preview of the GP brief", () => {
  const html = readFileSync(join(pub, "fast-track.html"), "utf8");

  it("offers the preview with a way to pay", () => {
    expect(html).toContain('id="preview-form"');
    expect(html).toMatch(/id="preview-out"[\s\S]*?data-plan="one_off"/);
  });

  it("never adds typed health answers to the checkout request", () => {
    const body = html.match(/\/api\/fast-track\/checkout'[\s\S]*?JSON\.stringify\(\{([^}]*)\}\)/)?.[1] ?? "";
    expect(body).toContain("plan: plan");
    expect(body).not.toMatch(/pv-|preview|worry|loadPending/);
  });
});
