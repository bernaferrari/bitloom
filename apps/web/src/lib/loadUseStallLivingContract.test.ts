import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { CURRICULUM_STAGES } from "./curriculumStages";
import { seedForMissionId } from "./missionSeed";
import { notTipForMission } from "./notTip";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

describe("living load-use stall lab (interlock pedagogy)", () => {
  it("wires BUBBLE = LOAD ∧ USE into pipeline spine on Living Device", () => {
    const cap = SIGNAL_FOUNDRY.find((c) => c.id === "sf.load-use-stall");
    expect(cap).toBeTruthy();
    expect(cap!.scaffold).toBe("living");
    expect(cap!.domainId).toBe("microarchitecture");
    expect(cap!.goal).toMatch(/BUBBLE|LOAD|USE/);
    expect(`${cap!.desire} ${cap!.blurb}`).toMatch(/Living Device/i);
    expect(cap!.rows.some((r) => r.out.BUBBLE === "1")).toBe(true);
    expect(seedForMissionId("sf.load-use-stall")).toBe("load-use-stall");

    const pipe = CURRICULUM_STAGES.find((s) => s.id === "pipeline")!;
    expect(pipe.labPath).toEqual([
      "sf.forward-mux",
      "sf.load-use-stall",
      "sf.pipe-hazard",
      "sf.stall-tax",
      "sf.cpi-reflect",
      "sf.path-synth",
    ]);
    expect(pipe.requiredIds).toContain("sf.load-use-stall");

    expect(notTipForMission("sf.load-use-stall", "en")?.blurb).toMatch(/Living Device/i);
    expect(notTipForMission("sf.load-use-stall", "pt-BR")?.blurb).toMatch(/Dispositivo Vivo/i);

    const seeds = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), "../editor/starterSeeds.ts"),
      "utf8",
    );
    expect(seeds).toMatch(/load-use-stall/);
    expect(seeds).toMatch(/BUBBLE = LOAD/);
    expect(seeds).toMatch(/Living Device/);
  });
});
