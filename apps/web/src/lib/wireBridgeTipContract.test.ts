import { describe, expect, it } from "vitest";
import { notTipForMission } from "./notTip";
import { labCoachDockAllowed } from "./labCoachPolicy";

describe("wire bridge + tip", () => {
  it("blink wire tip stays dock-quiet", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
    expect(notTipForMission("sf.blink")!.place.toLowerCase()).toMatch(/not|wire|place/);
  });
});
