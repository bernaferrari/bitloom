import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("crash/pathChoice FAQ free-play physics and CPI depth", () => {
  it("names free-play physics after crash and single-cycle CPI path depth", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      for (const id of ["crash", "pathChoice"] as const) {
        const row = supportFaqItems(locale).find((x) => x.id === id)!;
        expect(row.a.length, id).toBeGreaterThan(450);
        expect(row.a, id).toMatch(/Living Device|Dispositivo Vivo/);
      }
    }
    expect(supportFaqItems("en").find((x) => x.id === "crash")!.a).toMatch(
      /Free play|electives still enforce|R runs sim/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "pathChoice")!.a).toMatch(
      /CPI≈1|Ring of three|free play still run physics/i,
    );
    expect(supportFaqItems("pt-BR").find((x) => x.id === "pathChoice")!.a).toMatch(
      /CPI≈1|Anel de três|jogo livre/i,
    );
  });
});
