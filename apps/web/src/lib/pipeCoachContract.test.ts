import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildPipeSnapshot,
  isPipeCoachMission,
  nextPipeScenario,
  pipeCpiEstimate,
  pipeHazardLabel,
} from "./pipeCoach";

const here = dirname(fileURLToPath(import.meta.url));
const appOnly = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");
const app = appOnly + "\n" + dock;

describe("pipeline hazard coach", () => {
  it("ALU RAW clears with forwarding", () => {
    const off = buildPipeSnapshot("alu_raw", false);
    expect(off.hazard).toBe("raw");
    expect(off.stalls).toBeGreaterThan(0);
    const on = buildPipeSnapshot("alu_raw", true);
    expect(on.hazard).toBe("none");
    expect(on.stalls).toBe(0);
    expect(on.stages.some((s) => s.forwardFrom === "MEM")).toBe(true);
  });

  it("load-use keeps a stall even with forwarding", () => {
    const s = buildPipeSnapshot("load_use", true);
    expect(s.hazard).toBe("load_use");
    expect(s.stalls).toBeGreaterThanOrEqual(1);
    expect(s.stages.some((st) => st.bubble)).toBe(true);
  });

  it("CPI rises with stalls", () => {
    expect(pipeCpiEstimate(0).cpi).toBe(1);
    expect(pipeCpiEstimate(1).cpi).toBe(1.2);
    expect(pipeCpiEstimate(5).cpi).toBe(2);
  });

  it("mission gate and scenario cycle", () => {
    expect(isPipeCoachMission("sf.pipe-hazard")).toBe(true);
    expect(isPipeCoachMission("sf.and")).toBe(false);
    expect(nextPipeScenario("alu_raw")).toBe("load_use");
    expect(pipeHazardLabel("control")).toMatch(/control/);
  });

  it("studio mounts pipe coach HUD", () => {
    expect(app).toMatch(/buildPipeSnapshot/);
    expect(app).toMatch(/data-pipe-coach/);
    expect(app).toMatch(/data-pipe-forward-toggle/);
    expect(app).toMatch(/data-pipe-stages/);
  });
});
