import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { CURRICULUM_STAGES, nextLabPathStep } from "./curriculumStages";
import { seedForMissionId } from "./missionSeed";
import { isFsmCoachMission } from "./fsmCoach";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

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
];

describe("living mutex-light on sequential spine (MIT one-hot pedagogy)", () => {
  it("places one-hot SAFE check after traffic and before Mealy seq-10", () => {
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
    expect(st.requiredIds).toContain("sf.mutex-light");
    expect(nextLabPathStep(prior, "sf.traffic")).toBe("sf.mutex-light");
    expect(nextLabPathStep([...prior, "sf.mutex-light"], "sf.mutex-light")).toBe(
      "sf.seq-10",
    );

    const cap = SIGNAL_FOUNDRY.find((c) => c.id === "sf.mutex-light")!;
    expect(cap.scaffold).toBe("living");
    expect(cap.domainId).toBe("fsm");
    expect(cap.goal).toMatch(/SAFE|exactly one|G|Y|R/i);
    expect(`${cap.desire} ${cap.blurb}`).toMatch(/Living Device/i);
    expect(seedForMissionId("sf.mutex-light")).toBe("mutex-light");
    expect(isFsmCoachMission("sf.mutex-light")).toBe(true);
  });
});
