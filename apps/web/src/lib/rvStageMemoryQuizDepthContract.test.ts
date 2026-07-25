import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { CURRICULUM_STAGES } from "./curriculumStages";
import { livingLabsForWeakDomains } from "./domainLivingLabs";
import { generatePathQuiz, pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq"

const MEM_PATH = [
  "path.regfile_we",
  "path.compulsory_miss",
  "path.mem_bit_we",
  "path.onehot_illegal",
] as const;

describe("RV stage specialty electives + memory/FSM path quiz depth", () => {
  it("rv32i_build unlocks predict/datapath electives; memory path items grade", () => {
    const rv = CURRICULUM_STAGES.find((s) => s.id === "rv32i_build")!;
    expect(rv.capsuleIds).toEqual(
      expect.arrayContaining([
        "sf.rv32i-build",
        "sf.branch-predict",
        "sf.datapath1",
        "sf.cpi-reflect",
        "sf.forward-mux",
      ]),
    );
    expect(rv.requiredIds ?? []).not.toContain("sf.branch-predict");
    expect(rv.narrative + rv.blurb).toMatch(/predict|hazard|elective|Living Device/i);

    const mem = livingLabsForWeakDomains(["memory_systems"], 5).map((l) => l.missionId);
    expect(mem.some((id) => /tag-hit|cache-hit|mem-bit|regfile|rom/.test(id))).toBe(true);
    expect(mem.some((id) => /ready-valid|handshake/.test(id))).toBe(true);

    const src = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
    for (const id of MEM_PATH) {
      expect(src, id).toMatch(new RegExp(`bankId:\\s*"${id}"`));
      expect(src.slice(src.indexOf(id) - 50, src.indexOf(id) + 360), id).toMatch(/Living Device/);
      const pt = quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR");
      expect(pt, id).toMatch(/Dispositivo Vivo/);
    }

    const wide = [...generatePathQuiz(6, 40), ...generatePathQuiz(28, 40)];
    const blob = wide.map((i) => `${i.bankId} ${i.prompt}`).join("\n");
    expect(blob).toMatch(/regfile|compulsory|WE|one-hot|cache|miss/i);

    const sample =
      pathQuizItemByBankId("path.compulsory_miss") ||
      wide.find((i) => i.bankId === "path.compulsory_miss") ||
      (() => {
        for (const seed of [5, 11, 17, 23, 29, 37, 41, 53, 67, 83, 97, 113, 131, 149, 173, 199, 233, 271, 307, 353]) {
          const hit = generatePathQuiz(seed, 160).find((i) => i.bankId === "path.compulsory_miss");
          if (hit) return hit;
        }
        return undefined;
      })();
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "compulsory cold miss on first reference; cache fill after the miss",
      ).ok,
    ).toBe(true);

    const soft = supportFaqItems("en").find((x) => x.id === "softlock")!;
    expect(soft.a).toMatch(/closed-tool|CMOS|hazard|Mealy|predict/i);
    expect(soft.a).toMatch(/^Law:/);
  });
});
