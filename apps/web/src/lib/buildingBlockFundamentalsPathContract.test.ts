import { describe, expect, it } from "vitest";
import { gate2TransferCatalog } from "./supportFaq";
import { generatePathQuiz, pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";

const IDS = [
  "path.mealy_vs_moore",
  "path.edge_detector_enable",
  "path.gray_johnson_counter",
  "path.magnitude_comparator",
  "path.priority_encoder_tree",
  "path.noise_margin_vih_vil",
  "path.fanout_drive_strength",
  "path.pull_open_drain_schmitt",
  "path.req_ack_handshake",
  "path.async_fifo_pointers",
  "path.timing_diagram_setup_hold",
  "path.xtal_watchdog_clock",
  "path.endian_alignment",
  "path.dma_privilege_trap",
  "path.booth_multiply_basics",
  "path.ieee754_float_basics",
  "path.barrel_shifter_rotate",
  "path.restoring_divide_basics",
] as const;

describe("building-block fundamentals path depth", () => {
  it("items grade; catalog names Mealy/noise margin/FIFO; domain floors hold", () => {
    for (const id of IDS) {
      const item = pathQuizItemByBankId(id);
      expect(item, id).toBeTruthy();
      expect(item!.prompt, id).toMatch(/Living Device/i);
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    const draw = generatePathQuiz(80, 80);
    const counts: Record<string, number> = {};
    for (const item of draw) {
      counts[item.domainId] = (counts[item.domainId] || 0) + 1;
    }
    expect(Object.keys(counts).length).toBeGreaterThanOrEqual(6);
    expect(new Set(draw.map((i) => i.domainId)).size).toBeGreaterThanOrEqual(4);

    const cat = gate2TransferCatalog("en");
    expect(cat).toMatch(/Mealy vs Moore/i);
    expect(cat).toMatch(/noise margin VIH\/VIL/i);
    expect(cat).toMatch(/async FIFO Gray pointers/i);
    expect(cat).toMatch(/IEEE-754 basics/i);

    const sample = pathQuizItemByBankId("path.noise_margin_vih_vil");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "Noise margin NMH is VOH minus VIH and NML is VIL minus VOL so valid levels still reject coupling noise",
      ).ok,
    ).toBe(true);
  });
});
