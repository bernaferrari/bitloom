import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { gate2TransferCatalog } from "./supportFaq";
import { generatePathQuiz, pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";

const IDS = [
  "path.jtag_idcode_bypass",
  "path.jtag_sample_intest",
  "path.jtag_clamp_highz",
  "path.mbist_bisr_repair",
  "path.prpg_edt_compress",
  "path.transition_path_atpg",
  "path.bridge_cell_aware",
  "path.iddq_quiescent",
  "path.sdpd_pocv",
  "path.si_crosstalk_delta",
  "path.signal_em_via_array",
  "path.double_pattern_fill",
  "path.antenna_diode_cdm",
  "path.hbm_mm_esd",
  "path.spef_rc_ir_drop",
  "path.em_signoff_black_wire",
] as const;

describe("JTAG/DFT/signoff path depth", () => {
  it("items grade; catalog names IDCODE/BISR/EDT/SPEF; thin domains rise", () => {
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
    for (const m of src.matchAll(/domainId:\s*"([^"]+)"/g)) {
      const d = m[1];
      if (!d) continue;
      counts[d] = (counts[d] || 0) + 1;
    }
    expect(counts.fsm ?? 0).toBeGreaterThanOrEqual(52);
    expect(counts.memory_systems ?? 0).toBeGreaterThanOrEqual(70);
    expect(counts.combinational_hdl ?? 0).toBeGreaterThanOrEqual(52);
    expect(counts.boolean_algebra ?? 0).toBeGreaterThanOrEqual(49);
    expect(counts.digital_abstraction ?? 0).toBeGreaterThanOrEqual(53);
    expect(counts.sequential_timing ?? 0).toBeGreaterThanOrEqual(60);
    expect(counts.interconnect ?? 0).toBeGreaterThanOrEqual(68);
    expect(counts.cmos ?? 0).toBeGreaterThanOrEqual(60);
    expect(counts.microarchitecture ?? 0).toBeGreaterThanOrEqual(83);
    expect((counts.microarchitecture ?? 0) / (counts.boolean_algebra ?? 1)).toBeLessThan(2.0);
    expect((counts.microarchitecture ?? 0) / (counts.fsm ?? 1)).toBeLessThan(1.8);

    const cat = gate2TransferCatalog("en");
    expect(cat).toMatch(/IDCODE|BYPASS|SAMPLE|INTEST|CLAMP|HIGHZ|BISR|PRPG|EDT|transition|cell-aware|IDDQ|SDPD|POCV|delta-delay|via array|double patterning|CDM|SPEF|EM signoff/i);
    expect(gate2TransferCatalog("pt-BR")).toMatch(/IDCODE|BYPASS|BISR|PRPG|EDT|IDDQ|POCV|SPEF|signoff EM/i);

    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    expect(store.length).toBeGreaterThan(500);
    expect(store).toMatch(/Signal Foundry|Living Device/i);

    const sample = pathQuizItemByBankId("path.jtag_idcode_bypass");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "every TAP must implement IDCODE and BYPASS; BYPASS keeps the scan chain one bit wide per device",
      ).ok,
    ).toBe(true);
  });
});
