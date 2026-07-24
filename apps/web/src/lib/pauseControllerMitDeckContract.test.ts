import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("pause + controller chrome for MIT Deck strangers", () => {
  it("pause body names Predict→Test and Support FAQ", () => {
    expect(t("pause.body", "en")).toMatch(/Predict|Test|Living Device/i);
    expect(t("pause.body", "en")).toMatch(/Support FAQ|keymap/i);
    expect(t("pause.body", "pt-BR")).toMatch(/Prever|Testar|Dispositivo Vivo/i);
    expect(t("pause.body", "pt-BR")).toMatch(/Suporte|mapa/i);
  });

  it("controller hint keeps A/B/Start + Support FAQ Deck", () => {
    const en = t("banner.controllerHint", "en");
    const pt = t("banner.controllerHint", "pt-BR");
    expect(en).toMatch(/A.*Test|Test/);
    expect(en).toMatch(/B.*Undo|Undo/);
    expect(en).toMatch(/Start/);
    expect(en).toMatch(/Support FAQ|Deck/i);
    expect(pt).toMatch(/A.*Testar|Testar/);
    expect(pt).toMatch(/B.*Desfazer|Desfazer/);
    expect(pt).toMatch(/Start/);
    expect(pt).toMatch(/Suporte|Deck/i);
    expect(en).not.toBe(pt);
  });

  it("clean mode still proves circuit via Living Device lamps", () => {
    expect(t("settings.cleanMode", "en")).toMatch(/Living Device|lamps|prove/i);
    expect(t("settings.cleanMode", "pt-BR")).toMatch(/Dispositivo Vivo|lâmpadas|provam/i);
  });
});
