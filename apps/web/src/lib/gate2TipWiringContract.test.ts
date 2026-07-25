import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { t } from "./i18n";
import { generatePathQuiz, pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";

describe("Gate-2 tip wiring across Home/Quiz/rail + org path depth", () => {
  it("unused tip keys are surfaced; multicycle/ISA/skew items grade", () => {
    for (const k of [
      "coach.gate2Transfer",
      "home.gate2AfterCert",
      "mission.gate2PathTip",
      "living.gate2Elective",
      "rail.gate2Tip",
      "rail.freePlayGate2",
    ] as const) {
      expect(t(k, "en")).toMatch(/^Law:/);
      expect(t(k, "pt-BR")).toMatch(/^Lei:/);
      expect(t(k, "en")).toMatch(/Living Device|Gate-2|MESI|scoreboard|AMAT|ROB/i);
    }

    const home = readFileSync(join(__dirname, "../pages/HomePage.tsx"), "utf8");
    expect(home).toMatch(/data-home-gate2-after-cert/);
    expect(home).toMatch(/home\.gate2AfterCert/);
    expect(home).toMatch(/data-home-gate2-path-quiz/);
    expect(home).toMatch(/data-home-gate2-path-tip/);
    expect(home).toMatch(/mission\.gate2PathTip/);

    const quiz = readFileSync(join(__dirname, "../pages/QuizPage.tsx"), "utf8");
    expect(quiz).toMatch(/data-quiz-gate2-path-tip/);
    expect(quiz).toMatch(/mission\.gate2PathTip/);
    expect(quiz).toMatch(/coach\.gate2Transfer/);
    expect(quiz).toMatch(/mode\(\) === "path"/);

    const app = readFileSync(join(__dirname, "../editor/CircuitStudioApp.tsx"), "utf8");
    expect(app).toMatch(/data-path-delayed-gate2-tip/);
    expect(app).toMatch(/data-free-play-gate2-elective/);
    expect(app).toMatch(/living\.gate2Elective/);

    const mh = readFileSync(join(__dirname, "../editor/MissionRailHost.tsx"), "utf8");
    expect(mh).toMatch(/data-free-play-gate2-elective/);
    expect(mh).toMatch(/living\.gate2Elective/);

    const src = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
    for (const id of ["path.multicycle_cpi", "path.isa_vs_micro", "path.clk_skew_budget"] as const) {
      expect(src).toMatch(new RegExp(`bankId:\\s*"${id}"`));
      expect(src.slice(src.indexOf(id) - 40, src.indexOf(id) + 360)).toMatch(/Living Device/);
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    const wide = [...generatePathQuiz(33, 70), ...generatePathQuiz(99, 70)];
    const sample =
      pathQuizItemByBankId("path.isa_vs_micro") ||
      wide.find((i) => i.bankId === "path.isa_vs_micro") ||
      (() => {
        for (const seed of [5, 11, 17, 23, 29, 37, 41, 53, 67, 83, 97, 113, 131, 149, 173, 199, 233, 271, 307, 353]) {
          const hit = generatePathQuiz(seed, 160).find((i) => i.bankId === "path.isa_vs_micro");
          if (hit) return hit;
        }
        return undefined;
      })();
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "ISA promises a binary interface to software; microarchitecture may change underneath",
      ).ok,
    ).toBe(true);
  });
});
