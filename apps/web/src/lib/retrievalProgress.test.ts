import { beforeEach, describe, expect, it } from "vitest";
import {
  RETRIEVAL_PROGRESS_KEY,
  applyRetrievalSession,
  emptyRetrievalProgress,
  loadRetrievalProgress,
  nextRetrievalReview,
  parseRetrievalProgress,
  recordRetrievalSession,
} from "./retrievalProgress";

const DAY = 24 * 60 * 60 * 1000;
const T0 = new Date("2026-08-29T12:00:00.000Z");
const ITEMS = [
  { id: "q.bool.1", domainId: "boolean_algebra" },
  { id: "q.bool.2", domainId: "boolean_algebra" },
  { id: "q.seq.1", domainId: "sequential_timing" },
] as const;

beforeEach(() => localStorage.clear());

describe("durable per-skill retrieval progress", () => {
  it("updates each represented skill once and resets only the failed skill", () => {
    const first = applyRetrievalSession(
      emptyRetrievalProgress(),
      ITEMS,
      [
        { id: "q.bool.1", ok: true },
        { id: "q.bool.2", ok: true },
        { id: "q.seq.1", ok: false },
      ],
      T0,
    );
    expect(first.skills.boolean_algebra).toMatchObject({
      consecutivePasses: 1,
      intervalDays: 1,
      lastOutcome: "pass",
    });
    expect(first.skills.sequential_timing).toMatchObject({
      consecutivePasses: 0,
      intervalDays: 1,
      lastOutcome: "fail",
    });

    const second = applyRetrievalSession(
      first,
      ITEMS,
      [
        { id: "q.bool.1", ok: true },
        { id: "q.bool.2", ok: true },
      ],
      new Date(T0.getTime() + DAY),
    );
    expect(second.skills.boolean_algebra).toMatchObject({
      consecutivePasses: 2,
      intervalDays: 3,
    });
    expect(second.skills.sequential_timing).toEqual(first.skills.sequential_timing);
  });

  it("round-trips progress through device-local storage", () => {
    const saved = recordRetrievalSession(ITEMS, [{ id: "q.seq.1", ok: true }], T0, localStorage);
    expect(localStorage.getItem(RETRIEVAL_PROGRESS_KEY)).toContain("sequential_timing");
    expect(loadRetrievalProgress(localStorage)).toEqual(saved);

    // A new call represents a later app session and continues the stored ladder.
    recordRetrievalSession(
      ITEMS,
      [{ id: "q.seq.1", ok: true }],
      new Date(T0.getTime() + DAY),
      localStorage,
    );
    expect(loadRetrievalProgress(localStorage).skills.sequential_timing).toMatchObject({
      consecutivePasses: 2,
      intervalDays: 3,
    });
  });

  it("selects the earliest due review for the requested skills", () => {
    const progress = applyRetrievalSession(
      emptyRetrievalProgress(),
      ITEMS,
      [
        { id: "q.bool.1", ok: true },
        { id: "q.seq.1", ok: false },
      ],
      T0,
    );
    expect(nextRetrievalReview(progress)?.skillId).toBe("boolean_algebra");
    expect(nextRetrievalReview(progress, ["sequential_timing"])?.skillId).toBe("sequential_timing");
    expect(nextRetrievalReview(progress, ["computer_org"])).toBeNull();
  });

  it("fails closed to an empty state for malformed or incompatible storage", () => {
    expect(parseRetrievalProgress("not-json")).toEqual(emptyRetrievalProgress());
    expect(parseRetrievalProgress('{"version":2,"skills":{}}')).toEqual(emptyRetrievalProgress());
  });
});
