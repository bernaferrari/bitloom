import { describe, expect, it } from "vitest";
import { labCoachDockVisible, labCoachShowApply } from "./labCoachDockBodyModel";

describe("lab coach dock body leftovers", () => {
  it("shows the dock only when allowed with tabs, and apply only with a mission", () => {
    expect(labCoachDockVisible(true, 2)).toBe(true);
    expect(labCoachDockVisible(true, 0)).toBe(false);
    expect(labCoachDockVisible(false, 2)).toBe(false);
    expect(labCoachShowApply(() => {}, "m1")).toBe(true);
    expect(labCoachShowApply(undefined, "m1")).toBe(false);
    expect(labCoachShowApply(() => {}, null)).toBe(false);
  });
});
