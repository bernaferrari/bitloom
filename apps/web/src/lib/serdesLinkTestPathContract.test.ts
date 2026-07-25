import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { gate2TransferCatalog } from "./supportFaq";
import { generatePathQuiz, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";

const IDS = [
  "path.at_speed_loc_los",
  "path.stuck_open_ndetect",
  "path.ijtag_sib_pdl",
  "path.analog_boundary_loopback",
  "path.internal_bert_eye",
  "path.ctle_ffe_tune",
  "path.ssc_jitter_bathtub",
  "path.pcs_pma_an_lt",
  "path.cxl_io_mem",
  "path.mesh_home_agent",
  "path.directory_full_map",
  "path.power_switch_header",
  "path.level_shifter_iso",
  "path.retention_save_restore",
  "path.cover_property_hole",
  "path.occ_pll_bypass_test",
] as const;

describe("SerDes/link-test + power-intent path depth", () => {
  it("items grade; catalog names BERT/CXL/OCC; domain balance holds", () => {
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
    expect(counts.sequential_timing).toBeGreaterThanOrEqual(62);
    expect(counts.combinational_hdl).toBeGreaterThanOrEqual(53);
    expect(counts.fsm).toBeGreaterThanOrEqual(53);
    expect(counts.digital_abstraction).toBeGreaterThanOrEqual(54);
    expect(counts.interconnect).toBeGreaterThanOrEqual(72);
    expect(counts.computer_org).toBeGreaterThanOrEqual(93);
    expect(counts.memory_systems).toBeGreaterThanOrEqual(71);
    expect(counts.cmos).toBeGreaterThanOrEqual(62);
    expect(counts.boolean_algebra).toBeGreaterThanOrEqual(50);
    expect(counts.microarchitecture).toBeGreaterThanOrEqual(84);
    expect(counts.microarchitecture / counts.boolean_algebra).toBeLessThan(2.0);

    const cat = gate2TransferCatalog("en");
    expect(cat).toMatch(/at-speed|LOC\/LOS|stuck-open|N-detect|IJTAG|BERT|eye scan|CTLE\/FFE|SSC|bathtub|PCS\/PMA|CXL\.io|home agent|full-map directory|power-switch|level-shifter|retention|cover propert|cover properties|OCC/i);
    expect(cat.toLowerCase()).toMatch(/secure boot|em signoff/);

    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    expect(store).toMatch(/at-speed|BERT|CXL\.io|OCC|retention|cover propert|cover properties|IJTAG|eye scan/i);

    let sample: ReturnType<typeof generatePathQuiz>[number] | undefined;
    for (const seed of [0, 19, 38, 57, 76, 114, 152, 190, 228, 285, 342, 399, 456, 513, 570]) {
      sample = generatePathQuiz(seed, 240).find((i) => i.bankId === "path.internal_bert_eye");
      if (sample) break;
    }
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "internal BERT uses on-die PRBS checkers to measure BER during eye scan; JTOL still characterizes jitter tolerance",
      ).ok,
    ).toBe(true);
  });
});
