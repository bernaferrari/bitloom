import { describe, expect, it } from "vitest";
import { FP_CASES, buildFpSnap, isFpCoachMission, nextFpCase } from "./fpCoach";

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
});
