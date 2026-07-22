import { describe, expect, it } from "vitest";
import { coachTitleLabel } from "./coachCta";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";

describe("coach title spine coverage", () => {
  it("every mission has a coach title in en and pt-BR", () => {
    for (const m of SIGNAL_FOUNDRY) {
      const en = coachTitleLabel(m.id, "en");
      const pt = coachTitleLabel(m.id, "pt-BR");
      expect(en.length, m.id).toBeGreaterThan(4);
      expect(pt.length, m.id).toBeGreaterThan(4);
      expect(en, m.id).not.toBe("Lab");
    }
    expect(coachTitleLabel("sf.blink", "pt-BR")).toMatch(/NOT|LED|luz|Coloque/i);
    expect(coachTitleLabel("sf.alu-bit", "en")).toMatch(/ALU|XOR/i);
    expect(coachTitleLabel("sf.alu-bit", "pt-BR")).not.toBe(coachTitleLabel("sf.alu-bit", "en"));
  });
});
