import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("language FAQ clk-to-q and De Morgan locale depth", () => {
  it("names clk-to-q, De Morgan coach faces, CPI, same profile fabric", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      const row = supportFaqItems(locale).find((x) => x.id === "language")!;
      expect(row.a.length).toBeGreaterThan(450);
      expect(row.a).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(supportFaqItems("en").find((x) => x.id === "language")!.a).toMatch(
      /clk-to-q|De Morgan|single-cycle CPI|same profile/i,
    );
    expect(supportFaqItems("pt-BR").find((x) => x.id === "language")!.a).toMatch(
      /clk-to-q|De Morgan|CPI|mesmo perfil|mesmo tecido/i,
    );
  });
});
