import { For } from "solid-js";
import { t, type LocaleId } from "../lib/i18n";
import { EXPERIENCES, type ExperienceId } from "../lib/experience";

type HomeExperienceBoundaryProps = Readonly<{
  locale: LocaleId;
  onEnter: (experience: ExperienceId) => void;
}>;

/** Thin product boundary: presentation changes here; project/simulator semantics do not. */
export function HomeExperienceBoundary(props: HomeExperienceBoundaryProps) {
  return (
    <section class="cs-experience-boundary" aria-labelledby="experience-boundary-title" data-experience-boundary>
      <div>
        <p class="cs-home-eyebrow">{t("home.experienceEyebrow", props.locale)}</p>
        <h2 id="experience-boundary-title">{t("home.experienceTitle", props.locale)}</h2>
      </div>
      <div class="cs-experience-grid">
        <For each={EXPERIENCES}>
          {(experience) => (
            <article class="cs-experience-card" data-experience={experience.id}>
              <div>
                <h3>{t(experience.labelKey, props.locale)}</h3>
                <p>{t(experience.promiseKey, props.locale)}</p>
              </div>
              <button
                type="button"
                class={`cs-btn cs-btn--sm ${experience.id === "play" ? "cs-btn--primary" : "cs-btn--secondary"}`}
                data-home-new-project={experience.id === "studio" ? "" : undefined}
                onClick={() => props.onEnter(experience.id)}
              >
                {t(experience.actionKey, props.locale)}
              </button>
            </article>
          )}
        </For>
      </div>
    </section>
  );
}
