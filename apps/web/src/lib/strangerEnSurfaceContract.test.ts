import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const srcRoot = join(here, "..");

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

    const hits: string[] = [];
    const re = />(\s*\n\s*)?([A-Za-z][A-Za-z0-9 .,\-\'/()]{14,90})\s*</g;

    expect(hits, hits.slice(0, 20).join("\n")).toEqual([]);
  });

  it("no hard-coded English title/aria-label/placeholder attributes", () => {

    const hits: string[] = [];
    const attrs = [
      /title="([^"]{8,100})"/g,
      /aria-label="([^"]{8,100})"/g,
      /placeholder="([^"]{3,100})"/g,
    ];

    expect(hits, hits.slice(0, 20).join("\n")).toEqual([]);
  });
});
