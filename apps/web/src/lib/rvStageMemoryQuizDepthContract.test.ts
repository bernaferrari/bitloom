import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { CURRICULUM_STAGES } from "./curriculumStages";
import { livingLabsForWeakDomains } from "./domainLivingLabs";
import { generatePathQuiz, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { supportFaqItems } from "./supportFaq";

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
      wide.find((i) => i.bankId === "path.compulsory_miss") ||
      generatePathQuiz(2, 120).find((i) => i.bankId === "path.compulsory_miss");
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
