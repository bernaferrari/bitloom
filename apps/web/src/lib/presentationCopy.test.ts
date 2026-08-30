import { describe, expect, it } from "vitest";
import { taskCopy, teachingCopy } from "./presentationCopy";

describe("presentationCopy", () => {
  it("turns duplicated evidence prose into one concise task sentence", () => {
    expect(taskCopy("Law: PASS means lamps match. PASS · board lamps match.")).toBe(
      "PASS · the board lamps match.",
    );
    expect(taskCopy("Lei: PASS significa lâmpadas iguais. PASS · lâmpadas do placa iguais.")).toBe(
      "PASS · lâmpadas da placa iguais.",
    );
  });

  it("keeps teaching substance while removing internal labels and repeated branding", () => {
    expect(teachingCopy("Law: Y = NOT A on board.")).toBe("Y = NOT A on the board.");
    expect(teachingCopy("Lei: Y = NOT A no placa.")).toBe("Y = NOT A na placa.");
    expect(teachingCopy("Keep the same model. Law: Y still follows NOT A.")).toBe(
      "Keep the same model. Y still follows NOT A.",
    );
  });

  it("uses concise help language and removes product-only suffixes", () => {
    expect(taskCopy("Open Support FAQ · board")).toBe("Open Help");
    expect(taskCopy("Abrir FAQ de Suporte · placa")).toBe("Abrir Ajuda");
  });
});
