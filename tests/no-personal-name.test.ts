import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

// The founder's name must not appear in anything the site serves (pages, scripts, banners, data).
// Built from pieces so this test file does not spell it out.
const NAME_PARTS = [["Than", "ika"], ["Kaur", "-Scille"]].map((p) => p.join(""));

const root = process.cwd();
const TEXT = /\.(html|css|js|json|xml|txt|md|svg)$/i;

function files(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...files(p));
    else if (TEXT.test(name)) out.push(p);
  }
  return out;
}

describe("no personal name in served files", () => {
  const served = [...files(join(root, "public")), ...files(join(root, "dashboard"))];

  it("scans a meaningful number of files", () => {
    expect(served.length).toBeGreaterThan(50);
  });

  for (const name of NAME_PARTS) {
    it(`does not contain "${name.slice(0, 2)}..."`, () => {
      const offenders = served.filter((f) => readFileSync(f, "utf8").includes(name));
      expect(offenders).toEqual([]);
    });
  }
});
