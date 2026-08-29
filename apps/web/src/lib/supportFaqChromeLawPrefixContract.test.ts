import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("chrome FAQs lead with Law/Lei and keep honesty phrases", () => {
  it("achievements language ai logisim open with Law/Lei + Living Device", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      for (const id of ["achievements", "language", "ai", "logisim"] as const) {
        const row = supportFaqItems(locale).find((x) => x.id === id)!;
        expect(row.a.length, id).toBeGreaterThan(500);
        expect(row.a, id).toMatch(/Living Device|Dispositivo Vivo/);
        if (locale === "en") expect(row.a, id).toMatch(/^Law:/);
        else expect(row.a, id).toMatch(/^Lei:/);
      }
    }
    const enA = supportFaqItems("en").find((x) => x.id === "achievements")!.a;
    expect(enA).toMatch(/offline|Core lab PASS|grey is curriculum/i);
    expect(enA).toMatch(/hazard|Mealy|branch-predict|tri-state/i);
    const enL = supportFaqItems("en").find((x) => x.id === "language")!.a;
    expect(enL).toMatch(/Português|Predict|hazard|Mealy|tri-state/i);
    const enAi = supportFaqItems("en").find((x) => x.id === "ai")!.a;
    expect(enAi).toMatch(/hardline|exam|typed tools|Reject keeps Living Device unchanged/i);
    expect(enAi).toMatch(/agent proposes|you accept on lamps/i);
    expect(enAi).toMatch(/hazard|Mealy|branch-predict|tri-state/i);
    const enLog = supportFaqItems("en").find((x) => x.id === "logisim")!.a;
    expect(enLog).toMatch(/classification honesty|silent drops|Predict/i);
    expect(supportFaqItems("pt-BR").find((x) => x.id === "achievements")!.a).toMatch(
      /Lab central OK|offline|currículo restante/i,
    );
    expect(supportFaqItems("pt-BR").find((x) => x.id === "ai")!.a).toMatch(
      /rígido|proposta isolada|Prever|hazard|Mealy/i,
    );
  });
});
