import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { CURRICULUM_STAGES, nextLabPathStep } from "./curriculumStages";
import { isSetupHoldCoachMission } from "./setupHoldCoach";
import { livingLabsForWeakDomains } from "./domainLivingLabs";
import { seedForMissionId } from "./missionSeed";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

const open = [
  ...CERTIFICATION_CAPSULE_IDS,
  "sf.alu-or",
  "sf.or-cover",
  "sf.kmap2",
  "sf.pla-sop",
  "sf.shift2",
  "sf.counter4",
  "sf.gray2",
];

describe("living setup-live on sequential spine (MIT timing pedagogy)", () => {
  it("places capture window before static setup-hold desk", () => {
    const st = CURRICULUM_STAGES.find((s) => s.id === "sequential")!;
    expect(st.labPath).toEqual([
      "sf.counter4",
      "sf.gray2",
      "sf.setup-live",
      "sf.setup-hold",
      "sf.two-ff",
      "sf.uart-shift",
    ]);
    expect(st.requiredIds).toContain("sf.setup-live");
    expect(nextLabPathStep(open, "sf.gray2")).toBe("sf.setup-live");
    expect(nextLabPathStep([...open, "sf.setup-live"], "sf.setup-live")).toBe(
      "sf.setup-hold",
    );

    const live = SIGNAL_FOUNDRY.find((c) => c.id === "sf.setup-live")!;
    expect(live.scaffold).toBe("living");
    expect(live.domainId).toBe("sequential_timing");
    expect(`${live.desire} ${live.blurb}`).toMatch(/Living Device/i);
    expect(seedForMissionId("sf.setup-live")).toBe("setup-live");
    expect(isSetupHoldCoachMission("sf.setup-live")).toBe(true);
    expect(live.relatedIds).toContain("sf.setup-hold");

    const hold = SIGNAL_FOUNDRY.find((c) => c.id === "sf.setup-hold")!;
    expect(hold.scaffold).toBe("blueprint");
    expect(hold.relatedIds).toContain("sf.setup-live");

    const weak = livingLabsForWeakDomains(["sequential_timing"])[0];
    expect(weak.missionId).toBe("sf.setup-live");
  });
});
