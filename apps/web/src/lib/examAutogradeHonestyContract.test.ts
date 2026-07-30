import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { scoreQuizAnswer, type QuizItem } from "./quiz1Bank";
import { specialtyElectivesForWeakDomains } from "./domainLivingLabs";
import { isArchiveLab, isDistinctLab } from "./distinctLabs";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const panel = readFileSync(join(here, "../editor/AssessmentPanel.tsx"), "utf8");

describe("exam autograde honesty + specialty distinct handoff", () => {
  it("held-out rejects stem-only and short keyword dumps", () => {
    const held: QuizItem = {
      id: "hold.t",
      domainId: "boolean_algebra",
      prompt: "test",
      keyPhrases: ["majority", "sum-of-products", "consensus", "covering"],
      minPhrases: 2,
      heldOut: true,
      difficulty: 2,
    };
    // stem alone on held-out
    expect(scoreQuizAnswer(held, "majoriting coverings enough filler text here").ok).toBe(false);
    // short dump
    expect(scoreQuizAnswer(held, "majority consensus").ok).toBe(false);
    // full clauses with exact phrases
    expect(
      scoreQuizAnswer(
        held,
        "Use majority coverings via sum-of-products consensus when minimizing the cover.",
      ).ok,
    ).toBe(true);

    const practice: QuizItem = { ...held, heldOut: false, id: "prac.t" };
    // practice still allows stem match + shorter floor
    expect(scoreQuizAnswer(practice, "majority covering sum-of-products").ok).toBe(true);
  });

  it("autograde Law/Lei copy + panel wires note", () => {
    for (const key of ["quiz.autogradeNote", "quiz.autogradeNoteHeldout"] as const) {
      expect(t(key, "en")).toMatch(/^Law:/);
      expect(t(key, "pt-BR")).toMatch(/^Lei:/);
      expect(t(key, "en") + t(key, "pt-BR")).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("quiz.autogradeNote", "en")).toMatch(/keyword|practice/i);
    expect(t("quiz.autogradeNoteHeldout", "en")).toMatch(/phrase|stem/i);
    expect(panel).toMatch(/quiz\.autogradeNote/);
    expect(panel).toMatch(/data-exam-autograde-note/);
  });

  it("specialty electives prefer distinct mastery over archive reskins", () => {
    const weak = ["microarchitecture", "memory_systems", "cmos", "interconnect", "boolean_algebra"];
    const specs = specialtyElectivesForWeakDomains(weak, 2);
    expect(specs.length).toBeGreaterThanOrEqual(5);
    const distinctN = specs.filter((s) => isDistinctLab(s.missionId)).length;
    const archiveN = specs.filter((s) => isArchiveLab(s.missionId)).length;
    expect(distinctN).toBeGreaterThanOrEqual(archiveN);
    // first pick per domain should not dump pure archive when distinct exists
    expect(specs.some((s) => isDistinctLab(s.missionId))).toBe(true);
    expect(specs.some((s) => /pipe-hazard|forward-mux|cache-hit|cmos-inv|or-cover|ready-valid/.test(s.missionId))).toBe(
      true,
    );
  });
});
