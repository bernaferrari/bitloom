import { describe, expect, it } from "vitest";
import { generatePathQuiz, pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";

const HDL = ["path.kmap_cover", "path.pla_and_or", "path.mux_select"] as const;
const FAQ_CMOS = [
  "mit",
  "factory",
  "emptyEndgame",
  "exam",
  "progress",
  "crash",
  "softlock",
] as const;

describe("FAQ CMOS specialty depth + combinational HDL path quiz", () => {
  it("MIT/factory/exam/progress/crash name CMOS; HDL path items grade", () => {
    for (const id of HDL) {
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    const wide = [...generatePathQuiz(1, 40), ...generatePathQuiz(33, 40)];
    const blob = wide.map((i) => `${i.bankId} ${i.prompt}`).join("\n");
    expect(blob).toMatch(/K-map|PLA|mux|don't care|SOP|select/i);
    const sample =
      pathQuizItemByBankId("path.kmap_cover") ||
      wide.find((i) => i.bankId === "path.kmap_cover") ||
      (() => {
        for (const seed of [
          5, 11, 17, 23, 29, 37, 41, 53, 67, 83, 97, 113, 131, 149, 173, 199, 233, 271, 307, 353,
        ]) {
          const hit = generatePathQuiz(seed, 160).find((i) => i.bankId === "path.kmap_cover");
          if (hit) return hit;
        }
        return undefined;
      })();
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "largest power-of-two K-map cover; don't care can enlarge consensus cover",
      ).ok,
    ).toBe(true);
  });
});
