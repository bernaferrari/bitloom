import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { CURRICULUM_STAGES, nextLabPathStep } from "./curriculumStages";
import { missionById, scoreBlueprintAnswer, buildScaffoldHint } from "./missions";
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
  "sf.sr-nor",
  "sf.jk-ff",
  "sf.setup-live",
  "sf.setup-hold",
  "sf.two-ff",
  "sf.meta-sync",
  "sf.uart-shift",
  "sf.alu-bit",
  "sf.alu-w4",
  "sf.add2",
  "sf.add-w4",
];

describe("cla-idea on width spine (MIT arithmetic critical-path pedagogy)", () => {
  it("places CLA vs ripple desk after 4-bit add and before regfile", () => {
    const st = CURRICULUM_STAGES.find((s) => s.id === "width")!;
    expect(st.labPath).toEqual([
      "sf.alu-bit",
      "sf.alu-w4",
      "sf.add2",
      "sf.add-w4",
      "sf.cla-idea",
      "sf.reg-w4",
      "sf.alu-w8",
    ]);
    expect(st.requiredIds).toContain("sf.cla-idea");
    expect(st.bossId).toBe("sf.alu-w8");
    expect(nextLabPathStep(prior, "sf.add-w4")).toBe("sf.cla-idea");
    expect(nextLabPathStep([...prior, "sf.cla-idea"], "sf.cla-idea")).toBe(
      "sf.reg-w4",
    );

    const cap = SIGNAL_FOUNDRY.find((c) => c.id === "sf.cla-idea")!;
    expect(cap.scaffold).toBe("blueprint");
    expect(cap.goal).toMatch(/generate|propagate|CLA|critical|path/i);
    expect(`${cap.desire} ${cap.blurb}`).toMatch(/Living Device/i);

    const m = missionById("sf.cla-idea")!;
    expect(m.scaffold).toBe("blueprint");
    expect(m.blueprint!.minPhrases).toBeGreaterThanOrEqual(3);
    expect(buildScaffoldHint(m)).toMatch(/generate|propagate|CLA|Lookahead|Gi|Pi/i);
    const ans =
      "Gi = Ai AND Bi generates carry; Pi = Ai XOR Bi propagates. CLA computes carry in parallel log depth instead of ripple bit-by-bit.";
    expect(scoreBlueprintAnswer(ans, m.blueprint!).ok).toBe(true);
    expect(scoreBlueprintAnswer("noise only fluff", m.blueprint!).ok).toBe(false);
  });
});
