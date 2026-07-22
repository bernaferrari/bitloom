import { describe, expect, it } from "vitest";
import { coachCtaLabel } from "./coachCta";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";

describe("coach CTA spine coverage", () => {
  it("every foundry mission has en + pt-BR CTA distinct when translated", () => {
    expect(SIGNAL_FOUNDRY.length).toBeGreaterThan(50);
    for (const m of SIGNAL_FOUNDRY) {
      const en = coachCtaLabel(m.id, "en");
      const pt = coachCtaLabel(m.id, "pt-BR");
      expect(en.length, m.id).toBeGreaterThan(6);
      expect(pt.length, m.id).toBeGreaterThan(6);
      // core stranger missions should not keep pure English CTAs in pt-BR
      if (["sf.blink", "sf.and", "sf.gate1-boss", "sf.mux21"].includes(m.id)) {
        expect(pt, m.id).not.toBe(en);
      }
    }
    expect(coachCtaLabel("sf.gate1-boss", "pt-BR")).toMatch(/Chefe|NAND|Gate/i);
    expect(coachCtaLabel("sf.gate1-boss", "pt-BR")).not.toMatch(/^Clear /);
  });
});
