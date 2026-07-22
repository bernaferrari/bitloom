
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ARCHITECTURE_PATHS, chooseArchitecturePath, loadCampaign, saveCampaign } from "./campaignPaths";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const quiz = readFileSync(join(here, "../pages/QuizPage.tsx"), "utf8");
const assess = readFileSync(join(here, "../editor/AssessmentPanel.tsx"), "utf8");
const home = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");

describe("multi-ISA path + exam stranger surfaces", () => {
  it("exposes full architecture path list in studio toast", () => {
    const ids = ARCHITECTURE_PATHS.map((p) => p.id);
    expect(ids).toEqual(
      expect.arrayContaining(["logic_only", "riscv", "arm", "x86", "lc3", "beta"]),
    );
    expect(app).toMatch(/For each=\{ARCHITECTURE_PATHS\}/);
    expect(app).not.toMatch(/ARCHITECTURE_PATHS\.slice\(0,\s*4\)/);
    expect(app).toMatch(/data-path-pick=\{path\.id\}/);
  });

  it("quiz modes and assessment hooks exist", () => {
    expect(quiz).toMatch(/mode === "exam"/);
    expect(quiz).toMatch(/heldout/);
    expect(quiz).toMatch(/practice/);
    expect(assess).toMatch(/data-assessment/);
    expect(assess).toMatch(/timedGate1Exam|heldOutQuiz1/);
    expect(home).toMatch(/data-home-exam/);
    expect(home).toMatch(/data-home-heldout|heldout/);
  });

  it("chooseArchitecturePath persists riscv", () => {
    localStorage.clear();
    saveCampaign({
      completed: [],
      certificationComplete: true,
      pathId: null,
      difficulty: "standard",
    } as never);
    chooseArchitecturePath("riscv", "standard");
    expect(loadCampaign().pathId).toBe("riscv");
  });
});
