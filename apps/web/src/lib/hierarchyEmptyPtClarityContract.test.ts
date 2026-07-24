import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("hierarchy empty-chip PT clarity + MIT abstraction", () => {
  it("pt-BR inside-chip tip does not double 'portas' awkwardly", () => {
    const pt = t("canvas.tipEmptyInside", "pt-BR");
    expect(pt).toMatch(/Dispositivo Vivo/i);
    expect(pt).toMatch(/caixa-preta|chip/i);
    expect(pt).not.toMatch(/portas e portas/i);
    expect(pt).toMatch(/pinos|portas lógicas|Subir/i);
  });

  it("EN empty tips teach root vs inside + Predict on root", () => {
    expect(t("canvas.tipEmpty", "en")).toMatch(/Living Device/i);
    expect(t("canvas.tipEmpty", "en")).toMatch(/Predict/i);
    expect(t("canvas.tipEmptyInside", "en")).toMatch(/black-box|Inside a chip|Up|Living Device/i);
    expect(t("hierarchy.tipBlurb", "en")).toMatch(/Make Chip|MIT|Living Device/i);
    expect(t("hierarchy.tipBlurb", "pt-BR")).toMatch(/Make Chip|MIT|Dispositivo Vivo/i);
  });
});
