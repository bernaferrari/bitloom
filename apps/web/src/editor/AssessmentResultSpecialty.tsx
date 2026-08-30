import { For, Show } from "solid-js";
import { specialtyElectivesForWeakDomains } from "../lib/domainLivingLabs";
import { uiText as t } from "../lib/i18n";
import { specialtyElectiveCta } from "./assessmentPanelCopy";
import { rebuildMissionHref } from "./assessmentPanelModel";
import { examPathAttr, hasSpecialtyElectives, isPathMode } from "./assessmentResultViewModel";
import type { AssessmentResultViewProps } from "./AssessmentResultView";

export function AssessmentResultSpecialty(props: AssessmentResultViewProps) {
  const locale = () => props.locale;
  const electives = () => specialtyElectivesForWeakDomains(props.examSummary?.domainFail);
  return (
    <Show when={hasSpecialtyElectives(props.examSummary?.domainFail, electives().length)}>
      <div
        class="mt-2 space-y-1.5"
        data-exam-specialty-electives
        data-exam-specialty-path={examPathAttr(isPathMode(props.mode))}
      >
        <div class="text-[12px] uppercase tracking-[0.12em] text-muted-foreground">
          {t("exam.specialtyElectivesGoal", locale())}
        </div>
        <Show when={isPathMode(props.mode)}>
          <p class="text-[12px] leading-snug text-muted-foreground" data-exam-path-specialty-blurb>
            {t("exam.pathSpecialtyBlurb", locale())}
          </p>
        </Show>
        <For each={electives()}>
          {(lab) => (
            <a
              class="cs-btn cs-btn--xs w-full text-center"
              href={rebuildMissionHref(lab.missionId)}
              data-exam-specialty-lab={lab.missionId}
              data-exam-specialty-domain={lab.domainId}
            >
              {specialtyElectiveCta(lab, locale())}
            </a>
          )}
        </For>
      </div>
    </Show>
  );
}
