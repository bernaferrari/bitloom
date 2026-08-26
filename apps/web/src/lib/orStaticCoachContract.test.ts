import { describe, expect, it } from "vitest";
import { isBitsCoachMission } from "./bitsCoach";
import { labCoachDockAllowed, preferredLabCoachTab } from "./labCoachPolicy";

describe("or-static + stuck reseed", () => {
  it("or-static opens bits coach early", () => {
    expect(isBitsCoachMission("sf.or-static")).toBe(true);
    expect(preferredLabCoachTab("sf.or-static")).toBe("bits");
    expect(labCoachDockAllowed("sf.or-static", 0)).toBe(true);
  });
});
