import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("crash/deck FAQ core-path and keyboard depth", () => {
  it("names Core lab lamp truth and Esc/R keyboard map on Deck", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      for (const id of ["crash", "deck"] as const) {
        const row = supportFaqItems(locale).find((x) => x.id === id)!;
        expect(row.a.length, id).toBeGreaterThan(400);
        expect(row.a, id).toMatch(/Living Device|Dispositivo Vivo/);
      }
    }
    expect(supportFaqItems("en").find((x) => x.id === "crash")!.a).toMatch(
      /Core lab|export before hard reset/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "deck")!.a).toMatch(
      /Esc|Steam Input|thumb-safe/i,
    );
    expect(supportFaqItems("pt-BR").find((x) => x.id === "crash")!.a).toMatch(
      /Lab central|exporte antes/i,
    );
  });
});
