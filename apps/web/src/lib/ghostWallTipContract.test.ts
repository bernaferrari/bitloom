import { describe, expect, it } from "vitest";
import { notTipForMission } from "./notTip";
import { labCoachDockAllowed } from "./labCoachPolicy";

describe("ghost cost + wall meter tips", () => {
  it("keeps first-hour dock calm", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
    expect(notTipForMission("sf.blink")).toBeTruthy();
  });
});
