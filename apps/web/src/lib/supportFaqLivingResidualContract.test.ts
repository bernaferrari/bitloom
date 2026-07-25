import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq"

describe("Support FAQ residual answers name Living Device", () => {
  it("progress/crash/exam/deck/path answers keep Living Device honesty in EN and PT", () => {
    const en = Object.fromEntries(supportFaqItems("en").map((x) => [x.id, x]));
    const pt = Object.fromEntries(supportFaqItems("pt-BR").map((x) => [x.id, x]));
    for (const id of ["progress", "crash", "exam", "deck", "pathChoice", "emptyEndgame", "factory"] as const) {
      expect(en[id].a, id).toMatch(/Living Device/i);
      expect(pt[id].a, id).toMatch(/Dispositivo Vivo/i);
    }
    expect(en.exam.a).toMatch(/labs stay open|readiness/i);
    expect(en.deck.a).toMatch(/Make Chip|Demand|top-right/i);
    expect(pt.progress.a).toMatch(/backup|eixo/i);
  });
});
