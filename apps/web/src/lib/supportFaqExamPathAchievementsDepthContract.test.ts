import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("exam/path/achievements FAQ depth", () => {
  it("keeps post-cert and mastery framing concrete on Living Device", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      for (const id of ["exam", "pathChoice", "achievements"] as const) {
        const row = supportFaqItems(locale).find((x) => x.id === id)!;
        expect(row.a.length, id).toBeGreaterThan(280);
        expect(row.a, id).toMatch(/Living Device|Dispositivo Vivo/);
      }
    }
    expect(supportFaqItems("en").find((x) => x.id === "exam")!.a).toMatch(
      /backup|not a hard lock/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "pathChoice")!.a).toMatch(
      /sealed chips|Predict/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "achievements")!.a).toMatch(
      /Grey|mastery|backup/i,
    );
  });
});
