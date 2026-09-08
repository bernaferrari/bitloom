import { A } from "@solidjs/router";
import { Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { experienceById, workspacePolicyFor, type ExperienceId } from "../lib/experience";
import { FIRST_HOUR_CAMPAIGN_ID, type FirstHourDirection } from "../lib/firstHourCampaign";
import { PlayCampaignProgress } from "./PlayCampaignProgress";

export function ExperienceChrome(props: {
  experience: ExperienceId;
  locale: LocaleId;
  projectId?: string;
  playCampaign?: string | undefined;
  assignmentId?: string;
  onChoosePlayDirection?: (direction: FirstHourDirection) => void | Promise<void>;
}) {
  const definition = () => experienceById(props.experience);
  const policy = () => workspacePolicyFor(definition());
  return (
    <div class="cs-experience-chrome" data-experience-chrome>
      <span class="cs-experience-chrome__label">{t(definition().labelKey, props.locale)}</span>
      <span class="cs-experience-chrome__promise">{t(definition().promiseKey, props.locale)}</span>
      <Show when={policy().foreground === "goal-workload"}>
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
            />
          )}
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
