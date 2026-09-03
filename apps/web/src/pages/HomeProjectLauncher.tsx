import { Show, type JSX } from "solid-js";
import { Button } from "@signal-foundry/ui";
import type { LocaleId } from "../lib/i18n";
import { t } from "../lib/i18n";
import { HomeProjectStage } from "./HomeProjectStage";
import { HomeExperienceBoundary } from "./HomeExperienceBoundary";
import type { ExperienceId } from "../lib/experience";

type HomeProjectLauncherProps = Readonly<{
  locale: LocaleId;
  hidden: boolean;
  loading: boolean;
  recentProject: Readonly<{ id: string }> | undefined;
  notices?: JSX.Element;
  errorState?: JSX.Element;
  onContinueProject: (projectId: string) => void;
  onOpenSupport: () => void;
  onEnterExperience: (experience: ExperienceId) => void;
}>;

/** Project decision surface. Storage, navigation, and recovery remain orchestration concerns. */
export function HomeProjectLauncher(props: HomeProjectLauncherProps) {
  return (
    <div class="cs-home-top" data-home-destination-panel="projects" hidden={props.hidden}>
      <section class="cs-home-hero">
        {props.notices}
        <p class="cs-home-eyebrow">
          <span class="cs-home-live" />
          {t("home.projectsDestination", props.locale)}
        </p>
        <h1
          class="cs-home-h1"
          data-home-hero
          data-home-destination-heading="projects"
          id="home-page-title"
          tabindex="-1"
        >
          {t("home.projectsTitle", props.locale)}
        </h1>
        <p class="cs-home-lede" data-home-lede>
          {t("home.projectsBlurb", props.locale)}
        </p>
        <HomeExperienceBoundary locale={props.locale} onEnter={props.onEnterExperience} />

        <Show when={props.recentProject}>
          {(project) => (
            <div class="cs-home-actions">
              <Button
                class="cs-home-primary"
                data-home-continue-project
                onClick={() => props.onContinueProject(project().id)}
              >
                {t("home.continue", props.locale)}
              </Button>
            </div>
          )}
        </Show>

        <details class="cs-home-about" data-home-about>
          <summary>{t("home.loopFactory", props.locale)}</summary>
          <ol data-how-it-plays>
            <li>{t("home.how1", props.locale)}</li>
            <li>{t("home.how2", props.locale)}</li>
            <li>{t("home.how3", props.locale)}</li>
          </ol>
          <div data-home-loop-tip>
            <div class="font-650 opacity-90" data-home-loop-tip-goal>
              {t("home.loopTipGoal", props.locale)}
            </div>
            <div class="opacity-85" data-home-loop-tip-blurb>
              {t("home.loopTipBlurb", props.locale)}
            </div>
            <button
              type="button"
              class="cs-btn cs-btn--xs mt-1.5 w-full"
              data-home-loop-tip-support-faq
              onClick={props.onOpenSupport}
            >
              {t("home.loopTipSupport", props.locale)}
            </button>
          </div>
        </details>
        {props.errorState}
      </section>
      <HomeProjectStage locale={props.locale} />
    </div>
  );
}
