import { describe, expect, it } from "vitest";
import {
  generatePathQuiz,
  pathQuizItemByBankId,
  pathQuizBankIds,
  scorePathQuiz,
  scorePathQuizAnswer,
} from "./quiz2Bank";
import { scoreQuizAnswer } from "./quiz1Bank";

const GLUE = "or and not xor mux alu cpi sop op ex mem wb pc a b s";

describe("path transfer quiz freepass bar (MIT post-cert)", () => {
  it("every PATH_POOL item has minPhrases≥3 and rejects glue soup", () => {
    const ids = pathQuizBankIds();
    expect(ids.length).toBeGreaterThanOrEqual(10);
    // sample full pool via many seeds
    const seen = new Map<string, ReturnType<typeof generatePathQuiz>[0]>();
    for (let seed = 1; seed < 40; seed++) {
      for (const it of generatePathQuiz(seed, 12)) {
        // bankId is not on QuizItem — recover from prompt uniqueness via score helpers
        seen.set(it.prompt, it);
      }
    }
    expect(seen.size).toBeGreaterThanOrEqual(10);
    for (const it of seen.values()) {
      expect(it.minPhrases).toBeGreaterThanOrEqual(3);
      expect(it.prompt).toMatch(/Living Device/i);
      const glue = scorePathQuizAnswer(it, GLUE);
      expect(glue.ok, it.prompt.slice(0, 40)).toBe(false);
      // model: join key phrases
      const strong = scorePathQuizAnswer(it, it.keyPhrases.join(" "));
      expect(strong.ok, it.prompt.slice(0, 40)).toBe(true);
    }
  });

  it("scorePathQuiz fails all-glue form", () => {
    const items = generatePathQuiz(7, 6);
    const answers: Record<string, string> = {};
    for (const it of items) answers[it.id] = GLUE;
    const r = scorePathQuiz(items, answers);
    expect(r.pass).toBe(false);
    expect(r.itemResults.every((x) => !x.ok)).toBe(true);
  });
});
