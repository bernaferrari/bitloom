import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  addrOf,
  buildRomSnap,
  defaultXorRom,
  isRomCoachMission,
} from "./romCoach";

const here = dirname(fileURLToPath(import.meta.url));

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
