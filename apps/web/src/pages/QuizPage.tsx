import { Show, createSignal } from "solid-js";
import { useNavigate, useSearchParams, A } from "@solidjs/router";
import { AssessmentPanel } from "../editor/AssessmentPanel";
import { t, configuredLocale, type LocaleId } from "../lib/i18n";
import { domainById } from "../lib/foundryCurriculum";
import { domainCopy } from "../lib/foundryCopy";

function humanizeDomain(id: string, locale: LocaleId): string {
  const d = domainById(id);
  if (d) {
    return domainCopy(id, locale, d).title;
  }
  return id.replace(/_/g, " ");
}

export function QuizPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [localeId] = createSignal<LocaleId>(configuredLocale());
  const mode = () =>
    params.mode === "exam"
      ? "exam"
      : params.mode === "delayed"
        ? "delayed"
        : params.mode === "heldout"
          ? "heldout"
          : params.mode === "path"
            ? "path"
            : "practice";
  const domainIds = () => {
    const raw = String(params.domains ?? "").trim();
    if (!raw) {
      try {
        const s = sessionStorage.getItem("circuit-studio.examWeakDomains");
        if (s) return JSON.parse(s) as string[];
      } catch {
        /* */
      }
      return [] as string[];
    }
    return raw
      .split(",")
      .map((d) => d.trim())
      .filter(Boolean);
  };

  const title = () => {
    const m = mode();
    if (m === "exam") return t("quiz.examTitle", localeId());
    if (m === "delayed") return t("quiz.delayedTitle", localeId());
    if (m === "heldout") return t("quiz.heldoutTitle", localeId());
    if (m === "path") return t("quiz.pathTitle", localeId());
    if (domainIds().length) return t("quiz.practiceWeakTitle", localeId());
    return t("quiz.practiceTitle", localeId());
  };

  return (
    <main
      class="mx-auto flex min-h-[calc(100vh-3rem)] max-w-xl flex-col px-4 py-6"
      data-quiz-page
      aria-labelledby="quiz-page-title"
    >
      <div class="mb-4 flex items-center justify-between gap-2">
        <div>
          <div class="text-[12px] font-700 uppercase tracking-[0.08em] text-muted-foreground">
            {t("quiz.foundry", localeId())}
          </div>
          <h1 id="quiz-page-title" class="text-lg font-650 tracking-normal" data-quiz-title>
            {title()}
          </h1>
          <p class="mt-1 text-[12px] text-muted-foreground">{t("quiz.disclaimer", localeId())}</p>
          <div
            class="mt-2 rounded border border-amber-500/25 bg-amber-500/10 px-2.5 py-1.5 text-[12px] leading-snug"
            data-quiz-mode-tip
            data-quiz-mode={mode()}
          >
            <div class="font-650 opacity-90" data-quiz-mode-tip-goal>
              {mode() === "exam"
                ? t("quiz.modeExamGoal", localeId())
                : mode() === "delayed"
                  ? t("quiz.modeDelayedGoal", localeId())
                  : mode() === "path"
                    ? t("quiz.modePathGoal", localeId())
                    : mode() === "heldout"
                      ? t("quiz.modeHeldoutGoal", localeId())
                      : domainIds().length
                        ? t("quiz.modePracticeWeakGoal", localeId())
                        : t("quiz.modePracticeGoal", localeId())}
            </div>
            <div class="opacity-85" data-quiz-mode-tip-blurb>
              {mode() === "exam"
                ? t("quiz.modeExamBlurb", localeId())
                : mode() === "delayed" || mode() === "path"
                  ? t("quiz.modeDelayedBlurb", localeId())
                  : t("quiz.modePracticeBlurb", localeId())}
            </div>
            <div class="mt-1 opacity-80" data-quiz-autograde-note>
              {mode() === "practice"
                ? t("quiz.autogradeNote", localeId())
                : t("quiz.autogradeNoteHeldout", localeId())}
            </div>
            <Show when={mode() === "path"}>
              <div class="mt-1.5 font-650 text-violet-100/95 opacity-95" data-quiz-gate2-path-tip>
                {t("mission.gate2PathTip", localeId())}
              </div>
              <div class="mt-1 opacity-90" data-quiz-gate2-coach-tip>
                {t("coach.gate2Transfer", localeId())}
              </div>
            </Show>
            <A
              href="/#support"
              class="cs-btn cs-btn--xs mt-1.5 inline-flex"
              data-quiz-mode-support-faq
            >
              {t("quiz.modeSupport", localeId())}
            </A>
          </div>
          <Show when={mode() === "practice" && domainIds().length > 0}>
            <p class="mt-1 text-[12px] text-amber-100/90" data-practice-domains>
              {t("quiz.focusing", localeId()).replace(
                "{domains}",
                domainIds()
                  .map((d) => humanizeDomain(d, localeId()))
                  .join(" · "),
              )}
            </p>
          </Show>
        </div>
        <button
          type="button"
          class="cs-btn cs-btn--ghost cs-btn--sm"
          onClick={() => navigate("/#support")}
        >
          {t("quiz.home", localeId())}
        </button>
      </div>
      <Show
        when={
          mode() === "exam" || mode() === "heldout" || mode() === "delayed" || mode() === "path"
        }
      >
        <div
          class="mb-3 rounded-xl border border-sky-500/20 bg-sky-500/10 px-2.5 py-2 text-[12px] leading-snug"
          data-quiz-support-tip
        >
          <div class="font-650 opacity-90" data-quiz-support-tip-goal>
            {t("quiz.supportTipGoal", localeId())}
          </div>
          <div class="opacity-85" data-quiz-support-tip-blurb>
            {t("quiz.supportTipBlurb", localeId())}
          </div>
          <a
            class="mt-1 inline-block text-[12px] font-600 text-sky-200/90 underline-offset-2 hover:underline"
            href="/#support"
            data-quiz-support-link
          >
            {t("quiz.supportTipLink", localeId())}
          </a>
        </div>
      </Show>
      <div class="min-h-0 flex-1 rounded-2xl border border-border/70 bg-card/40">
        <AssessmentPanel
          mode={
            mode() === "exam"
              ? "exam"
              : mode() === "delayed"
                ? "delayed"
                : mode() === "heldout"
                  ? "heldout"
                  : mode() === "path"
                    ? "path"
                    : "practice"
          }
          domainIds={domainIds()}
          onDone={() => {
            /* stay on page; results shown in panel */
          }}
        />
      </div>
    </main>
  );
}
