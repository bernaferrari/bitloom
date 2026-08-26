import { describe, expect, it } from "vitest";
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
    for (const id of IDS) {
      const item = pathQuizItemByBankId(id);
      expect(item, id).toBeTruthy();
      expect(item!.prompt, id).toMatch(/Living Device/i);
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    const draw = generatePathQuiz(80, 80);
    expect(new Set(draw.map((i) => i.domainId)).size).toBeGreaterThanOrEqual(4);

    const cat = gate2TransferCatalog("en");
    expect(cat).toMatch(
      /MIPI CSI\/DSI|HDMI\/DisplayPort|I2S\/TDM|ISP|NPU\/TPU|INT8|Winograd|flash attention|AUTOSAR|SOME-IP|DoIP|J1939|SENT|UVM|cocotb|Verilator|SymbiYosys|mutation|retpoline|IBT|LVI|LVDS\/FPD-Link/i,
    );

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
