import { describe, expect, it } from "vitest";
import {
  bootField,
  closedToolDefault,
  defaultAssessmentMode,
  emptyAnswers,
  examTickMs,
  isLastQuestion,
  isTimeUpTick,
  maybeClampIdx,
  nextQuestionIndex,
  pathToastMs,
  shouldRunAutosave,
  shouldRunTimeUp,
  shouldSkipClosedFinalize,
  showDraftBanner,
} from "./assessmentSession";

describe("assessment session leftovers", () => {
  it("keeps default mode, closed-tool default, and session gates", () => {
    expect(defaultAssessmentMode(undefined)).toBe("practice");
    expect(defaultAssessmentMode("exam")).toBe("exam");
    expect(closedToolDefault("exam")).toBe(true);
    expect(closedToolDefault("practice")).toBe(false);
    expect(shouldSkipClosedFinalize(true, true)).toBe(true);
    expect(shouldSkipClosedFinalize(false, true)).toBe(false);
    expect(shouldRunTimeUp(false, false)).toBe(true);
    expect(shouldRunTimeUp(true, false)).toBe(false);
    expect(shouldRunAutosave({ restore: true, hasSummary: false, delayedLocked: false })).toBe(
      true,
    );
    expect(pathToastMs()).toBe(3600);
    expect(nextQuestionIndex(2)).toBe(3);
    expect(isLastQuestion(4, 4)).toBe(true);
    expect(showDraftBanner(true, false)).toBe(true);
    expect(examTickMs()).toBe(1000);
    expect(isTimeUpTick(1)).toBe(true);
    expect(isTimeUpTick(2)).toBe(false);
    expect(emptyAnswers()).toEqual({});
    expect(maybeClampIdx(3, 2)).toBe(2);
    expect(maybeClampIdx(2, 2)).toBeNull();
    expect(bootField(undefined, 0)).toBe(0);
    expect(bootField(4, 0)).toBe(4);
  });
});
