import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

const IDS = [
  "testStructure",
  "deck",
  "mit",
  "pathChoice",
  "softlock",
  "progress",
  "crash",
  "hierarchy",
  "factory",
  "emptyEndgame",
  "exam",
] as const;

describe("spine Support FAQs lead with Law/Lei", () => {
  it("high-traffic FAQs open with Law:/Lei: and keep Living Device", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      for (const id of IDS) {
        const row = supportFaqItems(locale).find((x) => x.id === id)!;
        expect(row.a.length, id).toBeGreaterThan(500);
        expect(row.a, id).toMatch(/Living Device|Dispositivo Vivo/);
        if (locale === "en") expect(row.a, id).toMatch(/^Law:/);
        else expect(row.a, id).toMatch(/^Lei:/);
      }
    }
    expect(supportFaqItems("en").find((x) => x.id === "softlock")!.a).toMatch(
      /escape the trap|keep the law/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "pathChoice")!.a).toMatch(
      /path is depth|not a wall/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "emptyEndgame")!.a).toMatch(
      /opens the factory|not a credits wall|First light|Ring of three|Logic craft/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "exam")!.a).toMatch(
      /readiness, not a permanent wall|17\/17|Closed-book/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "mit")!.a).toMatch(
      /Not MIT|6\.1910|Mealy|static-1|two-flop/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "factory")!.a).toMatch(
      /pMOS|nMOS|seal once|Four-state|0\/1\/X\/Z/i,
    );
    expect(supportFaqItems("pt-BR").find((x) => x.id === "emptyEndgame")!.a).toMatch(
      /Primeira luz|Ofício lógico|Anel de três|área livre|Arq/i,
    );
  });
});
