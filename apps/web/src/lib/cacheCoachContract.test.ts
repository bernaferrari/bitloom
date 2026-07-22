import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  accessCache,
  addrParts,
  buildCacheSnap,
  cacheStats,
  emptyCacheLines,
  isCacheCoachMission,
  nextDemoAddr,
} from "./cacheCoach";

const here = dirname(fileURLToPath(import.meta.url));
const appOnly = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");
const app = appOnly + "\n" + dock;

describe("cache hierarchy coach", () => {
  it("direct-mapped hit after fill", () => {
    let lines = emptyCacheLines();
    const m = accessCache(lines, 5); // index 1 tag 1
    expect(m.hit).toBe(false);
    lines = m.lines;
    const h = accessCache(lines, 5);
    expect(h.hit).toBe(true);
    expect(addrParts(5)).toEqual({ index: 1, tag: 1 });
  });

  it("conflict miss when same index different tag", () => {
    let lines = emptyCacheLines();
    lines = accessCache(lines, 0).lines; // idx0 tag0
    const c = accessCache(lines, 4); // idx0 tag1
    expect(c.hit).toBe(false);
    expect(c.note).toMatch(/conflict/i);
  });

  it("AMAT rises with misses", () => {
    const cold = cacheStats(0, 0);
    expect(cold.missRate).toBe(0);
    const bad = cacheStats(1, 1, { hitTime: 1, missPenalty: 20 });
    expect(bad.amat).toBe(11);
  });

  it("mission gate + demo stream", () => {
    expect(isCacheCoachMission("sf.cache-hit")).toBe(true);
    expect(isCacheCoachMission("sf.and")).toBe(false);
    expect(nextDemoAddr(0).addr).toBe(0);
    const snap = buildCacheSnap({ lines: emptyCacheLines(), hits: 0, misses: 0 });
    expect(snap.lines).toHaveLength(4);
  });

  it("studio mounts cache coach", () => {
    expect(app).toMatch(/data-cache-coach/);
    expect(app).toMatch(/accessCache/);
    expect(app).toMatch(/data-cache-step/);
    expect(app).toMatch(/data-cache-lines/);
  });
});
