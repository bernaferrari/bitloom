import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { CURRICULUM_STAGES } from "./curriculumStages";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq"
import { generatePathQuiz, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";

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
    const src = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
    for (const id of IDS) {
      expect(src, id).toMatch(new RegExp(`bankId:\\s*"${id}"`));
      expect(src.slice(src.indexOf(id) - 40, src.indexOf(id) + 400), id).toMatch(/Living Device/);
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
      expect(gate2TransferCatalog("pt-BR"), id).toMatch(/ILP|SIMD|atomic|false sharing|MSHR/i);
    }

    const pipe = CURRICULUM_STAGES.find((s) => s.id === "pipeline")!;
    expect(pipe.blurb + " " + pipe.narrative).toMatch(/ILP|SIMD|tournament|Gate-2/i);

    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    const storePt = readFileSync(
      join(__dirname, "../../../desktop/steam/STORE_PAGE.pt-BR.md"),
      "utf8",
    );
    expect(store).toMatch(/ILP|SIMD|atomic|false-sharing|MSHR/i);
    expect(storePt).toMatch(/ILP|SIMD|atomic|false-sharing|MSHR/i);

    const sample =
      (() => {
        for (const seed of [5, 11, 17, 23, 29, 37, 41, 53, 67, 83, 97, 113, 131, 149, 173, 199, 233, 271, 307, 353]) {
          const hit = generatePathQuiz(seed, 160).find((i) => i.bankId === "path.vliw_bundle");
          if (hit) return hit;
        }
        return undefined;
      })() ||
      (() => {
        for (const seed of [5, 11, 17, 23, 29, 37, 41, 53, 67, 83, 97, 113, 131, 149, 173, 199, 233, 271, 307, 353]) {
          const hit = generatePathQuiz(seed, 160).find((i) => i.bankId === "path.vliw_bundle");
          if (hit) return hit;
        }
        return undefined;
      })();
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
