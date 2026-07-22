import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildDatapathSnap,
  isDatapathCoachMission,
  nextDpInst,
} from "./datapathCoach";
import { labCoachDockAllowed, preferredLabCoachTab } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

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

  it("dock mounts DP face", () => {
    expect(dock).toMatch(/data-datapath-coach/);
    expect(dock).toMatch(/data-dp-blocks/);
    expect(dock).toMatch(/data-dp-path/);
    expect(dock).toMatch(/data-dp-next/);
    expect(dock).toMatch(/labCoachTab\(\) === "dp"/);
  });
});
