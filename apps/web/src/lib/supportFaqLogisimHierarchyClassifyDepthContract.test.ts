import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("logisim/hierarchy FAQ classify and seal-once depth", () => {
  it("names classification honesty and ownership-frontier stamp width", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      for (const id of ["logisim", "hierarchy"] as const) {
        const row = supportFaqItems(locale).find((x) => x.id === id)!;
        expect(row.a.length, id).toBeGreaterThan(450);
        expect(row.a, id).toMatch(/Living Device|Dispositivo Vivo/);
      }
    }
    expect(supportFaqItems("en").find((x) => x.id === "logisim")!.a).toMatch(
      /Exact|Unsupported|classification honesty|silent/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "hierarchy")!.a).toMatch(
      /seal once|stamp width|Make Chip|Test structure/i,
    );
    expect(supportFaqItems("pt-BR").find((x) => x.id === "logisim")!.a).toMatch(
      /Exato|Sem suporte|Prever|Testar/i,
    );
    expect(supportFaqItems("pt-BR").find((x) => x.id === "hierarchy")!.a).toMatch(
      /fronteira de posse|sele uma vez|carimbe/i,
    );
  });
});
