import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { CURRICULUM_STAGES } from "./curriculumStages";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

describe("living spine missions carry Living Device blurbs", () => {
  it("every living capsule on cert or lab path has a non-empty blurb", () => {
    const onPath = new Set<string>([
      ...CERTIFICATION_CAPSULE_IDS,
      ...CURRICULUM_STAGES.flatMap((s) => s.labPath),
    ]);
    const living = SIGNAL_FOUNDRY.filter(
      (c) => c.scaffold === "living" && onPath.has(c.id),
    );
    expect(living.length).toBeGreaterThan(30);
    for (const c of living) {
      expect(c.blurb?.trim().length, c.id).toBeGreaterThan(12);
      expect(`${c.desire} ${c.blurb}`, c.id).toMatch(/Living Device/i);
    }
  });
});
