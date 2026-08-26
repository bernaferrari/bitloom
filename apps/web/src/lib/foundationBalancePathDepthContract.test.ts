import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";
import { pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { livingLabsForWeakDomains } from "./domainLivingLabs";

const IDS = [
  "path.maxterm_pos",
  "path.two_level_multilevel",
  "path.shannon_expand",
  "path.valid_drive_levels",
  "path.timing_diagram_edges",
  "path.mealy_moore_latency",
  "path.static_cmos_rail",
  "path.wire_rc_delay",
  "path.spatial_temporal",
  "path.write_through_back",
  "path.amat_equation",
  "path.cpi_equation",
  "path.compulsory_conflict",
  "path.hazard_detection_unit",
] as const;

describe("foundation-balance path depth (AMAT/locality/boolean duals)", () => {
  it("foundation items grade; domain floors rise; FAQs/store/stages name AMAT/locality", () => {
    for (const id of IDS) {
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    for (const id of ["mit", "pathChoice", "emptyEndgame", "factory"] as const) {
      const en = supportFaqItems("en").find((x) => x.id === id)!.a;
      expect(en, id).toMatch(/Gate-2 transfer catalog lives|Gate-2 transfer catalog|Depth themes/i);
      expect(gate2TransferCatalog("en"), id).toMatch(
        /AMAT|spatial|write-through|compulsory|maxterm|two-level/i,
      );
    }
    expect(
      livingLabsForWeakDomains(
        ["digital_abstraction", "memory_systems", "interconnect", "boolean_algebra"],
        2,
      ).length,
    ).toBeGreaterThanOrEqual(6);
    const sample = pathQuizItemByBankId("path.amat_equation");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "AMAT equals hit time plus miss rate times miss penalty; each term has a knob",
      ).ok,
    ).toBe(true);
  });
});
