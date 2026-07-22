
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const quizSrc = readFileSync(join(here, "../pages/QuizPage.tsx"), "utf8");
const indexSrc = readFileSync(join(here, "../index.tsx"), "utf8");
const homeSrc = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");

describe("quiz / exam surface honesty", () => {
  it("routes /quiz and disclaims MIT credit", () => {
    expect(indexSrc).toMatch(/path=\"\/quiz\"/);
    expect(quizSrc).toMatch(/Gate 1 timed exam|quiz\.examTitle/);
    expect(quizSrc).toMatch(/not MIT credit|Internal readiness|quiz\.disclaimer/i);
    expect(quizSrc).toMatch(/AssessmentPanel/);
    expect(homeSrc).toMatch(/href=\"\/quiz\?mode=exam\"/);
  });
});
