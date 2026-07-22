import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("product brand i18n honesty", () => {
  it("keeps Circuit Studio brand stable and localizes studio chrome beside it", () => {
    expect(t("home.brand", "en")).toMatch(/Circuit Studio/);
    expect(t("home.brand", "pt-BR")).toMatch(/Circuit Studio/);
    expect(t("app.brand", "pt-BR")).toMatch(/Circuit Studio/);
    // surrounding chrome is localized
    expect(t("chrome.circuitStudio", "pt-BR")).toMatch(/Estúdio de circuitos/i);
    expect(t("tab.quest", "en")).toMatch(/Quest/);
    expect(t("tab.quest", "pt-BR")).toMatch(/Missão|Quest/i);
    expect(t("tab.arch", "pt-BR")).toMatch(/Arq|Arch/i);
  });
});
