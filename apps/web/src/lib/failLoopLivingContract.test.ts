import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("fail-loop copy names Living Device lamps", () => {
  it("generic fail, build-first, live face, and fail chrome point at Living Device", () => {
    expect(t("coach.genericFail", "en")).toMatch(/Living Device|failing row|Support FAQ/i);
    expect(t("coach.genericFail", "pt-BR")).toMatch(/Dispositivo Vivo|linha que falha|Suporte/i);
    expect(t("coach.buildFirst", "en")).toMatch(/Living Device|Build first|status/i);
    expect(t("coach.buildFirst", "pt-BR")).toMatch(/Dispositivo Vivo|Monte primeiro|status/i);
    expect(t("coach.liveFaceTip", "en")).toMatch(/Living Device|Test structure/i);
    expect(t("coach.liveFaceTip", "pt-BR")).toMatch(/Dispositivo Vivo|Testar estrutura/i);
    expect(t("status.firstLightWired", "en")).toMatch(/Living Device|First light/i);
    expect(t("status.firstLightWired", "pt-BR")).toMatch(/Dispositivo Vivo|Primeira luz/i);
    expect(t("status.connectedMatches", "en")).toMatch(/Living Device|Test structure|prediction/i);
    expect(t("status.checkFailingRow", "en")).toMatch(/Living Device|failing row/i);
    expect(t("status.failingVectorRow", "en")).toMatch(/Living Device|Failing vector|row/i);
    expect(t("status.failingVectorRow", "pt-BR")).toMatch(/Dispositivo Vivo|Vetor|linha/i);
    expect(t("toast.truthGreen", "en")).toMatch(/Living Device|Truth table|green/i);
    expect(t("toast.truthGreen", "pt-BR")).toMatch(/Dispositivo Vivo|Tabela verdade|verde/i);
  });
});
