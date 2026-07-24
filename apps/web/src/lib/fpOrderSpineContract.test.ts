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
];

describe("fp-order on boolean spine (MIT IEEE compare pedagogy)", () => {
  it("places float-order desk after integer GT and before shift2 boss", () => {
    const st = CURRICULUM_STAGES.find((s) => s.id === "boolean")!;
    expect(st.labPath).toEqual([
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
    ]);
    expect(st.requiredIds).toContain("sf.fp-order");
    expect(st.bossId).toBe("sf.shift2");
    expect(nextLabPathStep(prior, "sf.cmp-gt")).toBe("sf.fp-order");
    expect(nextLabPathStep([...prior, "sf.fp-order"], "sf.fp-order")).toBe(
      "sf.shift2",
    );

    const cap = SIGNAL_FOUNDRY.find((c) => c.id === "sf.fp-order")!;
    expect(cap.scaffold).toBe("blueprint");
    expect(cap.goal).toMatch(/sign|exponent|fraction|compare|NaN|float/i);
    expect(`${cap.desire} ${cap.blurb}`).toMatch(/Living Device/i);

    const m = missionById("sf.fp-order")!;
    expect(m.scaffold).toBe("blueprint");
    expect(m.blueprint!.minPhrases).toBeGreaterThanOrEqual(4);
    expect(buildScaffoldHint(m)).toMatch(/sign|exponent|NaN|bias|float|IEEE/i);
    const ans =
      "IEEE-754 binary32: sign bit, biased exponent, fraction/mantissa. Signed-integer bit compare can reverse order for negatives; NaN compares unordered so float > is not a pure integer magnitude order.";
    expect(scoreBlueprintAnswer(ans, m.blueprint!).ok).toBe(true);
    expect(scoreBlueprintAnswer("noise only fluff", m.blueprint!).ok).toBe(false);
  });
});
