import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();

function htmlFiles(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) {
      if (name === "fonts" || name === "icons" || name === "tenders" || name === "blog") continue;
      out.push(...htmlFiles(p));
    } else if (name.endsWith(".html") && !name.startsWith("linkedin-")) {
      out.push(p);
    }
  }
  return out;
}

const pages = [...htmlFiles(join(root, "public")), join(root, "dashboard", "index.html")];

describe("eyebrow-label utility", () => {
  const css = readFileSync(join(root, "public", "eyebrow-label.css"), "utf8");

  it("defines the shared label typography", () => {
    expect(css).toContain(".eyebrow-label");
    expect(css).toContain("--eyebrow-size: 0.75rem");
    expect(css).toContain("--eyebrow-weight: 500");
    expect(css).toContain("--eyebrow-tracking: 0.16em");
    expect(css).toContain("Plus Jakarta Sans");
    expect(css).toContain("text-transform: uppercase");
    expect(css).toContain("font-style: normal");
  });

  it("has no italic or monospace styling", () => {
    const rules = css.replace(/\/\*[\s\S]*?\*\//g, ""); // ignore the explanatory comment
    expect(rules).not.toMatch(/font-style:\s*italic/);
    expect(rules).not.toMatch(/monospace|JetBrains/i);
  });

  it("is also kept as .eyebrow and .kicker aliases", () => {
    expect(css).toMatch(/\.eyebrow-label,\s*\.eyebrow,\s*\.kicker/);
  });
});

describe("site pages use the shared label class", () => {
  it("scans a meaningful number of pages", () => {
    expect(pages.length).toBeGreaterThan(40);
  });

  it("no page styles a label with loose Tailwind uppercase utilities", () => {
    const offenders = pages.filter((f) => /class="[^"]*\buppercase\b[^"]*"/.test(readFileSync(f, "utf8")));
    expect(offenders).toEqual([]);
  });

  it("every page that uses a label class links the shared stylesheet", () => {
    const missing = pages.filter((f) => {
      const t = readFileSync(f, "utf8");
      const uses = /class="[^"]*\b(eyebrow-label|eyebrow|kicker)\b[^"]*"/.test(t);
      return uses && !t.includes("/eyebrow-label.css");
    });
    expect(missing).toEqual([]);
  });

  it("the consultancy stylesheet no longer sets italic or monospace on eyebrows and kickers", () => {
    const site = readFileSync(join(root, "public", "consultancy", "site.css"), "utf8");
    const rule = site.match(/\.eyebrow,\.kicker\{[^}]*\}/);
    expect(rule).not.toBeNull();
    expect(rule![0]).not.toMatch(/italic|mono/);
  });
});
