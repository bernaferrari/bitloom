import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("MIT/testStructure/language FAQ metastability depth", () => {
  it("names two-flop synchronizers, contamination/clk-to-q, and locale switch", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      for (const id of ["mit", "testStructure", "language"] as const) {
        const row = supportFaqItems(locale).find((x) => x.id === id)!;
        expect(row.a.length, id).toBeGreaterThan(400);
        expect(row.a, id).toMatch(/Living Device|Dispositivo Vivo/);
      }
    }
    const mit = supportFaqItems("en").find((x) => x.id === "mit")!.a;
    expect(mit).toMatch(/Not MIT/i);
    expect(mit).toMatch(/two-flop|synchronizer|metastab/i);
    expect(mit).toMatch(/contamination|clk-to-q|setup\/hold/i);
    expect(supportFaqItems("en").find((x) => x.id === "testStructure")!.a).toMatch(
      /two-flop|metastab/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "language")!.a).toMatch(
      /two-flop|setup\/hold|same profile/i,
    );
    expect(supportFaqItems("pt-BR").find((x) => x.id === "mit")!.a).toMatch(
      /dois flops|metastab|contaminação|clk-to-q/i,
    );
  });
});
