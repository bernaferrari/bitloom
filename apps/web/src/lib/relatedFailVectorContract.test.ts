import { describe, expect, it } from "vitest";
import { labCoachDockAllowed } from "./labCoachPolicy";

describe("related lock + fail vector chips", () => {
  it("keeps early dock calm", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
  });
});
