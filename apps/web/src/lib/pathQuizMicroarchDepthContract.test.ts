import { describe, expect, it } from "vitest";
import { generatePathQuiz, pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { t } from "./i18n";

const MICRO = [
  "path.amat_miss",
  "path.writeback_mux",
  "path.forward_ex",
  "path.cdc_twoflop",
  "path.contamination_hold",
] as const;

describe("path quiz microarch/CDC/AMAT MIT transfer depth", () => {
  it("pool + PT overlays cover AMAT writeback forward CDC contamination", () => {
    for (const id of MICRO) {
      const item = pathQuizItemByBankId(id);
      expect(item, id).toBeTruthy();
      expect(item!.prompt, id).toMatch(/Living Device/);
      const pt = quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR");
      expect(pt, id).toMatch(/Dispositivo Vivo/);
      expect(pt, id).not.toBe("Living Device fallback");
    }
    const sample = pathQuizItemByBankId("path.cdc_twoflop");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "two-flop synchronizer cuts metastability on async clock domain CDC input",
      ).ok,
    ).toBe(true);
    expect(generatePathQuiz(3, 8).length).toBeGreaterThan(0);

    expect(t("ach.toastSupport", "en")).toMatch(/^Law:/);
    expect(t("ach.toastSupport", "pt-BR")).toMatch(/^Lei:/);
    expect(t("ach.savedLocal", "en")).toMatch(/^Law:/);
    expect(t("ach.savedLocal", "pt-BR")).toMatch(/Dispositivo Vivo/);
  });
});
