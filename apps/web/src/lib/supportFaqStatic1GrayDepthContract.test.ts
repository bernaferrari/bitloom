import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("testStructure/MIT FAQ static-1 and Gray depth", () => {
  it("names static-1 hazard, Gray async risk, and one-hot illegal codes", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      for (const id of ["testStructure", "mit", "crash"] as const) {
        const row = supportFaqItems(locale).find((x) => x.id === id)!;
        expect(row.a.length, id).toBeGreaterThan(390);
        expect(row.a, id).toMatch(/Living Device|Dispositivo Vivo/);
      }
    }
    const test = supportFaqItems("en").find((x) => x.id === "testStructure")!.a;
    expect(test).toMatch(/static-1|glitch/i);
    expect(test).toMatch(/Gray|one-hot/i);
    const mit = supportFaqItems("en").find((x) => x.id === "mit")!.a;
    expect(mit).toMatch(/Not MIT/i);
    expect(mit).toMatch(/static-1|momentary/i);
    expect(mit).toMatch(/Gray/i);
    expect(mit).toMatch(/Mealy|Moore/i);
    expect(supportFaqItems("en").find((x) => x.id === "crash")!.a).toMatch(
      /export before hard reset/i,
    );
  });
});
