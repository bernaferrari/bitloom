import { describe, expect, it } from "vitest";
import { buildRingSnap, isRingCoachMission, rotateRing, seedRing, shiftIn } from "./ringCoach";

describe("ring / shift coach", () => {
  it("rotates one-hot token", () => {
    let q = seedRing(3);
    expect(q).toEqual([1, 0, 0]);
    q = rotateRing(q);
    expect(q).toEqual([0, 1, 0]);
    q = rotateRing(q);
    expect(q).toEqual([0, 0, 1]);
    q = rotateRing(q);
    expect(q).toEqual([1, 0, 0]);
  });

  it("shift inserts SI", () => {
    const q = shiftIn([0, 0, 0], 1);
    expect(q).toEqual([1, 0, 0]);
    expect(buildRingSnap({ mode: "shift", q, si: 0 }).title).toMatch(/shift/i);
  });

  it("mission + studio", () => {
    expect(isRingCoachMission("sf.ring3")).toBe(true);
  });
});
