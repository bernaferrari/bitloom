import { describe, expect, it } from "vitest";
import { addrOf, buildRomSnap, defaultXorRom, isRomCoachMission } from "./romCoach";

describe("ROM LUT coach", () => {
  it("XOR table lookup", () => {
    const mem = defaultXorRom();
    expect(buildRomSnap({ a: 0, b: 1, mem }).y).toBe(1);
    expect(buildRomSnap({ a: 1, b: 1, mem }).y).toBe(0);
    expect(addrOf(1, 0)).toBe(2);
  });

  it("mission + studio", () => {
    expect(isRomCoachMission("sf.rom-lut")).toBe(true);
  });
});
