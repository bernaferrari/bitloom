import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("pathChoice/language FAQ K-map and timing depth", () => {
  it("names K-maps/mux depth track and setup/hold language switch", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      for (const id of ["pathChoice", "language"] as const) {
        const row = supportFaqItems(locale).find((x) => x.id === id)!;
        expect(row.a.length, id).toBeGreaterThan(400);
        expect(row.a, id).toMatch(/Living Device|Dispositivo Vivo/);
      }
    }
    expect(supportFaqItems("en").find((x) => x.id === "pathChoice")!.a).toMatch(
      /K-maps|mux|path is depth|not a wall/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "language")!.a).toMatch(
      /setup\/hold|same profile|Support FAQ/i,
    );
    expect(supportFaqItems("pt-BR").find((x) => x.id === "pathChoice")!.a).toMatch(
      /ofício lógico|profundidade|não parede/i,
    );
  });
});
