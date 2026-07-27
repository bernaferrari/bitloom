import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq"
import { generatePathQuiz, pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { CURRICULUM_STAGES } from "./curriculumStages";
import { achievementsForMission } from "./achievements";

const PATH_IDS = [
  "path.cla_vs_ripple",
  "path.demorgan_push",
  "path.karnaugh_group",
  "path.branch_resolve",
] as const;

describe("achievements/pathChoice CMOS FAQ + CLA/De Morgan path quiz", () => {
  it("remaining FAQs name CMOS mastery; CLA/De Morgan/Karnaugh/branch path items grade", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      for (const id of ["achievements", "pathChoice"] as const) {
        const row = supportFaqItems(locale).find((x) => x.id === id)!;
        expect(row.a.length, id).toBeGreaterThan(550);
        expect(row.a, id).toMatch(/Living Device|Dispositivo Vivo/);
        expect(row.a, id).toMatch(/CMOS|pMOS|nMOS|átomos CMOS|miolo CMOS/i);
      }
    }
    const ach = supportFaqItems("en").find((x) => x.id === "achievements")!.a;
    expect(ach).toMatch(/Glitch sense|Bus discipline|Control hazard sense|Output timing|Open the atom|CMOS/i);
    expect(ach).toMatch(/grey is curriculum|Core lab PASS/i);
    expect(ach).toMatch(/^Law:/);
    const path = supportFaqItems("en").find((x) => x.id === "pathChoice")!.a;
    expect(path).toMatch(/De Morgan|K-map|CMOS|path is depth|not a wall/i);
    expect(path).toMatch(/branch-predict|Mealy|tri-state/i);

    expect(achievementsForMission("sf.cmos-inv")).toEqual([]);
    // Open the atom unlocks on forge/inspect guts, not bare structure clear
    expect(achievementsForMission("sf.static-hazard")).toContain("hazard_sense");

    const width = CURRICULUM_STAGES.find((s) => s.id === "width")!;
    expect(width.narrative + width.blurb).toMatch(/CMOS|open-drain|Living Device/i);
    const structure = CURRICULUM_STAGES.find((s) => s.id === "structure")!;
    expect(structure.narrative).toMatch(/CMOS|pMOS|nMOS|Living Device/i);

    const src = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
    for (const id of PATH_IDS) {
      expect(src, id).toMatch(new RegExp(`bankId:\\s*"${id}"`));
      expect(src.slice(src.indexOf(id) - 40, src.indexOf(id) + 360), id).toMatch(/Living Device/);
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    // Larger multi-seed sample: densify waves grow PATH_POOL; fundamentals must still
    // surface under domain round-robin (not only via explicit bankId lookups).
    const wide = [
      ...generatePathQuiz(13, 60),
      ...generatePathQuiz(51, 60),
      ...generatePathQuiz(97, 60),
      ...generatePathQuiz(149, 60),
    ];
    const blob = wide.map((i) => `${i.bankId} ${i.prompt}`).join("\n");
    expect(blob).toMatch(/CLA|De Morgan|Karnaugh|branch|ripple|generate/i);

    const sample =
      pathQuizItemByBankId("path.demorgan_push") ||
      wide.find((i) => i.bankId === "path.demorgan_push") ||
      (() => {
        for (const seed of [5, 11, 17, 23, 29, 37, 41, 53, 67, 83, 97, 113, 131, 149, 173, 199, 233, 271, 307, 353]) {
          const hit = generatePathQuiz(seed, 160).find((i) => i.bankId === "path.demorgan_push");
          if (hit) return hit;
        }
        return undefined;
      })();
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "De Morgan: NOT(A OR B) is NOT A AND NOT B; bubble push keeps the law",
      ).ok,
    ).toBe(true);
  });
});
