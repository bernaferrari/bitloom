import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("factory/testStructure/progress FAQ depth", () => {
  it("names seal-once stamp-width, one failing row, and local-first export", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      for (const id of ["factory", "testStructure", "progress"] as const) {
        const row = supportFaqItems(locale).find((x) => x.id === id)!;
        expect(row.a.length, id).toBeGreaterThan(380);
        expect(row.a, id).toMatch(/Living Device|Dispositivo Vivo/);
      }
    }
    expect(supportFaqItems("en").find((x) => x.id === "factory")!.a).toMatch(
      /seal once|stamp width|Make Chip/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "testStructure")!.a).toMatch(
      /one failing row|over-budget|Why/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "progress")!.a).toMatch(
      /local-first|Restore seed|export/i,
    );
  });
});
