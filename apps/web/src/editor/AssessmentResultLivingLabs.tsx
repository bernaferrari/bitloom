import { For, Show } from "solid-js";
import { livingLabsForWeakDomains } from "../lib/domainLivingLabs";
import { uiText as t } from "../lib/i18n";
import { livingLabsBlurb, rebuildLabCtaLabel } from "./assessmentPanelCopy";
import { rebuildMissionHref } from "./assessmentPanelModel";
import { hasWeakDomains } from "./assessmentResultViewModel";
import type { AssessmentResultViewProps } from "./AssessmentResultView";

export function AssessmentResultLivingLabs(props: AssessmentResultViewProps) {
  const locale = () => props.locale;
  return (
    <Show when={hasWeakDomains(props.examSummary?.domainFail)}>
      <div class="flex flex-col gap-1.5" data-exam-living-labs>
        <div class="text-[12px] uppercase tracking-[0.12em] text-muted-foreground">
          {t("exam.rebuildLabsGoal", locale())}
        </div>
        <For each={livingLabsForWeakDomains(props.examSummary?.domainFail)}>
          {(lab) => (
            <a
              class="cs-btn cs-btn--sm w-full text-center"
              href={rebuildMissionHref(lab.missionId)}
              data-exam-living-lab={lab.missionId}
              data-exam-living-domain={lab.domainId}
              data-exam-living-scaffold={lab.scaffold}
            >
              {rebuildLabCtaLabel(lab, locale())}
            </a>
          )}
        </For>
        <p class="text-[12px] leading-snug text-muted-foreground" data-exam-living-labs-blurb>
          {livingLabsBlurb(props.mode, locale())}
        </p>
      </div>
    </Show>
  );
}
