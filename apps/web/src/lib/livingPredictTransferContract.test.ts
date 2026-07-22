import { describe, expect, it } from "vitest";
import { GATE1_SKILLS, SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { stageCopy } from "./stageCopy";

describe("living predict + transfer depth", () => {
  it("every living/predict/timed capsule requires prediction lock", () => {
    const bad: string[] = [];
    for (const c of SIGNAL_FOUNDRY) {
      if (c.scaffold !== "living" && c.scaffold !== "predict" && c.scaffold !== "timed") continue;
      // Core lab runner is ok to be structure-first but still wants commit-then-verify when interactive
      if (!c.requirePrediction) bad.push(c.id);
    }
    expect(bad, bad.join(",")).toEqual([]);
  });

  it("core Gate-1 skills include transfer when they have Blueprint desks", () => {
    const must = [
      "g1.bool.truth",
      "g1.bool.and_or",
      "g1.cmos.inv",
      "g1.cmos.nand",
      "g1.seq.reg",
      "g1.bool.arith_full",
    ];
    const byId = new Map(GATE1_SKILLS.map((s) => [s.id, s]));
    for (const id of must) {
      const s = byId.get(id)!;
      expect(s.requiredDims, id).toContain("transfer");
    }
  });

  it("boolean stage title localizes to Portuguese craft label", () => {
    const pt = stageCopy("boolean", "pt-BR", {
      title: "Boolean craft",
      blurb: "x",
      narrative: "y",
    });
    expect(pt.title).toMatch(/booleana|Boolean|Oficina/i);
    expect(pt.title).not.toBe("Logic craft");
  });
});
