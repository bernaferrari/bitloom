import { describe, expect, it } from "vitest";
import { notTipForMission } from "./notTip";
import { labCoachDockAllowed } from "./labCoachPolicy";

describe("mission panel predict + blueprint tips", () => {
  it("keeps first-hour dock calm while tips exist", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
    expect(notTipForMission("sf.blink")!.truth).toMatch(/Y|NOT|~/i);
  });
});
