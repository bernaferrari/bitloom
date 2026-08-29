import { describe, expect, it } from "vitest";
import { blueprintCopy } from "./blueprintCopy";
import { localizeCoachFace } from "./coachFaceCopy";
import { notTipForMission } from "./notTip";

describe("majority / half-adder blueprint PT", () => {
  it("full-add and pla-sop prompts use maioria/meio-somador", () => {
    const fa = blueprintCopy("sf.full-add", "pt-BR", {
      prompt:
        "Full-adder: Sum=A⊕B⊕Cin, Cout=majority(A,B,Cin). Why two XORs and how Cout ties half-adder carries.",
      hint: "x",
    });
    expect(fa.prompt.toLowerCase()).toMatch(/maioria|soma/);
    expect(fa.prompt.toLowerCase()).toMatch(/meio-somador|somador/);
    expect(fa.prompt.toLowerCase()).not.toMatch(/\bmajority\b/);
    expect(fa.prompt.toLowerCase()).not.toMatch(/\bhalf-adder\b/);

    const pla = blueprintCopy("sf.pla-sop", "pt-BR", {
      prompt: "Majority in SOP: Y=AB+AC+BC. Why PLA fits?",
      hint: "x",
    });
    expect(pla.prompt.toLowerCase()).toMatch(/maioria/);
    expect(pla.prompt.toLowerCase()).not.toMatch(/^majority /);

    expect(
      localizeCoachFace("S=A XOR B XOR Cin · Cout=majority(A,B,Cin)", "pt-BR").toLowerCase(),
    ).toMatch(/maioria/);
    expect(
      localizeCoachFace("S=A XOR B XOR Cin · Cout=majority(A,B,Cin)", "pt-BR").toLowerCase(),
    ).not.toMatch(/\bmajority\b/);
  });

  it("cpi notTip prefers desempenho over bare Performance", () => {
    const tip = notTipForMission("sf.cpi-reflect", "pt-BR");
    if (tip?.blurb) {
      expect(tip.blurb.toLowerCase()).toMatch(/desempenho|espera|cpi|aritm/);
      expect(tip.blurb).not.toMatch(/^Performance /);
    }
  });
});
