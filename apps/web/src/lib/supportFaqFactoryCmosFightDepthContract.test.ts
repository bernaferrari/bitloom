import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("factory FAQ CMOS fight depth", () => {
  it("names pMOS/nMOS inside seals and fight→X", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      const row = supportFaqItems(locale).find((x) => x.id === "factory")!;
      expect(row.a.length).toBeGreaterThan(450);
      expect(row.a).toMatch(/Living Device|Dispositivo Vivo/);
    }
    const f = supportFaqItems("en").find((x) => x.id === "factory")!.a;
    expect(f).toMatch(/pMOS|nMOS/i);
    expect(f).toMatch(/fight|X/i);
    expect(f).toMatch(/seal once|stamp width/i);
    expect(supportFaqItems("pt-BR").find((x) => x.id === "factory")!.a).toMatch(
      /pMOS|nMOS|briga|X|sele uma vez/i,
    );
  });
});
