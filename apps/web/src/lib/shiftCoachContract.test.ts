import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildShiftSnap,
  isShiftCoachMission,
  shift2,
} from "./shiftCoach";
import { labCoachDockAllowed, preferredLabCoachTab } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("2-bit shift mux coach", () => {
  it("pass vs left shift zero-fill", () => {
    expect(shift2(1, 0, 0)).toEqual({ y1: 1, y0: 0 });
    expect(shift2(1, 0, 1)).toEqual({ y1: 0, y0: 0 });
    expect(shift2(1, 1, 1)).toEqual({ y1: 1, y0: 0 });
    expect(buildShiftSnap(1, 1, 1).formula).toMatch(/<<1/);
  });

  it("mission + policy (not ring)", () => {
    expect(isShiftCoachMission("sf.shift2")).toBe(true);
    expect(isShiftCoachMission("sf.uart-shift")).toBe(false);
    expect(preferredLabCoachTab("sf.shift2")).toBe("shl");
    expect(preferredLabCoachTab("sf.uart-shift")).toBe("ring");
    expect(labCoachDockAllowed("sf.shift2", 0)).toBe(true);
  });

  it("dock mounts shift face", () => {
    expect(dock).toMatch(/data-shift-coach/);
    expect(dock).toMatch(/data-shift-s/);
    expect(dock).toMatch(/data-shift-formula/);
    expect(dock).toMatch(/labCoachTab\(\) === "shl"/);
  });
});
