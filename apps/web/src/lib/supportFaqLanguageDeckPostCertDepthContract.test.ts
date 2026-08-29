import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("language/deck FAQ post-cert path and CPI locale depth", () => {
  it("names single-cycle CPI locale switch and post-cert Logic craft pick", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      for (const id of ["language", "deck"] as const) {
        const row = supportFaqItems(locale).find((x) => x.id === id)!;
        expect(row.a.length, id).toBeGreaterThan(450);
        expect(row.a, id).toMatch(/Living Device|Dispositivo Vivo/);
      }
    }
    expect(supportFaqItems("en").find((x) => x.id === "language")!.a).toMatch(
      /single-cycle CPI|climb-labs|same profile/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "deck")!.a).toMatch(
      /Logic craft|Mission for CPU|thumb-safe/i,
    );
    expect(supportFaqItems("pt-BR").find((x) => x.id === "deck")!.a).toMatch(
      /Ofício lógico|Missão|CPU\/HDL/i,
    );
  });
});
