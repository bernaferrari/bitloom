import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("chrome studio label i18n", () => {
  it("localizes Circuit studio and clear-diff chrome", () => {
    expect(t("chrome.circuitStudio", "en")).toMatch(/Circuit studio/i);
    expect(t("chrome.circuitStudio", "pt-BR")).toMatch(/Estúdio de circuitos/i);
    expect(t("chrome.circuitStudio", "pt-BR")).not.toMatch(/^Circuit studio$/i);
    expect(t("chrome.clearDiff", "pt-BR")).toMatch(/Limpar/i);
    expect(t("chrome.clearDiff", "pt-BR")).not.toMatch(/\bdiff\b/i);
    expect(t("settings.cleanMode", "pt-BR")).toMatch(/limpo|screenshot|captura/i);
    expect(t("settings.perfMode", "pt-BR")).toMatch(/desempenho/i);
  });
});
