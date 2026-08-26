import { domainById, READINESS } from "../lib/foundryCurriculum";
import { domainCopy } from "../lib/foundryCopy";
import type { LocaleId } from "../lib/i18n";
import {
  generatePracticeQuiz,
  heldOutQuiz1,
  timedGate1Exam,
  type QuizItem,
} from "../lib/quiz1Bank";
import { timedGate2PathExam } from "../lib/quiz2Bank";

export type AssessmentMode = "practice" | "heldout" | "exam" | "path" | "delayed";

export type ExamResultRow = { id: string; ok: boolean; score: number; repairHint?: string };

export type ExamDraft = {
  mode: string;
  seed: number;
  idx: number;
  seconds: number;
  answers: Record<string, string>;
  results: ExamResultRow[];
  answer: string;
  savedAt: number;
};

export const EXAM_DRAFT_KEY = "circuit-studio.examDraft.v1";
export const EXAM_WEAK_DOMAINS_KEY = "circuit-studio.examWeakDomains";
export const EXAM_DRAFT_MAX_MS = 4 * 60 * 60 * 1000;

const DOMAIN_FALLBACK: Record<string, { en: string; pt: string }> = {
  cmos: { en: "CMOS logic", pt: "Lógica CMOS" },
  boolean_algebra: { en: "Boolean algebra", pt: "Álgebra booleana" },
  digital_abstraction: { en: "Digital abstraction", pt: "Abstração digital" },
  sequential_timing: { en: "Sequential timing", pt: "Timing sequencial" },
  fsm: { en: "Finite-state machines", pt: "Máquinas de estados finitos" },
  combinational_hdl: { en: "Combinational structure", pt: "Estrutura combinacional" },
  microarchitecture: { en: "Microarchitecture", pt: "Microarquitetura" },
  memory_systems: { en: "Memory systems", pt: "Sistemas de memória" },
  interconnect: { en: "Interconnect & handshakes", pt: "Interconexão e handshakes" },
  computer_org: { en: "Computer organization", pt: "Organização de computadores" },
  arithmetic: { en: "Arithmetic", pt: "Aritmética" },
  memory: { en: "Memory", pt: "Memória" },
  verification: { en: "Verification", pt: "Verificação" },
};

export function humanizeDomain(id: string, locale: LocaleId = "en"): string {
  const d = domainById(id);
  if (d) return domainCopy(id, locale, d).title;
  const hit = DOMAIN_FALLBACK[id];
  if (hit) return locale === "pt-BR" ? hit.pt : hit.en;
  return id.replace(/_/g, " ");
}

export function parseExamDraft(
  raw: string | null,
  mode: string,
  now = Date.now(),
): ExamDraft | null {
  if (!raw) return null;
  try {
    const d = JSON.parse(raw) as ExamDraft;
    if (!d || d.mode !== mode) return null;
    if (typeof d.seed !== "number" || typeof d.idx !== "number") return null;
    if (now - (d.savedAt || 0) > EXAM_DRAFT_MAX_MS) return null;
    return d;
  } catch {
    return null;
  }
}

export function readExamDraft(mode: string, now = Date.now()): ExamDraft | null {
  try {
    return parseExamDraft(sessionStorage.getItem(EXAM_DRAFT_KEY), mode, now);
  } catch {
    return null;
  }
}

export function writeExamDraft(d: ExamDraft): void {
  try {
    sessionStorage.setItem(EXAM_DRAFT_KEY, JSON.stringify(d));
  } catch {
    /* private / quota */
  }
}

export function clearExamDraft(): void {
  try {
    sessionStorage.removeItem(EXAM_DRAFT_KEY);
  } catch {
    /* private */
  }
}

export function persistExamWeakDomains(domainFail: string[]): void {
  if (!domainFail.length) return;
  try {
    sessionStorage.setItem(EXAM_WEAK_DOMAINS_KEY, JSON.stringify(domainFail));
  } catch {
    /* private */
  }
}

