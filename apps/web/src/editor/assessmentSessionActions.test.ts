import { describe, expect, it } from "vitest";
import { applyRetryReset, applySubmitStep, sessionNextReview } from "./assessmentSessionActions";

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

const DAY = 24 * 60 * 60 * 1000;
const NOW = new Date(2026, 7, 28, 12, 0);
const OK = { id: "q", ok: true, score: 1 };
const BAD = { id: "q", ok: false, score: 0 };

describe("sessionNextReview", () => {
  it("returns null while nothing is graded, including right after a retry reset", () => {
    expect(sessionNextReview([], NOW)).toBeNull();
    expect(sessionNextReview(applyRetryReset("practice").results, NOW)).toBeNull();
  });

  it("climbs the SM-2-lite ladder with the trailing pass streak", () => {
    expect(sessionNextReview([OK], NOW)).toEqual({
      consecutivePasses: 1,
      intervalDays: 1,
      nextReviewAt: new Date(NOW.getTime() + DAY),
    });
    expect(sessionNextReview([OK, OK], NOW)?.intervalDays).toBe(3);
    expect(sessionNextReview([OK, OK, OK], NOW)?.intervalDays).toBe(7);
    expect(sessionNextReview([OK, OK, OK, OK], NOW)?.intervalDays).toBe(16);
    expect(sessionNextReview([OK, OK, OK, OK, OK, OK], NOW)?.intervalDays).toBe(16);
  });

  it("resets to the 1d rung when the session ends on a fail", () => {
    expect(sessionNextReview([OK, OK, BAD], NOW)).toEqual({
      consecutivePasses: 0,
      intervalDays: 1,
      nextReviewAt: new Date(NOW.getTime() + DAY),
    });
  });
});
