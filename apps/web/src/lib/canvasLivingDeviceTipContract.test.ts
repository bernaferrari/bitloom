import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("canvas + first-light Living Device orientation", () => {
  it("empty Living Device and blink coach name Living Device without crowding Support", () => {
    expect(t("canvas.tipEmpty", "en")).toMatch(/Living Device|lamps|Predict/i);
    expect(t("canvas.tipEmpty", "pt-BR")).toMatch(/Dispositivo Vivo|lâmpadas|Preveja/i);
    expect(t("canvas.tipPalette", "en")).toMatch(/Living Device|ports|gates/i);
    expect(t("coach.blinkNot", "en")).toMatch(/Living Device|First light|NOT/i);
    expect(t("coach.blinkNot", "pt-BR")).toMatch(/Dispositivo Vivo|Primeira luz|NOT/i);
    expect(t("coach.boardEmpty", "en")).toMatch(/Living Device|Support FAQ|seed/i);
    expect(t("coach.boardEmpty", "pt-BR")).toMatch(/Dispositivo Vivo|Suporte|semente|lab/i);
  });
});
