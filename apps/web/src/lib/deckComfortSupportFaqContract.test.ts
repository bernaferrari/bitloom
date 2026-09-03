import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("Deck comfort cross-links Support FAQ", () => {
  it("deck FAQ and settings tip mention mute/motion and Support", () => {
    const deck = supportFaqItems("en").find((x) => x.id === "deck")!;
    expect(deck.a.toLowerCase()).toMatch(/mute|reduce motion|comfort/);
    expect(deck.a).toMatch(/Support FAQ|Settings/i);
    expect(supportFaqItems("pt-BR").find((x) => x.id === "deck")!.a).toMatch(/Deck|Configurações|Testar|teclado/i);
    expect(t("settings.deckTipBlurb", "en")).toMatch(/Support FAQ/i);
    expect(t("settings.deckTipBlurb", "pt-BR")).toMatch(/Suporte/i);
    expect(t("home.delayedTip", "en")).toMatch(/Support FAQ/i);
    expect(t("home.delayedTip", "pt-BR")).toMatch(/Suporte/i);
  });
});
