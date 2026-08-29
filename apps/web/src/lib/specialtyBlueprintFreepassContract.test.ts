import { describe, expect, it } from "vitest";
import { blueprintModelPasses, missionById, scoreBlueprintAnswer } from "./missions";

const SPECIALTY = [
  "sf.tri-state",
  "sf.open-drain",
  "sf.static-hazard",
  "sf.static-0-hazard",
  "sf.dynamic-hazard",
  "sf.mealy-moore",
  "sf.noise-fanout",
  "sf.branch-predict",
] as const;

const GLUE =
  "or and not xor hit mux alu cpi sop cover select group simplify float logic control datapath hold set reset toggle gray async hazard forward stall bubble path time next stage";

describe("specialty elective blueprint desks reject oral freepass glue", () => {
  it("each specialty desk has blueprint, rejects glue, model still passes", () => {
    for (const id of SPECIALTY) {
      const m = missionById(id);
      expect(m, id).toBeTruthy();
      expect(m!.scaffold, id).toBe("blueprint");
      expect(m!.blueprint, id).toBeTruthy();
      expect(m!.blueprint!.minPhrases ?? 0, id).toBeGreaterThanOrEqual(3);
      expect(m!.blueprint!.keyPhrases?.length ?? 0, id).toBeGreaterThanOrEqual(3);
      expect(m!.blueprint!.prompt, id).toMatch(
        /Living Device|four-state|hazard|Mealy|predict|pull-up|noise|tri-state|open-drain|CPI|wired/i,
      );
      expect(scoreBlueprintAnswer(GLUE, m!.blueprint!).ok, id).toBe(false);
      expect(scoreBlueprintAnswer("or and not mux", m!.blueprint!).ok, id).toBe(false);
      expect(blueprintModelPasses(m!.blueprint!), id).toBe(true);
    }
    // strong specialty answers still pass
    const tri = missionById("sf.tri-state")!.blueprint!;
    expect(
      scoreBlueprintAnswer(
        "disabled enable floats high-z Z silence; two opposite drivers fight contention as X on the bus",
        tri,
      ).ok,
    ).toBe(true);
    const haz = missionById("sf.static-hazard")!.blueprint!;
    expect(
      scoreBlueprintAnswer(
        "static-1 hazard is a momentary glitch 0 while F stays 1; add consensus cover product term in SOP",
        haz,
      ).ok,
    ).toBe(true);
  });
});
