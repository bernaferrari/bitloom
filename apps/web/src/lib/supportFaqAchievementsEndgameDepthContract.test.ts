import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("achievements + emptyEndgame FAQ depth", () => {
  it("names grey curriculum and free-play physics entry", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      for (const id of ["achievements", "emptyEndgame"] as const) {
        const row = supportFaqItems(locale).find((x) => x.id === id)!;
        expect(row.a.length, id).toBeGreaterThan(390);
        expect(row.a, id).toMatch(/Living Device|Dispositivo Vivo/);
      }
    }
    expect(supportFaqItems("en").find((x) => x.id === "achievements")!.a).toMatch(
      /grey is curriculum|paywall|sealed laws/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "emptyEndgame")!.a).toMatch(
      /First light|physics|optional scale/i,
    );
    expect(supportFaqItems("pt-BR").find((x) => x.id === "emptyEndgame")!.a).toMatch(
      /Primeira luz|física|opcional/i,
    );
  });
});
