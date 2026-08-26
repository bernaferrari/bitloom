import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("quiz support FAQ tip", () => {
  it("surfaces Home Support FAQ on exam-like modes", () => {
    expect(t("quiz.supportTipBlurb", "en")).toMatch(/Support FAQ|Home/i);
    expect(t("quiz.supportTipBlurb", "pt-BR")).toMatch(/Suporte|Início/i);
    expect(t("quiz.supportTipBlurb", "pt-BR")).not.toBe(t("quiz.supportTipBlurb", "en"));
  });
});
