import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildRegfileSnap,
  emptySlots,
  isRegfileCoachMission,
  readRegfile,
  regfileWidthForMission,
  writeRegfile,
} from "./regfileCoach";
import { labCoachDockAllowed, preferredLabCoachTab } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("regfile coach", () => {
  it("2-slot write port + read mux", () => {
    let slots = emptySlots(2);
    const w = writeRegfile(slots, { sel: 1, we: 1, d: 1 });
    expect(w.wrote).toBe(true);
    expect(w.slots).toEqual([0, 1]);
    expect(readRegfile(w.slots, 1)).toBe(1);
    expect(readRegfile(w.slots, 0)).toBe(0);
  });

  it("4-slot width for reg-w4", () => {
    expect(regfileWidthForMission("sf.reg-w4")).toBe(4);
    expect(regfileWidthForMission("sf.regfile2")).toBe(2);
    const slots = emptySlots(4);
    const w = writeRegfile(slots, { sel: 3, we: 1, d: 1 });
    expect(w.slots).toEqual([0, 0, 0, 1]);
    const snap = buildRegfileSnap({
      width: 4,
      sel: 3,
      we: 0,
      d: 0,
      slots: w.slots,
    });
    expect(snap.q).toBe(1);
    expect(snap.selBits).toBe("11");
    expect(snap.title).toMatch(/4/);
  });

  it("mission + policy + dock", () => {
    expect(isRegfileCoachMission("sf.regfile2")).toBe(true);
    expect(isRegfileCoachMission("sf.reg-w4")).toBe(true);
    expect(preferredLabCoachTab("sf.regfile2")).toBe("rf");
    expect(preferredLabCoachTab("sf.reg-w4")).toBe("rf");
    expect(labCoachDockAllowed("sf.regfile2", 0)).toBe(true);
    expect(labCoachDockAllowed("sf.reg-w4", 0)).toBe(true);
    expect(dock).toMatch(/data-rf-coach/);
    expect(dock).toMatch(/data-rf-clock/);
    expect(dock).toMatch(/data-rf-width/);
    expect(dock).toMatch(/regfileWidthForMission/);
    expect(dock).toMatch(/labCoachTab\(\) === "rf"/);
  });
});
