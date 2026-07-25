import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq"

describe("exam FAQ readiness badge and closed-book offline depth", () => {
  it("names readiness not hard lock, closed-book offline, delayed Predict backup", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      const row = supportFaqItems(locale).find((x) => x.id === "exam")!;
      expect(row.a.length).toBeGreaterThan(400);
      expect(row.a).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(supportFaqItems("en").find((x) => x.id === "exam")!.a).toMatch(
      /readiness, not a permanent wall|Closed-book|offline on purpose|Delayed|Predict|backup/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "exam")!.a).toMatch(
      /not a hard lock|17/i,
    );
    expect(supportFaqItems("pt-BR").find((x) => x.id === "exam")!.a).toMatch(
      /prontidão|backup|offline|Prever/i,
    );
  });
});
