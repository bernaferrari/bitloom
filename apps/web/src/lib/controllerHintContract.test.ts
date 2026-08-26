import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("controller / Deck hint copy", () => {
  it("mentions A/B/Start mapping for Steam Input in EN and pt-BR", () => {
    expect(t("banner.controllerHint", "en")).toMatch(/A.*B.*Start|Steam Input/i);
    expect(t("banner.deckHint", "en")).toMatch(/A\/B\/Start|Steam Input/i);
    expect(t("banner.deckHint", "en")).toMatch(/Support FAQ/i);
    expect(t("banner.controllerHint", "pt-BR")).toMatch(/Suporte|Controle/i);
    expect(t("banner.deckHint", "pt-BR")).toMatch(/A\/B\/Start|Steam Input|Suporte/i);
  });
});
