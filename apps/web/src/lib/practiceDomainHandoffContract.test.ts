
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { generatePracticeQuiz } from "./quiz1Bank";

const here = dirname(fileURLToPath(import.meta.url));
const panel = readFileSync(join(here, "../editor/AssessmentPanel.tsx"), "utf8");
const page = readFileSync(join(here, "../pages/QuizPage.tsx"), "utf8");
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("practice weak-domain handoff + pause map", () => {
  it("filters practice pool toward requested domains", () => {
    const items = generatePracticeQuiz(42, 5, ["cmos", "boolean_algebra"]);
    expect(items.length).toBe(5);
    const hit = items.filter((q) =>
      q.domainId === "cmos" || q.domainId === "boolean_algebra",
    ).length;
    expect(hit).toBeGreaterThanOrEqual(2);
    expect(panel).toMatch(/examWeakDomains/);
    expect(panel).toMatch(/domains=\$\{/);
    expect(page).toMatch(/data-practice-domains/);
    expect(page).toMatch(/domainIds/);
  });

  it("pause overlay exposes keymap and home escapes", () => {
    expect(app).toMatch(/data-pause-keymap/);
    expect(app).toMatch(/data-pause-home/);
    expect(app).toMatch(/data-pause-resume/);
    expect(app).toMatch(/pause\.keymapTitle|Keyboard & controller map/);
  });
});
