import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("crash/language/ai/achievements FAQ depth", () => {
  it("keeps recovery and locale honesty concrete on Living Device", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      for (const id of ["crash", "language", "ai", "achievements"] as const) {
        const row = supportFaqItems(locale).find((x) => x.id === id)!;
        expect(row.a.length, id).toBeGreaterThan(300);
        expect(row.a, id).toMatch(/Living Device|Dispositivo Vivo/);
      }
    }
    expect(supportFaqItems("en").find((x) => x.id === "crash")!.a).toMatch(
      /backup|Restore seed|Mission/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "ai")!.a).toMatch(
      /typed tools|Predict|Accept/i,
    );
    expect(supportFaqItems("pt-BR").find((x) => x.id === "ai")!.a).toMatch(
      /rígido|proposta isolada|Prever/i,
    );
    expect(supportFaqItems("pt-BR").find((x) => x.id === "language")!.a).toMatch(
      /chips selados|FAQ de Suporte/i,
    );
  });
});
