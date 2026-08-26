import { describe, expect, it } from "vitest";
import { pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { FIRST_HOUR_SOFTLOCK_TIP } from "./firstHour";

const IDS = [
  "path.pulse_latch",
  "path.pecl_cml",
  "path.segmented_dac",
  "path.wilson_folded_cascode",
  "path.charge_pump_buck",
  "path.hci_pbti_aging",
  "path.cram_sefi",
  "path.checkerboard_ndetect",
  "path.fsm_hybrid_encoding",
  "path.dll_clock_mesh",
  "path.buffer_tree_hold",
  "path.cmrr_kickback",
] as const;

describe("first-hour softlock tip UI + mixed path depth", () => {
  it("seed-rescue toast wires FIRST_HOUR_SOFTLOCK_TIP; new path items grade", () => {
    for (const id of IDS) {
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    expect(FIRST_HOUR_SOFTLOCK_TIP).toMatch(/^Law:/);
    expect(FIRST_HOUR_SOFTLOCK_TIP).toMatch(/Living Device/);
    expect(FIRST_HOUR_SOFTLOCK_TIP).toMatch(/Support FAQ/);
    const sample = pathQuizItemByBankId("path.pulse_latch");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "pulse latch short transparency steals time like a soft edge; wide pulses risk hold",
      ).ok,
    ).toBe(true);
  });
});
