import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

describe("Support FAQ names specialty electives on endgame/exam/factory", () => {
  it("EN+PT emptyEndgame, exam, factory cite hazards buses Mealy predict", () => {
    const sf = readFileSync(join(__dirname, "supportFaq.ts"), "utf8");
    for (const id of ["emptyEndgame", "exam", "factory"] as const) {
      const en = sf.match(new RegExp(`id:\\s*"${id}"[\\s\\S]*?a:\\s*"([^"]*)"`));
      expect(en, id).toBeTruthy();
      const a = en![1]!;
      expect(a.length, id).toBeGreaterThanOrEqual(550);
      expect(a, id).toMatch(/Living Device/);
      expect(a, id).toMatch(/hazard|Mealy|tri-state|branch-predict|elective/i);
      if (id !== "factory") {
        expect(a, id).toMatch(/Law:/);
      } else {
        expect(a, id).toMatch(/Law:/);
      }
    }
    // PT overlays
    for (const id of ["emptyEndgame", "exam", "factory"] as const) {
      const pt = sf.match(new RegExp(`${id}:\\s*\\{[\\s\\S]*?a:\\s*"([^"]*)"`));
      expect(pt, id).toBeTruthy();
      const a = pt![1]!;
      expect(a, id).toMatch(/Dispositivo Vivo/);
      expect(a, id).toMatch(/hazard|Mealy|tri-state|branch-predict|eletiva|especialidade/i);
      expect(a, id).toMatch(/Lei:/);
    }
  });
});
