import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  gate2TransferCatalog,
  supportFaqItems,
  GATE2_TRANSFER_CATALOG_EN,
} from "./supportFaq";
import { generatePathQuiz, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";

const ALL = [
  "factory",
  "hierarchy",
  "softlock",
  "testStructure",
  "progress",
  "crash",
  "exam",
  "deck",
  "mit",
  "pathChoice",
  "achievements",
  "language",
  "ai",
  "logisim",
  "emptyEndgame",
] as const;

const IDS = [
  "path.rvv_vector_ops",
  "path.rvc_compressed_fetch",
  "path.bitmanip_zba_zbb",
  "path.m_extension_muldiv",
  "path.fpu_fma_subnormal",
  "path.clint_mtime_timer",
  "path.cordic_rotate",
  "path.nco_dds_phase",
  "path.fir_iir_cic",
  "path.pulse_toggle_sync",
  "path.reset_domain_crossing",
  "path.glitch_free_clock_mux",
  "path.integrated_clock_gate",
  "path.prbs_ber_link",
  "path.usb_eth_mac",
  "path.antenna_drc_lvs",
] as const;

describe("FAQ catalog collapse + ISA/DSP/CDC path depth", () => {
  it("every stranger FAQ stays short; full catalog is shared helper; new path items grade", () => {
    for (const id of ALL) {
      const en = supportFaqItems("en").find((x) => x.id === id)!.a;
      const pt = supportFaqItems("pt-BR").find((x) => x.id === id)!.a;
      expect(en.length, id).toBeLessThan(2800);
      expect(pt.length, id).toBeLessThan(3000);
      expect(en, id).toMatch(/^Law:/);
      expect(pt, id).toMatch(/^Lei:/);
      expect(en, id).toMatch(/Living Device/);
      expect(en, id).toMatch(/Transfer complete stays optional/);
      expect(en, id).toMatch(/Gate-2 transfer catalog lives on the MIT topics depth list|Gate-2 transfer catalog lives under/i);
      expect(en, id).not.toMatch(/load-to-use\/bypass\/structural hazards/);
      expect((en.match(/Gate-2 transfer catalog/gi) || []).length, id).toBe(1);
      expect(pt, id).toMatch(/Transferência completa fica opcional/);
      expect(pt, id).toMatch(/catálogo de transferência Gate-2 fica/i);
    }
    const mit = supportFaqItems("en").find((x) => x.id === "mit")!.a;
    expect(mit).toMatch(/Gate-2 transfer catalog lives|Gate-2 transfer catalog|Depth themes|Living Device/i);
    expect(gate2TransferCatalog("en")).toMatch(/Depth themes:|RVV|CMOS|DFT/i);

    expect(gate2TransferCatalog("en")).toBe(GATE2_TRANSFER_CATALOG_EN);
    expect(gate2TransferCatalog("en").length).toBeGreaterThan(4000);
    expect(gate2TransferCatalog("en")).toMatch(/RVV vector ops|CORDIC|ICG|PRBS|antenna/i);
    expect(gate2TransferCatalog("pt-BR")).toMatch(/RVV|CORDIC|ICG|PRBS|antenna/i);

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
    expect(counts.computer_org).toBeGreaterThanOrEqual(76);
    expect(counts.combinational_hdl).toBeGreaterThanOrEqual(47);
    expect(counts.sequential_timing).toBeGreaterThanOrEqual(52);
    expect(counts.digital_abstraction).toBeGreaterThanOrEqual(48);
    expect(counts.interconnect).toBeGreaterThanOrEqual(54);
    expect(counts.cmos).toBeGreaterThanOrEqual(53);
    expect(counts.boolean_algebra).toBeGreaterThanOrEqual(45);

    let sample: ReturnType<typeof generatePathQuiz>[number] | undefined;
    for (const seed of [0, 13, 26, 39, 52, 78, 104, 130, 156, 195, 234, 273, 312, 351, 390]) {
      sample = generatePathQuiz(seed, 240).find((i) => i.bankId === "path.glitch_free_clock_mux");
      if (sample) break;
    }
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "glitch-free clock mux uses break-before-make select so a runt pulse does not clock the flops",
      ).ok,
    ).toBe(true);
  });
});
