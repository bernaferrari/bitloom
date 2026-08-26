import { describe, expect, it } from "vitest";
import { buildRvDecodeLaneSnap, isRvCoachMission } from "./rvCoach";
import { preferredLabCoachTab } from "./labCoachPolicy";

describe("RV decode XOR/OR lanes", () => {
  it("S selects XOR vs OR", () => {
    expect(buildRvDecodeLaneSnap({ s: 0, a: 0b1100, b: 0b1010 }).op).toBe("XOR");
    expect(buildRvDecodeLaneSnap({ s: 0, a: 0b1100, b: 0b1010 }).y).toBe(0b0110);
    expect(buildRvDecodeLaneSnap({ s: 1, a: 0b1100, b: 0b1010 }).op).toBe("OR");
    expect(buildRvDecodeLaneSnap({ s: 1, a: 0b1100, b: 0b1010 }).y).toBe(0b1110);
  });

  it("mission + dock", () => {
    expect(isRvCoachMission("sf.rv-decode")).toBe(true);
    expect(preferredLabCoachTab("sf.rv-decode")).toBe("rv");
  });
});
