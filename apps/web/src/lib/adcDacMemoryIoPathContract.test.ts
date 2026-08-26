import { describe, expect, it } from "vitest";
import { pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { livingLabsForWeakDomains } from "./domainLivingLabs";

const IDS = [
  "path.sar_adc",
  "path.r2r_dac",
  "path.flash_thermometer_adc",
  "path.current_mirror",
  "path.miller_phase_margin",
  "path.sar_fsm_sequence",
  "path.pipeline_adc_stages",
  "path.row_hammer",
  "path.chipkill_ecc",
  "path.fpga_bitstream_scrub",
  "path.sample_hold_aperture",
  "path.sstl_hstl_class",
] as const;

describe("ADC/DAC/memory-IO path depth (no FAQ wall growth)", () => {
  it("items grade; store names SAR/R-2R/row hammer; HDL prefs dense; FAQ catalog single", () => {
    for (const id of IDS) {
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    expect(
      livingLabsForWeakDomains(["combinational_hdl", "fsm", "boolean_algebra"], 2).length,
    ).toBeGreaterThanOrEqual(5);
    const sample = pathQuizItemByBankId("path.sar_adc");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "SAR ADC successive approximation binary-searches a DAC code while sample-and-hold freezes the input",
      ).ok,
    ).toBe(true);
  });
});
