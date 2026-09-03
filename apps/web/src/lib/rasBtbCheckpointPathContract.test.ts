import { describe, expect, it } from "vitest";
import { pathQuizBankIds, pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";

const IDS = [
  "path.return_stack_ras",
  "path.indirect_target_btb",
  "path.checkpoint_rename_clear",
  "path.flag_merge_partial",
  "path.nonly_pass_keeper",
  "path.litho_hotspot_eol",
  "path.bpu_update_timing",
  "path.return_stack_security",
  "path.return_loss_flight",
  "path.unate_vs_binate",
  "path.fsm_retimed_output",
  "path.triple_well_isolation",
] as const;

function domainCounts(): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const id of pathQuizBankIds()) {
    const d = pathQuizItemByBankId(id)?.domainId;
    if (!d) continue;
    counts[d] = (counts[d] || 0) + 1;
  }
  return counts;
}

describe("RAS/BTB/checkpoint path depth", () => {
  it("items grade; FAQ/store name RAS/BTB/checkpoint; domains rise", () => {
    for (const id of IDS) {
      const item = pathQuizItemByBankId(id);
      expect(item, id).toBeTruthy();
      expect(item?.prompt, id).toMatch(/Living Device/);
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    const counts = domainCounts();
    expect(counts.microarchitecture).toBeGreaterThanOrEqual(59);
    expect(counts.cmos).toBeGreaterThanOrEqual(37);
    expect(counts.sequential_timing).toBeGreaterThanOrEqual(35);
    expect(counts.computer_org).toBeGreaterThanOrEqual(51);
    expect(counts.interconnect).toBeGreaterThanOrEqual(37);
    expect(counts.boolean_algebra).toBeGreaterThanOrEqual(32);
    expect(counts.fsm).toBeGreaterThanOrEqual(31);
    expect(counts.digital_abstraction).toBeGreaterThanOrEqual(33);

    const sample = pathQuizItemByBankId("path.return_stack_ras");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "return stack RAS pushes on call and pops on ret; overflow raises mispredict rate",
      ).ok,
    ).toBe(true);
  });
});
