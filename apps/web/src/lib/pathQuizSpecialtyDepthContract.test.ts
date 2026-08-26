import { describe, expect, it } from "vitest";
import { generatePathQuiz, pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";

const SPECIALTY_BANK = [
  "path.static1_hazard",
  "path.static0_hazard",
  "path.dynamic_hazard",
  "path.tri_state_bus",
  "path.open_drain_pullup",
  "path.noise_fanout",
  "path.branch_predict",
  "path.dont_care_cover",
  "path.majority_sop",
  "path.gray_async",
] as const;

describe("path/Gate-2 quiz specialty MIT transfer depth", () => {
  it("pool includes hazard/bus/predict/don't-care electives with Living Device prompts", () => {
    for (const id of SPECIALTY_BANK) {
      const item = pathQuizItemByBankId(id);
      expect(item, id).toBeTruthy();
      expect(item!.prompt, id).toMatch(/Living Device/);
      expect(item!.keyPhrases.join(" ").length, id).toBeGreaterThan(8);
    }
    const sample = pathQuizItemByBankId("path.static1_hazard");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(sample!, "static-1 momentary glitch needs consensus cover in SOP").ok,
    ).toBe(true);
    expect(generatePathQuiz(7, 8).length).toBeGreaterThan(0);

    for (const id of SPECIALTY_BANK) {
      const enPrompt = "Living Device specialty fallback";
      const pt = quizPromptCopy({ bankId: id, prompt: enPrompt }, "pt-BR");
      expect(pt, id).not.toBe(enPrompt);
      expect(pt, id).toMatch(/Dispositivo Vivo/);
      expect(pt.length, id).toBeGreaterThan(40);
    }
  });
});
