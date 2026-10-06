import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("Why panel i18n", () => {
  it("causal why chrome uses t()", () => {
    expect(t("why.title", "pt-BR")).toMatch(/Inspetor de sinais/);
    expect(t("why.empty", "pt-BR")).toMatch(/Selecione uma peça ou sinal/);
    expect(t("why.drivers", "pt-BR")).toMatch(/Fontes deste sinal/);
  });
});
