import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("pathChoice + Logisim FAQ depth", () => {
  it("names seal/stamp width and import classification honesty", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      const path = supportFaqItems(locale).find((x) => x.id === "pathChoice")!;
      const lg = supportFaqItems(locale).find((x) => x.id === "logisim")!;
      expect(path.a.length).toBeGreaterThan(360);
      expect(lg.a.length).toBeGreaterThan(360);
      expect(path.a + lg.a).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(supportFaqItems("en").find((x) => x.id === "pathChoice")!.a).toMatch(
      /Make Chip|stamp|Predict/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "logisim")!.a).toMatch(
      /Exact|Unsupported|Predict|Test/i,
    );
    expect(supportFaqItems("pt-BR").find((x) => x.id === "logisim")!.a).toMatch(
      /Exato|Sem suporte|Prever|Testar/i,
    );
  });
});
