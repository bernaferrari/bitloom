import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("hierarchy/deck FAQ ownership and stay-on-clear depth", () => {
  it("names ownership frontier and stay-on-Living Device after clear", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      for (const id of ["hierarchy", "deck"] as const) {
        const row = supportFaqItems(locale).find((x) => x.id === id)!;
        expect(row.a.length, id).toBeGreaterThan(430);
        expect(row.a, id).toMatch(/Living Device|Dispositivo Vivo/);
      }
    }
    expect(supportFaqItems("en").find((x) => x.id === "hierarchy")!.a).toMatch(
      /Ownership frontier|seal once|stamp width/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "deck")!.a).toMatch(
      /Stay on Living Device|Steam Input|thumb-safe/i,
    );
    expect(supportFaqItems("pt-BR").find((x) => x.id === "hierarchy")!.a).toMatch(
      /fronteira de posse|sele uma vez/i,
    );
    expect(supportFaqItems("pt-BR").find((x) => x.id === "deck")!.a).toMatch(
      /Ficar na Dispositivo Vivo|Steam Input/i,
    );
  });
});
