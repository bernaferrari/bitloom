/**
 * SM-2-lite spaced-retrieval scheduler (pure: no storage, no clock access —
 * pass `from` in). Interval ladder 1d → 3d → 7d → 16d, capped at 16d: a pass
 * advances the ladder, a fail resets to the 1d rung. After `n ≥ 1` consecutive
 * passes the next review sits `RETRIEVAL_INTERVAL_DAYS[min(n - 1, 3)]` days
 * out; a fresh or failed item (`n = 0`) reviews in 1 day.
 *
 * Data-side only for now: the assessment session does not yet thread a
 * nextReviewAt seam into editor/AssessmentResultNext.tsx. When a graded
 * session wants to display it, feed `scheduleNextReview(lastGradedAt,
 * consecutivePasses, outcome)` forward as an optional `nextReviewAt?: Date`
 * prop on that component — no change to this module is needed.
 */

export const RETRIEVAL_INTERVAL_DAYS = [1, 3, 7, 16] as const;

export type RetrievalOutcome = "pass" | "fail";

export type RetrievalSchedule = Readonly<{
  /** Consecutive passes after applying the outcome (0 after any fail). */
  consecutivePasses: number;
  /** Days until the next review. */
  intervalDays: number;
  /** Absolute next-review timestamp. */
  nextReviewAt: Date;
}>;

/** Advance the pass streak on a pass; reset to 0 on a fail. */
export function nextConsecutivePasses(
  consecutivePasses: number,
  outcome: RetrievalOutcome,
): number {
  const safe = Number.isFinite(consecutivePasses) ? Math.max(0, Math.floor(consecutivePasses)) : 0;
  return outcome === "fail" ? 0 : safe + 1;
}

/** Interval for the next review given the post-update pass streak. */
export function retrievalIntervalDays(consecutivePasses: number): number {
  const safe = Number.isFinite(consecutivePasses) ? Math.max(0, Math.floor(consecutivePasses)) : 0;
  const rung = Math.min(Math.max(safe, 1), RETRIEVAL_INTERVAL_DAYS.length);
  return RETRIEVAL_INTERVAL_DAYS[rung - 1]!;
}

/** Apply one graded retrieval and schedule the next review. */
export function scheduleNextReview(
  from: Date,
  consecutivePasses: number,
  outcome: RetrievalOutcome,
): RetrievalSchedule {
  const passes = nextConsecutivePasses(consecutivePasses, outcome);
  const intervalDays = retrievalIntervalDays(passes);
  return {
    consecutivePasses: passes,
    intervalDays,
    nextReviewAt: new Date(from.getTime() + intervalDays * 24 * 60 * 60 * 1000),
  };
}
