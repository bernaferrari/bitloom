import { describe, expect, it } from "vitest";
import { CURRICULUM_STAGES } from "./curriculumStages";
import {
  isEligibleBlueprintPhrase,
  missionById,
  modelBlueprintAnswer,
  scoreBlueprintAnswer,
  blueprintModelPasses,
} from "./missions";

describe("labPath blueprint oral rigor (MIT desks)", () => {
  it("every path blueprint has multi-word anchors, minPhrases≥4, model passes, glue fails", () => {
    const glue =
      "or and not xor hit mux alu cpi sop cover select pc ex mem wb tag valid ready";
    const weak: string[] = [];
    for (const st of CURRICULUM_STAGES) {
      for (const id of st.labPath ?? []) {
        const m = missionById(id);
        if (!m || m.scaffold !== "blueprint" || !m.blueprint) continue;
        const bp = m.blueprint;
        const eligible = (bp.keyPhrases || []).filter((p) => isEligibleBlueprintPhrase(p));
        if (eligible.length < 4) weak.push(`${id}:eligible ${eligible.length}`);
        if ((bp.minPhrases ?? 0) < 4) weak.push(`${id}:minPhrases ${bp.minPhrases}`);
        if (!blueprintModelPasses(bp)) weak.push(`${id}:model`);
        if (scoreBlueprintAnswer(glue, bp).ok) weak.push(`${id}:glue-freepass`);
        // model answer should clear
        const model = modelBlueprintAnswer(bp);
        if (!scoreBlueprintAnswer(model, bp).ok) weak.push(`${id}:model-score`);
      }
    }
    expect(weak, weak.join(" | ")).toEqual([]);
  });
});
