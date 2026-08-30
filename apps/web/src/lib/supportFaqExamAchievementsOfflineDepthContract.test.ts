import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("exam/achievements FAQ offline honesty depth", () => {
  it("names closed-book offline Living Device and offline mastery counts", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      for (const id of ["exam", "achievements"] as const) {
        const row = supportFaqItems(locale).find((x) => x.id === id)!;
        expect(row.a.length, id).toBeGreaterThan(430);
        expect(row.a, id).toMatch(/Living Device|Dispositivo Vivo/);
      }
    }
    expect(supportFaqItems("en").find((x) => x.id === "exam")!.a).toMatch(
      /Closed-book|offline on purpose|readiness, not a permanent wall/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "achievements")!.a).toMatch(
      /offline|Core lab PASS|grey is curriculum/i,
    );
    expect(supportFaqItems("pt-BR").find((x) => x.id === "achievements")!.a).toMatch(
      /Lab central OK|offline|currículo restante/i,
    );
  });
});
