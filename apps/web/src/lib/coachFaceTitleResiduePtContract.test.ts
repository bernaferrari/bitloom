import { describe, expect, it } from "vitest";
import { localizeCoachFace } from "./coachFaceCopy";
import { coachToastCopy } from "./coachToastCopy";
import { missionCheckMessageCopy } from "./missionCheckCopy";

describe("coachFace title residue + SR/INPUT PT", () => {
  it("timing/OP title chips are PT", () => {
    expect(localizeCoachFace("OP is mux select / control", "pt-BR")).toMatch(
      /select|controle|mux/i,
    );
    expect(localizeCoachFace("OP is mux select / control", "pt-BR")).not.toMatch(/^OP is /);
    expect(localizeCoachFace("Setup is pre-edge stability", "pt-BR")).toMatch(
      /pré-borda|estabilidade/i,
    );
    expect(localizeCoachFace("Hold is post-edge stability", "pt-BR")).toMatch(
      /pós-borda|estabilidade/i,
    );
    expect(localizeCoachFace("Period helps setup, not hold", "pt-BR")).toMatch(
      /período|setup|hold/i,
    );
    expect(localizeCoachFace("Period helps setup, not hold", "pt-BR")).not.toMatch(/^Period helps/);
    expect(localizeCoachFace("Two-flop sync", "pt-BR")).toMatch(/dois flop|sincron/i);
    expect(localizeCoachFace("Write-enable bit", "pt-BR")).toMatch(/habilita/i);
    expect(localizeCoachFace("Half adder", "pt-BR")).toMatch(/meio-somador|meia-soma/i);
  });

  it("SR spark toast + INPUT/OUTPUT sheet probe", () => {
    const sr = coachToastCopy(
      "SR spark — place two NORs cross-coupled (S/R in, Q/Qb out)",
      "pt-BR",
    );
    expect(sr.toLowerCase()).toMatch(/faísca sr|sr spark/);
    expect(sr.toLowerCase()).toMatch(/entrada|saída/);
    expect(sr).not.toMatch(/S\/R in/);
    const sheet = missionCheckMessageCopy(
      "Need labeled INPUT A and OUTPUT/LED Y for sheet probe",
      "pt-BR",
    );
    expect(sheet.toLowerCase()).toMatch(/entrada|saída/);
    expect(sheet).not.toMatch(/\bINPUT\b/);
    expect(sheet).not.toMatch(/\bOUTPUT\b/);
  });
});
