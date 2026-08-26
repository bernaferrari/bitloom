import { describe, expect, it } from "vitest";
import { misconceptionRepairHint, scoreQuizAnswer, type QuizItem } from "./quiz1Bank";

const choiceItem: QuizItem = {
  id: "mis.mcq",
  domainId: "cmos",
  prompt: "Which gate inverts A?",
  keyPhrases: ["inverter"],
  minPhrases: 1,
  difficulty: 1,
  options: [{ id: "opt.not" }, { id: "opt.or" }],
  misconception: {
    distractor: "opt.or",
    repairHint: "OR cannot invert — inversion needs a complementary pull pair.",
  },
};

const freeTextItem: QuizItem = {
  id: "mis.free",
  domainId: "cmos",
  prompt: "Why can a wire alone not invert A?",
  keyPhrases: ["complementary pull pair"],
  minPhrases: 1,
  difficulty: 2,
  misconception: {
    distractor: "wires invert",
    repairHint: "A conductor passes levels through; inversion needs an active complementary stage.",
  },
};

describe("misconception repair in graded quiz answers", () => {
  it("surfaces the repair hint when the chosen option is the recorded distractor", () => {
    const graded = scoreQuizAnswer(choiceItem, "opt.or");
    expect(graded.ok).toBe(false);
    expect(graded.repairHint).toBe(choiceItem.misconception!.repairHint);
  });

  it("omits the field entirely when another option is chosen", () => {
    const graded = scoreQuizAnswer(choiceItem, "opt.not");
    expect(graded.ok).toBe(false);
    expect("repairHint" in graded).toBe(false);
    expect(misconceptionRepairHint(choiceItem, "opt.not")).toBeUndefined();
  });

  it("surfaces the hint for a free-text echo of the misconception phrase", () => {
    const graded = scoreQuizAnswer(freeTextItem, "Wires invert the signal by themselves.");
    expect(graded.ok).toBe(false);
    expect(graded.repairHint).toBe(freeTextItem.misconception!.repairHint);
  });

  it("keeps a correct free-text answer clean of repair copy", () => {
    const graded = scoreQuizAnswer(
      freeTextItem,
      "Inversion needs a complementary pull pair, not a passive conductor.",
    );
    expect(graded.ok).toBe(true);
    expect("repairHint" in graded).toBe(false);
  });

  it("leaves grading unchanged when no misconception is recorded", () => {
    const plain: QuizItem = {
      id: "mis.none",
      domainId: "cmos",
      prompt: "Name the complementary gate.",
      keyPhrases: ["inverter"],
      minPhrases: 1,
      difficulty: 1,
    };
    const graded = scoreQuizAnswer(plain, "a not inverter flips the level");
    expect(graded.ok).toBe(true);
    expect("repairHint" in graded).toBe(false);
    expect(misconceptionRepairHint(plain, "anything")).toBeUndefined();
  });
});
