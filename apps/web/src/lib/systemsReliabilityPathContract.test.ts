import { describe, expect, it } from "vitest";
import { pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { t } from "./i18n";

const IDS = [
  "path.snm_butterfly",
  "path.subthreshold_leakage",
  "path.bti_aging",
  "path.electromigration_rule",
  "path.power_gating_header",
  "path.clock_gating_enable",
  "path.dvfs_operating_point",
  "path.dark_silicon",
  "path.roofline_model",
  "path.amdahl_speedup",
  "path.gustafson_scaled",
  "path.littles_law_queue",
  "path.iron_law_cpi",
  "path.critical_word_first",
  "path.write_allocate_policy",
  "path.fp_round_modes",
] as const;

describe("systems/reliability path depth + FAQ SRT/Amdahl tokens", () => {
  it("items grade; store+FAQ name SNM/BTI/DVFS/Amdahl; domains rise", () => {
    for (const id of IDS) {
      const item = pathQuizItemByBankId(id);
      expect(item, id).toBeTruthy();
      expect(quizPromptCopy({ bankId: id, prompt: item!.prompt }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }

    expect(t("welcome.body", "en")).toMatch(/Signal Foundry|Living Device/i);

    const sample = pathQuizItemByBankId("path.amdahl_speedup");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "Amdahl serial fraction caps parallel speedup so optimizing only the parallel part eventually flattens",
      ).ok,
    ).toBe(true);
  });
});
