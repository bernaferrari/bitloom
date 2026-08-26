import { describe, expect, it } from "vitest";
import { bitNand, bitOrNot, buildNandSnap, isNandCoachMission } from "./nandCoach";
import { labCoachDockAllowed, preferredLabCoachTab } from "./labCoachPolicy";

describe("NAND / De Morgan coach", () => {
  it("matches De Morgan on all rows", () => {
    for (const a of [0, 1] as const) {
      for (const b of [0, 1] as const) {
        expect(bitNand(a, b)).toBe(bitOrNot(a, b));
        expect(buildNandSnap(a, b).match).toBe(true);
      }
    }
    expect(bitNand(1, 1)).toBe(0);
  });

  it("gate1-boss prefers nand not alu", () => {
    expect(isNandCoachMission("sf.gate1-boss")).toBe(true);
    expect(preferredLabCoachTab("sf.gate1-boss")).toBe("nand");
    expect(preferredLabCoachTab("sf.alu-or")).toBe("alu");
    expect(labCoachDockAllowed("sf.gate1-boss", 0)).toBe(true);
  });
});
