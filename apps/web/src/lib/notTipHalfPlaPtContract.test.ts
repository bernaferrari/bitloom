import { describe, expect, it } from "vitest";
import { notTipForMission } from "./notTip";
import { blueprintCopy } from "./blueprintCopy";
import { localizeCoachFace } from "./coachFaceCopy";

describe("notTip half-adder + PLA plane PT", () => {
  it("full-add tip avoids bare half loanword", () => {
    const tip = notTipForMission("sf.full-add", "pt-BR")!;
    const blob = `${tip.place} ${tip.goal} ${tip.truth} ${tip.blurb}`.toLowerCase();
    expect(blob).not.toMatch(/\bhalf\b|half-adder|half-adders/);
    expect(blob).toMatch(/meio-somador|meio\/completo|somador|carry|or/);
  });

  it("pla-sop blueprint uses plano AND/OR", () => {
    const bp = blueprintCopy("sf.pla-sop", "pt-BR", {
      prompt: "Majority in SOP",
      hint: "Three products; AND plane + OR plane.",
    });
    expect(bp.hint?.toLowerCase() ?? bp.prompt.toLowerCase()).toMatch(
      /plano and|plano or|produtos/,
    );
    expect((bp.hint ?? "") + bp.prompt).not.toMatch(/AND plane \+ OR plane/);
    expect(
      localizeCoachFace("Y = A⊕B · Cout = A∧B (half-add lane)", "pt-BR").toLowerCase(),
    ).toMatch(/meio-somador/);
    expect(
      localizeCoachFace("Y = A⊕B · Cout = A∧B (half-add lane)", "pt-BR").toLowerCase(),
    ).not.toMatch(/half-add/);
  });
});
