import { describe, expect, it } from "vitest";
import { pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { t } from "./i18n";

const IDS = [
  "path.petrick_cyclic_cover",
  "path.hazard_free_cover",
  "path.one_hot_hazard",
  "path.async_assert_sync_deassert",
  "path.wallace_dadda_tree",
  "path.carry_save_adder",
  "path.read_gate_training",
  "path.refresh_steal",
  "path.tlb_shootdown",
  "path.load_queue_disambig",
  "path.directory_coherence",
  "path.privilege_pmp",
] as const;

describe("arith/coherence path depth + stageOpens Law toast", () => {
  it("items grade; store+FAQ name Petrick/Wallace/TLB/PMP; stageOpens is Law-led", () => {
    for (const id of IDS) {
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    const opens = t("toast.stageOpens", "en");
    expect(opens).toMatch(/^Law:/);
    expect(opens).toMatch(/opens \{list\} on Living Device/i);
    expect(opens).toMatch(/Living Device/);
    expect(t("toast.stageOpens", "pt-BR")).toMatch(/^Lei:/);
    const sample = pathQuizItemByBankId("path.carry_save_adder");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "carry-save defers propagate across a multi-operand sum until a final CPA dominates delay",
      ).ok,
    ).toBe(true);
  });
});
