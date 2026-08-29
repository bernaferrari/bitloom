import { describe, expect, it, vi } from "vitest";
import { evaluateMissionFeedback } from "./missionFeedback";

const mission = { id: "sf.and", title: "AND" } as never;
const check = {
  ok: true,
  missingInputs: [],
  missingOutputs: [],
  rows: [],
  passed: 1,
  total: 1,
} as never;

describe("mission feedback decision", () => {
  it("skips closed, unbound, or celebrating boards without invoking a check", () => {
    const runCheck = vi.fn(() => check);
    expect(
      evaluateMissionFeedback({
        bindingReady: false,
        missionOpen: true,
        celebrationActive: false,
        mission,
        requiresPrediction: false,
        predictionLocked: true,
        check: runCheck,
      }),
    ).toEqual({ kind: "skip" });
    expect(runCheck).not.toHaveBeenCalled();
  });

  it("holds feedback until a required prediction is locked", () => {
    const runCheck = vi.fn(() => check);
    expect(
      evaluateMissionFeedback({
        bindingReady: true,
        missionOpen: true,
        celebrationActive: false,
        mission,
        requiresPrediction: true,
        predictionLocked: false,
        check: runCheck,
      }),
    ).toEqual({ kind: "prediction-pending" });
    expect(runCheck).not.toHaveBeenCalled();
  });

  it("runs exactly one check for an eligible mission", () => {
    const runCheck = vi.fn(() => check);
    const result = evaluateMissionFeedback({
      bindingReady: true,
      missionOpen: true,
      celebrationActive: false,
      mission,
      requiresPrediction: true,
      predictionLocked: true,
      check: runCheck,
    });
    expect(result).toEqual({ kind: "check", mission, result: check });
    expect(runCheck).toHaveBeenCalledOnce();
  });
});
