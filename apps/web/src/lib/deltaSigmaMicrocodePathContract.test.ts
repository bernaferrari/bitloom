import { gate2TransferCatalog } from "./supportFaq";
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { generatePathQuiz, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";

const IDS = [
  "path.delta_sigma",
  "path.current_steering_dac",
  "path.bandgap_reference",
  "path.ldo_psrr",
  "path.microcode_sequencer",
  "path.bimodal_local_hist",
  "path.value_prediction",
  "path.useful_skew_opt",
  "path.aocv_pocv",
  "path.cascode_gain",
  "path.parasitic_delay_cv",
  "path.logic_bist_xmask",
] as const;

describe("delta-sigma / microcode / AOCV path depth (no FAQ wall)", () => {
  it("items grade; store names them; stages keep Law blurbs + single catalog; FAQ untouched", () => {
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
    expect(counts.combinational_hdl).toBeGreaterThanOrEqual(25);
    expect(counts.boolean_algebra).toBeGreaterThanOrEqual(21);
    expect(counts.digital_abstraction).toBeGreaterThanOrEqual(21);
    expect(counts.microarchitecture).toBeGreaterThanOrEqual(45);
    expect(counts.sequential_timing).toBeGreaterThanOrEqual(28);
    expect(counts.cmos).toBeGreaterThanOrEqual(26);
    expect(counts.computer_org).toBeGreaterThanOrEqual(37);

    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    expect(store).toMatch(/delta-sigma|bandgap|microcode|bimodal|value prediction|useful skew|AOCV|cascode|logic BIST|LDO/i);
    expect(store).toMatch(/Gate-2 transfer catalog|stage narrative/i);

    const stages = readFileSync(join(__dirname, "curriculumStages.ts"), "utf8");
    for (const sid of ["boolean", "sequential", "width", "structure", "rv32i_build", "pipeline"] as const) {
      const at = stages.indexOf(`id: "${sid}"`);
      const chunk = stages.slice(at, at + 4000);
      const blurb = chunk.match(/blurb:\s*"([^"]*)"/)?.[1] || "";
      const narr = chunk.match(/narrative:\s*"([^"]*)"/)?.[1] || "";
      expect(blurb, sid).toMatch(/^Law:/);
      expect(blurb.length, sid).toBeLessThan(320);
      expect(narr, sid).toMatch(/Gate-2 transfer catalog on Living Device/);
      expect((narr.match(/stay optional Gate-2/gi) || []).length, sid).toBe(0);
    }

    const faq = readFileSync(join(__dirname, "supportFaq.ts"), "utf8");
    const mitA = faq.match(/id:\s*"mit",\s*q:\s*"[^"]+",\s*a:\s*"([^"]*)"/)?.[1] || "";
    expect((mitA.match(/Gate-2 transfer catalog/gi) || []).length).toBe(1);
    expect((mitA.match(/stay optional Gate-2 transfer on Living Device/gi) || []).length).toBe(0);
    expect(mitA).toMatch(/Gate-2 transfer catalog lives|Depth themes/i);
    const cat = faq.match(/GATE2_TRANSFER_CATALOG_EN = "((?:\\.|[^"\\])*)"/)?.[1] || "";
    expect(cat.toLowerCase()).toMatch(/delta-sigma|bandgap|value prediction|microcode|wakeup|rvv/);

    let sample: ReturnType<typeof generatePathQuiz>[number] | undefined;
    for (const seed of [0, 8, 18, 28, 38, 48, 68, 88, 108, 128, 148, 178, 208, 238, 268]) {
      sample = generatePathQuiz(seed, 220).find((i) => i.bankId === "path.delta_sigma");
      if (sample) break;
    }
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "delta-sigma oversampling and noise shaping push quantization noise out of band before decimation",
      ).ok,
    ).toBe(true);
  });
});
