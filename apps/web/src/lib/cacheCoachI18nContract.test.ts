import { describe, expect, it } from "vitest";
import {
  accessCache,
  buildCacheSnap,
  cacheStats,
  emptyCacheLines,
} from "./cacheCoach";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("cache coach i18n", () => {
  it("pt-BR hit/miss notes and AMAT teach DM cache", () => {
    let lines = emptyCacheLines();
    const miss = accessCache(lines, 0, "pt-BR");
    expect(miss.hit).toBe(false);
    expect(miss.note.toLowerCase()).toMatch(/miss|compuls|fria|linha/);
    lines = miss.lines;
    const hit = accessCache(lines, 0, "pt-BR");
    expect(hit.hit).toBe(true);
    expect(hit.note.toLowerCase()).toMatch(/hit|linha|tag/);
    const conflict = accessCache(lines, 4, "pt-BR"); // same index, new tag
    expect(conflict.hit).toBe(false);
    expect(conflict.note.toLowerCase()).toMatch(/conflito|conflict|tag/);
    const snap = buildCacheSnap({
      lines: conflict.lines,
      hits: 1,
      misses: 2,
      last: { addr: 4, hit: false, index: 0, tag: 1 },
      locale: "pt-BR",
    });
    expect(snap.title).toMatch(/DM|linhas|cache/i);
    expect(snap.blurb.toLowerCase()).toMatch(/miss|linha|tag/);
    expect(snap.amatBlurb.toLowerCase()).toMatch(/amat|ciclo|penalidade|penalty/);
    const empty = cacheStats(0, 0, { locale: "pt-BR" });
    expect(empty.amatBlurb.toLowerCase()).toMatch(/amat|medir|measure|penalidade|penalty/);
    const en = buildCacheSnap({
      lines: emptyCacheLines(),
      hits: 0,
      misses: 0,
      locale: "en",
    });
    expect(en.blurb).toMatch(/Direct-mapped/i);
  });

  it("dock passes locale into cache builders", () => {
    expect(dock).toContain("locale: localeId()");
    expect(dock).toContain("buildCacheSnap({");
    expect(dock).toContain("accessCache(cacheLines(), step.addr, localeId())");
  });
});
