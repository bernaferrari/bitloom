import { describe, expect, it } from "vitest";
import { pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";

const IDS = [
  "path.indirect_branch",
  "path.write_combining",
  "path.capacity_miss",
  "path.critical_word",
  "path.way_prediction",
] as const;

describe("cache/branch path FAQ+store coverage", () => {
  it("capacity/indirect/way items grade; every FAQ and store name the transfer", () => {
    for (const id of IDS) {
      const item = pathQuizItemByBankId(id);
      expect(item, id).toBeTruthy();
      expect(item?.prompt, id).toMatch(/Living Device/);
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }

    const sample = pathQuizItemByBankId("path.way_prediction");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "way prediction saves energy and latency in set-associative caches; mispredict costs extra",
      ).ok,
    ).toBe(true);
  });
});
