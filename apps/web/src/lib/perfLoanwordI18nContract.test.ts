import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("perf loanword pt-BR framing", () => {
  it("uses Desempenho instead of bare Perf on studio tip", () => {
    const pt = t("settings.studioTipBlurb", "pt-BR");
    expect(pt).not.toMatch(/\bPerf\b/);
    expect(pt).toMatch(/Desempenho|desempenho|interface|conclusão/i);
    expect(t("settings.studioTipBlurb", "en")).toMatch(/Perf|Clean|Deck|Support FAQ/i);
  });
});
