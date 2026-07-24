import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { CURRICULUM_STAGES, nextLabPathStep } from "./curriculumStages";
import { seedForMissionId } from "./missionSeed";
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
  "sf.mutex-light",
  "sf.seq-10",
];

describe("living jk-ff on sequential spine (MIT universal FF pedagogy)", () => {
  it("places JK cell after Mealy seq-10 and before capture window", () => {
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
    expect(st.requiredIds).toContain("sf.jk-ff");
    expect(nextLabPathStep(prior, "sf.seq-10")).toBe("sf.sr-nor");
    expect(nextLabPathStep([...prior, "sf.jk-ff"], "sf.jk-ff")).toBe(
      "sf.setup-live",
    );

    const cap = SIGNAL_FOUNDRY.find((c) => c.id === "sf.jk-ff")!;
    expect(cap.scaffold).toBe("living");
    expect(cap.domainId).toBe("sequential_timing");
    expect(cap.goal).toMatch(/J|K|D|Q|toggle|set|reset|hold/i);
    expect(`${cap.desire} ${cap.blurb}`).toMatch(/Living Device/i);
    expect(seedForMissionId("sf.jk-ff")).toBe("jk-ff");
    expect(cap.rows.some((r) => r.out.Q === "1")).toBe(true);
  });
});
