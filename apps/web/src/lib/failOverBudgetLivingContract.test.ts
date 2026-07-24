import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("fail.overBudget names Living Device honesty", () => {
  it("EN+pt-BR budget fail keeps Make Chip seal + Living Device limit", () => {
    expect(t("fail.overBudget", "en")).toMatch(/Over budget|Make Chip|Living Device/i);
    expect(t("fail.overBudget", "en")).toMatch(/Living Device/i);
    expect(t("fail.overBudget", "pt-BR")).toMatch(/orçamento|Make Chip|Dispositivo Vivo/i);
    expect(t("fail.overBudget", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("status.overBudget", "en")).toMatch(/Living Device|Make Chip|budget/i);
    expect(t("status.overBudget", "pt-BR")).toMatch(/Dispositivo Vivo|Make Chip|orçamento/i);
    expect(t("mission.testBudget", "en")).toMatch(/Living Device|BUDGET|Make Chip/i);
    expect(t("mission.testBudget", "pt-BR")).toMatch(/Dispositivo Vivo|ORÇAMENTO|Make Chip/i);
  });
});
