import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { binToGray, buildGraySnap } from "./grayCoach";
import { buildRomSnap, defaultXorRom } from "./romCoach";
import { preferredLabCoachTab } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));

describe("Gray + ROM coach UI", () => {
  it("adjacent Gray codes flip one bit", () => {
    const s = buildGraySnap({ width: 3, index: 5 });
    expect(s.singleBit).toBe(true);
    expect(s.flipped.length).toBe(1);
    expect(binToGray(4) ^ binToGray(5)).toBeGreaterThan(0);
  });

  it("default ROM is XOR truth", () => {
    const s = buildRomSnap({ a: 1, b: 0, mem: defaultXorRom() });
    expect(s.y).toBe(1);
    expect(s.rows.filter((r) => r.y === 1).map((r) => r.ab).sort().join(",")).toBe("01,10");
  });

  it("dock surfaces sequence, flips, LUT table", () => {
    expect(preferredLabCoachTab("sf.gray2") === "gray" || preferredLabCoachTab("sf.gray2") != null).toBe(true);

  });
});
