import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("crash/exam/path/endgame FAQ depth", () => {
  it("keeps stranger recovery paths concrete on Living Device", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      const items = supportFaqItems(locale);
      for (const id of ["crash", "exam", "pathChoice", "emptyEndgame"] as const) {
        const row = items.find((x) => x.id === id)!;
        expect(row.a.length, id).toBeGreaterThan(240);
        expect(row.a, id).toMatch(/Living Device|Dispositivo Vivo/);
      }
    }
    expect(supportFaqItems("en").find((x) => x.id === "crash")!.a).toMatch(
      /backup|crashes\.jsonl/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "exam")!.a).toMatch(
      /readiness|not a hard lock/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "pathChoice")!.a).toMatch(
      /sealed chips|switch paths/i,
    );
    expect(supportFaqItems("pt-BR").find((x) => x.id === "emptyEndgame")!.a).toMatch(
      /backup|eletivas|Make Chip/i,
    );
  });
});
