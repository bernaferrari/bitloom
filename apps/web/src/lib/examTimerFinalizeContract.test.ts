import { describe, expect, it } from "vitest";
import { timedGate1Exam, scoreExamForm, scoreQuizAnswer } from "./quiz1Bank";

describe("exam timer finalize", () => {
  it("partial answers still produce overall score", () => {
    const items = timedGate1Exam(4);
    const answers: Record<string, string> = {
      [items[0]!.id]: items[0]!.keyPhrases.join(" "),
    };
    const form = scoreExamForm(items, answers);
    expect(form.overall).toBeGreaterThan(0);
    expect(form.overall).toBeLessThan(1);
    const blank = scoreQuizAnswer(items[1]!, "");
    expect(blank.ok).toBe(false);
  });
});
