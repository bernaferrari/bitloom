import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("home hero names Living Device factory loop", () => {
  it("hero lines and factory loop point strangers at Living Device + Make Chip", () => {
    expect(t("home.hero1", "en")).toMatch(/Living Device|signals/i);
    expect(t("home.hero1", "pt-BR")).toMatch(/Dispositivo Vivo|sinais/i);
    expect(t("home.hero2", "en")).toMatch(/Make Chip|demand|stamp/i);
    expect(t("home.hero2", "pt-BR")).toMatch(/Make Chip|demanda|carimb/i);
    expect(t("home.hero3", "en")).toMatch(/lamp|computer/i);
    expect(t("home.hero3", "pt-BR")).toMatch(/lâmpad|computador/i);
    expect(t("home.loopFactory", "en")).toMatch(/Living Device|Make Chip|stamp/i);
    expect(t("home.loopFactory", "pt-BR")).toMatch(/Dispositivo Vivo|Make Chip|carimb/i);
    expect(t("home.loopTipGoal", "en")).toMatch(/Build.+observe.+demand.+redesign.+Make Chip.+scale/i);
    expect(t("home.loopTipGoal", "pt-BR")).toMatch(/Montar.+observar.+demanda.+redesenhar.+Make Chip.+escalar/i);
    expect(t("home.loopTipBlurb", "en")).toMatch(/Living Device|Support FAQ/i);
  });
});
