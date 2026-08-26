import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";
import { pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { CURRICULUM_STAGES } from "./curriculumStages";

const IDS = [
  "path.prime_implicant",
  "path.stuck_at_fault",
  "path.sta_false_path",
  "path.multicycle_path",
  "path.clock_gating",
  "path.direct_mapped_set",
  "path.tag_valid_compare",
  "path.lru_replacement",
  "path.btb_ras",
  "path.sequential_consistency",
  "path.scan_chain_dft",
  "path.signal_integrity_xtalk",
] as const;

describe("STA/DFT/cache-org/BTB path depth", () => {
  it("items grade; FAQs/store/stages name prime/STA/DFT/direct-mapped/BTB", () => {
    for (const id of IDS) {
      const item = pathQuizItemByBankId(id);
      expect(item, id).toBeTruthy();
      expect(quizPromptCopy({ bankId: id, prompt: item!.prompt }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }

    for (const id of ["mit", "pathChoice", "emptyEndgame", "factory", "softlock"] as const) {
      const en = supportFaqItems("en").find((x) => x.id === id)!.a;
      expect(en, id).toMatch(/Gate-2 transfer catalog lives|Gate-2 transfer catalog|Depth themes/i);
      expect(gate2TransferCatalog("en"), id).toMatch(
        /prime implicant|clock gating|direct-mapped|BTB|scan|STA|stuck-at/i,
      );
    }

    for (const sid of ["boolean", "sequential", "width", "structure", "pipeline"] as const) {
      const st = CURRICULUM_STAGES.find((s) => s.id === sid);
      expect(st, sid).toBeTruthy();
      const chunk = st!.narrative + " " + st!.blurb;
      expect(chunk, sid).toMatch(/Living Device/);
      expect(chunk, sid).toMatch(
        /prime implicant|clock gating|direct-mapped|scan chain|BTB|STA|stuck-at|tag\/valid|Gate-2/i,
      );
    }

    const sample = pathQuizItemByBankId("path.direct_mapped_set");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "direct-mapped vs set-associative uses index tag valid bits; associativity cuts conflict misses",
      ).ok,
    ).toBe(true);
  });
});
