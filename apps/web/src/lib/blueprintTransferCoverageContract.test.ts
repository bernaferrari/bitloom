import { describe, expect, it } from "vitest";
import { blueprintCopy } from "./blueprintCopy";
import { MISSIONS } from "./missions";

describe("blueprint transfer coverage", () => {
  it("every living/predict/timed mission has Blueprint Desk + pt-BR", () => {
    const need = MISSIONS.filter(
      (m) => m.scaffold === "living" || m.scaffold === "predict" || m.scaffold === "timed",
    );
    expect(need.length).toBeGreaterThan(30);
    const missing: string[] = [];
    const badPt: string[] = [];
    for (const m of need) {
      if (!m.blueprint?.prompt || m.blueprint.prompt.length < 40) missing.push(m.id);
      else if ((m.blueprint.keyPhrases?.length ?? 0) < 3) missing.push(m.id + ":phrases");
      else {
        const pt = blueprintCopy(m.id, "pt-BR", m.blueprint);
        if (pt.prompt === m.blueprint.prompt || pt.prompt.length < 20) badPt.push(m.id);
        if ((pt.hint || "").length < 8) badPt.push(m.id + ":hint");
      }
    }
    expect(missing, missing.join(",")).toEqual([]);
    expect(badPt, badPt.join(",")).toEqual([]);
  });
});
