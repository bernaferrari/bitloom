import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { gate2TransferCatalog } from "./supportFaq";
import { generatePathQuiz, scorePathQuizAnswer } from "./quiz2Bank";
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

    // practice draws still multi-domain after fundamentals land
    const draw = generatePathQuiz(42, 6);
    expect(new Set(draw.map((i) => i.domainId)).size).toBeGreaterThanOrEqual(4);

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
    expect(counts.boolean_algebra).toBeGreaterThanOrEqual(55);
    expect(counts.fsm).toBeGreaterThanOrEqual(58);
    expect(counts.sequential_timing).toBeGreaterThanOrEqual(67);
    expect(counts.combinational_hdl).toBeGreaterThanOrEqual(57);
    expect(counts.digital_abstraction).toBeGreaterThanOrEqual(59);
    expect(counts.cmos).toBeGreaterThanOrEqual(67);
    expect(counts.computer_org).toBeGreaterThanOrEqual(101);
    expect(counts.microarchitecture / counts.boolean_algebra).toBeLessThan(1.8);

    const cat = gate2TransferCatalog("en");
    expect(cat).toMatch(/decoder\/demux|SR\/D latch|master-slave|setup\/hold|sync FIFO|ripple\/CLA|Hamming SEC|VGA|6T SRAM|inverter VTC|single vs multi-cycle|Harvard|domain-balanced practice/i);

    const assess = readFileSync(join(__dirname, "../editor/AssessmentPanel.tsx"), "utf8");
    expect(assess).toMatch(/coach\.gate2Transfer/);

    let sample: ReturnType<typeof generatePathQuiz>[number] | undefined;
    for (const seed of [0, 8, 16, 24, 32, 48, 64, 80, 96, 128, 160, 192, 224, 256, 320]) {
      sample = generatePathQuiz(seed, 24).find((i) => i.bankId === "path.setup_hold_meta");
      if (sample) break;
    }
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
