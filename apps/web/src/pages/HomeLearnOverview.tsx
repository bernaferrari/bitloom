import type { LocaleId } from "../lib/i18n";
import { t } from "../lib/i18n";

export type HomeLearnOverviewProps = Readonly<{
  locale: LocaleId;
  onOpenClassroom: () => void;
  onOpenPlay: () => void;
  onOpenStudio: () => void;
}>;

/** An optional Classroom entry point with Play and Studio routes over the same artifact. */
export function HomeLearnOverview(props: HomeLearnOverviewProps) {
  return (
    <section class="cs-learn-overview" data-learn-overview aria-labelledby="learn-current-title">
      <div class="cs-learn-current">
        <div class="cs-learn-current-copy">
          <p class="cs-learn-kicker">{t("learn.optionalClassroom", props.locale)}</p>
          <h2 id="learn-current-title">{t("learn.classroomTitle", props.locale)}</h2>
          <p class="cs-learn-current-summary">
            {t("learn.classroomSummary", props.locale)}
          </p>
          <div class="cs-learn-current-actions">
            <button
              type="button"
              class="cs-btn cs-btn--primary cs-btn--lg"
              data-learn-classroom-action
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
          <p class="cs-learn-current-summary">
            {t("learn.sharedArtifactSummary", props.locale)}
          </p>
          <dl>
            <div>
              <dt>{t("home.experience.playLabel", props.locale)}</dt>
              <dd>{t("learn.playMeta", props.locale)}</dd>
            </div>
            <div>
              <dt>{t("home.experience.studioLabel", props.locale)}</dt>
              <dd>{t("learn.studioMeta", props.locale)}</dd>
            </div>
          </dl>
        </aside>
      </div>

      <div class="cs-learn-sidequests" data-learn-alternatives>
        <article>
          <span class="cs-learn-sidequest-icon" aria-hidden="true">◇</span>
          <div>
            <p class="cs-learn-kicker">{t("home.experience.playLabel", props.locale)}</p>
            <h3>{t("learn.playAction", props.locale)}</h3>
            <p>{t("learn.playMeta", props.locale)}</p>
          </div>
          <button
            type="button"
            class="cs-btn cs-btn--secondary"
            data-learn-play-action
            onClick={props.onOpenPlay}
          >
            {t("learn.playAction", props.locale)}
          </button>
        </article>
        <article>
          <span class="cs-learn-sidequest-icon" aria-hidden="true">↗</span>
          <div>
            <p class="cs-learn-kicker">{t("home.experience.studioLabel", props.locale)}</p>
            <h3>{t("learn.studioAction", props.locale)}</h3>
            <p>{t("learn.studioMeta", props.locale)}</p>
          </div>
          <button
            type="button"
            class="cs-btn cs-btn--secondary"
            data-learn-studio-action
            onClick={props.onOpenStudio}
          >
            {t("learn.studioAction", props.locale)}
          </button>
        </article>
      </div>
    </section>
  );
}
