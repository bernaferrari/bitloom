import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { CURRICULUM_STAGES } from "./curriculumStages";
import { generatePathQuiz, scorePathQuizAnswer } from "./quiz2Bank";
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
    for (const sid of ["boolean", "sequential", "width", "structure", "rv32i_build", "pipeline"] as const) {
      const text = by[sid].narrative + " " + by[sid].blurb;
      expect(text, sid).toMatch(/Living Device/);
      expect(text, sid).toMatch(/tri-state|open-drain|bus/i);
    }

    const logisim = supportFaqItems("en").find((x) => x.id === "logisim")!.a;
    expect(logisim).toMatch(/CMOS|tri-state|open-drain|Mealy|hazard/i);
    expect(logisim).toMatch(/classification honesty|Law:/i);
    expect(supportFaqItems("pt-BR").find((x) => x.id === "logisim")!.a).toMatch(
      /CMOS|tri-state|open-drain|Mealy|Dispositivo Vivo/i,
    );

    const src = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
    for (const id of ADV) {
      expect(src, id).toMatch(new RegExp(`bankId:\\s*"${id}"`));
      expect(src.slice(src.indexOf(id) - 40, src.indexOf(id) + 380), id).toMatch(/Living Device/);
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }

    const wide = [...generatePathQuiz(21, 55), ...generatePathQuiz(77, 55)];
    const blob = wide.map((i) => `${i.bankId} ${i.prompt}`).join("\n");
    expect(blob).toMatch(/scoreboard|Tomasulo|MESI|TLB|exception|EPC|WAR|WAW/i);

    const sample =
      wide.find((i) => i.bankId === "path.mesi_intro") ||
      generatePathQuiz(9, 160).find((i) => i.bankId === "path.mesi_intro");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "MESI Modified Exclusive Shared Invalid; Modified needs writeback",
      ).ok,
    ).toBe(true);

    const bar = readFileSync(join(__dirname, "../../docs/STEAM_MIT_QUALITY_BAR.md"), "utf8");
    expect(bar).toMatch(/scoreboard|Tomasulo|MESI|TLB/i);
  });
});
