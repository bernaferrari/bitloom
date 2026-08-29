import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("Deck FAQ self-rescue depth", () => {
  it("names Steam Input, MIT loop, and facilitator-free softlock rescue", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      const row = supportFaqItems(locale).find((x) => x.id === "deck")!;
      expect(row.a.length).toBeGreaterThan(360);
      expect(row.a).toMatch(/Living Device|Dispositivo Vivo/);
      expect(row.a).toMatch(/Steam Input|\[A\]/);
      expect(row.a).toMatch(/Predict|Prever|Test|Testar/);
      expect(row.a).toMatch(/Support FAQ|FAQ de Suporte|softlock/i);
    }
    expect(supportFaqItems("en").find((x) => x.id === "deck")!.a).toMatch(
      /thumb-safe|same digital laws/i,
    );
  });
});
