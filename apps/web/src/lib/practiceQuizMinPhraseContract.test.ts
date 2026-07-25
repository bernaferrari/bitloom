import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { generatePathQuiz, pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";

describe("practice + path quiz min phrase bar", () => {
  it("quiz1Bank has no minPhrases: 1 freepass items", () => {
    const src = readFileSync(join(__dirname, "quiz1Bank.ts"), "utf8");
    expect(src).not.toMatch(/minPhrases:\s*1\b/);
  });

  it("path quiz still rejects glue after practice bank edit", () => {
    const items = generatePathQuiz(3, 6);
    for (const it of items) {
      expect(it.minPhrases).toBeGreaterThanOrEqual(3);
      expect(scorePathQuizAnswer(it, "or and not mux").ok).toBe(false);
    }
  });
});
