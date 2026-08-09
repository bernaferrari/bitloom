import { t, configuredLocale, type LocaleId } from "../lib/i18n";
import { createMemo, createSignal, createEffect, For, Show, onCleanup, onMount } from "solid-js";
import {
  generatePracticeQuiz,
  heldOutQuiz1,
  pathHeldOutQuiz,
  timedGate1Exam,
  scoreQuizAnswer,
  scoreExamForm,
  scorePathHeldOut,
  type QuizItem,
} from "../lib/quiz1Bank";
import { timedGate2PathExam } from "../lib/quiz2Bank";
import { markGate1StaticReady } from "../lib/campaignPaths";
import { recordExamPass, loadExamRecord } from "../lib/examGate";
import { publishAchievementUnlock, achievementById } from "../lib/achievements";
import { achievementCopy } from "../lib/achievementCopy";
import { READINESS, domainById } from "../lib/foundryCurriculum";
import { domainCopy } from "../lib/foundryCopy";
import { quizPromptCopy } from "../lib/quizCopy";
import { livingLabsForWeakDomains, specialtyElectivesForWeakDomains } from "../lib/domainLivingLabs";
import {
  delayedReadyOrDebug,
  markDelayedComplete,
  markPathDelayedComplete,
  msUntilDelayed,
  formatDelayedCountdown,
  delayedStatus,
} from "../lib/delayedRetrieval";
// path delay mark imported below if needed

