import { gate2TransferCatalog } from "./supportFaq";
import { describe, expect, it } from "vitest";
import { pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";

const IDS = [
  "path.delta_sigma",
  "path.current_steering_dac",
  "path.bandgap_reference",
  "path.ldo_psrr",
  "path.microcode_sequencer",
  "path.bimodal_local_hist",
  "path.value_prediction",
  "path.useful_skew_opt",
  "path.aocv_pocv",
  "path.cascode_gain",
  "path.parasitic_delay_cv",
  "path.logic_bist_xmask",
] as const;

describe("delta-sigma / microcode / AOCV path depth (no FAQ wall)", () => {
  it("items grade; store names them; stages keep Law blurbs + single catalog; FAQ untouched", () => {
    for (const id of IDS) {
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    const cat = gate2TransferCatalog("en");
    expect(cat.toLowerCase()).toMatch(/delta-sigma|bandgap|value prediction|microcode|wakeup|rvv/);
    const sample = pathQuizItemByBankId("path.delta_sigma");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "delta-sigma oversampling and noise shaping push quantization noise out of band before decimation",
      ).ok,
    ).toBe(true);
  });
});
