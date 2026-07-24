import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { CURRICULUM_STAGES, nextLabPathStep } from "./curriculumStages";
import { isEdgeCoachMission } from "./edgeCoach";
import { seedForMissionId } from "./missionSeed";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

const open = [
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
];

describe("living edge-rise on sequential spine (MIT edge pedagogy)", () => {
  it("places Mealy rise detect before T flip-flop, capture window, and timing desk", () => {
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
    expect(st.requiredIds).toContain("sf.edge-rise");
    expect(nextLabPathStep(open, "sf.gray2")).toBe("sf.ring3");
    expect(nextLabPathStep([...open, "sf.ring3"], "sf.ring3")).toBe("sf.edge-rise");
    expect(nextLabPathStep([...open, "sf.edge-rise"], "sf.edge-rise")).toBe(
      "sf.traffic",
    );

    const cap = SIGNAL_FOUNDRY.find((c) => c.id === "sf.edge-rise")!;
    expect(cap.scaffold).toBe("living");
    expect(cap.domainId).toBe("sequential_timing");
    expect(cap.goal).toMatch(/A|Q|edge|Mealy|¬/i);
    expect(`${cap.desire} ${cap.blurb}`).toMatch(/Living Device/i);
    expect(seedForMissionId("sf.edge-rise")).toBe("edge-rise");
    expect(isEdgeCoachMission("sf.edge-rise")).toBe(true);
  });
});
