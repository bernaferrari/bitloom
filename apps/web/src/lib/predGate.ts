/** Process-wide gates. Avoids Vite/HMR + giant-module signal drift. */

export type PredDraft = Record<string, "0" | "1">;

export type MissionCheckLike = {
  ok: boolean;
  passed: number;
  total: number;
  rows?: Array<{ ok: boolean; actual: Record<string, string> }>;
  missingInputs?: string[];
  missingOutputs?: string[];
  [key: string]: unknown;
};

type Gate = {
  locked: boolean;
  draft: PredDraft;
  check: MissionCheckLike | null;
  missionId: string | null;
  subs: Set<() => void>;
};

const g = globalThis as unknown as { __csPredGate?: Gate };

function gate(): Gate {
  if (!g.__csPredGate) {
    g.__csPredGate = { locked: false, draft: {}, check: null, missionId: null, subs: new Set() };
  }
  return g.__csPredGate;
}

function emit() {
  try {
    if (typeof document !== "undefined") {
      document.documentElement.dataset.predLocked = gate().locked ? "1" : "0";
      document.documentElement.dataset.predDraft = JSON.stringify(gate().draft ?? {});
    }
  } catch {
    /* ignore */
  }
  for (const s of gate().subs) {
    try {
      s();
    } catch {
      /* ignore */
    }
  }
}

export function subscribePredGate(fn: () => void): () => void {
  gate().subs.add(fn);
  return () => {
    gate().subs.delete(fn);
  };
}

export function getPredictionLocked(): boolean {
  return gate().locked;
}

export function getPredictionDraft(): PredDraft {
  return gate().draft;
}

export function getMissionCheck(): MissionCheckLike | null {
  return gate().check;
}

export function setPredLocked(v: boolean) {
  gate().locked = v;
  emit();
}

export function setPredDraft(next: PredDraft) {
  gate().draft = { ...next };
  emit();
}

export function setMissionCheckGate(check: MissionCheckLike | null) {
  gate().check = check;
  emit();
}

export function resetPredGate(requirePrediction: boolean) {
  const gt = gate();
  gt.draft = {};
  gt.locked = !requirePrediction;
  gt.check = null;
  emit();
}

export function predictionLocked(): boolean {
  return getPredictionLocked();
}
export function predictionDraft(): PredDraft {
  return getPredictionDraft();
}

export function setActiveMissionId(id: string | null) {
  gate().missionId = id;
  emit();
}
export function getActiveMissionId() {
  return gate().missionId;
}


/** Compare locked forecast to first failing Living Device row (MIT commit-then-verify). */
export function predictionMismatchLines(
  draft: PredDraft,
  failOutputs: string[] | null | undefined,
  actual: Record<string, string> | null | undefined,
  expected?: Record<string, string> | null,
): { out: string; predicted: string; actual: string; expected?: string }[] {
  if (!draft || !failOutputs?.length || !actual) return [];
  const lines: { out: string; predicted: string; actual: string; expected?: string }[] = [];
  for (const out of failOutputs) {
    const key = Object.keys(draft).find((k) => k.toUpperCase() === out.toUpperCase()) ?? out;
    const predicted = draft[key] ?? draft[out];
    if (predicted !== "0" && predicted !== "1") continue;
    const act =
      actual[out] ??
      actual[out.toUpperCase()] ??
      actual[out.toLowerCase()] ??
      Object.entries(actual).find(([k]) => k.toUpperCase() === out.toUpperCase())?.[1];
    if (act !== "0" && act !== "1" && act !== "X" && act !== "Z") continue;
    if (String(act) === predicted) continue;
    const exp =
      expected?.[out] ??
      expected?.[out.toUpperCase()] ??
      Object.entries(expected ?? {}).find(([k]) => k.toUpperCase() === out.toUpperCase())?.[1];
    lines.push({
      out,
      predicted,
      actual: String(act),
      ...(exp === "0" || exp === "1" ? { expected: exp } : {}),
    });
  }
  return lines;
}
