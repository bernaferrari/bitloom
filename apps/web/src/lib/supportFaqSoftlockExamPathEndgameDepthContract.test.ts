import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("softlock/exam/path/endgame FAQ depth", () => {
  it("keeps rescue, readiness, and free-play framing concrete", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      for (const id of ["softlock", "exam", "pathChoice", "emptyEndgame"] as const) {
        const row = supportFaqItems(locale).find((x) => x.id === id)!;
        expect(row.a.length, id).toBeGreaterThan(330);
        expect(row.a, id).toMatch(/Living Device|Dispositivo Vivo/);
      }
    }
    expect(supportFaqItems("en").find((x) => x.id === "softlock")!.a).toMatch(
      /Restore seed from Mission|lab beat|stuck kicker/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "emptyEndgame")!.a).toMatch(
      /optional scale|fail wall|Make Chip/i,
    );
    expect(supportFaqItems("pt-BR").find((x) => x.id === "softlock")!.a).toMatch(
      /trava|Dispositivo Vivo inicial|lab beat/i,
    );
  });
});
