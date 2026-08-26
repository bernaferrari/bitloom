import { describe, expect, it } from "vitest";
import { labCoachDockAllowed } from "./labCoachPolicy";

describe("deck comfort settings tip", () => {
  it("keeps early dock calm", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
  });
});
