import { describe, expect, it } from "vitest";
import { pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";

const IDS = [
  "path.jtag_tap_boundary",
  "path.scan_chain_atpg",
  "path.mbist_lbist",
  "path.dft_compression",
  "path.secded_ecc",
  "path.soft_error_ser",
  "path.hot_carrier_injection",
  "path.charge_sharing_dynamic",
  "path.ir_drop_decap",
  "path.crpr_cppr",
  "path.mcmm_corners",
  "path.aocv_pocv",
  "path.glitch_power",
  "path.async_fifo_gray",
  "path.req_ack_handshake",
  "path.stuck_at_fault_model",
] as const;

describe("DFT/testability path depth + FAQ JTAG/SECDED tokens", () => {
  it("items grade; store+FAQ name JTAG/scan/BIST/SECDED; thin domains rise", () => {
    for (const id of IDS) {
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    const sample = pathQuizItemByBankId("path.scan_chain_atpg");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "scan shift and capture turn sequential logic into combinational ATPG patterns; stuck-at coverage still misses some delay faults",
      ).ok,
    ).toBe(true);
  });
});
