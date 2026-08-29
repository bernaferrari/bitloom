import { describe, expect, it } from "vitest";
import { localizeCoachFace } from "./coachFaceCopy";

describe("coach face load-MEM + shared lanes pt-BR", () => {
  it("translates remaining English identity faces used in pipe/ALU coaches", () => {
    expect(localizeCoachFace("Load result arrives in MEM", "pt-BR")).toMatch(/resultado|load|MEM/i);
    expect(localizeCoachFace("Load result arrives in MEM", "pt-BR")).not.toBe(
      "Load result arrives in MEM",
    );
    expect(localizeCoachFace("A,B shared across lanes", "pt-BR")).toMatch(/compartilh|faixa/i);
    expect(localizeCoachFace("A,B shared across lanes", "pt-BR")).not.toBe(
      "A,B shared across lanes",
    );
    // EN path unchanged
    expect(localizeCoachFace("Load result arrives in MEM", "en")).toBe(
      "Load result arrives in MEM",
    );
    expect(localizeCoachFace("A,B shared across lanes", "en")).toBe("A,B shared across lanes");
    expect(localizeCoachFace("OP is mux select / control", "pt-BR")).toMatch(
      /mux|select|controle/i,
    );
    expect(localizeCoachFace("Y is one selected function", "pt-BR")).toMatch(
      /função|funcao|selecion/i,
    );
    expect(localizeCoachFace("Use needs it in EX earlier", "pt-BR")).toMatch(/EX|precisa/i);
    // idempotent if already PT
    expect(localizeCoachFace("Resultado do load chega em MEM", "pt-BR")).toMatch(
      /resultado|load|MEM/i,
    );
  });
});
