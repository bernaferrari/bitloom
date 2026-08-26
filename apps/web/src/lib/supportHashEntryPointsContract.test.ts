import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { supportFaqItems } from "./supportFaq";

describe("exam/quiz/analytics/project entry points use /#support", () => {
  it("routes distressed players to expanded Home Support FAQ", () => {
    expect(t("quiz.supportTipLink", "en")).toMatch(/Support FAQ|Home/i);
    expect(t("quiz.supportTipBlurb", "en")).toMatch(/#support/);
    expect(t("exam.resultFailBlurb", "en")).toMatch(/#support/);
    expect(supportFaqItems("en").length).toBeGreaterThan(0);
  });
});
