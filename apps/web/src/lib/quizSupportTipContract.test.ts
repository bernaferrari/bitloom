import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const quiz = readFileSync(join(here, "../pages/QuizPage.tsx"), "utf8");

describe("quiz support FAQ tip", () => {
  it("surfaces Home Support FAQ on exam-like modes", () => {
    expect(quiz).toMatch(/data-quiz-support-tip/);
    expect(quiz).toMatch(/t\("quiz\.supportTipGoal"/);
    expect(quiz).toMatch(/t\("quiz\.supportTipBlurb"/);
    expect(quiz).toMatch(/mode\(\) === "exam"/);
    expect(t("quiz.supportTipBlurb", "en")).toMatch(/Support FAQ|Home/i);
    expect(t("quiz.supportTipBlurb", "pt-BR")).toMatch(/Suporte|Início/i);
    expect(t("quiz.supportTipBlurb", "pt-BR")).not.toBe(t("quiz.supportTipBlurb", "en"));
  });
});
