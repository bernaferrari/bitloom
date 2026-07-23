import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("lens + coach action labels avoid raw EN loanwords in pt-BR", () => {
  it("localizes power lens and common coach actions", () => {
    expect(t("lens.power.legend", "pt-BR")).toMatch(/redes quentes|comuta/i);
    expect(t("lens.power.legend", "pt-BR")).not.toMatch(/\bnets\b/i);
    expect(t("status.edgeTickBtn", "pt-BR")).toMatch(/Pulso/);
    expect(t("coach.reset", "pt-BR")).toMatch(/Reiniciar/i);
    expect(t("coach.reset", "pt-BR")).not.toBe("Reset");
    expect(t("coach.fire", "pt-BR")).toMatch(/DISPARAR/i);
    expect(t("coach.fire", "en")).toMatch(/FIRE/i);
  });
});
