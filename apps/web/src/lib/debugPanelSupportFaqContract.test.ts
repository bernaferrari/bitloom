import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

describe("Debugger signal inspection help", () => {
  it("explains the next action, distinguishes X/Z, and links to testStructure help", () => {
    expect(supportFaqCoverageIds()).toContain("testStructure");
    expect(t("debug.tip", "en")).toMatch(/Select a signal.*drivers.*value/i);
    expect(t("debug.tip", "pt-BR")).toMatch(/Selecione um sinal.*fontes.*valor/i);
    expect(t("why.statXTip", "en")).toMatch(/X:.*unknown/i);
    expect(t("why.statZTip", "en")).toMatch(/Z:.*no active driver/i);
    expect(t("why.statXTip", "pt-BR")).toMatch(/X:.*desconhecido/i);
    expect(t("why.statZTip", "pt-BR")).toMatch(/Z:.*nenhuma fonte ativa/i);
    expect(t("debug.supportFaq", "en")).toMatch(/Debugging help/i);
    expect(t("debug.supportFaq", "pt-BR")).toMatch(/Ajuda com a depuração/i);
  });
});
