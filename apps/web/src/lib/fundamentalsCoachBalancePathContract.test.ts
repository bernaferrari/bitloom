import { describe, expect, it } from "vitest";
import { gate2TransferCatalog } from "./supportFaq";
import { generatePathQuiz, pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { t } from "./i18n";

const IDS = [
  "path.decoder_demux",
  "path.mux_tree_priority",
  "path.radix_bcd_convert",
  "path.sr_d_latch",
  "path.master_slave_edge",
  "path.counter_shift_reg",
  "path.setup_hold_meta",
  "path.sync_fifo_circular",
  "path.ripple_cla_adder",
  "path.hamming_parity_sec",
  "path.vga_hsync_vsync",
  "path.sram6t_dram1t",
  "path.cmos_inverter_vtc",
  "path.pass_transistor_logic",
  "path.single_multi_cycle_cpu",
  "path.harvard_stack_abi",
] as const;

describe("fundamentals path depth + coach Gate-2 balance tip", () => {
  it("items grade; coach tip names domain mix + MIT catalog; thin domains rise", () => {
    const tip = t("coach.gate2Transfer", "en");
    expect(tip).toMatch(/^Law:/);
    expect(tip).toMatch(/domain|mix|boolean|FSM|CMOS/i);
    expect(tip).toMatch(/Support|MIT topics|catalog/i);
    expect(tip).toMatch(/not a second wall|não é uma segunda parede/i);
    expect(t("coach.gate2Transfer", "pt-BR")).toMatch(/^Lei:/);
    expect(t("coach.gate2Transfer", "pt-BR")).toMatch(/domínios|fundamentos|catálogo|MIT/i);
    const draw = generatePathQuiz(42, 6);
    expect(new Set(draw.map((i) => i.domainId)).size).toBeGreaterThanOrEqual(4);
    for (const id of IDS) {
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    const cat = gate2TransferCatalog("en");
    expect(cat).toMatch(
      /decoder\/demux|SR\/D latch|master-slave|setup\/hold|sync FIFO|ripple\/CLA|Hamming SEC|VGA|6T SRAM|inverter VTC|single vs multi-cycle|Harvard|domain-balanced practice/i,
    );
    const sample = pathQuizItemByBankId("path.setup_hold_meta");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "setup and hold windows sit around the clock edge; a synchronizer still helps async inputs against metastability",
      ).ok,
    ).toBe(true);
  });
});