function humanizeDomain(id: string, locale: LocaleId = "en"): string {
  const d = domainById(id);
  if (d) {
    return domainCopy(id, locale, d).title;
  }
  // Fallback labels for quiz-bank domain ids not in DOMAINS (never surface raw i18n keys).
  const pt = locale === "pt-BR";
  const fallback: Record<string, { en: string; pt: string }> = {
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
  const hit = fallback[id];
  if (hit) return pt ? hit.pt : hit.en;
  return id.replace(/_/g, " ");
}


const EXAM_DRAFT_KEY = "circuit-studio.examDraft.v1";
const EXAM_DRAFT_MAX_MS = 4 * 60 * 60 * 1000; // 4h — survive dinner break, not forever

type ExamDraft = {
  mode: string;
  seed: number;
  idx: number;
  seconds: number;
  answers: Record<string, string>;
  results: { id: string; ok: boolean; score: number }[];
  answer: string;
  savedAt: number;
};

function readExamDraft(mode: string): ExamDraft | null {
  try {
    const raw = sessionStorage.getItem(EXAM_DRAFT_KEY);
    if (!raw) return null;
    const d = JSON.parse(raw) as ExamDraft;
    if (!d || d.mode !== mode) return null;
    if (typeof d.seed !== "number" || typeof d.idx !== "number") return null;
    if (Date.now() - (d.savedAt || 0) > EXAM_DRAFT_MAX_MS) return null;
    return d;
  } catch {
    return null;
  }
}

function writeExamDraft(d: ExamDraft) {
  try {
    sessionStorage.setItem(EXAM_DRAFT_KEY, JSON.stringify(d));
  } catch {
    /* private / quota */
  }
}

function clearExamDraft() {
  try {
    sessionStorage.removeItem(EXAM_DRAFT_KEY);
  } catch {
    /* private */
  }
}

export function AssessmentPanel(props: {
  mode?: "practice" | "heldout" | "exam" | "path" | "delayed";
  /** Prefer these domainIds when mode=practice (exam weak-domain handoff). */
  domainIds?: string[];
  onDone?: (score: number, pass?: boolean) => void;
}) {
  const localeId = () => configuredLocale();

  const mode = () => props.mode ?? "practice";
  // Stable per-mount seed — Date.now inside createMemo reshuffles items on any
  // reactive recompute (locale, domain handoff) and wipes stranger progress mid-exam.
  // Closed-tool modes also restore a session draft so reload does not nuke a 60‑min path sit.
  const bootDraft =
    mode() === "exam" || mode() === "heldout" || mode() === "path" || mode() === "delayed"
      ? readExamDraft(mode())
      : null;
  const [sessionSeed, setSessionSeed] = createSignal(
    bootDraft?.seed ?? (Date.now() % 100000) + 1,
  );
  const items = createMemo(() => {
    const m = mode();
    const seed = sessionSeed();
    if (m === "exam" || m === "delayed") return timedGate1Exam(m === "delayed" ? 5 : 8, seed);
    if (m === "heldout") return heldOutQuiz1();
    if (m === "path") return timedGate2PathExam(20, seed);
    return generatePracticeQuiz(seed, 5, props.domainIds);
  });
  const delayedLocked = () => mode() === "delayed" && !delayedReadyOrDebug();
  const [idx, setIdx] = createSignal(bootDraft?.idx ?? 0);
  const [answer, setAnswer] = createSignal(bootDraft?.answer ?? "");
  const [results, setResults] = createSignal<{ id: string; ok: boolean; score: number }[]>(
    bootDraft?.results ?? [],
  );
  const examSeconds = () =>
    mode() === "path" ? 60 * 60 : mode() === "exam" || mode() === "heldout" || mode() === "delayed" ? 45 * 60 : 15 * 60;
  const [seconds, setSeconds] = createSignal(
    bootDraft && bootDraft.seconds > 0 ? bootDraft.seconds : examSeconds(),
  );
  const [closedTool, setClosedTool] = createSignal(mode() !== "practice");
  const [answers, setAnswers] = createSignal<Record<string, string>>(bootDraft?.answers ?? {});
  const [pathAchToast, setPathAchToast] = createSignal<{ title: string; blurb: string } | null>(null);
  const [examSummary, setExamSummary] = createSignal<ReturnType<typeof scoreExamForm> | null>(null);

  function finalizeClosedTool(ans: Record<string, string>) {
    if (examSummary()) return;
    if (!(mode() === "exam" || mode() === "heldout" || mode() === "delayed" || mode() === "path")) {
      return;
    }
    const form = mode() === "path" ? scorePathHeldOut(ans, items()) : scoreExamForm(items(), ans);
    setExamSummary(form);
    try {
      if (form.domainFail?.length) {
        sessionStorage.setItem(
          "circuit-studio.examWeakDomains",
          JSON.stringify(form.domainFail),
        );
      }
    } catch {
      /* private */
    }
    if (form.pass) {
      if (mode() === "exam" || mode() === "heldout") {
        recordExamPass(form.overall, form.domainScores);
        markGate1StaticReady();
      }
      if (mode() === "delayed") {
        markDelayedComplete();
        markGate1StaticReady();
      }
      if (mode() === "path") {
        markGate1StaticReady();
        try {
          markPathDelayedComplete();
        } catch {
          /* */
        }
        try {
          const fresh = publishAchievementUnlock("gate2_transfer");
          if (fresh) {
            const meta = achievementById("gate2_transfer");
            const face = achievementCopy("gate2_transfer", localeId(), {
              ...(meta?.title ? { title: meta.title } : {}),
              ...(meta?.blurb ? { blurb: meta.blurb } : {}),
            });
            setPathAchToast({ title: face.title, blurb: face.blurb });
            window.setTimeout(() => setPathAchToast(null), 3600);
          }
        } catch {
          /* */
        }
      }
    }
    clearExamDraft();
    props.onDone?.(form.overall, form.pass);
  }

  // Clamp restored draft index if the bank shrank (schema bump / sample size change).
  onMount(() => {
    const n = items().length;
    if (n > 0 && idx() >= n) setIdx(Math.max(0, n - 1));
  });

  onMount(() => {
    const t = window.setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          // Time up — grade whatever was submitted (blank remainder = weak)
          queueMicrotask(() => {
            if (!examSummary() && !delayedLocked()) {
              const ans = { ...answers() };
              const it = items()[idx()];
              if (it && answer().trim()) ans[it.id] = answer();
              // fill results for unanswered display
              const res = [...results()];
              for (const q of items()) {
                if (!res.some((r) => r.id === q.id)) {
                  const r = scoreQuizAnswer(q, ans[q.id] ?? "");
                  res.push({ id: q.id, ok: r.ok, score: r.score });
                }
              }
              setResults(res);
              setIdx(items().length);
              finalizeClosedTool(ans);
            }
          });
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    onCleanup(() => clearInterval(t));
  });

  // Autosave closed-tool progress — Steam review killer: 60‑min path wiped on accidental reload.
  // Throttle timer ticks (seconds) so we do not rewrite sessionStorage every 1s.
  let lastDraftWrite = 0;
  let lastDraftSig = "";
  createEffect(() => {
    const m = mode();
    if (!(m === "exam" || m === "heldout" || m === "path" || m === "delayed")) return;
    if (examSummary()) return;
    if (delayedLocked()) return;
    const draft = {
      mode: m,
      seed: sessionSeed(),
      idx: idx(),
      seconds: seconds(),
      answers: answers(),
      results: results(),
      answer: answer(),
      savedAt: Date.now(),
    };
    // Signature ignores pure time decay unless ≥15s elapsed or content moved.
    const sig = `${draft.mode}|${draft.seed}|${draft.idx}|${JSON.stringify(draft.answers)}|${draft.answer}|${draft.results.length}`;
    const now = Date.now();
    const contentChanged = sig !== lastDraftSig;
    const timePulse = now - lastDraftWrite >= 15_000;
    if (!contentChanged && !timePulse && lastDraftWrite !== 0) return;
    lastDraftSig = sig;
    lastDraftWrite = now;
    writeExamDraft(draft);
  });

  const current = () => items()[idx()];
  const done = () => idx() >= items().length || seconds() <= 0;

  function submit() {
    const it = current();
    if (!it) return;
    const text = answer();
    setAnswers((a) => ({ ...a, [it.id]: text }));
    const r = scoreQuizAnswer(it, text);
    const all = [...results(), { id: it.id, ok: r.ok, score: r.score }];
    setResults(all);
    setAnswer("");
    const next = idx() + 1;
    setIdx(next);
    if (next >= items().length) {
      const ans = { ...answers(), [it.id]: text };
      if (mode() === "exam" || mode() === "heldout" || mode() === "delayed" || mode() === "path") {
        finalizeClosedTool(ans);
      } else {
        const avg = all.reduce((a, b) => a + b.score, 0) / Math.max(1, all.length);
        if (avg >= 0.5 || all.filter((x) => x.ok).length >= Math.ceil(all.length * 0.6)) {
          markGate1StaticReady();
        }
        props.onDone?.(avg, avg >= READINESS.examOverall);
      }
    }
  }

  const mmss = () => {
    const s = seconds();
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${r.toString().padStart(2, "0")}`;
  };

    function retrySession() {
    clearExamDraft();
    setIdx(0);
    setAnswer("");
    setResults([]);
    setAnswers({});
    setExamSummary(null);
    setSeconds(examSeconds());
  }

  /** Fresh domain-balanced form (path/exam/practice). Keeps stranger from infinite same-item loops. */
  function newFormSession() {
    clearExamDraft();
    setSessionSeed((sessionSeed() + 9973) % 100000 + 1);
    retrySession();
  }

return (
    <section
      class="flex h-full min-h-0 flex-col px-3 py-3"
      data-assessment={mode()}
      role="region"
      aria-labelledby="assessment-panel-title"
    >
      <div class="flex items-center justify-between gap-2">
        <div
          id="assessment-panel-title"
          class="text-[10px] font-700 uppercase tracking-[0.08em] text-violet-200/90"
        >
          {mode() === "exam"
            ? t("quiz.examTitle", localeId())
            : mode() === "delayed"
              ? t("quiz.delayedTitle", localeId())
              : mode() === "heldout"
                ? t("quiz.heldoutTitle", localeId())
                : mode() === "path"
                  ? t("quiz.pathTitle", localeId())
                  : t("quiz.practiceTitle", localeId())}
        </div>
        <div
          class="font-mono text-[11px] text-muted-foreground"
          data-exam-timer
          role="timer"
          aria-live="polite"
          aria-label={t("quiz.timeRemaining", localeId()).replace("{t}", mmss())}
        >
          {mmss()}
        </div>
      </div>
      <p class="mt-1 text-[11px] leading-snug text-muted-foreground">
          {mode() === "practice"
            ? t("quiz.practiceBlurb", localeId())
            : t("quiz.closedTool", localeId())}
        </p>
        <div
          class="mt-2 rounded border border-amber-500/25 bg-amber-500/10 px-2 py-1.5 text-[10px] leading-snug"
          data-exam-tip
          data-exam-tip-mode={mode()}
        >
          <div class="font-650 opacity-90" data-exam-tip-goal>
            {mode() === "practice"
              ? t("exam.tipPracticeGoal", localeId())
              : t("exam.tipExamGoal", localeId())}
          </div>
          <div class="opacity-85" data-exam-tip-blurb>
            {mode() === "practice"
              ? t("exam.tipPracticeBlurb", localeId())
              : t("exam.tipExamBlurb", localeId())}
          </div>
          <div class="mt-1 opacity-80" data-exam-autograde-note>
            {mode() === "practice"
              ? t("quiz.autogradeNote", localeId())
              : t("quiz.autogradeNoteHeldout", localeId())}
          </div>
          <button
            type="button"
            class="cs-btn cs-btn--xs mt-1.5 w-full"
            data-exam-tip-support-faq
            onClick={() => {
              window.dispatchEvent(
                new CustomEvent("cs:open-support", { detail: { topic: "exam" } }),
              );
            }}
          >
            {t("exam.panelSupport", localeId())}
          </button>
        </div>
      <Show when={!!bootDraft && !examSummary()}>
        <div
          class="mt-2 rounded-lg border border-sky-500/30 bg-sky-500/10 px-2.5 py-1.5 text-[11px] text-sky-100/95"
          data-exam-draft-restored
        >
          {t("quiz.draftRestored", localeId())}
        </div>
      </Show>
      <Show when={mode() === "practice"}>
        <label class="mt-2 flex items-center gap-2 text-[11px] text-muted-foreground">
          <input
            type="checkbox"
            checked={closedTool()}
            onChange={(e) => setClosedTool(e.currentTarget.checked)}
          />
          {t("assess.simulateClosed", localeId())}
        </label>
      </Show>

      <Show when={delayedLocked()}>
        <div class="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-[12px]" data-delayed-locked>
          <div class="font-650">{t("quiz.notYet", localeId())}</div>
          <p class="mt-1 text-[12px] leading-snug text-muted-foreground">
            {t("quiz.delayedSpacing", localeId())}
          </p>
          <div
            class="mt-2 rounded border border-amber-500/25 bg-amber-500/10 px-2 py-1.5 text-[10px] leading-snug"
            data-delayed-tip
          >
            <div class="font-650 opacity-90" data-delayed-tip-goal>
              {t("exam.delayedTipGoal", localeId())}
            </div>
            <div class="opacity-85" data-delayed-tip-blurb>
              {t("exam.delayedTipBlurb", localeId())}
            </div>
            <button
              type="button"
              class="cs-btn cs-btn--xs mt-1.5 w-full"
              data-delayed-tip-support-faq
              onClick={() => {
                window.dispatchEvent(
                  new CustomEvent("cs:open-support", { detail: { topic: "exam" } }),
                );
              }}
            >
              {t("exam.delayedSupport", localeId())}
            </button>
          </div>
          <div class="mt-2 font-mono text-[11px] text-amber-100/90" data-delayed-countdown>
            {delayedStatus() === "locked_no_cert"
              ? t("quiz.finishCertFirst", localeId())
              : t("quiz.delayedRemaining", localeId()).replace(
                  "{time}",
                  formatDelayedCountdown(Date.now(), localeId()),
                )}
          </div>
          <a class="cs-btn cs-btn--sm mt-3 inline-flex" href="/" data-delayed-home>
            {t("assess.backHome", localeId())}
          </a>
        </div>
      </Show>
      <Show
        when={!delayedLocked() && !done()}
        fallback={
          <Show when={!delayedLocked()}>
          <div class="mt-4 space-y-2" data-exam-result>
            <div class="text-[14px] font-650">{t("quiz.sessionComplete", localeId())}</div>
            <Show when={examSummary()}>
              {(s) => (
                <div
                  class="rounded-lg border px-2.5 py-2 text-[12px]"
                  classList={{
                    "border-emerald-500/40 bg-emerald-500/10 text-emerald-100": s().pass,
                    "border-rose-500/40 bg-rose-500/10 text-rose-100": !s().pass,
                  }}
                  data-exam-pass={s().pass ? "1" : "0"}
                >
                  {s().pass ? t("quiz.passBadge", localeId()) : t("quiz.notYetBadge", localeId())}{" "}
                  ·{" "}
                  {t("quiz.overallNeed", localeId())
                    .replace("{pct}", (s().overall * 100).toFixed(0))
                    .replace("{need}", (READINESS.examOverall * 100).toFixed(0))
                    .replace("{floor}", (READINESS.examDomainFloor * 100).toFixed(0))}
                  <Show when={s().domainFail.length}>
                    <div class="mt-1 text-[11px] opacity-90" data-exam-weak-domains>
                      {t("quiz.weakDomains", localeId()).replace(
                        "{list}",
                        s().domainFail.map((d) => humanizeDomain(d, localeId())).join(" · "),
                      )}
                    </div>
                  </Show>
                  <Show when={s().pass}>
                    <div class="mt-1 text-[11px] opacity-90">
                      {t("quiz.readinessBadgeSaved", localeId())}
                    </div>
                  </Show>
                  <Show when={pathAchToast()}>
                  {(a) => (
                    <div
                      class="mb-2 rounded-lg border border-amber-400/40 bg-amber-500/15 px-2.5 py-2 text-[11px] leading-snug"
                      data-path-ach-toast
                      data-path-ach-toast-id="gate2_transfer"
                    >
                      <div class="font-700 text-amber-50" data-path-ach-toast-title>
                        {a().title}
                      </div>
                      <div class="opacity-90" data-path-ach-toast-blurb>
                        {a().blurb}
                      </div>
                    </div>
                  )}
                </Show>
                <div
                    class="mt-2 rounded border border-sky-500/20 bg-sky-500/10 px-2 py-1.5 text-[10px] leading-snug"
                    data-exam-result-tip
                    data-exam-result-tip-pass={s().pass ? "1" : "0"}
                  >
                    <div class="font-650 opacity-90" data-exam-result-tip-goal>
                      {mode() === "path"
                        ? s().pass
                          ? t("exam.pathPassGoal", localeId())
                          : t("exam.pathFailGoal", localeId())
                        : s().pass
                          ? t("exam.resultPassGoal", localeId())
                          : t("exam.resultFailGoal", localeId())}
                    </div>
                    <div class="opacity-85" data-exam-result-tip-blurb>
                      {mode() === "path"
                        ? s().pass
                          ? t("exam.pathPassBlurb", localeId())
                          : t("exam.pathFailBlurb", localeId())
                        : s().pass
                          ? t("exam.resultPassBlurb", localeId())
                          : t("exam.resultFailBlurb", localeId())}
                    </div>
                    <Show when={mode() === "path"}>
                      <div class="mt-1 opacity-90" data-exam-path-gate2-tip>
                        {t("coach.gate2Transfer", localeId())}
                      </div>
                      <Show when={!s().pass}>
                        <div class="mt-1 opacity-90" data-exam-transfer-hint>
                          {t("exam.transferHint", localeId())}
                        </div>
                      </Show>
                    </Show>
                  </div>
                </div>
              )}
            </Show>
            <Show when={!examSummary() && loadExamRecord().passed}>
              <div class="text-[11px] text-emerald-300/90">{t("quiz.priorPass", localeId())}</div>
            </Show>
            <For each={results()}>
              {(r) => {
                const it = items().find((q) => q.id === r.id);
                const dom = it ? humanizeDomain(it.domainId, localeId()) : "";
                const short = r.id
                  .replace(/^hold\.path\./, "")
                  .replace(/^hold\.q1\./, "")
                  .replace(/^prac\./, "");
                return (
                <div class="flex justify-between gap-2 font-mono text-[11px]" data-exam-row={r.id}>
                  <span class="min-w-0 truncate" title={r.id}>
                    {dom ? `${dom} · ${short}` : short}
                  </span>
                  <span classList={{ "text-emerald-400": r.ok, "text-rose-400": !r.ok }}>
                    {r.ok ? t("quiz.rowOk", localeId()) : t("quiz.rowWeak", localeId())} · {(r.score * 100).toFixed(0)}%
                  </span>
                </div>
                );
              }}
            </For>
            <div class="flex flex-col gap-2 pt-1" data-exam-next>
              <button
                type="button"
                class="cs-btn w-full"
                data-exam-retry
                onClick={() => retrySession()}
              >
                {examSummary()?.pass ? t("quiz.retakeMastery", localeId()) : t("quiz.retry", localeId())}
              </button>
              <button
                type="button"
                class="cs-btn cs-btn--sm w-full"
                data-exam-new-form
                onClick={() => newFormSession()}
              >
                {t("quiz.newForm", localeId())}
              </button>
              <a
                class="cs-btn cs-btn--sm w-full text-center"
                href={(() => {
                  const weak =
                    examSummary()?.domainFail?.length
                      ? examSummary()!.domainFail
                      : (() => {
                          try {
                            const raw = sessionStorage.getItem(
                              "circuit-studio.examWeakDomains",
                            );
                            return raw ? (JSON.parse(raw) as string[]) : [];
                          } catch {
                            return [] as string[];
                          }
                        })();
                  const q = weak.length
                    ? `?mode=practice&domains=${encodeURIComponent(weak.join(","))}`
                    : "?mode=practice";
                  return `/quiz${q}`;
                })()}
                data-exam-practice
              >
                {t("quiz.practiceWeak", localeId())}
              </a>
              <Show when={(examSummary()?.domainFail?.length ?? 0) > 0}>
                <div class="flex flex-col gap-1.5" data-exam-living-labs>
                  <div class="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                    {t("exam.rebuildLabsGoal", localeId())}
                  </div>
                  <For each={livingLabsForWeakDomains(examSummary()?.domainFail)}>
                    {(lab) => (
                      <a
                        class="cs-btn cs-btn--sm w-full text-center"
                        href={`/?rebuildMission=${encodeURIComponent(lab.missionId)}`}
                        data-exam-living-lab={lab.missionId}
                        data-exam-living-domain={lab.domainId}
                        data-exam-living-scaffold={lab.scaffold}
                      >
                        {t("exam.rebuildLabCta", localeId())
                          .replace("{domain}", humanizeDomain(lab.domainId, localeId()))
                          .replace("{lab}", lab.title)
                          .replace(
                            "{kind}",
                            lab.scaffold === "blueprint"
                              ? t("exam.rebuildKindBlueprint", localeId())
                              : lab.scaffold === "predict" || lab.scaffold === "timed"
                                ? t("exam.rebuildKindPredict", localeId())
                                : t("exam.rebuildKindLiving", localeId()),
                          )}
                      </a>
                    )}
                  </For>
                  <p class="text-[10px] leading-snug text-muted-foreground" data-exam-living-labs-blurb>
                    {mode() === "path" ? t("exam.pathLivingLabsBlurb", localeId()) : t("exam.rebuildLabsBlurb", localeId())}
                  </p>
                </div>
              </Show>
              
            <Show when={(examSummary()?.domainFail?.length ?? 0) > 0 && specialtyElectivesForWeakDomains(examSummary()?.domainFail).length > 0}>
              <div class="mt-2 space-y-1.5" data-exam-specialty-electives data-exam-specialty-path={mode() === "path" ? "1" : "0"}>
                <div class="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                  {t("exam.specialtyElectivesGoal", localeId())}
                </div>
                <Show when={mode() === "path"}>
                  <p class="text-[10px] leading-snug text-muted-foreground" data-exam-path-specialty-blurb>
                    {t("exam.pathSpecialtyBlurb", localeId())}
                  </p>
                </Show>
                <For each={specialtyElectivesForWeakDomains(examSummary()?.domainFail)}>
                  {(lab) => (
                    <a
                      class="cs-btn cs-btn--xs w-full text-center"
                      href={`/?rebuildMission=${encodeURIComponent(lab.missionId)}`}
                      data-exam-specialty-lab={lab.missionId}
                      data-exam-specialty-domain={lab.domainId}
                    >
                      {t("exam.specialtyElectiveCta", localeId())
                        .replace("{domain}", humanizeDomain(lab.domainId, localeId()))
                        .replace("{lab}", lab.title)}
                    </a>
                  )}
                </For>
              </div>
            </Show>
<a
                class="cs-btn cs-btn--ghost cs-btn--sm w-full text-center"
                href="/#support"
                data-exam-home
              >
                {t("assess.backHome", localeId())}
              </a>
            </div>
            <p class="text-[11px] text-muted-foreground">
              {t("quiz.readinessDisclaimer", localeId())}{" "}
              {t("quiz.heldoutNote", localeId())}{" "}
              {t("quiz.pathUnlockNote", localeId())}
            </p>
          </div>
          </Show>
        }
      >
        <div class="mt-3 text-[11px] text-muted-foreground">
          {t("quiz.itemProgress", localeId())
            .replace("{n}", String(idx() + 1))
            .replace("{total}", String(items().length))
            .replace(
              "{domain}",
              current() ? humanizeDomain(current()!.domainId, localeId()) : "",
            )}
        </div>
        <div class="mt-2 rounded-xl border border-border/70 bg-background/40 p-2.5 text-[12px] leading-relaxed">
          {current() ? quizPromptCopy(current()!, localeId()) : ""}
        </div>
        <textarea
          class="cs-code-editor mt-2 min-h-[7rem] w-full"
          rows={5}
          placeholder={t("quiz.reasoning", localeId())}
          value={answer()}
          onInput={(e) => setAnswer(e.currentTarget.value)}
        />
        <button type="button" class="cs-btn mt-2 w-full" onClick={submit} disabled={!answer().trim()}>
          {t("quiz.submit", localeId())}
        </button>
      </Show>
    </section>
  );
}

export function VoltagePanel() {
  const [localeId] = createSignal<LocaleId>(configuredLocale());
  const [v, setV] = createSignal(2.5);
  const [specName, setSpecName] = createSignal<"cmos" | "ttl">("cmos");
  // lazy import values inline
  const spec = () =>
    specName() === "ttl"
      ? { volMax: 0.4, vohMin: 2.4, vilMax: 0.8, vihMin: 2.0 }
      : { volMax: 0.5, vohMin: 4.5, vilMax: 1.5, vihMin: 3.5 };

  const cls = () => {
    const s = spec();
    if (v() <= s.vilMax) return "valid0" /* cls key */;
    if (v() >= s.vihMin) return "valid1";
    return "invalid";
  };

  const vout = () => {
    const s = spec();
    const mid = (s.vilMax + s.vihMin) / 2;
    const k = 8 / Math.max(0.5, s.vihMin - s.vilMax);
    const sig = 1 / (1 + Math.exp(-k * (v() - mid)));
    const vdd = Math.max(5, s.vohMin + 0.5);
    return vdd * (1 - sig);
  };

  return (
    <div class="space-y-2 rounded-xl border border-sky-500/25 bg-sky-500/5 p-2.5" data-voltage-panel="1">
      <div class="text-[10px] font-700 uppercase tracking-[0.08em] text-sky-100/90">
        {t("volt.gatehouse", localeId())}
      </div>
      <div
        class="mt-1 mb-2 rounded border border-sky-500/20 bg-sky-500/10 px-2 py-1.5 text-[10px] leading-snug"
        data-voltage-tip
      >
        <div class="font-650 opacity-90" data-voltage-tip-goal>
          {t("volt.tipGoal", localeId())}
        </div>
        <div class="opacity-85" data-voltage-tip-blurb>
          {t("volt.tipBlurb", localeId())}
        </div>
        <button
          type="button"
          class="cs-btn cs-btn--xs mt-1.5 w-full"
          data-voltage-tip-support-faq
          onClick={() => {
            window.dispatchEvent(
              new CustomEvent("cs:open-support", { detail: { topic: "hierarchy" } }),
            );
          }}
        >
          {t("volt.panelSupport", localeId())}
        </button>
      </div>
      <div class="flex gap-2">
        <button
          type="button"
          class="rounded-md border px-2 py-0.5 text-[10px]"
          classList={{ "bg-muted/50": specName() === "cmos" }}
          onClick={() => setSpecName("cmos")}
        >
          {t("volt.specCmos5", localeId())}
        </button>
        <button
          type="button"
          class="rounded-md border px-2 py-0.5 text-[10px]"
          classList={{ "bg-muted/50": specName() === "ttl" }}
          onClick={() => setSpecName("ttl")}
        >
          {t("volt.specTtlLike", localeId())}
        </button>
      </div>
      <label class="block text-[11px] text-muted-foreground">
        {t("volt.vinEq", localeId()).replace("{v}", v().toFixed(2))}
        <input
          class="mt-1 w-full"
          type="range"
          min="0"
          max="5"
          step="0.05"
          value={v()}
          onInput={(e) => setV(Number(e.currentTarget.value))}
        />
      </label>
      <div class="font-mono text-[12px]">
        class:{" "}
        <span
          classList={{
            "text-emerald-400": cls() !== "invalid",
            "text-amber-300": cls() === "invalid",
          }}
        >
          {cls() === "valid0" ? t("volt.valid0", localeId()) : cls() === "valid1" ? t("volt.valid1", localeId()) : t("volt.invalid", localeId())}
        </span>
        {" · "}
        Vout≈{vout().toFixed(2)}V
      </div>
      <div class="text-[10px] text-muted-foreground">
        VOL≤{spec().volMax} · VIL≤{spec().vilMax} · VIH≥{spec().vihMin} · VOH≥{spec().vohMin}
      </div>
    </div>
  );
}
