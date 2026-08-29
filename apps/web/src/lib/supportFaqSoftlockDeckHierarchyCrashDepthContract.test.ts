import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("softlock/deck/hierarchy/crash FAQ depth", () => {
  it("names rescue-before-rage, Deck chrome, seal-once, and export-before-reset", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      for (const id of ["softlock", "deck", "hierarchy", "crash"] as const) {
        const row = supportFaqItems(locale).find((x) => x.id === id)!;
        expect(row.a.length, id).toBeGreaterThan(400);
        expect(row.a, id).toMatch(/Living Device|Dispositivo Vivo/);
      }
    }
    expect(supportFaqItems("en").find((x) => x.id === "softlock")!.a).toMatch(
      /rescue before rage|stuck kicker|Restore seed/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "deck")!.a).toMatch(
      /layout chrome|different curriculum|Steam Input/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "hierarchy")!.a).toMatch(
      /seal once|stamp width/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "crash")!.a).toMatch(
      /export before hard reset|oscillation/i,
    );
  });
});
