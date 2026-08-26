import { describe, expect, it } from "vitest";
import { notTipForMission } from "./notTip";
import { labCoachDockAllowed } from "./labCoachPolicy";

describe("predict-first fail + tip", () => {
  it("keeps MIT predict gate calm for blink", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
    expect(notTipForMission("sf.blink")!.goal).toMatch(/NOT|Y/i);
  });
});
