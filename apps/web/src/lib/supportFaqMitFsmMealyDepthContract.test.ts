import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("MIT + crash FAQ FSM/Mealy depth", () => {
  it("names Mealy/Moore, one-hot, static-1/glitch, and export-before-reset", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      for (const id of ["mit", "crash"] as const) {
        const row = supportFaqItems(locale).find((x) => x.id === id)!;
        expect(row.a.length, id).toBeGreaterThan(400);
        expect(row.a, id).toMatch(/Living Device|Dispositivo Vivo/);
      }
    }
    const mit = supportFaqItems("en").find((x) => x.id === "mit")!.a;
    expect(mit).toMatch(/Not MIT/i);
    expect(mit).toMatch(/Mealy|Moore/i);
    expect(mit).toMatch(/one-hot/i);
    expect(mit).toMatch(/static-1|glitch/i);
    expect(supportFaqItems("en").find((x) => x.id === "crash")!.a).toMatch(
      /export before hard reset|FSM|Why/i,
    );
    expect(supportFaqItems("pt-BR").find((x) => x.id === "mit")!.a).toMatch(/Mealy|Moore|one-hot/i);
  });
});
