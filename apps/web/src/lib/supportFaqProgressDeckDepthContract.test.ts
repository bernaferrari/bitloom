import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("progress + Deck FAQ depth", () => {
  it("names profile isolation, restore seed, and Steam Input mapping", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      const progress = supportFaqItems(locale).find((x) => x.id === "progress")!;
      const deck = supportFaqItems(locale).find((x) => x.id === "deck")!;
      expect(progress.a.length).toBeGreaterThan(320);
      expect(deck.a.length).toBeGreaterThan(320);
      expect(progress.a + deck.a).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(supportFaqItems("en").find((x) => x.id === "progress")!.a).toMatch(
      /private window|Restore seed|backup/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "deck")!.a).toMatch(
      /Steam Input|A=Test|controller hint/i,
    );
    expect(supportFaqItems("pt-BR").find((x) => x.id === "progress")!.a).toMatch(
      /Dispositivo Vivo inicial|anônima|backup/i,
    );
    expect(supportFaqItems("pt-BR").find((x) => x.id === "deck")!.a).toMatch(
      /Steam Input|Testar|trava/i,
    );
  });
});
