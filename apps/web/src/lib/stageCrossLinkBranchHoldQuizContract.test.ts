import { describe, expect, it } from "vitest";
import { CURRICULUM_STAGES } from "./curriculumStages";
import { achievementsForMission } from "./achievements";
import { generatePathQuiz, pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";

const PATH_IDS = ["path.branch_delay_cost", "path.hold_short_path"] as const;

describe("stage specialty cross-links + branch-delay/hold path quiz + CMOS forge-open ach path", () => {
  it("every stage narrative keeps Living Device electives coherent; CMOS structure clear does not freepass atom ach", () => {
    const by = Object.fromEntries(CURRICULUM_STAGES.map((s) => [s.id, s]));
    for (const sid of [
      "boolean",
      "sequential",
      "width",
      "structure",
      "rv32i_build",
      "pipeline",
    ] as const) {
      const st = by[sid];
      expect(st).toBeDefined();
      const text = st!.narrative + " " + st!.blurb;
      expect(text, sid).toMatch(/Living Device/);
      expect(text, sid).toMatch(/elective|Elective|optional/i);
    }
    const boolean = by.boolean;
    const sequential = by.sequential;
    const width = by.width;
    const structure = by.structure;
    const rv32i = by.rv32i_build;
    const pipeline = by.pipeline;
    expect(boolean!.narrative).toMatch(/tri-state|open-drain|predict|Living Device/i);
    expect(sequential!.narrative + sequential!.blurb).toMatch(/CMOS|hazard|predict|Living Device/i);
    expect(width!.narrative).toMatch(/hazard|Mealy|predict|Living Device/i);
    expect(structure!.narrative).toMatch(/predict|Mealy|hazard|Living Device/i);
    expect(rv32i!.narrative).toMatch(/CMOS|Mealy|tri-state|Living Device/i);
    expect(pipeline!.narrative).toMatch(/CMOS|Mealy|tri-state|Living Device/i);

    expect(achievementsForMission("sf.cmos-inv")).toEqual([]);
    expect(achievementsForMission("sf.cmos-nand")).toEqual([]);

    for (const id of PATH_IDS) {
      expect(pathQuizItemByBankId(id), id).toBeTruthy();
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    const wide = [...generatePathQuiz(15, 50), ...generatePathQuiz(60, 50)];
    const blob = wide.map((i) => `${i.bankId} ${i.prompt}`).join("\n");
    expect(blob).toMatch(/branch delay|hold|contamination|flush|CPI/i);

    const sample = pathQuizItemByBankId("path.branch_delay_cost");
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
