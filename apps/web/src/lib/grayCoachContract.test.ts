import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  binToGray,
  bitFlips,
  buildGraySnap,
  grayToBin,
  isGrayCoachMission,
} from "./grayCoach";

const here = dirname(fileURLToPath(import.meta.url));
const appOnly = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");
const app = appOnly + "\n" + dock;

describe("Gray-code coach", () => {
  it("bin/gray round-trip and single-bit steps", () => {
    for (let i = 0; i < 8; i++) {
      expect(grayToBin(binToGray(i))).toBe(i);
    }
    const a = buildGraySnap({ width: 2, index: 1 });
    const b = buildGraySnap({ width: 2, index: 2 });
    expect(a.singleBit).toBe(true);
    expect(bitFlips(a.grayBits, b.grayBits).length).toBe(1);
  });

  it("classic 2-bit sequence 00 01 11 10", () => {
    const bits = [0, 1, 2, 3].map((i) => buildGraySnap({ width: 2, index: i }).grayBits);
    expect(bits).toEqual(["00", "01", "11", "10"]);
  });

  it("mission gate", () => {
    expect(isGrayCoachMission("sf.gray2")).toBe(true);
    expect(isGrayCoachMission("sf.and")).toBe(false);
  });

  it("studio mounts gray coach", () => {
    expect(app).toMatch(/data-gray-coach/);
    expect(app).toMatch(/labCoachTab\(\) === "gray"/);
    expect(app).toMatch(/data-gray-step-btn/);
    expect(app).toMatch(/buildGraySnap/);
  });
});
