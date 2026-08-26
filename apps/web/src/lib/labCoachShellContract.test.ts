import { describe, expect, it } from "vitest";
import { labCoachDockAllowed } from "./labCoachPolicy";

describe("lab coach shell stranger chrome", () => {
  it("keeps first-hour dock quiet for blink", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
    expect(labCoachDockAllowed("sf.and", 1)).toBe(false);
  });
});
