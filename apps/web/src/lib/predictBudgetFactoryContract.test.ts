import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("predict lock + budget fail factory orientation", () => {
  it("lock prediction watches Living Device; budget points at Make Chip trim", () => {
    expect(t("mission.lockPredict", "en")).toMatch(/Living Device|Lock prediction/i);
    expect(t("mission.lockPredict", "pt-BR")).toMatch(/Dispositivo Vivo|Travar|previsão/i);
    expect(t("mission.testBudget", "en")).toMatch(/BUDGET|Make Chip/i);
    expect(t("mission.testBudget", "pt-BR")).toMatch(/ORÇAMENTO|Make Chip/i);
    expect(t("fail.overBudget", "en")).toMatch(/budget|chip|gates/i);
    expect(t("fail.overBudget", "pt-BR")).toMatch(/orçamento|chip|portas/i);
    expect(t("coach.budgetBroke", "en")).toMatch(/Make Chip|Budget|gates/i);
    expect(t("mission.predictHelp", "en")).toMatch(/Living Device|commit-then-verify/i);
  });
});
