import { describe, expect, it } from "vitest";
import { pathQuizBankIds, pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { supportFaqItems } from "./supportFaq";
import { CURRICULUM_STAGES } from "./curriculumStages";
import { t } from "./i18n";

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
    for (const id of IDS) {
      const item = pathQuizItemByBankId(id);
      expect(item, id).toBeTruthy();
      expect(item!.prompt, id).toMatch(/Living Device/);
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    const counts: Record<string, number> = {};
    for (const id of pathQuizBankIds()) {
      const item = pathQuizItemByBankId(id);
      if (!item) continue;
      counts[item.domainId] = (counts[item.domainId] || 0) + 1;
    }
    expect(counts.interconnect ?? 0).toBeGreaterThanOrEqual(29);
    expect(counts.computer_org ?? 0).toBeGreaterThanOrEqual(43);
    expect(counts.memory_systems ?? 0).toBeGreaterThanOrEqual(43);
    expect(counts.microarchitecture ?? 0).toBeGreaterThanOrEqual(49);
    expect(counts.cmos ?? 0).toBeGreaterThanOrEqual(31);
    expect(counts.sequential_timing ?? 0).toBeGreaterThanOrEqual(32);
    expect(counts.boolean_algebra ?? 0).toBeGreaterThanOrEqual(25);
    expect(counts.fsm ?? 0).toBeGreaterThanOrEqual(26);

    expect(t("welcome.body", "en")).toMatch(
      /GALS|mesochronous|DQS|ODT|ISI|CDR|PRBS|BER|HBM|CXL|UCIe|snoop|FFE|FinFET|GAA|bridging|FIFO|Gray|chip|Living Device/i,
    );

    const mit = supportFaqItems("en").find((x) => x.id === "mit")!.a;
    expect((mit.match(/Gate-2 transfer catalog/gi) || []).length).toBe(1);
    expect((mit.match(/stay optional Gate-2 transfer on Living Device/gi) || []).length).toBe(0);

    for (const sid of ["boolean", "pipeline", "structure"] as const) {
      const narr = CURRICULUM_STAGES.find((s) => s.id === sid)!.narrative;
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
