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
];

describe("meta-sync on sequential spine (MIT metastability pedagogy)", () => {
  it("places why-two-flops desk after living two-ff and before UART boss", () => {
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
    expect(st.requiredIds).toContain("sf.meta-sync");
    expect(st.bossId).toBe("sf.uart-shift");
    expect(nextLabPathStep(prior, "sf.two-ff")).toBe("sf.meta-sync");
    expect(nextLabPathStep([...prior, "sf.meta-sync"], "sf.meta-sync")).toBe(
      "sf.uart-shift",
    );

    const cap = SIGNAL_FOUNDRY.find((c) => c.id === "sf.meta-sync")!;
    expect(cap.scaffold).toBe("blueprint");
    expect(cap.goal).toMatch(/metastab|two-flop|synchron/i);
    expect(`${cap.desire} ${cap.blurb}`).toMatch(/Living Device/i);

    const m = missionById("sf.meta-sync")!;
    expect(m.scaffold).toBe("blueprint");
    expect(m.blueprint!.minPhrases).toBeGreaterThanOrEqual(4);
    expect(buildScaffoldHint(m)).toMatch(/metastab|synchron|MTBF|flop/i);
    const ans =
      "Metastability: FF output stuck between 0/1 after setup/hold violate on async input. Two-flop synchronizer lets first resolve before second samples; MTBF multiplies, never eliminates risk across clock domains.";
    expect(scoreBlueprintAnswer(ans, m.blueprint!).ok).toBe(true);
    expect(scoreBlueprintAnswer("noise only fluff", m.blueprint!).ok).toBe(false);
  });
});
