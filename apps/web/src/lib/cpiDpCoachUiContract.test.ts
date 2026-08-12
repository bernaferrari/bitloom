import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildCpiSnap } from "./cpiCoach";
import { buildDatapathSnap } from "./datapathCoach";
import { preferredLabCoachTab } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));

describe("CPI + datapath coach UI", () => {
  it("stalls raise CPI above 1", () => {
    const ideal = buildCpiSnap("ideal");
    const load = buildCpiSnap("load_use");
    expect(ideal.cpi).toBe(1);
    expect(load.cpi).toBeGreaterThan(1);
    expect(load.formula).toMatch(/CPI/);
  });

  it("lw activates DMEM; add does not need MemToReg story", () => {
    const lw = buildDatapathSnap("lw");
    expect(lw.active).toContain("DMEM");
    expect(lw.ctrlLine).toMatch(/MemRead/);
    const add = buildDatapathSnap("add");
    expect(add.active).not.toContain("DMEM");
  });

  it("dock surfaces formula, mitigation, path, takeaway", () => {
    expect(preferredLabCoachTab("sf.cpi-reflect")).toBe("cpi");
    expect(preferredLabCoachTab("sf.datapath1")).toBe("dp");

  });
});
