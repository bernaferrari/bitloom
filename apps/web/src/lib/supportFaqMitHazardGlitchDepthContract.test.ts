import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("MIT + testStructure FAQ hazard/glitch depth", () => {
  it("names static-1/glitch, pipeline CPI hazards, and Not MIT boards", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      for (const id of ["mit", "testStructure"] as const) {
        const row = supportFaqItems(locale).find((x) => x.id === id)!;
        expect(row.a.length, id).toBeGreaterThan(400);
        expect(row.a, id).toMatch(/Living Device|Dispositivo Vivo/);
      }
    }
    const mit = supportFaqItems("en").find((x) => x.id === "mit")!.a;
    expect(mit).toMatch(/Not MIT/i);
    expect(mit).toMatch(/static-1|glitch/i);
    expect(mit).toMatch(/pipeline|CPI|setup\/hold/i);
    expect(mit).toMatch(/Karnaugh|minterm/i);
    expect(supportFaqItems("en").find((x) => x.id === "testStructure")!.a).toMatch(
      /glitch|hazard|one honest row/i,
    );
    expect(supportFaqItems("pt-BR").find((x) => x.id === "mit")!.a).toMatch(/Não/i);
  });
});
