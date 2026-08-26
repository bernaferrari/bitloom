import { describe, expect, it } from "vitest";
import {
  RETRIEVAL_INTERVAL_DAYS,
  nextConsecutivePasses,
  retrievalIntervalDays,
  scheduleNextReview,
} from "./retrievalSchedule";

const DAY = 24 * 60 * 60 * 1000;
const T0 = new Date(2026, 0, 1);

describe("SM-2-lite retrieval schedule", () => {
  it("schedules the first pass one day out", () => {
    expect(scheduleNextReview(T0, 0, "pass")).toEqual({
      consecutivePasses: 1,
      intervalDays: 1,
      nextReviewAt: new Date(T0.getTime() + 1 * DAY),
    });
  });

  it("grows the interval ladder 1d → 3d → 7d → 16d across the streak", () => {
    expect(retrievalIntervalDays(1)).toBe(1);
    expect(scheduleNextReview(T0, 1, "pass")).toEqual({
      consecutivePasses: 2,
      intervalDays: 3,
      nextReviewAt: new Date(T0.getTime() + 3 * DAY),
    });
    expect(scheduleNextReview(T0, 2, "pass").intervalDays).toBe(7);
    expect(scheduleNextReview(T0, 3, "pass").intervalDays).toBe(16);
  });

  it("caps the interval at 16d however long the streak", () => {
    const capped = scheduleNextReview(T0, 6, "pass");
    expect(capped).toEqual({
      consecutivePasses: 7,
      intervalDays: 16,
      nextReviewAt: new Date(T0.getTime() + 16 * DAY),
    });
    expect(retrievalIntervalDays(100)).toBe(RETRIEVAL_INTERVAL_DAYS.at(-1));
  });

  it("resets to a 1d retry after a fail from any rung", () => {
    expect(scheduleNextReview(T0, 4, "fail")).toEqual({
      consecutivePasses: 0,
      intervalDays: 1,
      nextReviewAt: new Date(T0.getTime() + 1 * DAY),
    });
    expect(nextConsecutivePasses(9, "fail")).toBe(0);
    expect(retrievalIntervalDays(0)).toBe(1);
    // The ladder restarts from the first rung after the reset.
    expect(scheduleNextReview(T0, 0, "pass").intervalDays).toBe(1);
  });

  it("tolerates malformed streak counts without NaN intervals", () => {
    expect(scheduleNextReview(T0, Number.NaN, "pass").intervalDays).toBe(1);
    expect(nextConsecutivePasses(-2, "pass")).toBe(1);
    expect(retrievalIntervalDays(1e9)).toBe(16);
  });
});
