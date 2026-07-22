import { describe, expect, it } from "vitest";
import { missionCopy } from "./missionCopy";
import { buildPathSynthSnap } from "./pathSynthCoach";
import { localizeCoachFace } from "./coachFaceCopy";

describe("mission goal/blurb PT prose", () => {
  it("full-add / branch-pc / mux / path-synth stay calm", () => {
    const fa = missionCopy("sf.full-add", "pt-BR", {
      title: "t",
      desire: "d",
      goal: "Full-adder: Sum = A⊕B⊕Cin",
      blurb: "b",
    });
    expect(fa.goal.toLowerCase()).toMatch(/somador completo|soma/);
    expect(fa.goal).not.toMatch(/Full-adder|\bSum =/);

    const br = missionCopy("sf.branch-pc", "pt-BR", {
      title: "t",
      desire: "d",
      goal: "NEXT = TAKEN ? TGT : PC4 (control hazard root)",
      blurb: "b",
    });
    expect(br.goal.toLowerCase()).toMatch(/risco de controle/);
    expect(br.goal.toLowerCase()).not.toMatch(/hazard de controle/);

    const mux = missionCopy("sf.mux21", "pt-BR", {
      title: "t",
      desire: "d",
      goal: "g",
      blurb: "Select is the heart of the datapath.",
    });
    expect(mux.blurb.toLowerCase()).toMatch(/caminho de dados|select/);
    expect(mux.blurb.toLowerCase()).not.toMatch(/\bdatapath\b/);

    const ps = buildPathSynthSnap("alu_select", "pt-BR");
    // width reuse blurb lives on other cases - check localize of known string
    expect(
      localizeCoachFace(
        "Reúso de datapath — a largura cresce os barramentos, não o número de histórias de OP.",
        "pt-BR",
      ).toLowerCase(),
    ).toMatch(/caminho de dados/);
    expect(
      localizeCoachFace(
        "Reúso de datapath — a largura cresce os barramentos, não o número de histórias de OP.",
        "pt-BR",
      ).toLowerCase(),
    ).not.toMatch(/\bdatapath\b/);
    void ps;
  });
});
