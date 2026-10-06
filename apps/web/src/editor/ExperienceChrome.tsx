import { A } from "@solidjs/router";
import type { ProjectDocument } from "@signal-foundry/project-model";
import { Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { experienceById, workspacePolicyFor, type ExperienceId } from "../lib/experience";
import { FIRST_HOUR_CAMPAIGN_ID, type FirstHourDirection } from "../lib/firstHourCampaign";
import { PlayCampaignProgress } from "./PlayCampaignProgress";
import { PlayMachineJourney } from "./PlayMachineJourney";

export function ExperienceChrome(props: {
  experience: ExperienceId;
  locale: LocaleId;
  projectId?: string;
  project?: ProjectDocument | undefined;
  circuitId?: string | undefined;
  activeMissionId?: string | undefined;
  activeMissionPassed?: boolean | undefined;
  onSelectMachineCircuit?: ((id: string) => void) | undefined;
  onContinueMachine?: (() => void | Promise<void>) | undefined;
  onTestGoal?: (() => unknown) | undefined;
  playCampaign?: string | undefined;
  assignmentId?: string;
  onChoosePlayDirection?: (direction: FirstHourDirection) => void | Promise<void>;
  onOpenPlayWorkload?: () => void | Promise<void>;
  onOpenPlayDemand?: () => void | Promise<void>;
}) {
  const definition = () => experienceById(props.experience);
  const policy = () => workspacePolicyFor(definition());
  return (
    <div class="cs-experience-chrome" data-experience-chrome>
      <span class="cs-experience-chrome__label">{t(definition().labelKey, props.locale)}</span>
      <span class="cs-experience-chrome__promise">{t(definition().promiseKey, props.locale)}</span>
      <Show when={policy().foreground === "goal-workload"}>
        <Show
          when={props.project?.metadata.playMachine === "score" ? props.project : undefined}
          fallback={
            <Show
              when={
                props.projectId && props.playCampaign === FIRST_HOUR_CAMPAIGN_ID
                  ? props.projectId
                  : undefined
              }
              fallback={<span data-experience-goal>{t("play.goal", props.locale)}</span>}
            >
              {(projectId) => (
                <PlayCampaignProgress
                  projectId={projectId()}
                  locale={props.locale}
                  {...(props.onChoosePlayDirection
                    ? { onChooseDirection: props.onChoosePlayDirection }
                    : {})}
                  {...(props.onOpenPlayWorkload
                    ? { onOpenWorkload: props.onOpenPlayWorkload }
                    : {})}
                  {...(props.onOpenPlayDemand ? { onOpenDemand: props.onOpenPlayDemand } : {})}
                />
              )}
            </Show>
          }
        >
          {(project) => (
            <PlayMachineJourney
              project={project()}
              locale={props.locale}
              circuitId={props.circuitId}
              activeMissionId={props.activeMissionId}
              activeMissionPassed={props.activeMissionPassed}
              onSelectCircuit={props.onSelectMachineCircuit}
              onContinue={props.onContinueMachine}
            />
          )}
        </Show>
        <Show
          when={
            props.project?.metadata.playMachine === "score" &&
            props.activeMissionId &&
            props.project.metadata[`playMission:${props.circuitId}`] === props.activeMissionId &&
            props.onTestGoal
          }
        >
          <button
            type="button"
            class="cs-btn cs-btn--primary cs-machine-test"
            data-play-machine-test
            aria-keyshortcuts="T"
            onClick={() => props.onTestGoal?.()}
          >
            {props.locale === "pt-BR" ? "Testar objetivo" : "Test goal"}
          </button>
        </Show>
      </Show>
      <Show when={policy().foreground === "tests-evidence"}>
        <span data-experience-evidence>{t("classroom.evidence", props.locale)}</span>
        <Show when={props.assignmentId}>
          <A
            class="cs-experience-chrome__action"
            href={`/quiz?mode=practice&experience=classroom&assignment=${encodeURIComponent(props.assignmentId!)}`}
            data-classroom-test-submit
          >
            {t("classroom.testAndSubmit", props.locale)}
          </A>
        </Show>
      </Show>
    </div>
  );
}
