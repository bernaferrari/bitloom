
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { generatePracticeQuiz, heldOutQuiz1, pathHeldOutQuiz } from "./quiz1Bank";
import { quizPromptCopy, quizPromptCoverageIds } from "./quizCopy";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

const bank = readFileSync(join(here, "./quiz1Bank.ts"), "utf8");

describe("quiz/exam prompt i18n", () => {
  it("practice bankIds + held-out ids are covered and rendered via quizPromptCopy", () => {
    expect(bank).toMatch(/bankId: "prac\.xor_tt"/);

    const covered = new Set(quizPromptCoverageIds());
    for (const item of heldOutQuiz1()) {
      expect(covered.has(item.id), item.id).toBe(true);
      expect(quizPromptCopy(item, "pt-BR")).not.toBe(item.prompt);
    }
    for (const item of pathHeldOutQuiz()) {
      expect(covered.has(item.id), item.id).toBe(true);
    }
    const prac = generatePracticeQuiz(1, 8);
    for (const item of prac) {
      expect(item.bankId).toBeTruthy();
      expect(covered.has(item.bankId!), item.bankId).toBe(true);
      expect(quizPromptCopy(item, "pt-BR").length).toBeGreaterThan(10);
    }
    expect(t("quiz.examTitle", "pt-BR")).toMatch(/Exam|Gate/);
  });
});
