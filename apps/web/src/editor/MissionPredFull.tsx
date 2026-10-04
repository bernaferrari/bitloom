import { Show } from "solid-js";
import { uiText as t } from "../lib/i18n";
import { dispatchMissionSupport } from "./missionPanelModel";
import type { MissionPredCoachProps } from "./missionPanelTypes";
import { MissionPredActions } from "./MissionPredActions";
import { MissionPredOutputs } from "./MissionPredOutputs";
import { MissionPredStimulus } from "./MissionPredStimulus";
import { MissionPredTip } from "./MissionPredTip";

export function MissionPredFull(props: MissionPredCoachProps) {
  const locale = () => props.locale;
  return (
    <Show when={props.showFull}>
      <div
        class="mb-3 rounded-xl border border-border/70 bg-muted/20 p-2.5"
        data-pred-coach
        role="region"
        aria-label={t("mission.predBeforeTest", locale())}
      >
        <div class="text-xs font-700 uppercase tracking-kicker text-foreground">
          {t("mission.predictBefore", locale())}
        </div>
        <p class="mt-1 text-xs leading-snug text-muted-foreground" data-pred-coach-blurb>
          {t("mission.predCommitVerify", locale())}
        </p>
        <button
          type="button"
          class="cs-btn cs-btn--xs mt-1.5 w-full"
          data-pred-coach-support-faq
          onClick={() => dispatchMissionSupport("testStructure")}
        >
          {t("mission.predSupport", locale())}
        </button>
        <details class="mt-2 text-xs text-muted-foreground">
          <summary class="cursor-pointer">{t("mission.predSupport", locale())}</summary>
          <MissionPredTip {...props} />
        </details>
        <MissionPredStimulus {...props} />
        <MissionPredOutputs {...props} />
        <MissionPredActions {...props} />
      </div>
    </Show>
  );
}
