import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("softlock/pathChoice FAQ Gate-1 boss and datapath depth", () => {
  it("names static boss dark desk and datapath/cache/handshake path depth", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      for (const id of ["softlock", "pathChoice"] as const) {
        const row = supportFaqItems(locale).find((x) => x.id === id)!;
        expect(row.a.length, id).toBeGreaterThan(430);
        expect(row.a, id).toMatch(/Living Device|Dispositivo Vivo/);
      }
    }
    expect(supportFaqItems("en").find((x) => x.id === "softlock")!.a).toMatch(
      /Gate-1 static boss|not a softlock|escape the trap/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "pathChoice")!.a).toMatch(
      /datapath\/cache\/handshake|path is depth|not a wall/i,
    );
    expect(supportFaqItems("pt-BR").find((x) => x.id === "softlock")!.a).toMatch(
      /Gate-1|não é softlock|escape a armadilha/i,
    );
    expect(supportFaqItems("pt-BR").find((x) => x.id === "pathChoice")!.a).toMatch(
      /datapath\/cache\/handshake|profundidade|não parede/i,
    );
  });
});
