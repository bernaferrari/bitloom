import { describe, expect, it } from "vitest";
import { buildTrafficPhaseSnap } from "./mutexCoach";

describe("mutex traffic typed coach", () => {
  it("Q00 is G phase one-hot", () => {
    const snap = buildTrafficPhaseSnap(0, 0);
    expect(snap.phaseLabel).toMatch(/G/);
    expect(snap.safe).toBe(1);
    expect(snap.decodeLine).toMatch(/G=/);
  });
});
