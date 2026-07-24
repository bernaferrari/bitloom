import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const quiz = readFileSync(join(here, "../pages/QuizPage.tsx"), "utf8");

const KEYS = [
  "quiz.modeExamGoal",
  "quiz.modeDelayedGoal",
  "quiz.modePathGoal",
  "quiz.modeHeldoutGoal",
  "quiz.modePracticeWeakGoal",
  "quiz.modePracticeGoal",
  "quiz.examTitle",
  "quiz.delayedTitle",
  "quiz.practiceTitle",
  "quiz.practiceWeakTitle",
  "quiz.practiceWeak",
  "quiz.modeSupport",
  "quiz.supportTipLink",
  "quiz.delayedSpacing",
  "quiz.delayedRemaining",
] as const;

describe("quiz mode goals lead with Law/Lei on Living Device", () => {
  it("EN Law: and PT Lei: for closed-book, delayed, and practice rebuild", () => {
    expect(quiz).toMatch(/data-quiz-mode-support-faq/);
    expect(quiz).toMatch(/\/#support/);
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("quiz.modeExamGoal", "en")).toMatch(/closed-book|offline on purpose/i);
    expect(t("quiz.delayedSpacing", "en")).toMatch(/12 hours|Support FAQ/i);
    expect(t("quiz.modePracticeWeakGoal", "pt-BR")).toMatch(/domínios fracos|Dispositivo Vivo/i);
    expect(t("quiz.modeSupport", "pt-BR")).toMatch(/FAQ de Suporte/i);
  });
});
