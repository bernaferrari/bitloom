import { describe, expect, it } from "vitest";
import { CURRICULUM_STAGES } from "./curriculumStages";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";
import { pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { t } from "./i18n";

const IDS = [
  "path.tournament_predict",
  "path.uop_cache",
  "path.prefetch_stream",
  "path.victim_cache",
  "path.vliw_bundle",
  "path.ilp_vs_tlp",
  "path.simd_lane",
  "path.amo_lrsc",
  "path.false_sharing",
  "path.mshr_miss",
] as const;

describe("extended ILP/SIMD/predictor/cache path depth + store/FAQ coverage", () => {
  it("tournament/uop/prefetch/victim/VLIW items grade; store+key FAQs name ILP/SIMD", () => {
    for (const id of IDS) {
      expect(pathQuizItemByBankId(id), id).toBeTruthy();
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }

    for (const id of ["mit", "pathChoice", "emptyEndgame"] as const) {
      const en = supportFaqItems("en").find((x) => x.id === id)!.a;
      const pt = supportFaqItems("pt-BR").find((x) => x.id === id)!.a;
      expect(en, id).toMatch(/Gate-2 transfer catalog lives|Gate-2 transfer catalog|Depth themes/i);
      expect(gate2TransferCatalog("en"), id).toMatch(/ILP|SIMD|atomic|false sharing|MSHR/i);
      expect(pt, id).toMatch(/catálogo de transferência Gate-2|Dispositivo Vivo/i);
    }

    const pipe = CURRICULUM_STAGES.find((s) => s.id === "pipeline")!;
    expect(pipe.blurb + " " + pipe.narrative).toMatch(/ILP|SIMD|tournament|Gate-2/i);
    expect(t("welcome.body", "en")).toMatch(/Signal Foundry|Living Device/i);
    expect(t("welcome.body", "pt-BR")).toMatch(/Signal Foundry|Dispositivo Vivo/i);

    const sample = pathQuizItemByBankId("path.vliw_bundle");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "VLIW bundles independent ops at compile time and pads NOPs when ILP is low",
      ).ok,
    ).toBe(true);
  });
});
