import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("deck/achievements/language FAQ depth for Steam strangers", () => {
  it("names Steam Input, grey mastery, and locale-safe switch", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      const items = supportFaqItems(locale);
      const deck = items.find((x) => x.id === "deck")!;
      const ach = items.find((x) => x.id === "achievements")!;
      const lang = items.find((x) => x.id === "language")!;
      expect(deck.a.length).toBeGreaterThan(240);
      expect(ach.a.length).toBeGreaterThan(230);
      expect(lang.a.length).toBeGreaterThan(230);
      expect(deck.a + ach.a + lang.a).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(supportFaqItems("en").find((x) => x.id === "deck")!.a).toMatch(/Steam Input|A=Test/i);
    expect(supportFaqItems("en").find((x) => x.id === "achievements")!.a).toMatch(
      /Grey|mastery|backup/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "language")!.a).toMatch(
      /AI\/Logisim|sealed chips/i,
    );
    expect(supportFaqItems("pt-BR").find((x) => x.id === "deck")!.a).toMatch(/Steam Input|Testar/i);
  });
});
