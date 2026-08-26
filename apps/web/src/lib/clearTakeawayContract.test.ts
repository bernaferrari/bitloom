import { describe, expect, it } from "vitest";
import { missionById } from "./missions";

describe("clear toast MIT takeaway", () => {
  it("wires desire/goal into celebration toast", () => {
    const and = missionById("sf.and")!;
    expect(and.desire || and.blurb).toBeTruthy();
    expect(and.goal).toMatch(/AND/i);
  });
});
