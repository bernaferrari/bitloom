import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("language FAQ depth", () => {
  it("names sealed chips, Support reread, and law-first coach alignment", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      const row = supportFaqItems(locale).find((x) => x.id === "language")!;
      expect(row.a.length).toBeGreaterThan(350);
      expect(row.a).toMatch(/Living Device|Dispositivo Vivo/);
      expect(row.a).toMatch(/sealed chips|chips selados/i);
    }
    expect(supportFaqItems("en").find((x) => x.id === "language")!.a).toMatch(
      /Law:|Support FAQ|same profile/i,
    );
    expect(supportFaqItems("pt-BR").find((x) => x.id === "language")!.a).toMatch(
      /Lei:|FAQ de Suporte|mesmo perfil/i,
    );
  });
});
