import { describe, expect, it } from "vitest";
import { labCoachDockAllowed } from "./labCoachPolicy";
import { notTipForMission } from "./notTip";

describe("cmos coach + free play + onboard tips", () => {
  it("keeps first-hour dock calm", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
    expect(notTipForMission("sf.blink")).toBeTruthy();
  });
});
