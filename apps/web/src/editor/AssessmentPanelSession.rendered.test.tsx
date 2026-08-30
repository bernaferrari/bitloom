import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { AssessmentPanelSession } from "./AssessmentPanelSession";

let rendered: RenderedSolid | undefined;

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
  vi.useRealTimers();
});

async function answerCurrentQuestion(text = "A complete explanation for this answer.") {
  const textarea = rendered?.container.querySelector("textarea");
  const submit = rendered?.container.querySelector(
    "[data-assessment-submit]",
  ) as HTMLButtonElement | null;
  expect(textarea).toBeInstanceOf(HTMLTextAreaElement);
  expect(submit).not.toBeNull();
  if (!(textarea instanceof HTMLTextAreaElement) || !submit) return;
  textarea.value = text;
  textarea.dispatchEvent(new InputEvent("input", { bubbles: true, data: textarea.value }));
  await Promise.resolve();
  expect(submit.disabled).toBe(false);
  submit.click();
  await Promise.resolve();
}

describe("AssessmentPanelSession", () => {
  it("reacts to an answer and advances the mounted practice session", async () => {
    rendered = renderSolid(() => <AssessmentPanelSession mode="practice" />);
    const textarea = rendered.container.querySelector("textarea");
    const submit = rendered.container.querySelector(
      "[data-assessment-submit]",
    ) as HTMLButtonElement | null;
    const prompt = rendered.container.querySelector("[data-assessment-prompt]");
    const examTip = rendered.container.querySelector("[data-exam-tip]") as HTMLDetailsElement;

    expect(textarea).not.toBeNull();
    expect(submit).not.toBeNull();
    expect(submit?.disabled).toBe(true);
    expect(rendered.container.querySelector("[data-assessment-answer-required]")?.textContent).toBe(
      "Write an answer to continue.",
    );
    expect(textarea?.getAttribute("aria-describedby")).toBe("assessment-answer-required");
    expect(examTip.open).toBe(false);
    expect(examTip.querySelector("summary")?.textContent?.trim()).toBe(
      "How practice feedback works",
    );
    expect(
      rendered.container.querySelector("[data-assessment-mode-description]")?.textContent,
    ).toBe("Practice at your own pace. Feedback highlights what to review next.");
    expect(rendered.container.textContent).not.toMatch(/keyword autograde|not MIT questions/i);
    const firstPrompt = prompt?.textContent;
    if (!(textarea instanceof HTMLTextAreaElement)) return;

    await answerCurrentQuestion();

    expect(textarea.value).toBe("");
    expect(prompt?.textContent).not.toBe(firstPrompt);

    for (let question = 2; question <= 5; question += 1) {
      await answerCurrentQuestion(`Complete explanation ${question}.`);
    }
    expect(rendered.container.querySelector("[data-exam-result]")).not.toBeNull();

    const retry = rendered.container.querySelector("[data-exam-retry]") as HTMLButtonElement;
    retry.click();
    await Promise.resolve();
    expect(rendered.container.querySelector("[data-exam-result]")).toBeNull();
    expect(rendered.container.querySelector("textarea")).not.toBeNull();
    expect(
      (rendered.container.querySelector("[data-assessment-submit]") as HTMLButtonElement).disabled,
    ).toBe(true);
  });

  it("updates the visible countdown instead of freezing its initial snapshot", async () => {
    vi.useFakeTimers();
    rendered = renderSolid(() => <AssessmentPanelSession mode="practice" />);
    const timer = rendered.container.querySelector("[data-exam-timer]");
    expect(timer?.textContent).toBe("15:00");

    vi.advanceTimersByTime(1_000);
    await Promise.resolve();

    expect(timer?.textContent).toBe("14:59");
  });
});
