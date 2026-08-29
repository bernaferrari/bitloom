import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("factory/hierarchy/progress/exam/achievements/logisim FAQ depth", () => {
  it("names four-state after stamp, X/Z on sealed pins, and classification honesty", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      for (const id of [
        "factory",
        "hierarchy",
        "progress",
        "exam",
        "achievements",
        "logisim",
      ] as const) {
        const row = supportFaqItems(locale).find((x) => x.id === id)!;
        expect(row.a.length, id).toBeGreaterThan(430);
        expect(row.a, id).toMatch(/Living Device|Dispositivo Vivo/);
      }
    }
    expect(supportFaqItems("en").find((x) => x.id === "factory")!.a).toMatch(
      /Four-state|0\/1\/X\/Z|seal once/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "hierarchy")!.a).toMatch(
      /X\/Z|fight or silence|seal once/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "logisim")!.a).toMatch(
      /classification honesty|silent drops|Predict/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "exam")!.a).toMatch(
      /readiness, not a permanent wall/i,
    );
  });
});
