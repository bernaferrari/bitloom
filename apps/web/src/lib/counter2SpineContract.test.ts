import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import {
  CURRICULUM_STAGES,
  firstLabPathStep,
  nextLabPathStep,
} from "./curriculumStages";
import { seedForMissionId } from "./missionSeed";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

const afterBool = [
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
];

describe("living counter2 on sequential spine (MIT binary count pedagogy)", () => {
  it("opens sequential lab with 2-bit count before 4-bit scale-up", () => {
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
    expect(st.requiredIds).toContain("sf.counter2");
    expect(firstLabPathStep(st)).toBe("sf.counter2");
    expect(nextLabPathStep(afterBool, "sf.shift2")).toBe("sf.counter2");
    expect(nextLabPathStep([...afterBool, "sf.counter2"], "sf.counter2")).toBe(
      "sf.counter4",
    );

    const cap = SIGNAL_FOUNDRY.find((c) => c.id === "sf.counter2")!;
    expect(cap.scaffold).toBe("living");
    expect(cap.domainId).toBe("sequential_timing");
    expect(cap.goal).toMatch(/2-bit|00|01|10|11|count/i);
    expect(`${cap.desire} ${cap.blurb}`).toMatch(/Living Device/i);
    expect(seedForMissionId("sf.counter2")).toBe("counter2");
    expect(cap.outputs).toEqual(["Q0", "Q1"]);
    expect(cap.rows.some((r) => r.out.Q0 === "1")).toBe(true);
  });
});
