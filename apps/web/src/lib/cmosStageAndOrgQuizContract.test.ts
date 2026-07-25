import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { CURRICULUM_STAGES } from "./curriculumStages";
import { livingLabsForWeakDomains } from "./domainLivingLabs";
import { generatePathQuiz, pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

const ORG_PATH = [
  "path.single_cycle_map",
  "path.cpi_ideal",
  "path.next_pc_steer",
  "path.code_is_structure",
] as const;

describe("CMOS on boolean stage electives + computer_org path transfer", () => {
  it("boolean capsules include CMOS atoms; cert still has cmos-inv; org/hdl path items grade", () => {
    const boolean = CURRICULUM_STAGES.find((s) => s.id === "boolean")!;
    expect(boolean.capsuleIds).toEqual(
      expect.arrayContaining(["sf.cmos-inv", "sf.cmos-nand", "sf.voltage"]),
    );
    expect(boolean.narrative + boolean.blurb).toMatch(/CMOS/i);
    // not required for stage gate — elective unlock surface
    expect(boolean.requiredIds ?? []).not.toContain("sf.cmos-inv");
    expect([...CERTIFICATION_CAPSULE_IDS]).toContain("sf.cmos-inv");

    const cmos = livingLabsForWeakDomains(["cmos"], 4).map((l) => l.missionId);
    expect(cmos.some((id) => id.includes("cmos"))).toBe(true);

    const hdl = livingLabsForWeakDomains(["combinational_hdl"], 5).map((l) => l.missionId);
    expect(hdl.some((id) => /code-and|kmap|pla|rom|mux/.test(id))).toBe(true);

    const src = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
    for (const id of ORG_PATH) {
      expect(src, id).toMatch(new RegExp(`bankId:\\s*"${id}"`));
      expect(src.slice(src.indexOf(id) - 40, src.indexOf(id) + 350), id).toMatch(/Living Device/);
      const pt = quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR");
      expect(pt, id).toMatch(/Dispositivo Vivo/);
    }

    const wide = [...generatePathQuiz(5, 36), ...generatePathQuiz(17, 36)];
    const blob = wide.map((i) => `${i.bankId} ${i.prompt}`).join("\n");
    expect(blob).toMatch(/single-cycle|CPI|Next-PC|code|structure|datapath|branch/i);

    const sample =
      pathQuizItemByBankId("path.single_cycle_map") ||
      wide.find((i) => i.bankId === "path.single_cycle_map") ||
      (() => {
        for (const seed of [5, 11, 17, 23, 29, 37, 41, 53, 67, 83, 97, 113, 131, 149, 173, 199, 233, 271, 307, 353]) {
          const hit = generatePathQuiz(seed, 160).find((i) => i.bankId === "path.single_cycle_map");
          if (hit) return hit;
        }
        return undefined;
      })();
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "PC addresses IMEM; writeback writes rd; single-cycle map is not a full gate-level core",
      ).ok,
    ).toBe(true);
  });
});
