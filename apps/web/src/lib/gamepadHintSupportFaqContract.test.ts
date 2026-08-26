import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { supportFaqCoverageIds, supportFaqItems } from "./supportFaq";

describe("gamepad/Deck hint bar self-serves Support FAQ", () => {
  it("deep-links deck topic from persistent controller hint", () => {
    expect(supportFaqCoverageIds()).toContain("deck");
    expect(t("banner.gamepadSupport", "en")).toMatch(/Support FAQ|Deck|Living Device/i);
    expect(t("banner.gamepadSupport", "pt-BR")).toMatch(/FAQ de Suporte|Deck|Dispositivo Vivo/i);
    expect(t("banner.deckHint", "en")).toMatch(/Living Device|Support FAQ/i);
    expect(t("banner.controllerHint", "pt-BR")).toMatch(/Dispositivo Vivo|FAQ de Suporte/i);
    const lang = supportFaqItems("en").find((x) => x.id === "language")!;
    expect(lang.a).toMatch(/Deck|sealed chips|progress/i);
  });
});
