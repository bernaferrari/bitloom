import { configuredLocale } from "../lib/i18n";
import { createMemo, createSignal, createEffect, onCleanup, onMount } from "solid-js";
import { scoreQuizAnswer, scoreExamForm } from "../lib/quiz1Bank";
import { delayedReadyOrDebug } from "../lib/delayedRetrieval";
import { recordRetrievalSession } from "../lib/retrievalProgress";
import { timeUpPayload } from "./assessmentFinalize";
import {
  type AssessmentMode,
  buildAutosaveDraft,
  clampExamIdx,
  formatExamMmss,
  initialExamSeconds,
  initialSessionSeed,
  isDelayedLocked,
  isExamDone,
  isGradedClosedMode,
  nextExamSessionSeed,
  readExamDraft,
  selectAssessmentItems,
  shouldRestoreExamDraft,
  tickExamSeconds,
} from "./assessmentPanelModel";
import {
  applyAutosaveWrite,
  applyClosedFinalize,
  applyPracticeDone,
  applyRetryReset,
  applySubmitStep,
} from "./assessmentSessionActions";
import {
  bootField,
  closedToolDefault,
  defaultAssessmentMode,
  emptyAnswers,
  examTickMs,
  isTimeUpTick,
  maybeClampIdx,
  pathToastMs,
  shouldRunAutosave,
  shouldRunTimeUp,
  showDraftBanner,
} from "./assessmentSession";

export function createAssessmentSessionLive(props: {
  mode?: AssessmentMode;
  domainIds?: string[];
  onDone?: (score: number, pass?: boolean) => void;
}) {
  const localeId = () => configuredLocale();
  const mode = () => defaultAssessmentMode(props.mode);
  const bootDraft = shouldRestoreExamDraft(mode()) ? readExamDraft(mode()) : null;
  const [sessionSeed, setSessionSeed] = createSignal(initialSessionSeed(bootDraft));
  const items = createMemo(() => selectAssessmentItems(mode(), sessionSeed(), props.domainIds));
  const delayedLocked = () => isDelayedLocked(mode(), delayedReadyOrDebug());
  const [idx, setIdx] = createSignal(bootField(bootDraft?.idx, 0));
  const [answer, setAnswer] = createSignal(bootField(bootDraft?.answer, ""));
  const [results, setResults] = createSignal(bootField(bootDraft?.results, []));
  const [seconds, setSeconds] = createSignal(initialExamSeconds(mode(), bootDraft));
  const [closedTool, setClosedTool] = createSignal(closedToolDefault(mode()));
  const [answers, setAnswers] = createSignal(bootField(bootDraft?.answers, emptyAnswers()));
  const [pathAchToast, setPathAchToast] = createSignal<{ title: string; blurb: string } | null>(
    null,
  );
  const [examSummary, setExamSummary] = createSignal<ReturnType<typeof scoreExamForm> | null>(null);

  function finalizeClosedTool(ans: Record<string, string>) {
    const applied = applyClosedFinalize({
      hasSummary: !!examSummary(),
      mode: mode(),
      items: items(),
      answers: ans,
      locale: localeId(),
    });
    if (!applied) return;
    setExamSummary(applied.form);
    recordRetrievalSession(items(), results(), new Date());
    if (applied.toast) {
      setPathAchToast(applied.toast);
      window.setTimeout(() => setPathAchToast(null), pathToastMs());
    }
    props.onDone?.(applied.form.overall, applied.form.pass);
  }
  onMount(() => {
    const clamped = maybeClampIdx(idx(), clampExamIdx(idx(), items().length));
    if (clamped !== null) setIdx(clamped);
    const tick = window.setInterval(() => {
      setSeconds((s) => {
        if (isTimeUpTick(s)) {
          queueMicrotask(() => {
            if (shouldRunTimeUp(!!examSummary(), delayedLocked())) {
              const payload = timeUpPayload(
                items(),
                idx(),
                answer(),
                answers(),
                results(),
                scoreQuizAnswer,
              );
              setResults(payload.results);
              setIdx(items().length);
              finalizeClosedTool(payload.answers);
            }
          });
        }
        return tickExamSeconds(s);
      });
    }, examTickMs());
    onCleanup(() => clearInterval(tick));
  });
  let lastDraftWrite = 0;
  let lastDraftSig = "";
  createEffect(() => {
    const m = mode();
    if (
      !shouldRunAutosave({
        restore: shouldRestoreExamDraft(m),
        hasSummary: !!examSummary(),
        delayedLocked: delayedLocked(),
      })
    )
      return;
    const wrote = applyAutosaveWrite({
      lastSig: lastDraftSig,
      lastWriteAt: lastDraftWrite,
      now: Date.now(),
      draft: buildAutosaveDraft({
        mode: m,
        seed: sessionSeed(),
        idx: idx(),
        seconds: seconds(),
        answers: answers(),
        results: results(),
        answer: answer(),
      }),
    });
    if (!wrote) return;
    lastDraftSig = wrote.sig;
    lastDraftWrite = wrote.at;
  });

  function submit() {
    const step = applySubmitStep({
      item: items()[idx()],
      answer: answer(),
      answers: answers(),
      results: results(),
      idx: idx(),
      total: items().length,
    });
    if (!step) return;
    setAnswers(step.answers);
    setResults(step.results);
    setAnswer("");
    setIdx(step.next);
    if (!step.last) return;
    if (isGradedClosedMode(mode())) finalizeClosedTool(step.answers);
    else {
      const outcome = applyPracticeDone(step.results);
      recordRetrievalSession(items(), step.results, new Date());
      props.onDone?.(outcome.avg, outcome.pass);
    }
  }
  function retrySession() {
    const reset = applyRetryReset(mode());
    setIdx(reset.idx);
    setAnswer(reset.answer);
    setResults(reset.results);
    setAnswers(reset.answers);
    setExamSummary(reset.examSummary);
    setSeconds(reset.seconds);
  }

  return {
    get locale() {
      return localeId();
    },
    get mode() {
      return mode();
    },
    get mmss() {
      return formatExamMmss(seconds());
    },
    get showDraft() {
      return showDraftBanner(!!bootDraft, !!examSummary());
    },
    get closedTool() {
      return closedTool();
    },
    onClosedToolChange: setClosedTool,
    get delayedLocked() {
      return delayedLocked();
    },
    get done() {
      return isExamDone(idx(), items().length, seconds());
    },
    get examSummary() {
      return examSummary();
    },
    get pathAchToast() {
      return pathAchToast();
    },
    get results() {
      return results();
    },
    get items() {
      return items();
    },
    get index() {
      return idx();
    },
    get item() {
      return items()[idx()];
    },
    get answer() {
      return answer();
    },
    onAnswer: setAnswer,
    onSubmit: submit,
    onRetry: retrySession,
    onNewForm: () => {
      setSessionSeed(nextExamSessionSeed(sessionSeed()));
      retrySession();
    },
  };
}
