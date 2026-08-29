import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("testStructure/MIT/language FAQ depth", () => {
  it("names honest-row law, MIT-aligned original boards, same-profile language", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      for (const id of ["testStructure", "mit", "language"] as const) {
        const row = supportFaqItems(locale).find((x) => x.id === id)!;
        expect(row.a.length, id).toBeGreaterThan(400);
        expect(row.a, id).toMatch(/Living Device|Dispositivo Vivo/);
      }
    }
    expect(supportFaqItems("en").find((x) => x.id === "testStructure")!.a).toMatch(
      /one honest row|Predict first|Make Chip/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "mit")!.a).toMatch(
      /6\.1910|original boards|Predict/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "language")!.a).toMatch(
      /same profile|Support FAQ|Português/i,
    );
  });
});
