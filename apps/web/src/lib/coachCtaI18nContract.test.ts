import { describe, expect, it } from "vitest";
import { coachCtaLabel } from "./coachCta";

describe("coach CTA + mission chrome i18n", () => {
  it("uses coachCtaLabel helper instead of nested English ternary", () => {
    expect(coachCtaLabel("sf.blink", "en")).toMatch(/first light/i);
    expect(coachCtaLabel("sf.blink", "pt-BR")).toMatch(/primeira luz|Monte/i);
    expect(coachCtaLabel("sf.and", "pt-BR")).toMatch(/AND/i);
  });
});
