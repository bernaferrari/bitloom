import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("hierarchy/exam/deck/ai FAQ depth", () => {
  it("names stamp guts, delayed exam, Deck MIT loop, and reject-safe AI", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      for (const id of ["hierarchy", "exam", "deck", "ai"] as const) {
        const row = supportFaqItems(locale).find((x) => x.id === id)!;
        expect(row.a.length, id).toBeGreaterThan(370);
        expect(row.a, id).toMatch(/Living Device|Dispositivo Vivo/);
      }
    }
    expect(supportFaqItems("en").find((x) => x.id === "hierarchy")!.a).toMatch(
      /Make Chip|stamp|guts|Test structure/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "exam")!.a).toMatch(
      /Delayed|Predict|backup/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "deck")!.a).toMatch(
      /Steam Input|Edge step|MIT loop/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "ai")!.a).toMatch(
      /Reject|Living Device unchanged|Predict/i,
    );
  });
});
