import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("empty-state chrome i18n", () => {
  it("design/Living Device empties use t()", () => {
    expect(t("empty.noSelection", "pt-BR")).toMatch(/Nada selecionado/);
    expect(t("empty.newBoard", "pt-BR")).toBe("Circuito sem título");
  });
});
