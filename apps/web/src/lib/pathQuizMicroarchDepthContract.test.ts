import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { generatePathQuiz, scorePathQuizAnswer } from "./quiz2Bank";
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
    const src = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
    for (const id of MICRO) {
      expect(src, id).toMatch(new RegExp(`bankId:\\s*"${id}"`));
      const at = src.indexOf(`"${id}"`);
      const block = src.slice(Math.max(0, at - 80), at + 420);
      expect(block, id).toMatch(/Living Device/);
      const pt = quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR");
      expect(pt, id).toMatch(/Dispositivo Vivo/);
      expect(pt, id).not.toBe("Living Device fallback");
    }
    const wide = [
      ...generatePathQuiz(3, 28),
      ...generatePathQuiz(11, 28),
      ...generatePathQuiz(77, 28),
    ];
    const blob = wide.map((i) => `${i.bankId} ${i.prompt}`).join("\n");
    expect(blob).toMatch(/AMAT|writeback|forwarding|two-flop|contamination|miss rate/i);

    const sample =
      wide.find((i) => i.bankId === "path.cdc_twoflop") ||
      generatePathQuiz(5, 90).find((i) => i.bankId === "path.cdc_twoflop");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "two-flop synchronizer cuts metastability on async clock domain CDC input",
      ).ok,
    ).toBe(true);

    expect(t("ach.toastSupport", "en")).toMatch(/^Law:/);
    expect(t("ach.toastSupport", "pt-BR")).toMatch(/^Lei:/);
    expect(t("ach.savedLocal", "en")).toMatch(/^Law:/);
    expect(t("ach.savedLocal", "pt-BR")).toMatch(/Dispositivo Vivo/);
  });
});
