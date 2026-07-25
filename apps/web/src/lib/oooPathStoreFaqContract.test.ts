import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { CURRICULUM_STAGES } from "./curriculumStages";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq"
import { generatePathQuiz, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";

const IDS = [
  "path.mem_disambig",
  "path.rob_retire",
  "path.snoop_vs_directory",
  "path.csr_interrupt",
  "path.superscalar_issue",
  "path.reservation_station",
  "path.store_buffer",
  "path.ecall_privilege",
] as const;

describe("OoO/coherence/interrupt path depth + store/FAQ/pipeline foreshadow", () => {
  it("new items grade; store/FAQ/pipeline name superscalar/RS depth", () => {
    const src = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
    for (const id of IDS) {
      expect(src, id).toMatch(new RegExp(`bankId:\\s*"${id}"`));
      expect(src.slice(src.indexOf(id) - 40, src.indexOf(id) + 400), id).toMatch(/Living Device/);
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }

    const pipe = CURRICULUM_STAGES.find((s) => s.id === "pipeline")!;
    expect(pipe.narrative + " " + pipe.blurb).toMatch(/superscalar|reservation|store-buffer|Gate-2/i);
    expect(pipe.narrative + " " + pipe.blurb).toMatch(/Living Device/);

    for (const id of ["mit", "emptyEndgame", "pathChoice"] as const) {
      const en = supportFaqItems("en").find((x) => x.id === id)!.a;
      const pt = supportFaqItems("pt-BR").find((x) => x.id === id)!.a;
      expect(en, id).toMatch(/Gate-2 transfer catalog lives|Gate-2 transfer catalog|Depth themes/i);
      expect(gate2TransferCatalog("en"), id).toMatch(/superscalar|reservation|store buffer|ecall|ROB retire/i);
      expect(pt, id).toMatch(/catálogo de transferência Gate-2|Dispositivo Vivo/i);
      expect(gate2TransferCatalog("pt-BR"), id).toMatch(/superscalar|reservation|store buffer|ecall|ROB/i);
      expect(en, id).toMatch(/Living Device|Transfer complete|Gate-2/i);
    }

    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    const storePt = readFileSync(
      join(__dirname, "../../../desktop/steam/STORE_PAGE.pt-BR.md"),
      "utf8",
    );
    expect(store).toMatch(/superscalar|reservation|store buffer|ecall/i);
    expect(storePt).toMatch(/superscalar|reservation|store buffer|ecall/i);

    const sample =
      (() => {
        for (const seed of [5, 11, 17, 23, 29, 37, 41, 53, 67, 83, 97, 113, 131, 149, 173, 199, 233, 271, 307, 353]) {
          const hit = generatePathQuiz(seed, 160).find((i) => i.bankId === "path.rob_retire");
          if (hit) return hit;
        }
        return undefined;
      })() ||
      (() => {
        for (const seed of [5, 11, 17, 23, 29, 37, 41, 53, 67, 83, 97, 113, 131, 149, 173, 199, 233, 271, 307, 353]) {
          const hit = generatePathQuiz(seed, 160).find((i) => i.bankId === "path.rob_retire");
          if (hit) return hit;
        }
        return undefined;
      })();
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "ROB retire in order keeps exceptions precise after out-of-order execute",
      ).ok,
    ).toBe(true);
  });
});
