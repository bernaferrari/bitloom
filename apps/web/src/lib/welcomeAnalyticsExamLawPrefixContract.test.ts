import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "welcome.body",
  "welcome.title",
  "welcome.browse",
  "analytics.empty",
  "analytics.tip",
  "exam.tipExamGoal",
  "quiz.finishCertFirst",
  "living.tier.lamp",
  "living.stampGuideGoal",
  "menu.runSim",
  "home.delayedQuiz",
  "status.live",
  "rail.continueLab",
  "quiz.reasoning",
] as const;

describe("welcome/analytics/exam tips lead with Law/Lei on Living Device", () => {
  it("EN Law: and PT Lei: for predict loop, local telemetry, closed-book offline", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("welcome.body", "en")).toMatch(/Predict|optional/i);
    expect(t("analytics.tip", "en")).toMatch(/Nothing uploads|local/i);
    expect(t("exam.tipExamGoal", "en")).toMatch(/offline on purpose|Closed-book/i);
    expect(t("welcome.browse", "pt-BR")).toMatch(/Início/i);
    expect(t("home.delayedQuiz", "pt-BR")).toMatch(/offline|Dispositivo Vivo/i);
  });
});
