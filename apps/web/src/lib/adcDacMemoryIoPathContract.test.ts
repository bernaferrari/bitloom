import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { generatePathQuiz, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { livingLabsForWeakDomains } from "./domainLivingLabs";

const IDS = [
  "path.sar_adc",
  "path.r2r_dac",
  "path.flash_thermometer_adc",
  "path.current_mirror",
  "path.miller_phase_margin",
  "path.sar_fsm_sequence",
  "path.pipeline_adc_stages",
  "path.row_hammer",
  "path.chipkill_ecc",
  "path.fpga_bitstream_scrub",
  "path.sample_hold_aperture",
  "path.sstl_hstl_class",
] as const;

describe("ADC/DAC/memory-IO path depth (no FAQ wall growth)", () => {
  it("items grade; store names SAR/R-2R/row hammer; HDL prefs dense; FAQ catalog single", () => {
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
    expect(counts.combinational_hdl).toBeGreaterThanOrEqual(23);
    expect(counts.boolean_algebra).toBeGreaterThanOrEqual(20);
    expect(counts.fsm).toBeGreaterThanOrEqual(19);
    expect(counts.memory_systems).toBeGreaterThanOrEqual(39);
    expect(counts.computer_org).toBeGreaterThanOrEqual(36);
    expect(counts.digital_abstraction).toBeGreaterThanOrEqual(20);
    expect(counts.interconnect).toBeGreaterThanOrEqual(21);

    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    expect(store).toMatch(/SAR|R-2R|row hammer|chipkill|bitstream|sample-and-hold|SSTL|current mirror/i);
    expect(store).toMatch(/soft-error|soft error|SEU/i);

    const dl = readFileSync(join(__dirname, "domainLivingLabs.ts"), "utf8");
    const prefAt = dl.indexOf("const DOMAIN_LAB_PREFERENCE");
    const elecAt = dl.indexOf("const DOMAIN_SPECIALTY_ELECTIVES");
    const prefBlock = dl.slice(prefAt, elecAt);
    const cs = prefBlock.indexOf("combinational_hdl:");
    const lb = prefBlock.indexOf("[", cs);
    const rb = prefBlock.indexOf("]", lb);
    const hdlLabs = prefBlock.slice(lb, rb + 1).match(/sf\.[a-z0-9-]+/g) || [];
    expect(hdlLabs.length).toBeGreaterThanOrEqual(11);
    expect(livingLabsForWeakDomains(["combinational_hdl", "fsm", "boolean_algebra"], 2).length).toBeGreaterThanOrEqual(5);

    const faq = readFileSync(join(__dirname, "supportFaq.ts"), "utf8");
    const mitA = faq.match(/id:\s*"mit",\s*q:\s*"[^"]+",\s*a:\s*"([^"]*)"/)?.[1] || "";
    expect((mitA.match(/Gate-2 transfer catalog/gi) || []).length).toBe(1);
    expect((mitA.match(/stay optional Gate-2 transfer on Living Device/gi) || []).length).toBe(0);

    let sample: ReturnType<typeof generatePathQuiz>[number] | undefined;
    for (const seed of [0, 9, 19, 29, 39, 49, 69, 89, 109, 129, 149, 179, 209, 239, 269]) {
      sample = generatePathQuiz(seed, 220).find((i) => i.bankId === "path.sar_adc");
      if (sample) break;
    }
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "SAR ADC successive approximation binary-searches a DAC code while sample-and-hold freezes the input",
      ).ok,
    ).toBe(true);
  });
});
