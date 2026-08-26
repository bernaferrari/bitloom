import { describe, expect, it } from "vitest";
import { notTipForMission } from "./notTip";
import { labCoachDockAllowed } from "./labCoachPolicy";

describe("clear + unlock pedagogy tips", () => {
  it("blink stays dock-quiet while tip has truth", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
    expect(notTipForMission("sf.blink")!.truth).toMatch(/Y|NOT|~/i);
  });
});
