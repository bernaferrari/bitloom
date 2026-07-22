import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildEdgeSnap,
  edgeY,
  isEdgeCoachMission,
} from "./edgeCoach";
import { labCoachDockAllowed, preferredLabCoachTab } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("rising-edge pulse coach", () => {
  it("Y pulses only on rise", () => {
    expect(edgeY(1, 0)).toBe(1);
    expect(edgeY(1, 1)).toBe(0);
    expect(edgeY(0, 0)).toBe(0);
    expect(buildEdgeSnap({ a: 1, q: 0 }).formula).toMatch(/¬Q|~Q|!Q|¬Q|A/);
  });

  it("mission + policy", () => {
    expect(isEdgeCoachMission("sf.edge-rise")).toBe(true);
    expect(preferredLabCoachTab("sf.edge-rise")).toBe("edge");
    expect(labCoachDockAllowed("sf.edge-rise", 0)).toBe(true);
  });

  it("dock mounts edge face", () => {
    expect(dock).toMatch(/data-edge-coach/);
    expect(dock).toMatch(/data-edge-clock/);
    expect(dock).toMatch(/data-edge-formula/);
    expect(dock).toMatch(/labCoachTab\(\) === "edge"/);
  });
});
