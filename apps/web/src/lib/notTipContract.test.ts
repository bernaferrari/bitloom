import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { notTipForMission } from "./notTip";
import { labCoachDockAllowed } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));

describe("first-light NOT tip (dock-quiet)", () => {
  it("tips cert openers and early arithmetic", () => {
    const b = notTipForMission("sf.blink")!;
    expect(b.goal).toMatch(/NOT/);
    expect(b.truth).toMatch(/A=0/);
    expect(notTipForMission("sf.and")!.truth).toMatch(/Y=1/);
    expect(notTipForMission("sf.mux21")!.goal).toMatch(/S/);
    expect(notTipForMission("sf.half-add")!.goal).toMatch(/XOR/);
    expect(notTipForMission("sf.full-add")!.truth.toLowerCase()).toMatch(/cout|two/);
    expect(notTipForMission("sf.code-and")!.goal).toMatch(/port|def|pin/i);
    expect(notTipForMission("sf.cmp-eq")!.goal).toMatch(/XOR|XNOR|NOT/i);
    expect(notTipForMission("sf.pipe-hazard")!.goal).toMatch(/bubble|forward|load|stall/i);
    expect(notTipForMission("sf.voltage")!.truth).toMatch(/INVALID|VIL|VIH|mid/i);
    expect(notTipForMission("sf.setup-hold")!.goal).toMatch(/edge|setup|hold/i);
  });

  it("blink/and stay early-dock quiet", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
    expect(labCoachDockAllowed("sf.and", 1)).toBe(false);
    expect(labCoachDockAllowed("sf.mux21", 2)).toBe(false);
  });

});
