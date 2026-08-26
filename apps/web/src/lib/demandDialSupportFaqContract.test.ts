import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

describe("Demand Dial Living Device panel self-serves Support FAQ progress", () => {
  it("keeps ease/raise and deep-links progress FAQ", () => {
    expect(supportFaqCoverageIds()).toContain("progress");
    expect(t("living.demandSupport", "en")).toMatch(/Support FAQ|Demand Dial|Living Device/i);
    expect(t("living.demandSupport", "pt-BR")).toMatch(/FAQ de Suporte|demanda|Dispositivo Vivo/i);
  });
});
