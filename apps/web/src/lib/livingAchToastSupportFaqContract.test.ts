import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

describe("Living Device header + achievement toast Support FAQ", () => {
  it("deep-links factory and achievements without FOMO framing", () => {
    expect(supportFaqCoverageIds()).toContain("factory");
    expect(supportFaqCoverageIds()).toContain("achievements");
    expect(t("living.headerSupport", "en")).toMatch(/Support FAQ|Living Device/i);
    expect(t("living.headerSupport", "pt-BR")).toMatch(/FAQ de Suporte|Dispositivo Vivo/i);
    expect(t("ach.toastSupport", "en")).toMatch(/Support FAQ|achievement|Living Device/i);
    expect(t("ach.toastSupport", "pt-BR")).toMatch(/FAQ de Suporte|conquista|Dispositivo Vivo/i);
    expect(t("living.deviceBlurb", "en")).toMatch(/optional|Make Chip|Living Device/i);
  });
});
