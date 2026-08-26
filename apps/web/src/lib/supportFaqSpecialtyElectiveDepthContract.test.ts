import { describe, expect, it } from "vitest";
import { supportFaqItems } from "./supportFaq";

describe("Support FAQ names specialty electives on endgame/exam/factory", () => {
  it("EN+PT emptyEndgame, exam, factory cite hazards buses Mealy predict", () => {
    for (const id of ["emptyEndgame", "exam", "factory"] as const) {
      const en = supportFaqItems("en").find((x) => x.id === id)!;
      expect(en.a.length, id).toBeGreaterThanOrEqual(550);
      expect(en.a, id).toMatch(/Living Device/);
      expect(en.a, id).toMatch(/hazard|Mealy|tri-state|branch-predict|elective/i);
      expect(en.a, id).toMatch(/Law:/);
    }
    for (const id of ["emptyEndgame", "exam", "factory"] as const) {
      const pt = supportFaqItems("pt-BR").find((x) => x.id === id)!;
      expect(pt.a, id).toMatch(/Dispositivo Vivo/);
      expect(pt.a, id).toMatch(/hazard|Mealy|tri-state|branch-predict|eletiva|especialidade/i);
      expect(pt.a, id).toMatch(/Lei:/);
    }
  });
});
