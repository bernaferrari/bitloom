import { describe, expect, it } from "vitest";
import { quizEligiblePhrases, scoreQuizAnswer, type QuizItem } from "./quiz1Bank";
import { generatePathQuiz, pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";

const GLUE = "or and not xor mux alu a b s op ex mem";

describe("quiz glue freepass bar (MIT oral)", () => {
  it("quizEligiblePhrases drops glue tokens", () => {
    expect(quizEligiblePhrases(["or", "and", "select line", "mux"])).toEqual(["select line"]);
  });

  it("scoreQuizAnswer rejects pure glue against mixed banks", () => {
    const item: QuizItem = {
      id: "t1",
      domainId: "boolean_algebra",
      prompt: "test",
      keyPhrases: ["or", "and", "majority", "sum-of-products", "a and b"],
      minPhrases: 2,
      difficulty: 1,
    };
    expect(scoreQuizAnswer(item, GLUE).ok).toBe(false);
    expect(scoreQuizAnswer(item, "majority sum-of-products a and b").ok).toBe(true);
  });

  it("path quiz still glue-safe", () => {
    for (const it of generatePathQuiz(1, 6)) {
      expect(scorePathQuizAnswer(it, GLUE).ok).toBe(false);
    }
  });
});
