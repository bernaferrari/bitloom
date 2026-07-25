import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { generatePathQuiz, pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { t } from "./i18n";

const IDS = [
  "path.ready_valid",
  "path.handshake_stall",
  "path.cache_tag_hit",
  "path.uart_shift",
] as const;

describe("path quiz interconnect/memory transfer depth", () => {
  it("ready/valid handshake, cache tag, UART framing with PT overlays", () => {
    const src = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
    for (const id of IDS) {
      expect(src, id).toMatch(new RegExp(`bankId:\\s*"${id}"`));
      const at = src.indexOf(`"${id}"`);
      const block = src.slice(Math.max(0, at - 80), at + 420);
      expect(block, id).toMatch(/Living Device/);
      const pt = quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR");
      expect(pt, id).toMatch(/Dispositivo Vivo/);
      expect(pt, id).not.toBe("Living Device fallback");
    }
    const wide = [...generatePathQuiz(2, 30), ...generatePathQuiz(19, 30), ...generatePathQuiz(41, 30)];
    const blob = wide.map((i) => `${i.bankId} ${i.prompt}`).join("\n");
    expect(blob).toMatch(/ready|valid|handshake|tag|UART|cache/i);

    let sample = pathQuizItemByBankId("path.ready_valid") || wide.find((i) => i.bankId === "path.ready_valid");
    if (!sample) {
      for (let seed = 1; seed <= 100 && !sample; seed++) {
        sample = generatePathQuiz(seed, 40).find((i) => i.bankId === "path.ready_valid");
      }
    }
    expect(sample, "ready_valid eventually drawn").toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "transfer fires when ready and valid; backpressure waits when ready stays 0",
      ).ok,
    ).toBe(true);

    expect(t("path.choiceSupport", "en")).toMatch(/^Law:/);
    expect(t("path.handoffSupport", "pt-BR")).toMatch(/^Lei:/);
    expect(t("home.loopTipSupport", "en")).toMatch(/Predict|MIT loop/i);
  });
});
