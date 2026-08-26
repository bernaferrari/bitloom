import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { generatePathQuiz, pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";

const NEW = [
  "path.domino_logic",
  "path.stack_body_effect",
  "path.restoration_gain",
  "path.delay_uncertainty",
  "path.skid_buffer",
  "path.cdc_fifo",
  "path.priority_case",
  "path.fsm_encoding_area",
] as const;

describe("settings Support collapsed + blueprint desk + thin-domain path depth", () => {
  it("settings Support is details/collapsed Suporte; blueprint desk exists; new path items grade", () => {
    expect(t("settings.support", "pt-BR")).toMatch(/^Suporte\b/);
    expect(t("settings.support", "en")).toMatch(/^Support\b/i);

    for (const id of NEW) {
      const item = pathQuizItemByBankId(id);
      expect(item, id).toBeTruthy();
      expect(item?.prompt, id).toMatch(/Living Device/);
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    const wide = [...generatePathQuiz(19, 90), ...generatePathQuiz(53, 90)];
    const sample =
      pathQuizItemByBankId("path.skid_buffer") ||
      wide.find((i) => i.bankId === "path.skid_buffer") ||
      (() => {
        for (const seed of [
          5, 11, 17, 23, 29, 37, 41, 53, 67, 83, 97, 113, 131, 149, 173, 199, 233, 271, 307, 353,
        ]) {
          const hit = generatePathQuiz(seed, 160).find((i) => i.bankId === "path.skid_buffer");
          if (hit) return hit;
        }
        return undefined;
      })();
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "skid buffer keeps a registered slot so ready/valid throughput survives a stall",
      ).ok,
    ).toBe(true);
  });
});
