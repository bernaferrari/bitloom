import { scheduleNextReview, type RetrievalOutcome } from "./retrievalSchedule";

export const RETRIEVAL_PROGRESS_KEY = "signal-foundry.retrieval-progress.v1";

export type RetrievalReviewState = Readonly<{
  skillId: string;
  consecutivePasses: number;
  intervalDays: number;
  nextReviewAt: string;
  updatedAt: string;
  lastOutcome: RetrievalOutcome;
}>;

export type RetrievalProgress = Readonly<{
  version: 1;
  skills: Readonly<Record<string, RetrievalReviewState>>;
}>;

export type RetrievalStorage = Pick<Storage, "getItem" | "setItem">;
export type RetrievalItem = Readonly<{ id: string; domainId: string }>;
export type RetrievalResult = Readonly<{ id: string; ok: boolean }>;

export function emptyRetrievalProgress(): RetrievalProgress {
  return { version: 1, skills: {} };
}

function safeStorage(storage?: RetrievalStorage | null): RetrievalStorage | null {
  if (storage !== undefined) return storage;
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}

function isReviewState(value: unknown, skillId: string): value is RetrievalReviewState {
  if (!value || typeof value !== "object") return false;
  const row = value as Partial<RetrievalReviewState>;
  return (
    row.skillId === skillId &&
    Number.isFinite(row.consecutivePasses) &&
    Number.isFinite(row.intervalDays) &&
    typeof row.nextReviewAt === "string" &&
    Number.isFinite(Date.parse(row.nextReviewAt)) &&
    typeof row.updatedAt === "string" &&
    Number.isFinite(Date.parse(row.updatedAt)) &&
    (row.lastOutcome === "pass" || row.lastOutcome === "fail")
  );
}

export function parseRetrievalProgress(raw: string | null): RetrievalProgress {
  if (!raw) return emptyRetrievalProgress();
  try {
    const parsed = JSON.parse(raw) as { version?: unknown; skills?: unknown };
    if (parsed.version !== 1 || !parsed.skills || typeof parsed.skills !== "object") {
      return emptyRetrievalProgress();
    }
    const skills: Record<string, RetrievalReviewState> = {};
    for (const [skillId, value] of Object.entries(parsed.skills)) {
      if (isReviewState(value, skillId)) skills[skillId] = value;
    }
    return { version: 1, skills };
  } catch {
    return emptyRetrievalProgress();
  }
}

export function loadRetrievalProgress(storage?: RetrievalStorage | null): RetrievalProgress {
  const target = safeStorage(storage);
  if (!target) return emptyRetrievalProgress();
  try {
    return parseRetrievalProgress(target.getItem(RETRIEVAL_PROGRESS_KEY));
  } catch {
    return emptyRetrievalProgress();
  }
}

export function saveRetrievalProgress(
  progress: RetrievalProgress,
  storage?: RetrievalStorage | null,
): void {
  const target = safeStorage(storage);
  if (!target) return;
  try {
    target.setItem(RETRIEVAL_PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Private browsing and exhausted quotas must not block assessment completion.
  }
}

/** Apply one completed assessment session once per represented skill. */
export function applyRetrievalSession(
  progress: RetrievalProgress,
  items: readonly RetrievalItem[],
  results: readonly RetrievalResult[],
  now: Date,
): RetrievalProgress {
  const skillByItem = new Map(items.map((item) => [item.id, item.domainId]));
  const outcomes = new Map<string, boolean[]>();
  for (const result of results) {
    const skillId = skillByItem.get(result.id);
    if (!skillId) continue;
    const rows = outcomes.get(skillId) ?? [];
    rows.push(result.ok);
    outcomes.set(skillId, rows);
  }
  if (outcomes.size === 0) return progress;

  const skills: Record<string, RetrievalReviewState> = { ...progress.skills };
  for (const [skillId, rows] of outcomes) {
    const outcome: RetrievalOutcome = rows.every(Boolean) ? "pass" : "fail";
    const previousPasses = skills[skillId]?.consecutivePasses ?? 0;
    const schedule = scheduleNextReview(now, previousPasses, outcome);
    skills[skillId] = {
      skillId,
      consecutivePasses: schedule.consecutivePasses,
      intervalDays: schedule.intervalDays,
      nextReviewAt: schedule.nextReviewAt.toISOString(),
      updatedAt: now.toISOString(),
      lastOutcome: outcome,
    };
  }
  return { version: 1, skills };
}

export function recordRetrievalSession(
  items: readonly RetrievalItem[],
  results: readonly RetrievalResult[],
  now: Date,
  storage?: RetrievalStorage | null,
): RetrievalProgress {
  const progress = applyRetrievalSession(loadRetrievalProgress(storage), items, results, now);
  saveRetrievalProgress(progress, storage);
  return progress;
}

/** Earliest scheduled review, optionally restricted to the current form's skills. */
export function nextRetrievalReview(
  progress: RetrievalProgress,
  skillIds?: readonly string[],
): RetrievalReviewState | null {
  const wanted = skillIds?.length ? new Set(skillIds) : null;
  return (
    Object.values(progress.skills)
      .filter((state) => !wanted || wanted.has(state.skillId))
      .sort((left, right) => Date.parse(left.nextReviewAt) - Date.parse(right.nextReviewAt))[0] ??
    null
  );
}
