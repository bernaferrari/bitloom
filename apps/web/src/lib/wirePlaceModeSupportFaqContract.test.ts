import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

describe("wire/place mode banners self-serve Support FAQ softlock", () => {
  it("pointer-events chip deep-links Support FAQ on Living Device chrome", () => {
    expect(supportFaqCoverageIds()).toContain("softlock");

    expect(t("chrome.wireModeSupport", "en")).toMatch(/Support FAQ|Living Device|pin/i);
    expect(t("chrome.wireModeSupport", "pt-BR")).toMatch(/FAQ de Suporte|Dispositivo Vivo|pino/i);
    expect(t("chrome.placeModeSupport", "en")).toMatch(/Support FAQ|Living Device|place/i);
    expect(t("chrome.placeModeSupport", "pt-BR")).toMatch(
      /FAQ de Suporte|Dispositivo Vivo|colocar/i,
    );
  });
});
