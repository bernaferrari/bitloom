import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("Support FAQ residual answers name Living Device", () => {
  it("progress/crash/exam/deck/path answers keep Living Device honesty in EN and PT", () => {
    const en = Object.fromEntries(supportFaqItems("en").map((x) => [x.id, x]));
    const pt = Object.fromEntries(supportFaqItems("pt-BR").map((x) => [x.id, x]));
    for (const id of [
      "progress",
      "crash",
      "exam",
      "deck",
      "pathChoice",
      "emptyEndgame",
      "factory",
    ] as const) {
      const enItem = en[id];
      const ptItem = pt[id];
      expect(enItem).toBeDefined();
      expect(ptItem).toBeDefined();
      expect(enItem!.a, id).toMatch(/Living Device/i);
      expect(ptItem!.a, id).toMatch(/Dispositivo Vivo/i);
    }
    const enExam = en.exam;
    const enDeck = en.deck;
    const ptProgress = pt.progress;
    expect(enExam).toBeDefined();
    expect(enDeck).toBeDefined();
    expect(ptProgress).toBeDefined();
    expect(enExam!.a).toMatch(/labs stay open|readiness/i);
    expect(enDeck!.a).toMatch(/Make Chip|Demand|top-right/i);
    expect(ptProgress!.a).toMatch(/backup|eixo/i);
  });
});
