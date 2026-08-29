import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("factory/emptyEndgame FAQ seal-once and opens-factory depth", () => {
  it("names seal-once stamp-width CMOS fight and opens-the-factory not credits wall", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      for (const id of ["factory", "emptyEndgame"] as const) {
        const row = supportFaqItems(locale).find((x) => x.id === id)!;
        expect(row.a.length, id).toBeGreaterThan(400);
        expect(row.a, id).toMatch(/Living Device|Dispositivo Vivo/);
      }
    }
    expect(supportFaqItems("en").find((x) => x.id === "factory")!.a).toMatch(
      /seal once|stamp width|Make Chip|X=fight|pMOS|nMOS/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "emptyEndgame")!.a).toMatch(
      /opens the factory|not a credits wall|optional scale|First light/i,
    );
    expect(supportFaqItems("pt-BR").find((x) => x.id === "factory")!.a).toMatch(
      /sele uma vez|pMOS|nMOS|briga|X/i,
    );
    expect(supportFaqItems("pt-BR").find((x) => x.id === "emptyEndgame")!.a).toMatch(
      /Primeira luz|física|opcional|Make Chip/i,
    );
  });
});
