import { describe, expect, it } from "vitest";
import { buildScaffoldHint, MISSIONS } from "./missions";
import { scaffoldHintCopy, scaffoldHintCoverageIds } from "./missionCopy";

describe("scaffold hint PT coverage", () => {
  it("covers every mission with a non-empty buildScaffoldHint", () => {
    const covered = new Set(scaffoldHintCoverageIds());
    const needed = MISSIONS.filter((m) => buildScaffoldHint(m).trim().length > 0);
    expect(needed.length).toBeGreaterThan(10);
    const missing = needed.filter((m) => !covered.has(m.id)).map((m) => m.id);
    expect(missing, String(missing)).toEqual([]);
    // spot-check cmp-eq + a former gap
    expect(scaffoldHintCopy("sf.cmp-eq", "pt-BR", "fallback")).toMatch(/XNOR|igual/i);
    expect(scaffoldHintCopy("sf.shift-reg", "pt-BR", "fallback")).not.toBe("fallback");
    expect(scaffoldHintCopy("sf.sr-nor", "pt-BR", "fallback")).toMatch(/NOR|latch|S|R/i);
  });
});
