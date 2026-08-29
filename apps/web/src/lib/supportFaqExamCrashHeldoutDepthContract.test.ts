import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("exam/crash FAQ held-out and 17/17 path unlock depth", () => {
  it("names lab cert unlocks paths and held-out offline is not crash", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      for (const id of ["exam", "crash"] as const) {
        const row = supportFaqItems(locale).find((x) => x.id === id)!;
        expect(row.a.length, id).toBeGreaterThan(450);
        expect(row.a, id).toMatch(/Living Device|Dispositivo Vivo/);
      }
    }
    expect(supportFaqItems("en").find((x) => x.id === "exam")!.a).toMatch(
      /17\/17|Held-out|readiness, not a permanent wall/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "crash")!.a).toMatch(
      /held-out quiz offline|export before hard reset/i,
    );
    expect(supportFaqItems("pt-BR").find((x) => x.id === "exam")!.a).toMatch(
      /17\/17|reservados|prontidão/i,
    );
  });
});
