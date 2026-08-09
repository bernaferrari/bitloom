import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { gate2TransferCatalog } from "./supportFaq";
import { generatePathQuiz, pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";

const IDS = [
  "path.mipi_csi_dsi",
  "path.hdmi_displayport",
  "path.i2s_tdm_audio",
  "path.isp_pipeline",
  "path.npu_systolic_int8",
  "path.winograd_attention_hw",
  "path.kv_cache_flash_attn",
  "path.autosar_someip_doip",
  "path.j1939_sent_psi5",
  "path.uvm_agent_sequencer",
  "path.cocotb_verilator",
  "path.symbiyosys_smt",
  "path.mutation_coverage_vplan",
  "path.retpoline_ibt_lvi",
  "path.lvds_fpd_link",
  "path.int8_mac_array",
] as const;

describe("media/ML/verification path depth", () => {
  it("items grade; catalog names MIPI/NPU/UVM/Sby; domain balance holds", () => {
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
    expect(counts.interconnect ?? 0).toBeGreaterThanOrEqual(80);
    expect(counts.digital_abstraction ?? 0).toBeGreaterThanOrEqual(57);
    expect(counts.computer_org ?? 0).toBeGreaterThanOrEqual(99);
    expect(counts.microarchitecture ?? 0).toBeGreaterThanOrEqual(87);
    expect(counts.fsm ?? 0).toBeGreaterThanOrEqual(55);
    expect(counts.combinational_hdl ?? 0).toBeGreaterThanOrEqual(55);
    expect(counts.boolean_algebra ?? 0).toBeGreaterThanOrEqual(52);
    expect(counts.sequential_timing ?? 0).toBeGreaterThanOrEqual(65);
    expect(counts.cmos ?? 0).toBeGreaterThanOrEqual(65);
    expect((counts.microarchitecture ?? 0) / (counts.boolean_algebra ?? 1)).toBeLessThan(2.0);

    const cat = gate2TransferCatalog("en");
    expect(cat).toMatch(/MIPI CSI\/DSI|HDMI\/DisplayPort|I2S\/TDM|ISP|NPU\/TPU|INT8|Winograd|flash attention|AUTOSAR|SOME-IP|DoIP|J1939|SENT|UVM|cocotb|Verilator|SymbiYosys|mutation|retpoline|IBT|LVI|LVDS\/FPD-Link/i);

    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    expect(store.length).toBeGreaterThan(500);
    expect(store).toMatch(/Signal Foundry|Living Device/i);

    const sample = pathQuizItemByBankId("path.kv_cache_flash_attn");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "KV cache avoids recompute of keys/values; flash attention tiling keeps SRAM-bound attention fast",
      ).ok,
    ).toBe(true);
  });
});
