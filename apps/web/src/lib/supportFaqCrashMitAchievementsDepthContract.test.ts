import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("crash/MIT/achievements FAQ depth", () => {
  it("names restore seed, law-first coaches, and mastery not loot", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      for (const id of ["crash", "mit", "achievements"] as const) {
        const row = supportFaqItems(locale).find((x) => x.id === id)!;
        expect(row.a.length, id).toBeGreaterThan(340);
        expect(row.a, id).toMatch(/Living Device|Dispositivo Vivo/);
      }
    }
    expect(supportFaqItems("en").find((x) => x.id === "crash")!.a).toMatch(
      /Restore seed|oscillation|backup/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "mit")!.a).toMatch(
      /6\.1910|Predict|setup\/hold|budget/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "achievements")!.a).toMatch(
      /mastery|sealed laws|grind/i,
    );
  });
});
