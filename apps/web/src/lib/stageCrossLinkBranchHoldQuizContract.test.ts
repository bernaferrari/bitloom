import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { CURRICULUM_STAGES } from "./curriculumStages";
import { achievementsForMission } from "./achievements";
import { generatePathQuiz, pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";

const PATH_IDS = ["path.branch_delay_cost", "path.hold_short_path"] as const;

describe("stage specialty cross-links + branch-delay/hold path quiz + CMOS forge-open ach path", () => {
  it("every stage narrative keeps Living Device electives coherent; CMOS structure clear does not freepass atom ach", () => {
    const by = Object.fromEntries(CURRICULUM_STAGES.map((s) => [s.id, s]));
    for (const sid of ["boolean", "sequential", "width", "structure", "rv32i_build", "pipeline"] as const) {
      const text = by[sid].narrative + " " + by[sid].blurb;
      expect(text, sid).toMatch(/Living Device/);
      expect(text, sid).toMatch(/elective|Elective|optional/i);
    }
    expect(by.boolean.narrative).toMatch(/tri-state|open-drain|predict|Living Device/i);
    expect(by.sequential.narrative + by.sequential.blurb).toMatch(/CMOS|hazard|predict|Living Device/i);
    expect(by.width.narrative).toMatch(/hazard|Mealy|predict|Living Device/i);
    expect(by.structure.narrative).toMatch(/predict|Mealy|hazard|Living Device/i);
    expect(by.rv32i_build.narrative).toMatch(/CMOS|Mealy|tri-state|Living Device/i);
    expect(by.pipeline.narrative).toMatch(/CMOS|Mealy|tri-state|Living Device/i);

    // CMOS atom mastery unlocks on forge open (inspect guts), not structure clear alone
    expect(achievementsForMission("sf.cmos-inv")).toEqual([]);
    expect(achievementsForMission("sf.cmos-nand")).toEqual([]);

    const src = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
    for (const id of PATH_IDS) {
      expect(src, id).toMatch(new RegExp(`bankId:\\s*"${id}"`));
      expect(src.slice(src.indexOf(id) - 40, src.indexOf(id) + 360), id).toMatch(/Living Device/);
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    const wide = [...generatePathQuiz(15, 50), ...generatePathQuiz(60, 50)];
    const blob = wide.map((i) => `${i.bankId} ${i.prompt}`).join("\n");
    expect(blob).toMatch(/branch delay|hold|contamination|flush|CPI/i);

    const sample =
      pathQuizItemByBankId("path.branch_delay_cost") ||
      wide.find((i) => i.bankId === "path.branch_delay_cost") ||
      (() => {
        for (const seed of [5, 11, 17, 23, 29, 37, 41, 53, 67, 83, 97, 113, 131, 149, 173, 199, 233, 271, 307, 353]) {
          const hit = generatePathQuiz(seed, 160).find((i) => i.bankId === "path.branch_delay_cost");
          if (hit) return hit;
        }
        return undefined;
      })();
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "branch delay wastes work until resolve; flush or bubble still taxes CPI after mispredict",
      ).ok,
    ).toBe(true);
  });
});
