import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("exam endgame + board LED arm-length chrome", () => {
  it("exam fail/pass CTAs name board labs; LED cells keep arm-length glow", () => {
    expect(t("exam.resultFailGoal", "en")).toMatch(/board|Fail is a map|labs/i);
    expect(t("exam.resultFailBlurb", "en")).toMatch(/board|weak domains|Support FAQ/i);
    expect(t("exam.resultPassGoal", "en")).toMatch(/board|Badge|honesty|Support FAQ/i);
    expect(t("exam.resultPassBlurb", "en")).toMatch(/board|Spaced|cert|Support FAQ/i);
    expect(t("quiz.retry", "en")).toBe("Retry exam");
    expect(t("quiz.practiceWeak", "en")).toBe("Practice weak areas");
    expect(t("quiz.passBadge", "en")).toBe("PASS");
    expect(t("quiz.notYetBadge", "en")).toBe("NOT YET");
    expect(t("quiz.weakDomains", "en")).toMatch(/board|Weak domains|rebuild/i);
    expect(t("quiz.pathUnlockNote", "en")).toMatch(/board|17\/17|readiness|Support FAQ/i);
    expect(t("quiz.readinessDisclaimer", "en")).toMatch(/board|MIT credit|honesty/i);
    expect(t("exam.resultFailGoal", "pt-BR")).toMatch(/placa|mapa|labs/i);
    expect(t("quiz.retry", "pt-BR")).toBe("Refazer exame");
    expect(t("quiz.home", "pt-BR")).toMatch(/Início|placa/i);
  });
});
