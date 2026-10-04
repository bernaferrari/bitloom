import { Show, type JSX } from "solid-js";
import { Button } from "@signal-foundry/ui";
import type { LocaleId } from "../lib/i18n";
import { t } from "../lib/i18n";
import { HomeProjectStage } from "./HomeProjectStage";
import { HomeExperienceBoundary } from "./HomeExperienceBoundary";
import type { ExperienceId } from "../lib/experience";
import type { scoreMachineResume } from "../lib/playScoreMachine";

export type HomeMachineJourney = Readonly<{
  id: string;
  name: string;
  resume: NonNullable<ReturnType<typeof scoreMachineResume>>;
}>;

type HomeProjectLauncherProps = Readonly<{
  locale: LocaleId;
  hidden: boolean;
  loading: boolean;
  loadingLabel?: string | undefined;
  recentProject:
    | Readonly<{ id: string; name: string; metadata: Readonly<Record<string, string>> }>
    | undefined;
  notices?: JSX.Element;
  errorState?: JSX.Element;
  machineJourney?: HomeMachineJourney | undefined;
  onContinueProject: (projectId: string) => void;
  onContinueMachine?: (journey: HomeMachineJourney) => void;
  onOpenProjectAs: (projectId: string, experience: "play" | "studio") => void;
  onOpenSupport: () => void;
  onEnterExperience: (experience: ExperienceId) => void;
  onStartScoreMachine?: (() => void) | undefined;
}>;

/** Project decision surface. Storage, navigation, and recovery remain orchestration concerns. */
export function HomeProjectLauncher(props: HomeProjectLauncherProps) {
  return (
    <div class="cs-home-top" data-home-destination-panel="projects" hidden={props.hidden}>
      <div class="cs-home-notices">{props.notices}</div>
      <section class="cs-home-hero">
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

        <Show when={props.machineJourney}>
          {(journey) => (
            <section
              class="cs-home-machine-resume"
              aria-labelledby="home-machine-title"
              data-home-machine-journey
            >
              <p class="cs-home-machine-progress">
                {t("home.scoreMachineProject", props.locale)}
                {" · "}
                {t("home.scoreMachineProgress", props.locale)
                  .replace("{done}", String(journey().resume.completed))
                  .replace("{total}", String(journey().resume.total))}
              </p>
              <h2 id="home-machine-title">{journey().resume.stage.title[props.locale]}</h2>
              <p class="cs-home-machine-objective">{journey().resume.stage.goal[props.locale]}</p>
              <p class="cs-home-resume-name" title={journey().name}>
                {journey().name}
              </p>
              <div class="cs-home-actions">
                <Button
                  data-home-continue-machine
                  disabled={props.loading}
                  aria-label={`${t("home.scoreMachineContinue", props.locale)}: ${journey().name}`}
                  onClick={() => props.onContinueMachine?.(journey())}
                >
                  {t("home.scoreMachineContinue", props.locale)}
                </Button>
                <button
                  type="button"
                  class="cs-btn cs-btn--secondary"
                  disabled={props.loading}
                  data-home-open-project-as="studio"
                  onClick={() => props.onOpenProjectAs(journey().id, "studio")}
                >
                  {t("home.openExistingInStudio", props.locale)}
                </button>
              </div>
            </section>
          )}
        </Show>
        <Show when={props.recentProject?.id !== props.machineJourney?.id && props.recentProject}>
          {(project) => {
            const currentExperience = () =>
              project().metadata.experience === "play" ? "play" : "studio";
            const targetExperience = () => (currentExperience() === "play" ? "studio" : "play");
            const assignmentBound = () =>
              project().metadata.experience === "classroom" || !!project().metadata.assignmentId;
            return (
              <div class="cs-home-resume" data-home-resume>
                <p class="cs-home-resume-name" title={project().name}>
                  {project().name}
                </p>
                <div class="cs-home-actions">
                  <Button
                    variant={props.machineJourney ? "outline" : "primary"}
                    data-home-continue-project
                    disabled={props.loading}
                    aria-label={`${t("home.continue", props.locale)}: ${project().name}`}
                    onClick={() => props.onContinueProject(project().id)}
                  >
                    {t("home.continue", props.locale)}
                  </Button>
                  <Show when={!assignmentBound()}>
                    <button
                      type="button"
                      class="cs-btn cs-btn--secondary"
                      disabled={props.loading}
                      data-home-open-project-as={targetExperience()}
                      onClick={() => props.onOpenProjectAs(project().id, targetExperience())}
                    >
                      {t(
                        targetExperience() === "play"
                          ? "home.openExistingInPlay"
                          : "home.openExistingInStudio",
                        props.locale,
                      )}
                    </button>
                  </Show>
                </div>
              </div>
            );
          }}
        </Show>
        <Show when={props.loading}>
          <p class="cs-home-launch-status" role="status">
            {props.loadingLabel ?? t("home.creatingProject", props.locale)}
          </p>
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
      <HomeExperienceBoundary
        locale={props.locale}
        loading={props.loading}
        hasRecentProject={!!props.recentProject || !!props.machineJourney}
        onEnter={props.onEnterExperience}
        onStartScoreMachine={props.onStartScoreMachine}
      />
    </div>
  );
}
