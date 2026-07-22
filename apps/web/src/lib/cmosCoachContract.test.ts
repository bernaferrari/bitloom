import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildCmosSnap,
  classifyVin,
  inverterVout,
  isCmosCoachMission,
  nextVin,
} from "./cmosCoach";

const here = dirname(fileURLToPath(import.meta.url));
const appOnly = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");
const app = appOnly + "\n" + dock;

describe("CMOS levels coach", () => {
  it("inverts rails", () => {
    const lo = buildCmosSnap(0);
    expect(lo.yLogic).toBe("1");
    expect(lo.path).toBe("pullup");
    expect(lo.pmosOn).toBe(true);
    const hi = buildCmosSnap(1);
    expect(hi.yLogic).toBe("0");
    expect(hi.path).toBe("pulldown");
  });

  it("flags midrail invalid", () => {
    expect(classifyVin(0.5)).toBe("invalid");
    const mid = buildCmosSnap(0.5);
    expect(mid.regionIn).toBe("invalid");
    expect(mid.blurb).toMatch(/forbidden|mid|mushy|band/i);
  });

  it("noise margins positive", () => {
    const s = buildCmosSnap(0);
    expect(s.noiseMarginLow).toBeGreaterThan(0);
    expect(s.noiseMarginHigh).toBeGreaterThan(0);
    expect(nextVin(0)).toBe(0.25);
    expect(isCmosCoachMission("sf.cmos-inv")).toBe(true);
  });

  it("studio mounts cmos coach in dock", () => {
    expect(app).toMatch(/data-cmos-coach/);
    expect(app).toMatch(/labCoachTab\(\) === "cmos"/);
    expect(app).toMatch(/data-cmos-vin-step/);
    expect(app).toMatch(/buildCmosSnap/);
  });
});
