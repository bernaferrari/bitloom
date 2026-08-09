/** Held-out Gate-1 exam pass — readiness badge (fullCertificationReady), not a path softlock. */
const KEY = "circuit-studio.exam.v1";

export type ExamRecord = {
  passed: boolean;
  overall: number;
  at?: number | undefined;
  domainScores?: Record<string, number> | undefined;
};

export function defaultExamRecord(): ExamRecord {
  return { passed: false, overall: 0 };
}

export function loadExamRecord(): ExamRecord {
  if (typeof localStorage === "undefined") return defaultExamRecord();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultExamRecord();
    const p = JSON.parse(raw) as ExamRecord;
    const rec: ExamRecord = {
      passed: !!p.passed,
      overall: Number(p.overall) || 0,
    };
    if (p.at !== undefined) rec.at = p.at;
    if (p.domainScores !== undefined) rec.domainScores = p.domainScores;
    return rec;
  } catch {
    return defaultExamRecord();
  }
}

export function saveExamRecord(r: ExamRecord): void {
  if (typeof localStorage === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(r));
}

export function recordExamPass(overall: number, domainScores?: Record<string, number>): ExamRecord {
  const r: ExamRecord = {
    passed: true,
    overall,
    at: Date.now(),
  };
  if (domainScores !== undefined) r.domainScores = domainScores;
  saveExamRecord(r);
  void import("./achievements")
    .then((m) => {
      m.publishAchievementUnlock("exam_cleared");
    })
    .catch(() => {});
  return r;
}

export function examPassed(): boolean {
  return loadExamRecord().passed;
}

export function resetExamRecord(): void {
  saveExamRecord(defaultExamRecord());
}
