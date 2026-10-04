import { For, Show } from "solid-js";
import { CircuitBoard, Gamepad2, GraduationCap } from "lucide-solid";
import { t, type LocaleId } from "../lib/i18n";
import { EXPERIENCES, type ExperienceId } from "../lib/experience";

type HomeExperienceBoundaryProps = Readonly<{
  locale: LocaleId;
  loading?: boolean;
  hasRecentProject?: boolean;
  onEnter: (experience: ExperienceId) => void;
  onStartScoreMachine?: (() => void) | undefined;
}>;

/** Thin product boundary: presentation changes here; project/simulator semantics do not. */
export function HomeExperienceBoundary(props: HomeExperienceBoundaryProps) {
  const experienceIcon = (id: ExperienceId) => {
    if (id === "play") return <Gamepad2 aria-hidden="true" />;
    if (id === "studio") return <CircuitBoard aria-hidden="true" />;
    return <GraduationCap aria-hidden="true" />;
  };
  return (
    <section
      class="cs-experience-boundary"
      aria-labelledby="experience-boundary-title"
      data-experience-boundary
    >
      <div>
        <p class="cs-home-eyebrow">{t("home.experienceEyebrow", props.locale)}</p>
        <h2 id="experience-boundary-title">{t("home.experienceTitle", props.locale)}</h2>
      </div>
      <div class="cs-experience-grid">
        <For each={EXPERIENCES}>
          {(experience) => (
            <article class="cs-experience-card" data-experience={experience.id}>
              <div>
                <h3>
                  {experienceIcon(experience.id)}
                  {t(experience.labelKey, props.locale)}
                </h3>
                <p>{t(experience.promiseKey, props.locale)}</p>
                <small class="cs-experience-hint">
                  {t(`home.experience.${experience.id}Hint`, props.locale)}
                </small>
                <Show when={experience.id === "play" && props.onStartScoreMachine}>
                  <p
                    id="home-score-challenge-hint"
                    class="cs-experience-hint cs-experience-hint--challenge"
                  >
                    {t("home.scoreMachineEntryHint", props.locale)}
                  </p>
                </Show>
              </div>
              <div class="cs-home-experience-actions">
                <button
                  type="button"
                  class={`cs-btn cs-btn--sm ${experience.id === "play" && !props.hasRecentProject ? "cs-btn--primary" : "cs-btn--secondary"}`}
                  disabled={props.loading}
                  data-home-new-project={experience.id === "studio" ? "" : undefined}
                  onClick={() => props.onEnter(experience.id)}
                >
                  {t(experience.actionKey, props.locale)}
                </button>
                <Show when={experience.id === "play" && props.onStartScoreMachine}>
                  <button
                    type="button"
                    class="cs-btn cs-btn--sm cs-btn--secondary"
                    disabled={props.loading}
                    data-home-score-machine
                    aria-describedby="home-score-challenge-hint"
                    onClick={() => props.onStartScoreMachine?.()}
                  >
                    {t("home.scoreMachineEntry", props.locale)}
                  </button>
                </Show>
              </div>
            </article>
          )}
        </For>
      </div>
    </section>
  );
}
