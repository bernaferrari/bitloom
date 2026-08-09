import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { generatePathQuiz, pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";

const IDS = [
  "path.gals_mesochronous",
  "path.source_sync_dqs",
  "path.odt_isi",
  "path.cdr_prbs_ber",
  "path.hbm_cxl_ucie",
  "path.chiplet_home_agent",
  "path.snoop_filter",
  "path.ffe_preemphasis",
  "path.finfet_gaa_backside",
  "path.si_crosstalk_delay",
  "path.bridging_fault",
  "path.async_fifo_gray",
] as const;

describe("GALS/HBM/chiplet path depth (no FAQ wall growth)", () => {
  it("items grade; store names GALS/HBM/CXL/UCIe; FAQ keeps single catalog", () => {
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
    expect(counts.interconnect ?? 0).toBeGreaterThanOrEqual(29);
    expect(counts.computer_org ?? 0).toBeGreaterThanOrEqual(43);
    expect(counts.memory_systems ?? 0).toBeGreaterThanOrEqual(43);
    expect(counts.microarchitecture ?? 0).toBeGreaterThanOrEqual(49);
    expect(counts.cmos ?? 0).toBeGreaterThanOrEqual(31);
    expect(counts.sequential_timing ?? 0).toBeGreaterThanOrEqual(32);
    expect(counts.boolean_algebra ?? 0).toBeGreaterThanOrEqual(25);
    expect(counts.fsm ?? 0).toBeGreaterThanOrEqual(26);

    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    expect(store).toMatch(/GALS|mesochronous|DQS|ODT|ISI|CDR|PRBS|BER|HBM|CXL|UCIe|snoop filter|FFE|FinFET|GAA|bridging|async-FIFO|Gray/i);

    const faq = readFileSync(join(__dirname, "supportFaq.ts"), "utf8");
    const mitA = faq.match(/id:\s*"mit",\s*q:\s*"[^"]+",\s*a:\s*"([^"]*)"/)?.[1] || "";
    expect((mitA.match(/Gate-2 transfer catalog/gi) || []).length).toBe(1);
    expect((mitA.match(/stay optional Gate-2 transfer on Living Device/gi) || []).length).toBe(0);

    // stages still compact
    const stages = readFileSync(join(__dirname, "curriculumStages.ts"), "utf8");
    for (const sid of ["boolean", "pipeline", "structure"] as const) {
      const at = stages.indexOf(`id: "${sid}"`);
      const narr = stages.slice(at, at + 4000).match(/narrative:\s*"([^"]*)"/)?.[1] || "";
      expect(narr.length, sid).toBeLessThan(1600);
      expect(narr, sid).toMatch(/Gate-2 transfer catalog on Living Device/);
    }

    const sample = pathQuizItemByBankId("path.hbm_cxl_ucie");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "HBM stack bandwidth, CXL memory pooling, and UCIe chiplet die-to-die each target different problems; coherence still costs",
      ).ok,
    ).toBe(true);
  });
});
