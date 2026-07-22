import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { bitGP, buildClaSnap, isClaCoachMission } from "./claCoach";

const here = dirname(fileURLToPath(import.meta.url));
const appOnly = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");
const app = appOnly + "\n" + dock;

describe("CLA / GP coach", () => {
  it("bit GP and sum", () => {
    expect(bitGP(1, 1)).toEqual({ g: 1, p: 0 });
    expect(bitGP(1, 0)).toEqual({ g: 0, p: 1 });
    const s = buildClaSnap({ aBits: [1, 0], bBits: [1, 0], c0: 0 });
    expect(s.bits[0]!.sum).toBe(0);
    expect(s.bits[0]!.cOut).toBe(1);
    expect(s.sumValue).toBe(2); // 10
  });

  it("group P on all-propagate", () => {
    const s = buildClaSnap({
      aBits: [1, 1, 1, 1],
      bBits: [0, 0, 0, 0],
      c0: 1,
    });
    expect(s.groupP).toBe(1);
    expect(s.bits.every((b) => b.p === 1)).toBe(true);
    expect(s.rippleDepth).toBe(4);
  });

  it("mission gate", () => {
    expect(isClaCoachMission("sf.cla-idea")).toBe(true);
    expect(isClaCoachMission("sf.and")).toBe(false);
  });

  it("studio mounts CLA coach", () => {
    expect(app).toMatch(/data-cla-coach/);
    expect(app).toMatch(/labCoachTab\(\) === "cla"/);
    expect(app).toMatch(/data-cla-gp-line/);
    expect(app).toMatch(/buildClaSnap/);
  });
});
