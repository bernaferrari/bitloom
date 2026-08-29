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
    for (const p of [
      "k-map",
      "noise margin",
      "a+b",
      "generate",
      "propagate",
      "lookahead",
      "sum-of-products",
    ]) {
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

  it("path hazard/CPI desks reject glue-word soup", () => {
    const glue =
      "or and not xor hit mux alu cpi sop cover select group simplify float logic control datapath hold set reset toggle gray async hazard forward stall bubble path time next stage";
    for (const id of [
      "sf.or-cover",
      "sf.forward-mux",
      "sf.load-use-stall",
      "sf.pipe-hazard",
      "sf.cpi-reflect",
      "sf.path-synth",
    ] as const) {
      const m = missionById(id)!;
      expect(scoreBlueprintAnswer(glue, m.blueprint!).ok, id).toBe(false);
      expect(blueprintModelPasses(m.blueprint!), id).toBe(true);
    }
  });

  it("state/memory/cache oral desks reject generic register soup", () => {
    const glue =
      "one hot two flop tag hit write enable select bit sum path carry next state edge detect shift register program counter writeback memory control data hazard forward stall bubble setup hold gray code async metastability";
    for (const id of [
      "sf.fsm-door",
      "sf.fsm-toggle",
      "sf.rv32i-sum",
      "sf.meta-sync",
      "sf.mem-bit",
      "sf.regfile2",
      "sf.cache-hit",
    ] as const) {
      const m = missionById(id)!;
      expect(scoreBlueprintAnswer(glue, m.blueprint!).ok, id).toBe(false);
      expect(blueprintModelPasses(m.blueprint!), id).toBe(true);
    }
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
        fail.push(
          `${id} hits=${sc.hits.length}/${m.blueprint.minPhrases} eligible=${sc.hits.concat(sc.misses).length}`,
        );
      }
    }
    expect(fail, fail.join(" | ")).toEqual([]);
  });
});
