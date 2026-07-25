import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { supportFaqItems } from "./supportFaq";
import { CURRICULUM_STAGES } from "./curriculumStages";
import { generatePathQuiz, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";

const IDS = [
  "path.ilp_vs_tlp",
  "path.simd_lane",
  "path.amo_lrsc",
  "path.false_sharing",
  "path.mshr_miss",
  "path.syscall_trap",
] as const;

const FAQ_ALL = [
  "factory",
  "hierarchy",
  "softlock",
  "testStructure",
  "progress",
  "crash",
  "exam",
  "deck",
  "achievements",
  "language",
  "ai",
  "logisim",
  "mit",
  "emptyEndgame",
  "pathChoice",
] as const;

describe("ILP/SIMD/atomic path depth + FAQ OoO coverage", () => {
  it("new items grade; every FAQ names superscalar/ILP/SIMD transfer; store/pipeline foreshadow", () => {
    const src = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
    for (const id of IDS) {
      expect(src, id).toMatch(new RegExp(`bankId:\\s*"${id}"`));
      expect(src.slice(src.indexOf(id) - 40, src.indexOf(id) + 400), id).toMatch(/Living Device/);
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }

    for (const id of FAQ_ALL) {
      const en = supportFaqItems("en").find((x) => x.id === id)!.a;
      const pt = supportFaqItems("pt-BR").find((x) => x.id === id)!.a;
      expect(en, id).toMatch(/superscalar|ILP|SIMD|reservation|store-buffer|atomic/i);
      expect(pt, id).toMatch(/superscalar|ILP|SIMD|reservation|store-buffer|atomic/i);
      expect(en, id).toMatch(/Living Device|Gate-2|Transfer complete/i);
    }

    const pipe = CURRICULUM_STAGES.find((s) => s.id === "pipeline")!;
    expect(pipe.blurb + pipe.narrative).toMatch(/ILP|SIMD|superscalar|Gate-2/i);

    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    expect(store).toMatch(/reservation|directory|superscalar/i);

    const sample =
      generatePathQuiz(41, 150).find((i) => i.bankId === "path.false_sharing") ||
      generatePathQuiz(17, 340).find((i) => i.bankId === "path.false_sharing");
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
