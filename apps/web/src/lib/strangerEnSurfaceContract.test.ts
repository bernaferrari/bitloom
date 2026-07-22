import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const srcRoot = join(here, "..");

function walkTsx(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) {
      if (name === "node_modules" || name === "dist") continue;
      walkTsx(p, out);
    } else if (name.endsWith(".tsx") && !name.includes(".broken")) {
      out.push(p);
    }
  }
  return out;
}

function isHardEnglish(s: string): boolean {
  const t = s.trim();
  if (!t || t.startsWith("{") || t.includes("t(") || t.includes("${")) return false;
  // pure codes / glyphs
  if (/^[A-Z0-9+\-#↔↕↺↻_./:]+$/.test(t)) return false;
  // needs Latin letters and a lowercase word-ish shape
  if (!/[A-Za-z]{3}/.test(t)) return false;
  if (!/[a-z]{2}/.test(t)) return false;
  return true;
}

/** Hard-coded English UI is stranger friction for Steam BR. */
describe("stranger EN surface regression", () => {
  it("no long hard-coded English text nodes in tsx UI", () => {
    const files = walkTsx(srcRoot);
    expect(files.length).toBeGreaterThan(20);
    const hits: string[] = [];
    const re = />(\s*\n\s*)?([A-Za-z][A-Za-z0-9 .,\-\'/()]{14,90})\s*</g;
    for (const f of files) {
      const src = readFileSync(f, "utf8");
      let m: RegExpExecArray | null;
      re.lastIndex = 0;
      while ((m = re.exec(src))) {
        const s = m[2]!.trim();
        if (!isHardEnglish(s)) continue;
        hits.push(`${f.split("/").slice(-2).join("/")}: text ${s}`);
      }
    }
    expect(hits, hits.slice(0, 20).join("\n")).toEqual([]);
  });

  it("no hard-coded English title/aria-label/placeholder attributes", () => {
    const files = walkTsx(srcRoot);
    const hits: string[] = [];
    const attrs = [
      /title="([^"]{8,100})"/g,
      /aria-label="([^"]{8,100})"/g,
      /placeholder="([^"]{3,100})"/g,
    ];
    for (const f of files) {
      const src = readFileSync(f, "utf8");
      for (const re of attrs) {
        re.lastIndex = 0;
        let m: RegExpExecArray | null;
        while ((m = re.exec(src))) {
          const s = m[1]!;
          if (!isHardEnglish(s)) continue;
          hits.push(`${f.split("/").slice(-2).join("/")}: attr ${s}`);
        }
      }
    }
    expect(hits, hits.slice(0, 20).join("\n")).toEqual([]);
  });
});
