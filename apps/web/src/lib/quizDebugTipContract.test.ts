import { describe, expect, it } from "vitest";
import { labCoachDockAllowed } from "./labCoachPolicy";

describe("quiz page + debug panel tips", () => {
  it("keeps early dock calm", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
  });
});
