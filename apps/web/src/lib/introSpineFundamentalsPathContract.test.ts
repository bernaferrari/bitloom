import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { gate2TransferCatalog } from "./supportFaq";
import { generatePathQuiz, pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";

const IDS = [
  "path.one_hot_vs_binary",
  "path.state_min_encoding",
  "path.lfsr_crc_serial",
  "path.pla_pal_rom",
  "path.debounce_sync_input",
  "path.pwm_uart_frame",
  "path.spi_cpol_cpha",
  "path.i2c_start_ack",
  "path.mmio_ivt",
  "path.stack_call_linker",
  "path.forward_stall_delay_slot",
  "path.microcoded_control",
  "path.cache_write_policy",
  "path.tlb_miss_page_walk",
  "path.ps2_keyboard_scan",
  "path.assembler_pseudo_ops",
] as const;

describe("intro-spine fundamentals path depth", () => {
  it("items grade; catalog names one-hot/SPI/I2C/MMIO; domain balance holds", () => {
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
    expect(counts.fsm ?? 0).toBeGreaterThanOrEqual(60);
    expect(counts.boolean_algebra ?? 0).toBeGreaterThanOrEqual(57);
    expect(counts.digital_abstraction ?? 0).toBeGreaterThanOrEqual(61);
    expect(counts.interconnect ?? 0).toBeGreaterThanOrEqual(82);
    expect(counts.computer_org ?? 0).toBeGreaterThanOrEqual(103);
    expect(counts.microarchitecture ?? 0).toBeGreaterThanOrEqual(89);
    expect(counts.memory_systems ?? 0).toBeGreaterThanOrEqual(73);
    expect(counts.sequential_timing ?? 0).toBeGreaterThanOrEqual(68);
    expect(counts.combinational_hdl ?? 0).toBeGreaterThanOrEqual(58);
    expect((counts.microarchitecture ?? 0) / (counts.boolean_algebra ?? 1)).toBeLessThan(1.8);

    // short practice still multi-domain
    const draw = generatePathQuiz(11, 6);
    expect(new Set(draw.map((i) => i.domainId)).size).toBeGreaterThanOrEqual(4);

    const cat = gate2TransferCatalog("en");
    expect(cat).toMatch(/one-hot vs binary/i);
    expect(cat).toMatch(/SPI CPOL\/CPHA/i);
    expect(cat).toMatch(/I2C start\/ACK/i);
    expect(cat).toMatch(/MMIO\/IVT/i);
    expect(cat).toMatch(/TLB miss/i);
    expect(cat).toMatch(/assembler pseudo-ops/i);

    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    expect(store.length).toBeGreaterThan(500);
    expect(store).toMatch(/Signal Foundry|Living Device/i);

    const sample = pathQuizItemByBankId("path.i2c_start_ack");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "I2C start is SDA falling while SCL is high; the receiver drives ACK on the ninth clock",
      ).ok,
    ).toBe(true);
  });
});
