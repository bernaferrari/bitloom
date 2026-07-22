import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("chrome studio label i18n", () => {
  it("locks Signal Foundry chrome and localizes clear-diff controls", () => {
    expect(t("chrome.circuitStudio", "en")).toMatch(/Signal Foundry/i);
    expect(t("chrome.circuitStudio", "pt-BR")).toMatch(/Signal Foundry/i);
    expect(t("chrome.clearDiff", "pt-BR")).toMatch(/Limpar/i);
    expect(t("chrome.clearDiff", "pt-BR")).not.toMatch(/\bdiff\b/i);
    expect(t("settings.cleanMode", "pt-BR")).toMatch(/limpo|screenshot|captura/i);
    expect(t("settings.perfMode", "pt-BR")).toMatch(/desempenho/i);
  });
});
