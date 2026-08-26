import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("design props + code view i18n", () => {
  it("live signals and props labels use t(); CodeView lines localized", () => {
    expect(t("design.liveSignals", "en")).not.toBe("design.liveSignals");
    expect(t("design.liveSignals", "pt-BR")).toMatch(/Sinais/);
    expect(t("code.lines", "pt-BR").replace("{n}", "3")).toMatch(/3 linhas/);
  });
});
