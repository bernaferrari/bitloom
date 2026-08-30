import { Show } from "solid-js";
import { uiText as t } from "../lib/i18n";
import { inferScaleRung } from "../lib/scaleLadder";
import { scaleProgressLabelCopy } from "../lib/scaleCopy";
import { dispatchMissionSupport, skillsLine } from "./missionPanelModel";
import type { MissionPanelProgressProps } from "./missionPanelTypes";

export function MissionPanelReadinessBlock(props: MissionPanelProgressProps) {
  const locale = () => props.locale;
  return (
    <Show when={props.readiness && !props.primaryCoachOwns}>
      <div class="mb-3 rounded-lg border border-border/60 px-2.5 py-2 text-[12px]" data-readiness>
        <div class="font-600">{t("mission.readiness", locale())}</div>
        <p class="mt-1 text-muted-foreground">
          {skillsLine(props.readiness!.skillReady, props.readiness!.skillTotal, locale())}
          {props.mastery
            ? ` · ${scaleProgressLabelCopy(
                inferScaleRung({ completedMissionIds: props.mastery.completedCapsules }),
                locale(),
              )}`
            : ""}
        </p>
        <p class="mt-1 text-[12px] text-muted-foreground/90">
          {t("readiness.disclaimer", locale())}
        </p>
        <button
          type="button"
          class="cs-btn cs-btn--xs mt-1.5 w-full"
          data-readiness-support-faq
          onClick={() => dispatchMissionSupport("progress")}
        >
          {t("mission.readinessSupport", locale())}
        </button>
      </div>
    </Show>
  );
}
