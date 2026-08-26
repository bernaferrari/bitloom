import { describe, expect, it } from "vitest";
import { buildDatapathSnap, isDatapathCoachMission, nextDpInst } from "./datapathCoach";
import { labCoachDockAllowed, preferredLabCoachTab } from "./labCoachPolicy";

describe("single-cycle datapath coach", () => {
  it("load lights DMEM; add does not", () => {
    const add = buildDatapathSnap("add");
    const lw = buildDatapathSnap("lw");
    expect(add.active.includes("DMEM")).toBe(false);
    expect(lw.active.includes("DMEM")).toBe(true);
    expect(lw.ctrlLine).toMatch(/MemRead/);
    expect(nextDpInst("beq")).toBe("add");
  });

  it("mission + policy", () => {
    expect(isDatapathCoachMission("sf.rv32i-build")).toBe(true);
    expect(preferredLabCoachTab("sf.rv32i-build")).toBe("dp");
    expect(preferredLabCoachTab("sf.datapath1")).toBe("dp");
    expect(labCoachDockAllowed("sf.rv32i-build", 0)).toBe(true);
  });
});
