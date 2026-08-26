import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("stuck toast i18n", () => {
  it("stuck rescue chrome uses t()", () => {
    expect(t("stuck.kicker", "pt-BR")).toMatch(/Travado/);
    expect(t("stuck.restoreSeed", "pt-BR")).toMatch(/Restaurar/);
  });
});
