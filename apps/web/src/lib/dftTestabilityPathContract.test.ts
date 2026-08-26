import { describe, expect, it } from "vitest";
import { pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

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
    const mit = supportFaqItems("en").find((x) => x.id === "mit")!.a;
    for (const tok of [
      "JTAG TAP",
      "scan",
      "MBIST",
      "SECDED",
      "hot-carrier",
      "MCMM",
      "glitch power",
      "async FIFO",
      "req/ack",
    ]) {
      expect(gate2TransferCatalog("en"), tok).toMatch(
        new RegExp(tok.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"),
      );
      expect(mit).toMatch(/Gate-2 transfer catalog lives|Depth themes|Living Device/i);
    }
    expect((mit.match(/Gate-2 transfer catalog/gi) || []).length).toBe(1);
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
