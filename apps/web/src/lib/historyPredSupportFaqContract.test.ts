import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

describe("history + Predict coach self-serve Support FAQ", () => {
  it("history deep-links progress; pred coach dispatches testStructure", () => {
    expect(supportFaqCoverageIds()).toContain("progress");
    expect(supportFaqCoverageIds()).toContain("testStructure");
    expect(t("history.supportFaq", "en")).toMatch(/Support FAQ|history|Living Device/i);
    expect(t("history.supportFaq", "pt-BR")).toMatch(/FAQ de Suporte|histórico|Dispositivo Vivo/i);
    expect(t("mission.predSupport", "en")).toMatch(/Support FAQ|Predict|Living Device/i);
    expect(t("mission.predSupport", "pt-BR")).toMatch(/FAQ de Suporte|Prever|Dispositivo Vivo/i);
  });
});
