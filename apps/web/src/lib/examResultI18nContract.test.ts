import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("exam result chrome i18n", () => {
  it("PASS/NOT YET, weak domains, readiness badge use t()", () => {
    expect(t("quiz.notYetBadge", "en")).not.toBe("quiz.notYetBadge");
    expect(t("quiz.notYetBadge", "pt-BR")).toMatch(/AINDA|NOT/i);
    expect(t("quiz.weakDomains", "pt-BR")).toMatch(/fracos|Weak/i);
    expect(t("quiz.readinessBadgeSaved", "pt-BR")).toMatch(/prontidão|Readiness|selo/i);
  });
});
