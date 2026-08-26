import { describe, expect, it } from "vitest";
import { generatePracticeQuiz, heldOutQuiz1 } from "./quiz1Bank";
import { generatePathQuiz, scorePathQuizAnswer } from "./quiz2Bank";

describe("practice + path quiz min phrase bar", () => {
  it("practice and held-out items require more than one phrase", () => {
    const items = [...generatePracticeQuiz(1, 40), ...heldOutQuiz1()];
    expect(items.length).toBeGreaterThan(10);
    for (const item of items) {
      expect(item.minPhrases, item.id).toBeGreaterThanOrEqual(2);
    }
  });

  it("path quiz still rejects glue after practice bank edit", () => {
    const items = generatePathQuiz(3, 6);
    for (const item of items) {
      expect(item.minPhrases).toBeGreaterThanOrEqual(3);
      expect(scorePathQuizAnswer(item, "or and not mux").ok).toBe(false);
    }
  });
});
