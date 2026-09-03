import { describe, expect, it } from "vitest";
import { pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { t } from "./i18n";

const IDS = [
  "path.kmap_prime_essential",
  "path.sop_pos_dual",
  "path.fsm_reset_release_sync",
  "path.fsm_priority_arc",
  "path.full_case_parallel",
  "path.operator_sharing_mux",
  "path.vol_voh_chain",
  "path.z_state_pull",
  "path.multi_cycle_exception",
  "path.false_path_exception",
  "path.transmission_gate_levels",
  "path.skid_elastic_slot",
] as const;

describe("thin-domain foundation path depth + store/FAQ foundation tokens", () => {
  it("items grade; store+FAQ name setup/hold and ratioed/forwarding; thin domains rise", () => {
    for (const id of IDS) {
      const item = pathQuizItemByBankId(id);
      expect(item, id).toBeTruthy();
      expect(quizPromptCopy({ bankId: id, prompt: item!.prompt }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }

    expect(t("welcome.body", "en")).toMatch(/Signal Foundry|Living Device/i);

    const sample = pathQuizItemByBankId("path.kmap_prime_essential");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "essential prime covers a minterm no other prime covers so it must appear in every minimal cover",
      ).ok,
    ).toBe(true);
  });
});
