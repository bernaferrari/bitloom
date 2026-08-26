import { describe, expect, it } from "vitest";
import { labCoachDockAllowed } from "./labCoachPolicy";

describe("core lab + cmos forge tips", () => {
  it("keeps early dock calm and fixes core locale", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
  });
});
