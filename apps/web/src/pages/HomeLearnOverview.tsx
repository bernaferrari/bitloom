import { For, Show } from "solid-js";
import type { LocaleId } from "../lib/i18n";
import { t } from "../lib/i18n";

export type LearningStageView = Readonly<{
  id: string;
  index: number;
  title: string;
  summary: string;
  labCount: number;
  status: "complete" | "current" | "up-next" | "locked";
}>;

export type HomeLearnOverviewProps = Readonly<{
  locale: LocaleId;
  certified: boolean;
  progressDone: number;
  progressTotal: number;
  currentTitle: string;
  currentSummary: string;
  currentMeta: string;
  nextActionLabel: string;
  stages: readonly LearningStageView[];
  studioTime: string;
  distinctDone: number;
  distinctTotal: number;
  retentionStatus: string;
  retentionReady: boolean;
  onNext: () => void;
  onOpenElective: () => void;
}>;

function stageStatusLabel(status: LearningStageView["status"], locale: LocaleId) {
  if (status === "complete") return t("learn.status.complete", locale);
  if (status === "current") return t("learn.status.current", locale);
  if (status === "up-next") return t("learn.status.upNext", locale);
  return t("learn.status.locked", locale);
}

/** A learner-facing map. Dense curriculum mechanics stay behind the detail disclosure. */
export function HomeLearnOverview(props: HomeLearnOverviewProps) {
  const progress = () =>
    props.progressTotal > 0
      ? Math.min(100, Math.round((props.progressDone / props.progressTotal) * 100))
      : 0;

  return (
    <section class="cs-learn-overview" data-learn-overview aria-labelledby="learn-current-title">
      <div class="cs-learn-current">
        <div class="cs-learn-current-copy">
          <p class="cs-learn-kicker">
            {props.certified
              ? t("learn.currentStage", props.locale)
              : t("learn.startHere", props.locale)}
          </p>
          <h2 id="learn-current-title">{props.currentTitle}</h2>
          <p class="cs-learn-current-summary">{props.currentSummary}</p>
          <div class="cs-learn-current-actions">
            <button
              type="button"
              class="cs-btn cs-btn--primary cs-btn--lg"
              data-learn-next-action
              onClick={props.onNext}
            >
              {props.nextActionLabel}
              <span aria-hidden="true">→</span>
            </button>
            <span>{props.currentMeta}</span>
          </div>
        </div>

        <aside class="cs-learn-progress" aria-label={t("learn.progress", props.locale)}>
          <div class="cs-learn-progress-head">
            <span>{t("learn.progress", props.locale)}</span>
            <strong>{progress()}%</strong>
          </div>
          <div
            class="cs-learn-progress-track"
            role="progressbar"
            aria-label={t("learn.progress", props.locale)}
            aria-valuenow={progress()}
            aria-valuemin="0"
            aria-valuemax="100"
          >
            <i style={{ width: `${progress()}%` }} />
          </div>
          <dl>
            <div>
              <dt>{t("learn.completed", props.locale)}</dt>
              <dd>
                {props.progressDone} / {props.progressTotal}
              </dd>
            </div>
            <div>
              <dt>{t("learn.studioTime", props.locale)}</dt>
              <dd>{props.studioTime}</dd>
            </div>
          </dl>
        </aside>
      </div>

      <div class="cs-learn-map-head">
        <div>
          <p class="cs-learn-kicker">{t("learn.learningPath", props.locale)}</p>
          <h2>{t("learn.fromGatesToCpu", props.locale)}</h2>
        </div>
        <p>
          {t("learn.pathPace", props.locale)}
          <small>{t("learn.unlockHint", props.locale)}</small>
        </p>
      </div>

      <ol class="cs-learn-stage-list">
        <For each={props.stages}>
          {(stage) => (
            <li
              class="cs-learn-stage"
              data-status={stage.status}
              data-learn-stage={stage.id}
              aria-label={`${stage.title}: ${
                stage.status === "locked"
                  ? `${stageStatusLabel(stage.status, props.locale)}; ${t("learn.afterStage", props.locale).replace("{n}", String(Math.max(1, stage.index - 1)))}`
                  : stageStatusLabel(stage.status, props.locale)
              }`}
            >
              <span class="cs-learn-stage-index" aria-hidden="true">
                {stage.status === "complete" ? "✓" : stage.index}
              </span>
              <div>
                <div class="cs-learn-stage-title-row">
                  <h3>{stage.title}</h3>
                  <span>
                    {stage.status === "locked"
                      ? t("learn.afterStage", props.locale).replace(
                          "{n}",
                          String(Math.max(1, stage.index - 1)),
                        )
                      : stageStatusLabel(stage.status, props.locale)}
                  </span>
                </div>
                <p>{stage.summary}</p>
                <small>
                  {t("learn.labCount", props.locale).replace("{n}", String(stage.labCount))}
                </small>
              </div>
            </li>
          )}
        </For>
      </ol>

      <div class="cs-learn-sidequests">
        <article>
          <span class="cs-learn-sidequest-icon" aria-hidden="true">
            ◇
          </span>
          <div>
            <p class="cs-learn-kicker">{t("learn.optionalPractice", props.locale)}</p>
            <h3>{t("learn.electives", props.locale)}</h3>
            <p>
              {t("learn.distinctProgress", props.locale)
                .replace("{done}", String(props.distinctDone))
                .replace("{total}", String(props.distinctTotal))}
            </p>
          </div>
          <button type="button" class="cs-btn cs-btn--secondary" onClick={props.onOpenElective}>
            {t("learn.openElective", props.locale)}
          </button>
        </article>
        <article>
          <span class="cs-learn-sidequest-icon" aria-hidden="true">
            ↻
          </span>
          <div>
            <p class="cs-learn-kicker">{t("learn.retention", props.locale)}</p>
            <h3>{t("learn.spacedCheck", props.locale)}</h3>
            <p>{props.retentionStatus}</p>
          </div>
          <Show
            when={props.retentionReady}
            fallback={
              <span class="cs-learn-locked">{t("learn.availableLater", props.locale)}</span>
            }
          >
            <a class="cs-btn cs-btn--secondary" href="/quiz?mode=delayed">
              {t("learn.beginCheck", props.locale)}
            </a>
          </Show>
        </article>
      </div>
    </section>
  );
}
