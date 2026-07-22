import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { labCoachDockAllowed } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const quiz = readFileSync(join(here, "../pages/QuizPage.tsx"), "utf8");
const debug = readFileSync(join(here, "../editor/DebugPanel.tsx"), "utf8");

describe("quiz page + debug panel tips", () => {
  it("keeps early dock calm", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
  });

  it("teaches retrieval mode and causal debug", () => {
    expect(quiz).toMatch(/data-quiz-page/);
    expect(quiz).toMatch(/data-quiz-mode-tip/);
    expect(quiz).toMatch(/data-quiz-mode=/);
    expect(quiz).toMatch(/quiz\.modeExamGoal/);
    expect(quiz).toMatch(/quiz\.modeDelayedGoal/);
    expect(debug).toMatch(/data-debug-tip/);
    expect(debug).toMatch(/debug\.tip/);
    expect(debug).toMatch(/data-debug-tip/);
  });
});
