import { describe, expect, it } from "vitest";
import { pathQuizBankIds, pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";

const IDS = [
  "path.indirect_branch",
  "path.write_combining",
  "path.capacity_miss",
  "path.critical_word",
  "path.way_prediction",
] as const;

describe("cache/branch Gate-2 path depth", () => {
  it("indirect branch, write combining, capacity/critical-word, way prediction grade", () => {
    const counts: Record<string, number> = {};
    for (const bankId of pathQuizBankIds()) {
      const d = pathQuizItemByBankId(bankId)?.domainId;
      if (!d) continue;
      counts[d] = (counts[d] || 0) + 1;
    }
    for (const id of IDS) {
      const item = pathQuizItemByBankId(id);
      expect(item, id).toBeTruthy();
      expect(item?.prompt, id).toMatch(/Living Device/);
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    expect(counts.microarchitecture).toBeGreaterThanOrEqual(24);
    expect(counts.memory_systems).toBeGreaterThanOrEqual(19);
    expect(counts.computer_org).toBeGreaterThanOrEqual(13);

    const sample = pathQuizItemByBankId("path.capacity_miss");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "capacity miss differs from compulsory and conflict as the working set grows",
      ).ok,
    ).toBe(true);
  });
});
