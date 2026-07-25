import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { generatePathQuiz, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";

const IDS = [
  "path.superscalar_issue",
  "path.reservation_station",
  "path.store_buffer",
  "path.ecall_privilege",
] as const;

describe("microarch/org Gate-2 path depth", () => {
  it("superscalar/RS/store-buffer/ecall items grade with Living Device prompts", () => {
    const src = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
    for (const id of IDS) {
      expect(src, id).toMatch(new RegExp(`bankId:\\s*"${id}"`));
      expect(src.slice(src.indexOf(id) - 40, src.indexOf(id) + 380), id).toMatch(/Living Device/);
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    const counts: Record<string, number> = {};
    for (const m of src.matchAll(/domainId:\s*"([^"]+)"/g)) counts[m[1]] = (counts[m[1]] || 0) + 1;
    expect(counts.microarchitecture).toBeGreaterThanOrEqual(16);
    expect(counts.computer_org).toBeGreaterThanOrEqual(10);

    const sample =
      generatePathQuiz(31, 130).find((i) => i.bankId === "path.reservation_station") ||
      generatePathQuiz(13, 300).find((i) => i.bankId === "path.reservation_station");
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
