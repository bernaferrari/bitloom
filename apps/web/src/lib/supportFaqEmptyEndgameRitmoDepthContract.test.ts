import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("emptyEndgame FAQ ritmo factory depth", () => {
  it("names opens-the-factory, first light physics, Logic craft ritmo, backup", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      const row = supportFaqItems(locale).find((x) => x.id === "emptyEndgame")!;
      expect(row.a.length).toBeGreaterThan(480);
      expect(row.a).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(supportFaqItems("en").find((x) => x.id === "emptyEndgame")!.a).toMatch(
      /opens the factory|not a credits wall|First light|optional scale|Logic craft|Ring of three/i,
    );
    expect(supportFaqItems("pt-BR").find((x) => x.id === "emptyEndgame")!.a).toMatch(
      /Primeira luz|física|ritmo|Ofício lógico|Anel de três|Make Chip/i,
    );
  });
});
