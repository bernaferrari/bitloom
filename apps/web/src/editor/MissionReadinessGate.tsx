import { For, Show } from "solid-js";
import { uiText as t } from "../lib/i18n";
import type { MissionReadinessCardProps } from "./missionReadinessCardTypes";

export function MissionReadinessGate(props: MissionReadinessCardProps) {
  return (
    <>
      <Show when={props.model.sequentialTip}>
        <div
          class="mt-1 rounded border border-amber-500/25 bg-amber-500/10 px-1.5 py-1 text-[12px] text-amber-100/95"
          data-seq-tip
        >
          {t("seq.tip", props.locale)}
          <button
            type="button"
            class="cs-btn cs-btn--xs mt-1 w-full"
            data-seq-tip-support-faq
            onClick={() => props.onOpenSupport("testStructure")}
          >
            {t("seq.tipSupport", props.locale)}
          </button>
        </div>
      </Show>
      <Show when={props.model.gateReadiness !== null}>
        <div
          class="mt-1 text-[12px] text-muted-foreground"
          data-gate1-readiness
          data-gate1-readiness-pct={props.model.gateReadiness!}
        >
          {t("status.gate1Readiness", props.locale).replace(
            "{pct}",
            String(props.model.gateReadiness),
          )}
        </div>
        <Show when={props.model.pathMode}>
          {(mode) => (
            <div
              class="mt-0.5 flex flex-wrap items-center gap-1 font-mono text-[12px] text-muted-foreground"
              data-studio-path-mode
              data-studio-path-id={mode().id}
              data-studio-path-epoch={mode().epoch}
              data-studio-path-difficulty={mode().difficulty}
              data-studio-require-pred={mode().requirePrediction ? "1" : "0"}
            >
              <span>{mode().title}</span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                class="rounded border border-border/60 px-1 py-0.5 text-[12px] hover:border-teal-500/50 hover:text-foreground"
                data-studio-difficulty-cycle
                title={t("status.cycleDifficultyTip", props.locale)}
                aria-label={t("status.cycleDifficultyTip", props.locale)}
                onClick={props.onCycleDifficulty}
              >
                {mode().difficultyTitle}
              </button>
              <span aria-hidden="true">·</span>
              <span>
                {mode().requirePrediction
                  ? t("status.pathModePredictFirst", props.locale)
                  : t("status.pathModeLiving", props.locale)}
              </span>
              <Show when={mode().challengeScore !== null}>
                <span aria-hidden="true">·</span>
                <span data-studio-path-score title={t("status.pathChallengeTip", props.locale)}>
                  {t("status.pathChallenge", props.locale).replace(
                    "{score}",
                    String(mode().challengeScore),
                  )}
                </span>
              </Show>
            </div>
          )}
        </Show>
        <div class="mt-1.5 flex flex-wrap gap-1" data-mastery-chips>
          <For each={props.model.mastery}>
            {(dimension) => (
              <span
                class="rounded border border-border/50 bg-black/30 px-1.5 py-0.5 text-[12px] uppercase tracking-wide"
                classList={{
                  "text-emerald-300 border-emerald-500/40": dimension.score >= 0.6,
                  "text-muted-foreground": dimension.score < 0.6,
                }}
                title={`${dimension.title}: ${dimension.blurb}`}
              >
                {dimension.title.slice(0, 3)} {dimension.score >= 0.6 ? "●" : "○"}
              </span>
            )}
          </For>
          <button
            type="button"
            class="cs-btn cs-btn--xs"
            data-mastery-support-faq
            onClick={() => props.onOpenSupport("exam")}
          >
            {t("mission.masterySupport", props.locale)}
          </button>
        </div>
      </Show>
    </>
  );
}
