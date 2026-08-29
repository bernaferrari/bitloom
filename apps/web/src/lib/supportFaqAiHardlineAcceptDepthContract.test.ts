import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("AI FAQ hardline off and accept-on-lamps depth", () => {
  it("names typed tools, reject unchanged, hardline/exam off, sealed law", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      const row = supportFaqItems(locale).find((x) => x.id === "ai")!;
      expect(row.a.length).toBeGreaterThan(450);
      expect(row.a).toMatch(/Living Device|Dispositivo Vivo/);
    }
    const en = supportFaqItems("en").find((x) => x.id === "ai")!.a;
    expect(en).toMatch(/AI drafts|sealed law/i);
    expect(en).toMatch(/Reject keeps Living Device unchanged|agent proposes/i);
    expect(en).toMatch(/typed tools|Predict|Accept/i);
    expect(en).toMatch(/hardline|exam/i);
    expect(en).toMatch(/accept on lamps/i);
    const pt = supportFaqItems("pt-BR").find((x) => x.id === "ai")!.a;
    expect(pt).toMatch(/Rejeitar mantém|inalterado|aceita nas lâmpadas/i);
    expect(pt).toMatch(/rígido|proposta isolada|Prever/i);
  });
});
