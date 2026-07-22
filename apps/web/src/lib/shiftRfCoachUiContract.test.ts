import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildShiftSnap, shift2 } from "./shiftCoach";
import { buildRegfileSnap, emptySlots, writeRegfile } from "./regfileCoach";
import { notTipForMission } from "./notTip";
import { preferredLabCoachTab } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("shift + regfile coach UI", () => {
  it("<<1 zero-fills", () => {
    const r = shift2(1, 1, 1);
    expect(r).toEqual({ y1: 1, y0: 0 });
    expect(buildShiftSnap(1, 0, 1).formula).toMatch(/A0|<<|0/);
  });

  it("WE gates writes", () => {
    let slots = emptySlots(2);
    slots = writeRegfile(slots, { sel: 0, we: 0, d: 1 }).slots;
    expect(slots[0]).toBe(0);
    slots = writeRegfile(slots, { sel: 0, we: 1, d: 1 }).slots;
    expect(slots[0]).toBe(1);
    const snap = buildRegfileSnap({ width: 2, sel: 0, we: 1, d: 0, slots });
    expect(snap.q).toBe(1);
  });

  it("dock + tips", () => {
    expect(preferredLabCoachTab("sf.shift2")).toBe("shl");
    expect(preferredLabCoachTab("sf.regfile2")).toBe("rf");
    expect(notTipForMission("sf.shift2")!.goal).toMatch(/wire|shift/i);
    expect(notTipForMission("sf.regfile2")!.truth).toMatch(/WE|hold|write/i);
    expect(dock).toMatch(/data-shift-formula/);
    expect(dock).toMatch(/data-shift-demo/);
    expect(dock).toMatch(/data-shift-blurb/);
    expect(dock).toMatch(/data-rf-slot/);
    expect(dock).toMatch(/data-rf-blurb/);
    expect(dock).toMatch(/data-rf-clock/);
    expect(dock).toMatch(/data-rf-we/);
  });
});
