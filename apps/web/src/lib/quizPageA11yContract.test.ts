import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

describe("quiz page a11y landmark", () => {
  it("uses a labelled main landmark for assessment screens", () => {
    const page = readFileSync(join(__dirname, "../pages/QuizPage.tsx"), "utf8");
    expect(page).toMatch(/<main[\s\S]*data-quiz-page/);
    expect(page).toContain('aria-labelledby="quiz-page-title"');
    expect(page).toContain('id="quiz-page-title"');
    expect(page).toContain("</main>");
  });
});
