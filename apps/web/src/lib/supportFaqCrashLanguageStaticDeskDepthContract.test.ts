import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("crash/language FAQ static-desk and beat chrome depth", () => {
  it("names static finale dark desks and Mission/beat locale switch", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      for (const id of ["crash", "language"] as const) {
        const row = supportFaqItems(locale).find((x) => x.id === id)!;
        expect(row.a.length, id).toBeGreaterThan(430);
        expect(row.a, id).toMatch(/Living Device|Dispositivo Vivo/);
      }
    }
    expect(supportFaqItems("en").find((x) => x.id === "crash")!.a).toMatch(
      /static finale|closed-tool|export before hard reset/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "language")!.a).toMatch(
      /Mission\/beat|ofício|same profile/i,
    );
    expect(supportFaqItems("pt-BR").find((x) => x.id === "crash")!.a).toMatch(
      /finais estáticos|ferramenta fechada|exporte antes/i,
    );
  });
});
