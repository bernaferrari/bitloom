import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildMajSnap } from "./majorityCoach";
import { buildNandSnap } from "./nandCoach";
import { notTipForMission } from "./notTip";
import { preferredLabCoachTab } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("majority + NAND coach UI", () => {
  it("majority needs two votes", () => {
    expect(buildMajSnap({ a: 1, b: 0, c: 0 }).y).toBe(0);
    const s = buildMajSnap({ a: 1, b: 1, c: 0 });
    expect(s.y).toBe(1);
    expect(s.terms.find((t) => t.id === "AB")!.on).toBe(true);
    expect(s.rows).toHaveLength(8);
  });

  it("De Morgan matches NAND", () => {
    for (const a of [0, 1] as const) {
      for (const b of [0, 1] as const) {
        const s = buildNandSnap(a, b);
        expect(s.match).toBe(true);
      }
    }
    expect(buildNandSnap(1, 1).nand).toBe(0);
  });

  it("dock + boss tip", () => {
    expect(preferredLabCoachTab("sf.gate1-boss")).toMatch(/nand|maj/);
    expect(notTipForMission("sf.gate1-boss")!.truth).toMatch(/NAND|NOT|AND/i);
    expect(dock).toMatch(/data-maj-rows/);
    expect(dock).toMatch(/data-maj-terms/);
    expect(dock).toMatch(/data-maj-blurb/);
    expect(dock).toMatch(/data-maj-pla/);
    expect(dock).toMatch(/data-nand-both1/);
    expect(dock).toMatch(/data-nand-blurb/);
    expect(dock).toMatch(/data-nand-dm/);
  });
});
