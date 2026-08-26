import { describe, expect, it } from "vitest";
import { generatePathQuiz, pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";

const IDS = [
  "path.superscalar_issue",
  "path.reservation_station",
  "path.store_buffer",
  "path.ecall_privilege",
] as const;

describe("microarch/org Gate-2 path depth", () => {
  it("superscalar/RS/store-buffer/ecall items grade with Living Device prompts", () => {
    for (const id of IDS) {
      const item = pathQuizItemByBankId(id);
      expect(item, id).toBeTruthy();
      expect(item!.prompt, id).toMatch(/Living Device/i);
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    const draw = generatePathQuiz(80, 80);
    const counts: Record<string, number> = {};
    for (const item of draw) {
      counts[item.domainId] = (counts[item.domainId] || 0) + 1;
    }
    expect(counts.microarchitecture ?? 0).toBeGreaterThanOrEqual(1);
    expect(counts.computer_org ?? 0).toBeGreaterThanOrEqual(1);

    const sample = pathQuizItemByBankId("path.reservation_station");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "reservation station waits for operands then issues out-of-order",
      ).ok,
    ).toBe(true);
  });
});
