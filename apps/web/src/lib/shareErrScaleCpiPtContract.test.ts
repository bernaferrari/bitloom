import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { scaleRungCopy } from "./scaleCopy";

describe("share err/place + scale CPI gloss PT", () => {
  it("localizes import error tag and scale efficiency loanwords", () => {
    expect(t("share.errTag", "pt-BR")).toMatch(/ERRO|erro/i);
    expect(t("share.errTag", "pt-BR")).not.toBe("ERR");
    expect(t("share.placeCount", "pt-BR")).toMatch(/coloc/i);
    expect(t("share.placeCount", "pt-BR")).toContain("{n}");
    expect(t("share.classExact", "pt-BR")).toMatch(/exato/i);
    const core = scaleRungCopy("core", "pt-BR", {
      title: "Core",
      fantasy: "x",
      efficiencyLabel: "CPI · hazards · IPC proxy",
    });
    expect(core.efficiencyLabel.toLowerCase()).toMatch(/cpi|ipc|instru/);
    const machine = scaleRungCopy("machine", "pt-BR", {
      title: "Machine",
      fantasy: "x",
      efficiencyLabel: "Miss · interconnect",
    });
    expect(machine.efficiencyLabel).toMatch(/Miss \(falha de cache\)|falha de cache/);
    expect(core.efficiencyLabel).toMatch(/instruções\/ciclo|instrucoes\/ciclo|CPI/);
  });
});
