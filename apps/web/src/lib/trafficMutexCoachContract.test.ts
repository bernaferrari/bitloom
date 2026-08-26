import { describe, expect, it } from "vitest";
import { buildTrafficPhaseSnap, nextTrafficQ, trafficLampsFromQ } from "./mutexCoach";
import { preferredLabCoachTab } from "./labCoachPolicy";

describe("traffic phase mutex coach", () => {
  it("decodes Q to one-hot G/Y/R", () => {
    expect(trafficLampsFromQ(0, 0)).toEqual({ g: 1, y: 0, r: 0 });
    expect(trafficLampsFromQ(0, 1)).toEqual({ g: 0, y: 1, r: 0 });
    expect(trafficLampsFromQ(1, 0)).toEqual({ g: 0, y: 0, r: 1 });
    const s = buildTrafficPhaseSnap(0, 0);
    expect(s.safe).toBe(1);
    expect(s.decodeLine).toMatch(/G=/);
    expect(nextTrafficQ(0, 0)).toEqual({ q1: 0, q0: 1 });
  });

  it("policy + dock", () => {
    expect(preferredLabCoachTab("sf.traffic")).toBe("mutex");
  });
});
