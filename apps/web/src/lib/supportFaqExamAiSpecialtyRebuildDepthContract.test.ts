import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("exam/AI FAQ specialty rebuild and closed-tool depth", () => {
  it("exam names hazard/bus/Mealy/predict rebuilds; AI keeps hardline off on specialty desks", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      for (const id of ["exam", "ai"] as const) {
        const row = supportFaqItems(locale).find((x) => x.id === id)!;
        expect(row.a.length, id).toBeGreaterThan(500);
        expect(row.a, id).toMatch(/Living Device|Dispositivo Vivo/);
      }
    }
    const exam = supportFaqItems("en").find((x) => x.id === "exam")!.a;
    expect(exam).toMatch(/readiness|not a hard lock|Closed-book|offline on purpose/i);
    expect(exam).toMatch(/static-1|dynamic hazard|tri-state|open-drain|Mealy|branch-predict/i);
    expect(exam).toMatch(/17/);
    const ai = supportFaqItems("en").find((x) => x.id === "ai")!.a;
    expect(ai).toMatch(/hardline|exam|typed tools|Reject keeps Living Device unchanged/i);
    expect(ai).toMatch(/hazards|tri-state|Mealy|branch-predict|accept on lamps/i);
    expect(supportFaqItems("pt-BR").find((x) => x.id === "exam")!.a).toMatch(
      /prontidão|tri-state|Mealy|preditor|hazard/i,
    );
    expect(supportFaqItems("pt-BR").find((x) => x.id === "ai")!.a).toMatch(
      /rígido|proposta isolada|Prever|hazard|tri-state|Mealy|preditor/i,
    );
  });
});
