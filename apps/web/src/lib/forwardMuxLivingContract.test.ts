import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { CURRICULUM_STAGES } from "./curriculumStages";
import { seedForMissionId } from "./missionSeed";
import { notTipForMission } from "./notTip";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

describe("living forward-mux lab (data-hazard pedagogy)", () => {
  it("wires a living FWD mux into pipeline spine with Living Device honesty", () => {
    const cap = SIGNAL_FOUNDRY.find((c) => c.id === "sf.forward-mux");
    expect(cap).toBeTruthy();
    expect(cap!.scaffold).toBe("living");
    expect(cap!.domainId).toBe("microarchitecture");
    expect(cap!.skillIds).toContain("g1.path.hazard");
    expect(cap!.goal).toMatch(/FWD|EX|RF/);
    expect(`${cap!.desire} ${cap!.blurb}`).toMatch(/Living Device/i);
    expect(cap!.rows.length).toBeGreaterThanOrEqual(4);
    expect(seedForMissionId("sf.forward-mux")).toBe("forward-mux");

    const pipe = CURRICULUM_STAGES.find((s) => s.id === "pipeline")!;
    expect(pipe.labPath).toContain("sf.forward-mux");
    expect(pipe.requiredIds).toContain("sf.forward-mux");
    expect(pipe.capsuleIds).toContain("sf.forward-mux");

    const tip = notTipForMission("sf.forward-mux", "en");
    expect(tip?.blurb).toMatch(/Living Device/i);
    expect(notTipForMission("sf.forward-mux", "pt-BR")?.blurb).toMatch(/Dispositivo Vivo/i);

    const seeds = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), "../editor/starterSeeds.ts"),
      "utf8",
    );
    expect(seeds).toMatch(/forward-mux/);
    expect(seeds).toMatch(/FWD \? EX : RF|FWD \? EX/);
    expect(seeds).toMatch(/Living Device/);
  });
});
