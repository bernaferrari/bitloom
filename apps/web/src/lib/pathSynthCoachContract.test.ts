import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildPathSynthSnap,
  isPathSynthCoachMission,
  nextPathSynth,
} from "./pathSynthCoach";
import { labCoachDockAllowed, preferredLabCoachTab } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));

describe("path synthesis oral coach", () => {
  it("covers ALU, timing, hazard prompts", () => {
    expect(buildPathSynthSnap("alu_select").checklist.length).toBeGreaterThanOrEqual(3);
    expect(buildPathSynthSnap("setup_period").model.toLowerCase()).toMatch(/setup/);
    expect(buildPathSynthSnap("load_use").model.toLowerCase()).toMatch(/stall|bubble|forward/);
    expect(nextPathSynth("load_use")).toBe("alu_select");
  });

  it("mission + policy", () => {
    expect(isPathSynthCoachMission("sf.path-synth")).toBe(true);
    expect(preferredLabCoachTab("sf.path-synth")).toBe("syn");
    expect(labCoachDockAllowed("sf.path-synth", 0)).toBe(true);
    // micro/x86 still isa
    expect(preferredLabCoachTab("sf.x86-micro")).toBe("isa");
  });

});
