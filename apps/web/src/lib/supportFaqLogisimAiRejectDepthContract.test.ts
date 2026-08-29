import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("logisim/AI FAQ reject-safe and classification depth", () => {
  it("names nothing silent-dropped and reject keeps Living Device unchanged", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      for (const id of ["logisim", "ai"] as const) {
        const row = supportFaqItems(locale).find((x) => x.id === id)!;
        expect(row.a.length, id).toBeGreaterThan(430);
        expect(row.a, id).toMatch(/Living Device|Dispositivo Vivo/);
      }
    }
    expect(supportFaqItems("en").find((x) => x.id === "logisim")!.a).toMatch(
      /classification honesty|silent|Predict/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "ai")!.a).toMatch(
      /Reject keeps Living Device unchanged|agent proposes/i,
    );
    expect(supportFaqItems("pt-BR").find((x) => x.id === "ai")!.a).toMatch(
      /Rejeitar mantém|inalterado|aceita nas lâmpadas/i,
    );
  });
});
