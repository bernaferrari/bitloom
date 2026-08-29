import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("MIT/pathChoice FAQ De Morgan and dynamic hazard depth", () => {
  it("names De Morgan, dynamic hazards, and path-as-depth", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      for (const id of ["mit", "pathChoice"] as const) {
        const row = supportFaqItems(locale).find((x) => x.id === id)!;
        expect(row.a.length, id).toBeGreaterThan(400);
        expect(row.a, id).toMatch(/Living Device|Dispositivo Vivo/);
      }
    }
    const mit = supportFaqItems("en").find((x) => x.id === "mit")!.a;
    expect(mit).toMatch(/Not MIT/i);
    expect(mit).toMatch(/De Morgan/i);
    expect(mit).toMatch(/dynamic hazard|static-1/i);
    expect(supportFaqItems("en").find((x) => x.id === "pathChoice")!.a).toMatch(
      /De Morgan|K-maps|path is depth|not a wall/i,
    );
    expect(supportFaqItems("pt-BR").find((x) => x.id === "mit")!.a).toMatch(/De Morgan/i);
    expect(supportFaqItems("pt-BR").find((x) => x.id === "pathChoice")!.a).toMatch(
      /De Morgan|ofício lógico|profundidade/i,
    );
  });
});
