import { describe, expect, it } from "vitest";
import { CURRICULUM_STAGES } from "./curriculumStages";
import { generatePathQuiz, pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { supportFaqItems } from "./supportFaq";

const ADV = [
  "path.scoreboard_intro",
  "path.tomasulo_tag",
  "path.mesi_intro",
  "path.tlb_page",
  "path.exception_epc",
] as const;

describe("advanced post-cert architecture path quiz + residual stage/FAQ polish", () => {
  it("scoreboard/Tomasulo/MESI/TLB/exception items grade; stages name tri-state; logisim names Mealy/open-drain", () => {
    const by = Object.fromEntries(CURRICULUM_STAGES.map((s) => [s.id, s]));
    for (const sid of [
      "boolean",
      "sequential",
      "width",
      "structure",
      "rv32i_build",
      "pipeline",
    ] as const) {
      const stage = by[sid];
      expect(stage).toBeDefined();
      const text = stage!.narrative + " " + stage!.blurb;
      expect(text, sid).toMatch(/Living Device/);
      expect(text, sid).toMatch(/tri-state|open-drain|bus/i);
    }
    const logisim = supportFaqItems("en").find((x) => x.id === "logisim")!.a;
    expect(logisim).toMatch(/CMOS|tri-state|open-drain|Mealy|hazard/i);
    expect(logisim).toMatch(/classification honesty|Law:/i);
    expect(supportFaqItems("pt-BR").find((x) => x.id === "logisim")!.a).toMatch(
      /CMOS|tri-state|open-drain|Mealy|Dispositivo Vivo/i,
    );
    for (const id of ADV) {
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    const wide = [...generatePathQuiz(21, 55), ...generatePathQuiz(77, 55)];
    const blob = wide.map((i) => `${i.bankId} ${i.prompt}`).join("\n");
    expect(blob).toMatch(/scoreboard|Tomasulo|MESI|TLB|exception|EPC|WAR|WAW/i);
    const sample =
      pathQuizItemByBankId("path.mesi_intro") ||
      wide.find((i) => i.bankId === "path.mesi_intro") ||
      (() => {
        for (const seed of [
          5, 11, 17, 23, 29, 37, 41, 53, 67, 83, 97, 113, 131, 149, 173, 199, 233, 271, 307, 353,
        ]) {
          const hit = generatePathQuiz(seed, 160).find((i) => i.bankId === "path.mesi_intro");
          if (hit) return hit;
        }
        return undefined;
      })();
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "MESI Modified Exclusive Shared Invalid; Modified needs writeback",
      ).ok,
    ).toBe(true);
  });
});
