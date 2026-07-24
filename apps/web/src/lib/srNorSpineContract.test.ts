import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { CURRICULUM_STAGES, nextLabPathStep } from "./curriculumStages";
import { seedForMissionId } from "./missionSeed";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";
import { isSrCoachMission } from "./srCoach";

const prior = [
  ...CERTIFICATION_CAPSULE_IDS,
  "sf.alu-or",
  "sf.or-cover",
  "sf.kmap2",
  "sf.pla-sop",
  "sf.pri-enc",
  "sf.dec24",
  "sf.rom-lut",
  "sf.cmp-gt",
  "sf.fp-order",
  "sf.shift2",
  "sf.counter2",
  "sf.counter4",
  "sf.gray2",
  "sf.ring3",
  "sf.edge-rise",
  "sf.traffic",
  "sf.mutex-light",
  "sf.seq-10",
];

describe("living sr-nor on sequential spine (MIT latch pedagogy)", () => {
  it("places NOR SR latch after Mealy seq-10 and before JK edge cell", () => {
    const st = CURRICULUM_STAGES.find((s) => s.id === "sequential")!;
    expect(st.labPath).toEqual([
      "sf.counter2",
      "sf.counter4",
      "sf.gray2",
      "sf.ring3",
      "sf.edge-rise",
      "sf.traffic",
      "sf.mutex-light",
      "sf.seq-10",
      "sf.sr-nor",
      "sf.jk-ff",
      "sf.setup-live",
      "sf.setup-hold",
      "sf.two-ff",
      "sf.meta-sync",
      "sf.uart-shift",
    ]);
    expect(st.requiredIds).toContain("sf.sr-nor");
    expect(nextLabPathStep(prior, "sf.seq-10")).toBe("sf.sr-nor");
    expect(nextLabPathStep([...prior, "sf.sr-nor"], "sf.sr-nor")).toBe(
      "sf.jk-ff",
    );

    const cap = SIGNAL_FOUNDRY.find((c) => c.id === "sf.sr-nor")!;
    expect(cap.scaffold).toBe("living");
    expect(cap.domainId).toBe("sequential_timing");
    expect(cap.goal).toMatch(/S|R|set|reset|hold|avoid|11/i);
    expect(`${cap.desire} ${cap.blurb}`).toMatch(/Living Device/i);
    expect(seedForMissionId("sf.sr-nor")).toBe("sr-nor");
    expect(isSrCoachMission("sf.sr-nor")).toBe(true);
    expect(cap.rows.some((r) => r.out.Q === "1")).toBe(true);
    expect(cap.rows.some((r) => r.out.Q === "0")).toBe(true);
  });
});
