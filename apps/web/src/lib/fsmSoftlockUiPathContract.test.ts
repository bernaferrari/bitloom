import { describe, expect, it } from "vitest";
import { pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { SOFTLOCK_STRANGER_LAW, SOFTLOCK_STRANGER_TIP } from "./softlockRecovery";
import { FIRST_HOUR_SOFTLOCK_TIP } from "./firstHour";

const IDS = [
  "path.fsm_state_minimize",
  "path.fsm_unreachable",
  "path.fsm_output_registered",
  "path.fsm_two_always",
  "path.eye_diagram_jitter",
  "path.spread_spectrum_clock",
  "path.hold_fix_buffer",
  "path.otp_efuse",
  "path.slew_rate_unity_gain",
  "path.comparator_offset_hyst",
  "path.trace_cache_perceptron",
  "path.retention_galloping",
] as const;

describe("FSM depth + softlock stranger UI wiring", () => {
  it("path items grade; Home/Settings render stranger tip/law; FSM domain floor rises", () => {
    for (const id of IDS) {
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    expect(SOFTLOCK_STRANGER_TIP).toMatch(/Living Device/);
    expect(SOFTLOCK_STRANGER_TIP).toMatch(/Support FAQ/);
    expect(SOFTLOCK_STRANGER_LAW).toMatch(/^Law:/);
    expect(FIRST_HOUR_SOFTLOCK_TIP).toMatch(/Living Device/);
    const sample = pathQuizItemByBankId("path.fsm_state_minimize");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "equivalent FSM states can merge to shrink next-state and output logic",
      ).ok,
    ).toBe(true);
  });
});
