
import { describe, expect, it } from "vitest";
import { missionById, scoreBlueprintAnswer } from "./missions";
import { nextLabPathStep, firstLabPathStep, CURRICULUM_STAGES } from "./curriculumStages";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";
import { blueprintMisses } from "./steamBridge";

describe("sf.kmap2 lab clear", () => {
  it("is blueprint desk after alu-or", () => {
    const st = CURRICULUM_STAGES.find((s) => s.id === "boolean")!;
    expect(st.labPath[0]).toBe("sf.alu-or");
    expect(st.labPath[1]).toBe("sf.kmap2");
    expect(firstLabPathStep(st)).toBe("sf.alu-or");
    expect(
      nextLabPathStep([...CERTIFICATION_CAPSULE_IDS, "sf.alu-or"], "sf.alu-or"),
    ).toBe("sf.kmap2");
  });

  it("accepts MIT-style grouping answer; rejects fluff", () => {
    const m = missionById("sf.kmap2")!;
    expect(m.scaffold).toBe("blueprint");
    expect(m.blueprint?.minPhrases).toBeGreaterThanOrEqual(3);
    const good = scoreBlueprintAnswer(
      "2-var K-map: group adjacent minterms 01,10,11; cover simplifies to Y = A + B (OR/SOP). Fewer gates than three separate products.",
      m.blueprint!,
    );
    expect(good.ok).toBe(true);
    expect(good.hits.length).toBeGreaterThanOrEqual(3);

    const bad = scoreBlueprintAnswer("I think it works somehow with gates.", m.blueprint!);
    expect(bad.ok).toBe(false);
    const misses = blueprintMisses("I think it works somehow with gates.", m.blueprint!.keyPhrases);
    expect(misses.length).toBeGreaterThanOrEqual(m.blueprint!.minPhrases);
  });

  it("next after kmap is pla-sop", () => {
    expect(
      nextLabPathStep(
        [...CERTIFICATION_CAPSULE_IDS, "sf.alu-or", "sf.kmap2"],
        "sf.kmap2",
      ),
    ).toBe("sf.pla-sop");
  });
});
