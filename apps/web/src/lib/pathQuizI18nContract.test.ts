import { describe, expect, it } from "vitest";
import { generatePathQuiz, pathQuizItemByBankId, pathQuizBankIds } from "./quiz2Bank";
import { pathHeldOutQuiz } from "./quiz1Bank";
import { quizPromptCopy, quizPromptCoverageIds } from "./quizCopy";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const panel = readFileSync(join(here, "../editor/AssessmentPanel.tsx"), "utf8");

describe("path quiz MIT depth + i18n", () => {
  it("path held-out battery localizes (UI path mode)", () => {
    const items = pathHeldOutQuiz();
    expect(items.length).toBeGreaterThanOrEqual(5);
    const cov = new Set(quizPromptCoverageIds());
    for (const it of items) {
      expect(cov.has(it.id), it.id).toBe(true);
      const pt = quizPromptCopy(it, "pt-BR");
      expect(pt, it.id).not.toBe(it.prompt);
      expect(pt.length).toBeGreaterThan(20);
    }
    expect(panel).toMatch(/timedGate2PathExam|timedPathExam|pathHeldOutQuiz|scorePathHeldOut/);
    expect(panel).toMatch(/quizPromptCopy\(/);
  });

  it("path practice pool has bankIds and localizes", () => {
    const ids = pathQuizBankIds();
    expect(ids.length).toBeGreaterThanOrEqual(10);
    const cov = new Set(quizPromptCoverageIds());
    for (const id of ids) expect(cov.has(id), id).toBe(true);
    const items = generatePathQuiz(7, 8);
    expect(items.length).toBe(8);
    for (const it of items) {
      expect(it.bankId).toBeTruthy();
      expect(quizPromptCopy(it, "pt-BR")).not.toBe(it.prompt);
    }
    expect(new Set(items.map((i) => i.domainId)).size).toBeGreaterThanOrEqual(3);
  });
});
