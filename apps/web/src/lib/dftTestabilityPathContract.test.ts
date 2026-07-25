import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { generatePathQuiz, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq"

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
    const src = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
    for (const id of IDS) {
      expect(src, id).toMatch(new RegExp(`bankId:\\s*"${id}"`));
      expect(src.slice(Math.max(0, src.indexOf(id) - 40), src.indexOf(id) + 420), id).toMatch(
        /Living Device/,
      );
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    const counts: Record<string, number> = {};
    for (const m of src.matchAll(/domainId:\s*"([^"]+)"/g)) counts[m[1]] = (counts[m[1]] || 0) + 1;
    expect(counts.fsm).toBeGreaterThanOrEqual(43);
    expect(counts.memory_systems).toBeGreaterThanOrEqual(56);
    expect(counts.combinational_hdl).toBeGreaterThanOrEqual(42);
    expect(counts.digital_abstraction).toBeGreaterThanOrEqual(44);
    expect(counts.cmos).toBeGreaterThanOrEqual(52);
    expect(counts.interconnect).toBeGreaterThanOrEqual(51);
    expect(counts.sequential_timing).toBeGreaterThanOrEqual(48);
    expect(counts.boolean_algebra).toBeGreaterThanOrEqual(42);
    expect(counts.microarchitecture / counts.fsm).toBeLessThan(1.75);

    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    for (const tok of ["JTAG TAP", "scan", "MBIST", "SECDED", "hot-carrier", "MCMM", "glitch power", "async FIFO", "req/ack"]) {
      expect(store, tok).toMatch(new RegExp(tok.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"));
    }

    const mit = supportFaqItems("en").find((x) => x.id === "mit")!.a;
    for (const tok of ["JTAG TAP", "scan", "MBIST", "SECDED", "hot-carrier", "MCMM", "glitch power", "async FIFO", "req/ack"]) {
      expect(gate2TransferCatalog("en"), tok).toMatch(new RegExp(tok.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"));
      expect(mit).toMatch(/Gate-2 transfer catalog lives|Depth themes|Living Device/i);
    }
    expect((mit.match(/Gate-2 transfer catalog/gi) || []).length).toBe(1);

    let sample: ReturnType<typeof generatePathQuiz>[number] | undefined;
    for (const seed of [0, 9, 19, 29, 39, 49, 69, 89, 109, 129, 149, 179, 209, 239, 269]) {
      sample = generatePathQuiz(seed, 240).find((i) => i.bankId === "path.scan_chain_atpg");
      if (sample) break;
    }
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
