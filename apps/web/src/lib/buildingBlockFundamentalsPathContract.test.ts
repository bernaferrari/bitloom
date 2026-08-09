import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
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
    expect(counts.fsm).toBeGreaterThanOrEqual(61);
    expect(counts.boolean_algebra).toBeGreaterThanOrEqual(59);
    expect(counts.digital_abstraction).toBeGreaterThanOrEqual(64);
    expect(counts.sequential_timing).toBeGreaterThanOrEqual(71);
    expect(counts.interconnect).toBeGreaterThanOrEqual(84);
    expect(counts.cmos).toBeGreaterThanOrEqual(68);
    expect(counts.computer_org).toBeGreaterThanOrEqual(105);
    expect(counts.microarchitecture).toBeGreaterThanOrEqual(91);
    expect(counts.combinational_hdl).toBeGreaterThanOrEqual(59);
    expect(counts.memory_systems).toBeGreaterThanOrEqual(74);
    expect((counts.microarchitecture ?? 0) / (counts.boolean_algebra ?? 1)).toBeLessThan(1.75);
    expect((counts.computer_org ?? 0) / (counts.boolean_algebra ?? 1)).toBeLessThanOrEqual(2.0);

    const draw = generatePathQuiz(17, 6);
    expect(new Set(draw.map((i) => i.domainId)).size).toBeGreaterThanOrEqual(4);

    const cat = gate2TransferCatalog("en");
    expect(cat).toMatch(/Mealy vs Moore/i);
    expect(cat).toMatch(/noise margin VIH\/VIL/i);
    expect(cat).toMatch(/async FIFO Gray pointers/i);
    expect(cat).toMatch(/IEEE-754 basics/i);

    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    expect(store).toMatch(/Mealy\/Moore|noise margin|async FIFO|IEEE-754|Booth/i);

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
