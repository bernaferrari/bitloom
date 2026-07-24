import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("product brand i18n honesty", () => {
  it("locks Signal Foundry as the sole player-facing brand", () => {
    expect(t("home.brand", "en")).toMatch(/Signal Foundry/);
    expect(t("home.brand", "pt-BR")).toMatch(/Signal Foundry/);
    expect(t("app.brand", "pt-BR")).toBe("Signal Foundry");
    expect(t("chrome.circuitStudio", "en")).toMatch(/Signal Foundry/i);
    expect(t("chrome.circuitStudio", "pt-BR")).toMatch(/Signal Foundry/i);
    expect(t("tab.quest", "en")).toMatch(/Quest/);
    expect(t("tab.quest", "pt-BR")).toMatch(/Missão|Quest/i);
    expect(t("tab.arch", "pt-BR")).toMatch(/Arq|Arch/i);
    expect(t("menu.foldModule", "en")).toBe("Make Chip");
    expect(t("clear.foldModule", "pt-BR")).toBe("Make Chip");
    expect(t("living.demandLabel", "pt-BR")).toMatch(/demanda/i);
    expect(t("home.loopFactory", "en")).toMatch(/Make Chip/);
  });
});
