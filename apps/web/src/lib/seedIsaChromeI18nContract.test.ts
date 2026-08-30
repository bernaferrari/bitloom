import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("seed + ISA chrome phrasing stays calm in pt-BR", () => {
  it("avoids awkward Living Device-on-Living Device seed and bare ISA/arch", () => {
    expect(t("coach.applyLabSeed", "pt-BR")).toMatch(/placa inicial/i);
    expect(t("coach.applyLabSeed", "pt-BR")).not.toMatch(
      /Dispositivo Vivo inicial do lab na Dispositivo Vivo/i,
    );
    expect(t("stuck.restoreSeed", "pt-BR")).toMatch(/placa inicial/i);
    expect(t("stuck.restoreSeed", "pt-BR")).not.toMatch(/\bseed\b/i);
    expect(t("status.seedRestored", "pt-BR")).toMatch(/Placa inicial/i);
    expect(t("status.seedApplied", "pt-BR")).toMatch(/Placa inicial/i);
    expect(t("status.seedApplied", "pt-BR")).not.toMatch(/aplicada na Dispositivo Vivo/i);
    expect(t("path.pickerTip", "pt-BR")).toMatch(/arquitetura/i);
    expect(t("path.pickerTip", "pt-BR")).not.toMatch(/ISA\/arch/);
    expect(t("coach.transferIff", "pt-BR")).toMatch(/VALID|READY/);
    expect(t("coach.pipeline", "pt-BR")).toMatch(/load-use|dependência/i);
    expect(t("code.tip", "pt-BR")).toMatch(/da Missão|em Missão/i);
    expect(t("code.tip", "pt-BR")).not.toMatch(/do Missão/);
    expect(t("coach.applyLabSeed", "en")).toMatch(/seed|Living Device/i);
  });
});
