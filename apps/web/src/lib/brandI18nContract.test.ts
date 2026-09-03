import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { PLAYER_BRAND, playerBrand } from "./brand";

describe("product brand i18n honesty", () => {
  it("locks Signal Foundry as the sole player-facing brand", () => {
    expect(t("app.brand", "en")).toBe(PLAYER_BRAND.name);
    expect(t("app.brand", "pt-BR")).toBe(playerBrand("pt-BR").name);
    expect(t("home.productSubtitle", "en")).toBe(PLAYER_BRAND.tagline);
    expect(t("home.productSubtitle", "pt-BR")).toBe(playerBrand("pt-BR").tagline);
    expect(t("home.brand", "en")).toContain(PLAYER_BRAND.name);
    expect(t("home.brand", "pt-BR")).toContain(playerBrand("pt-BR").name);
    expect(t("app.brand", "pt-BR")).toBe(playerBrand("pt-BR").name);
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
