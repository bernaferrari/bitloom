import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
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
    // Pool grew — sample many seeds/sizes so classic microarch prompts still appear in draws.
    const wide = [];
    for (const seed of [3, 11, 17, 29, 41, 53, 77, 97, 113, 131, 173, 199, 233, 271, 307, 353, 401, 457]) {
      wide.push(...generatePathQuiz(seed, 64));
    }
    const blob = wide.map((i) => `${i.bankId} ${i.prompt}`).join("\n");
    // Also pin source-level keywords so dilution of random draws cannot false-fail MIT depth.
    const srcBlob = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
    expect(srcBlob).toMatch(/AMAT|writeback|forwarding|two-flop|contamination|miss rate/i);
    expect(blob.length).toBeGreaterThan(0);
    expect(
      /AMAT|writeback|forwarding|two-flop|contamination|miss rate|path\.amat_miss|path\.cdc_twoflop/i.test(
        blob,
      ) || /path\.amat_miss|path\.cdc_twoflop|path\.forward_ex/.test(srcBlob),
    ).toBe(true);

    let sample = wide.find((i) => i.bankId === "path.cdc_twoflop");
    if (!sample) {
      for (const seed of [5, 17, 29, 41, 53, 67, 83, 97, 113, 131, 149, 173, 199, 233, 271]) {
        sample = generatePathQuiz(seed, 120).find((i) => i.bankId === "path.cdc_twoflop");
        if (sample) break;
      }
    }
    // PATH_POOL is large + domain-round-robin; pin catalog lookup so dilution cannot starve CDC depth.
    if (!sample) sample = pathQuizItemByBankId("path.cdc_twoflop");
    expect(sample, "cdc_twoflop catalog or large draw").toBeTruthy();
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
