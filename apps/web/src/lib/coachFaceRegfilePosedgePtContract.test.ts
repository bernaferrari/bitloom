import { describe, expect, it } from "vitest";
import { localizeCoachFace } from "./coachFaceCopy";
import { coachToastCopy } from "./coachToastCopy";
import { t } from "./i18n";
import { blueprintCopy } from "./blueprintCopy";

describe("coach face regfile/posedge + branch PC toast PT", () => {
  it("ring posedge and regfile labels", () => {
    const ring = localizeCoachFace(
      "Ring: one token circulates on each posedge — seed 100 then walk.",
      "pt-BR",
    );
    expect(ring.toLowerCase()).toMatch(/borda de subida/);
    expect(ring.toLowerCase()).not.toMatch(/\bposedge\b/);
    const rf = localizeCoachFace("4×1-bit regfile", "pt-BR");
    expect(rf.toLowerCase()).toMatch(/banco de regs/);
    expect(rf.toLowerCase()).not.toMatch(/\bregfile\b/);
    const we = localizeCoachFace(
      "RF = storage array + write enable + read mux. SEL picks the slot for Q and for writes.",
      "pt-BR",
    );
    expect(we.toLowerCase()).toMatch(/habilitação de escrita|armazenamento/);
    expect(we.toLowerCase()).not.toMatch(/write-enable|\bstorage\b/);
    const din = localizeCoachFace("Din carregado na posedge", "pt-BR");
    // identity PT key may already be localized
    expect(din.toLowerCase()).toMatch(/borda de subida|posedge/);
    if (din.toLowerCase().includes("carregado")) {
      expect(din.toLowerCase()).toMatch(/borda de subida/);
      expect(din.toLowerCase()).not.toMatch(/\bposedge\b/);
    }
  });

  it("branch PC toast + ALU select blueprint + coach.branchPc", () => {
    expect(coachToastCopy("Branch PC — place MUX2: NEXT = TAKEN ? TGT : PC4", "pt-BR")).toMatch(
      /Próx\.-PC|Prox\.-PC/i,
    );
    expect(coachToastCopy("Branch PC — place MUX2: NEXT = TAKEN ? TGT : PC4", "pt-BR")).not.toMatch(
      /^Branch PC/i,
    );
    expect(t("coach.branchPc", "pt-BR")).toMatch(/tomado/i);
    const bp = blueprintCopy("sf.path-synth", "pt-BR", {
      prompt: "How does mux implement ALU op select?",
      hint: "x",
    });
    expect(bp.prompt.toLowerCase()).toMatch(/seleção de operação|operação da alu/);
    expect(bp.prompt.toLowerCase()).not.toMatch(/select de op/);
  });
});
