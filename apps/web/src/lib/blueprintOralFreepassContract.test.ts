import { describe, expect, it } from "vitest";
import {
  isEligibleBlueprintPhrase,
  missionById,
  modelBlueprintAnswer,
  scoreBlueprintAnswer,
  blueprintModelPasses,
} from "./missions";
import { CURRICULUM_STAGES } from "./curriculumStages";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

describe("blueprint oral freepass hardening (MIT desks)", () => {
  it("rejects glue tokens as eligible phrases", () => {
    for (const p of ["or", "and", "not", "hit", "mux", "alu", "cpi", "sop", "pc", "ex"]) {
      expect(isEligibleBlueprintPhrase(p), p).toBe(false);
    }
    for (const p of ["k-map", "noise margin", "a+b", "generate", "propagate", "lookahead", "sum-of-products"]) {
      expect(isEligibleBlueprintPhrase(p), p).toBe(true);
    }
  });

  it("kmap2 rejects or/and/sop freepass; model still passes", () => {
    const m = missionById("sf.kmap2")!;
    expect(m.blueprint).toBeTruthy();
    expect(scoreBlueprintAnswer("or and sop cover", m.blueprint!).ok).toBe(false);
    expect(scoreBlueprintAnswer("or and not xor hit mux", m.blueprint!).ok).toBe(false);
    expect(blueprintModelPasses(m.blueprint!)).toBe(true);
    const strong = scoreBlueprintAnswer(
      "2-var k-map groups adjacent minterms; largest power-of-two cover simplifies to a+b sum-of-products.",
      m.blueprint!,
    );
    expect(strong.ok).toBe(true);
  });

  it("every path blueprint model still clears minPhrases", () => {
    const paths = CURRICULUM_STAGES.flatMap((s) => s.labPath ?? []);
    const ids = [...CERTIFICATION_CAPSULE_IDS, ...paths];
    const fail: string[] = [];
    for (const id of ids) {
      const m = missionById(id);
      if (!m?.blueprint) continue;
      if (!blueprintModelPasses(m.blueprint)) {
        const ans = modelBlueprintAnswer(m.blueprint);
        const sc = scoreBlueprintAnswer(ans, m.blueprint);
        fail.push(`${id} hits=${sc.hits.length}/${m.blueprint.minPhrases} eligible=${sc.hits.concat(sc.misses).length}`);
      }
    }
    expect(fail, fail.join(" | ")).toEqual([]);
  });
});