export function loadStoredWeakDomains(): string[] {
  try {
    const raw = sessionStorage.getItem(EXAM_WEAK_DOMAINS_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function isGradedClosedMode(mode: AssessmentMode): boolean {
  return mode === "exam" || mode === "heldout" || mode === "delayed" || mode === "path";
}

export function shouldRestoreExamDraft(mode: AssessmentMode): boolean {
  return isGradedClosedMode(mode);
}

export function examSecondsForMode(mode: AssessmentMode): number {
  if (mode === "path") return 60 * 60;
  if (mode === "exam" || mode === "heldout" || mode === "delayed") return 45 * 60;
  return 15 * 60;
}

export function initialExamSeconds(
  mode: AssessmentMode,
  draft: Pick<ExamDraft, "seconds"> | null,
): number {
  return draft && draft.seconds > 0 ? draft.seconds : examSecondsForMode(mode);
}

export function formatExamMmss(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const r = seconds % 60;
  return `${m}:${r.toString().padStart(2, "0")}`;
}

export function nextExamSessionSeed(current: number): number {
  return ((current + 9973) % 100000) + 1;
}

export function clampExamIdx(idx: number, itemCount: number): number {
  if (itemCount > 0 && idx >= itemCount) return Math.max(0, itemCount - 1);
  return idx;
}

export function examDraftSignature(draft: {
  mode: string;
  seed: number;
  idx: number;
  answers: Record<string, string>;
  answer: string;
  results: { length: number };
}): string {
  return `${draft.mode}|${draft.seed}|${draft.idx}|${JSON.stringify(draft.answers)}|${draft.answer}|${draft.results.length}`;
}

export function shouldPersistExamDraft(opts: {
  contentChanged: boolean;
  lastWriteAt: number;
  now: number;
}): boolean {
  const timePulse = opts.now - opts.lastWriteAt >= 15_000;
  return opts.contentChanged || timePulse || opts.lastWriteAt === 0;
}

export function shortResultId(id: string): string {
  return id
    .replace(/^hold\.path\./, "")
    .replace(/^hold\.q1\./, "")
    .replace(/^prac\./, "");
}

export function practiceWeakHref(weak: string[]): string {
  const q = weak.length
    ? `?mode=practice&domains=${encodeURIComponent(weak.join(","))}`
    : "?mode=practice";
  return `/quiz${q}`;
}

export function rebuildMissionHref(missionId: string): string {
  return `/?rebuildMission=${encodeURIComponent(missionId)}`;
}

export function resolvePracticeWeakDomains(
  domainFail: string[] | undefined,
  stored: string[],
): string[] {
  return domainFail?.length ? domainFail : stored;
}

export function selectAssessmentItems(
  mode: AssessmentMode,
  seed: number,
  domainIds?: string[],
): QuizItem[] {
  if (mode === "exam" || mode === "delayed")
    return timedGate1Exam(mode === "delayed" ? 5 : 8, seed);
  if (mode === "heldout") return heldOutQuiz1();
  if (mode === "path") return timedGate2PathExam(20, seed);
  return generatePracticeQuiz(seed, 5, domainIds);
}

export function fillMissingExamResults<T extends { id: string }>(
  items: readonly T[],
  answers: Record<string, string>,
  existing: ExamResultRow[],
  score: (item: T, answer: string) => { ok: boolean; score: number; repairHint?: string },
): ExamResultRow[] {
  const res = [...existing];
  for (const q of items) {
    if (!res.some((r) => r.id === q.id)) {
      const r = score(q, answers[q.id] ?? "");
      res.push({
        id: q.id,
        ok: r.ok,
        score: r.score,
        ...(r.repairHint ? { repairHint: r.repairHint } : {}),
      });
    }
  }
  return res;
}

export function practiceSessionOutcome(results: readonly ExamResultRow[]): {
  avg: number;
  markReady: boolean;
  pass: boolean;
} {
  const avg = results.reduce((a, b) => a + b.score, 0) / Math.max(1, results.length);
  const markReady =
    avg >= 0.5 || results.filter((x) => x.ok).length >= Math.ceil(results.length * 0.6);
  return { avg, markReady, pass: avg >= READINESS.examOverall };
}

export type VoltageSpecName = "cmos" | "ttl";
export type VoltageClass = "valid0" | "valid1" | "invalid";
export type VoltageSpec = { volMax: number; vohMin: number; vilMax: number; vihMin: number };

export function voltageSpec(name: VoltageSpecName): VoltageSpec {
  return name === "ttl"
    ? { volMax: 0.4, vohMin: 2.4, vilMax: 0.8, vihMin: 2.0 }
    : { volMax: 0.5, vohMin: 4.5, vilMax: 1.5, vihMin: 3.5 };
}

export function voltageClass(v: number, spec: VoltageSpec): VoltageClass {
  if (v <= spec.vilMax) return "valid0";
  if (v >= spec.vihMin) return "valid1";
  return "invalid";
}

export function voltageOut(v: number, spec: VoltageSpec): number {
  const mid = (spec.vilMax + spec.vihMin) / 2;
  const k = 8 / Math.max(0.5, spec.vihMin - spec.vilMax);
  const sig = 1 / (1 + Math.exp(-k * (v - mid)));
  const vdd = Math.max(5, spec.vohMin + 0.5);
  return vdd * (1 - sig);
}

export function dispatchOpenSupport(topic: "exam" | "hierarchy"): void {
  window.dispatchEvent(new CustomEvent("cs:open-support", { detail: { topic } }));
}

export function initialSessionSeed(draft: { seed: number } | null, now = Date.now()): number {
  return draft?.seed ?? (now % 100000) + 1;
}

export function isDelayedLocked(mode: AssessmentMode, ready: boolean): boolean {
  return mode === "delayed" && !ready;
}

export function isExamDone(idx: number, itemCount: number, seconds: number): boolean {
  return idx >= itemCount || seconds <= 0;
}

export function tickExamSeconds(seconds: number): number {
  return seconds <= 1 ? 0 : seconds - 1;
}

export function mergeCurrentAnswer(
  answers: Record<string, string>,
  item: { id: string } | undefined,
  text: string,
): Record<string, string> {
  if (!item || !text.trim()) return { ...answers };
  return { ...answers, [item.id]: text };
}

export function closedToolPassKinds(mode: AssessmentMode): {
  recordExam: boolean;
  markDelayed: boolean;
  markPath: boolean;
  unlockGate2: boolean;
} {
  return {
    recordExam: mode === "exam" || mode === "heldout",
    markDelayed: mode === "delayed",
    markPath: mode === "path",
    unlockGate2: mode === "path",
  };
}

export function buildAutosaveDraft(input: {
  mode: AssessmentMode;
  seed: number;
  idx: number;
  seconds: number;
  answers: Record<string, string>;
  results: ExamResultRow[];
  answer: string;
  now?: number;
}): ExamDraft {
  return {
    mode: input.mode,
    seed: input.seed,
    idx: input.idx,
    seconds: input.seconds,
    answers: input.answers,
    results: input.results,
    answer: input.answer,
    savedAt: input.now ?? Date.now(),
  };
}

export function appendSubmitRow(
  results: ExamResultRow[],
  itemId: string,
  scored: { ok: boolean; score: number; repairHint?: string },
): ExamResultRow[] {
  return [
    ...results,
    {
      id: itemId,
      ok: scored.ok,
      score: scored.score,
      ...(scored.repairHint ? { repairHint: scored.repairHint } : {}),
    },
  ];
}
