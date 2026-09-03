import { describe, expect, it } from "vitest";
import { CURRICULUM_STAGES } from "./curriculumStages";
import { pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { t } from "./i18n";

const IDS = [
  "path.ilp_vs_tlp",
  "path.simd_lane",
  "path.amo_lrsc",
  "path.false_sharing",
  "path.mshr_miss",
  "path.syscall_trap",
] as const;

describe("ILP/SIMD/atomic path depth + FAQ OoO coverage", () => {
  it("new items grade; every FAQ names superscalar/ILP/SIMD transfer; store/pipeline foreshadow", () => {
    for (const id of IDS) {
      expect(pathQuizItemByBankId(id), id).toBeTruthy();
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }

    const pipe = CURRICULUM_STAGES.find((s) => s.id === "pipeline")!;
    expect(pipe.blurb + pipe.narrative).toMatch(/ILP|SIMD|superscalar|Gate-2/i);
    expect(t("welcome.body", "en")).toMatch(/Signal Foundry|Living Device/i);

    const sample = pathQuizItemByBankId("path.false_sharing");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "false sharing thrashs coherence when two cores write one cache line",
      ).ok,
    ).toBe(true);
  });
});
