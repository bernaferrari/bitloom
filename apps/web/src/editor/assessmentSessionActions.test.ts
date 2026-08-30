import { describe, expect, it } from "vitest";
import { applyRetryReset, applySubmitStep } from "./assessmentSessionActions";

describe("assessment session actions leftovers", () => {
  it("returns null submit without an item and resets retry fields", () => {
    expect(
      applySubmitStep({
        item: undefined,
        answer: "x",
        answers: {},
        results: [],
        idx: 0,
        total: 2,
      }),
    ).toBeNull();
    const reset = applyRetryReset("practice");
    expect(reset.idx).toBe(0);
    expect(reset.answer).toBe("");
    expect(reset.results).toEqual([]);
    expect(reset.examSummary).toBeNull();
    expect(reset.seconds).toBe(15 * 60);
  });
});
