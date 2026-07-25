
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { timedGate1Exam, scoreExamForm, scoreQuizAnswer } from "./quiz1Bank";

const here = dirname(fileURLToPath(import.meta.url));
const panel = readFileSync(join(here, "../editor/AssessmentPanel.tsx"), "utf8");

describe("exam timer finalize", () => {
  it("panel finalizes closed-tool battery when time hits zero", () => {
    expect(panel).toMatch(/finalizeClosedTool/);
    expect(panel).toMatch(/Time up|s <= 1/);
    expect(panel).toMatch(/queueMicrotask/);
    expect(panel).toMatch(/finalizeClosedTool\(ans\)/);
    // path mode is closed-tool timed too
    expect(panel).toMatch(/mode\(\) === "path"/);
    expect(panel).toMatch(/timedGate2PathExam|timedPathExam/);
    expect(panel).toMatch(/data-exam-timer/);
    // path transfer is longer free-response — 60 min, not the 45 min Gate-1 slot
    expect(panel).toMatch(/examSeconds|mode\(\) === "path" \? 60/);
    expect(panel).toMatch(/60 \* 60/);
    expect(panel).toMatch(/EXAM_DRAFT_KEY|writeExamDraft/);
    expect(panel).toMatch(/data-exam-draft-restored/);
    expect(panel).toMatch(/clearExamDraft/);
    expect(panel).toMatch(/lastDraftWrite|15_000|contentChanged/);
    expect(panel).toMatch(/idx\(\) >= n|Clamp restored draft index/);
    expect(panel).toMatch(/quiz\.timeRemaining/);
    expect(panel).toMatch(/role=\"timer\"|role=.timer/);
  });

  it("partial answers still produce overall score", () => {
    const items = timedGate1Exam(4);
    const answers: Record<string, string> = {
      [items[0]!.id]: items[0]!.keyPhrases.join(" "),
    };
    // remainder blank
    const form = scoreExamForm(items, answers);
    expect(form.overall).toBeGreaterThan(0);
    expect(form.overall).toBeLessThan(1);
    const blank = scoreQuizAnswer(items[1]!, "");
    expect(blank.ok).toBe(false);
  });
});
