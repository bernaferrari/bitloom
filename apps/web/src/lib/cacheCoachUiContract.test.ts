import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { accessCache, buildCacheSnap, emptyCacheLines } from "./cacheCoach";

const here = dirname(fileURLToPath(import.meta.url));

describe("cache coach UI", () => {
  it("hit after fill", () => {
    let lines = emptyCacheLines();
    const m = accessCache(lines, 0);
    expect(m.hit).toBe(false);
    lines = m.lines;
    const h = accessCache(lines, 0);
    expect(h.hit).toBe(true);
    const snap = buildCacheSnap({
      lines: h.lines,
      hits: 1,
      misses: 1,
      last: { addr: 0, hit: true, index: h.index, tag: h.tag },
    });
    expect(snap.blurb.toLowerCase()).toMatch(/tag|index|hit|miss|direct/);
  });

});
