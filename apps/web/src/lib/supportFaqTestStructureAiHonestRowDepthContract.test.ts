import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("testStructure/ai FAQ honest-row and accept-on-lamps depth", () => {
  it("names one honest row four-state and reject keeps fabric unchanged", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      for (const id of ["testStructure", "ai"] as const) {
        const row = supportFaqItems(locale).find((x) => x.id === id)!;
        expect(row.a.length, id).toBeGreaterThan(400);
        expect(row.a, id).toMatch(/Living Device|Dispositivo Vivo/);
      }
    }
    expect(supportFaqItems("en").find((x) => x.id === "testStructure")!.a).toMatch(
      /one honest row|X=fight|Predict first/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "ai")!.a).toMatch(
      /Reject keeps Living Device unchanged|typed tools|accept on lamps/i,
    );
    expect(supportFaqItems("pt-BR").find((x) => x.id === "testStructure")!.a).toMatch(
      /linha honesta|X=briga|Prever/i,
    );
    expect(supportFaqItems("pt-BR").find((x) => x.id === "ai")!.a).toMatch(
      /Rejeitar mantém|inalterado|aceita nas lâmpadas/i,
    );
  });
});
