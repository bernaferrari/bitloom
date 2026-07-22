import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  FP_CASES,
  buildFpSnap,
  isFpCoachMission,
  nextFpCase,
} from "./fpCoach";

const here = dirname(fileURLToPath(import.meta.url));
const appOnly = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");
const app = appOnly + "\n" + dock;

describe("IEEE float-order coach", () => {
  it("has pitfall cases", () => {
    expect(FP_CASES.length).toBeGreaterThanOrEqual(4);
    const nan = buildFpSnap("nan");
    expect(nan.c.ieeeOrder).toBe("unordered");
    expect(nan.pitfall).toMatch(/IEEE|order/i);
    const z = buildFpSnap("plus_minus_zero");
    expect(z.c.ieeeOrder).toBe("=");
  });

  it("cycles and mission", () => {
    expect(nextFpCase("inf")).toBe("neg_vs_pos");
    expect(isFpCoachMission("sf.fp-order")).toBe(true);
  });

  it("studio mounts fp coach", () => {
    expect(app).toMatch(/data-fp-coach/);
    expect(app).toMatch(/labCoachTab\(\) === "fp"/);
    expect(app).toMatch(/data-fp-next/);
    expect(app).toMatch(/data-fp-ieee-order/);
  });
});
