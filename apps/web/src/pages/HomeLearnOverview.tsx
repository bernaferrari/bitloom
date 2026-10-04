import type { LocaleId } from "../lib/i18n";
import { t } from "../lib/i18n";
import { Show } from "solid-js";
import { A } from "@solidjs/router";

export type HomeLearnOverviewProps = Readonly<{
  locale: LocaleId;
  loading?: boolean;
  onOpenClassroom: () => void;
  onOpenPlay: () => void;
  onOpenStudio: () => void;
}>;

/** A guided assignment entry with separate Play and Studio options and saved-project continuity. */
export function HomeLearnOverview(props: HomeLearnOverviewProps) {
  return (
    <section
      class="cs-learn-overview"
      data-learn-overview
      aria-labelledby="learn-current-title"
      aria-busy={props.loading ?? false}
    >
      <div class="cs-learn-current">
        <div class="cs-learn-current-copy">
          <p class="cs-learn-kicker">{t("learn.optionalClassroom", props.locale)}</p>
          <h2 id="learn-current-title">{t("learn.classroomTitle", props.locale)}</h2>
          <p class="cs-learn-current-summary">{t("learn.classroomSummary", props.locale)}</p>
          <div class="cs-learn-current-actions">
            <button
              type="button"
              class="cs-btn cs-btn--primary cs-btn--lg"
              data-learn-classroom-action
              disabled={props.loading}
              onClick={props.onOpenClassroom}
            >
              {t("learn.classroomAction", props.locale)}
              <span aria-hidden="true">→</span>
            </button>
            <span>{t("learn.classroomMeta", props.locale)}</span>
          </div>
        </div>

        <aside class="cs-learn-progress" aria-label={t("learn.sharedArtifact", props.locale)}>
          <div class="cs-learn-progress-head">
            <span>{t("learn.sharedArtifact", props.locale)}</span>
            <strong aria-hidden="true">◇</strong>
          </div>
          <p class="cs-learn-current-summary">{t("learn.sharedArtifactSummary", props.locale)}</p>
          <A href="/" class="cs-btn cs-btn--secondary">
            {t("home.projectsDestination", props.locale)}
          </A>
        </aside>
      </div>

      <div class="cs-learn-sidequests" data-learn-alternatives>
        <article>
          <span class="cs-learn-sidequest-icon" aria-hidden="true">
            ◇
          </span>
          <div>
            <p class="cs-learn-kicker">{t("home.experience.playLabel", props.locale)}</p>
            <h3>{t("learn.playAction", props.locale)}</h3>
            <p>{t("learn.playMeta", props.locale)}</p>
          </div>
          <button
            type="button"
            class="cs-btn cs-btn--secondary"
            data-learn-play-action
            disabled={props.loading}
            onClick={props.onOpenPlay}
          >
            {t("learn.playAction", props.locale)}
          </button>
        </article>
        <article>
          <span class="cs-learn-sidequest-icon" aria-hidden="true">
            ↗
          </span>
          <div>
            <p class="cs-learn-kicker">{t("home.experience.studioLabel", props.locale)}</p>
            <h3>{t("learn.studioAction", props.locale)}</h3>
            <p>{t("learn.studioMeta", props.locale)}</p>
          </div>
          <button
            type="button"
            class="cs-btn cs-btn--secondary"
            data-learn-studio-action
            disabled={props.loading}
            onClick={props.onOpenStudio}
          >
            {t("learn.studioAction", props.locale)}
          </button>
        </article>
      </div>
      <Show when={props.loading}>
        <p class="cs-secondary-feedback" role="status">
          {t("home.creatingProject", props.locale)}
        </p>
      </Show>
    </section>
  );
}
