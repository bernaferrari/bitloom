import { describe, expect, it } from "vitest";
import {
  isPipeCoachMission,
  preferredPipeScenario,
  buildPipeSnapshot,
} from "./pipeCoach";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

describe("pipe coach hazard graph on Living Device labs", () => {
  it("opens coach on forward/load-use/pipe labs with matching scenarios and relatedIds", () => {
    expect(isPipeCoachMission("sf.forward-mux")).toBe(true);
    expect(isPipeCoachMission("sf.load-use-stall")).toBe(true);
    expect(isPipeCoachMission("sf.pipe-hazard")).toBe(true);
    expect(isPipeCoachMission("sf.path-synth")).toBe(true);

    expect(preferredPipeScenario("sf.forward-mux")).toBe("alu_raw");
    expect(preferredPipeScenario("sf.load-use-stall")).toBe("load_use");
    expect(preferredPipeScenario("sf.branch-pc")).toBe("branch");
    expect(preferredPipeScenario("sf.pipe-hazard")).toBe("load_use");

    const fwd = buildPipeSnapshot("alu_raw", true, "en");
    expect(fwd.blurb + " " + fwd.fix).toMatch(/Living Device|forward|RAW/i);
    const lu = buildPipeSnapshot("load_use", false, "en");
    expect(lu.hazard).toBe("load_use");
    expect(lu.stalls).toBeGreaterThan(0);
    expect(lu.blurb + " " + lu.fix).toMatch(/Living Device|load|stall|bubble/i);

    for (const id of [
      "sf.pipe-hazard",
      "sf.forward-mux",
      "sf.load-use-stall",
      "sf.cpi-reflect",
      "sf.branch-pc",
    ]) {
      const c = SIGNAL_FOUNDRY.find((x) => x.id === id)!;
      expect(c.relatedIds?.length ?? 0, id).toBeGreaterThanOrEqual(2);
      expect(c.relatedIds?.some((r) => r.startsWith("sf.")), id).toBe(true);
    }

    const dock = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), "../editor/LabCoachDock.tsx"),
      "utf8",
    );
    expect(dock).toMatch(/preferredPipeScenario/);
    expect(dock).toMatch(/setPipeScenario\(preferredPipeScenario/);
  });
});
