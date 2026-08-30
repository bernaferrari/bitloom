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
        class="mb-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-2.5"
        data-pred-coach
        role="region"
        aria-label={t("mission.predBeforeTest", locale())}
      >
        <div class="text-[12px] font-700 uppercase tracking-[0.08em] text-amber-200/90">
          {t("mission.predictBefore", locale())}
        </div>
        <p class="mt-1 text-[12px] leading-snug text-muted-foreground" data-pred-coach-blurb>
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
        <MissionPredTip {...props} />
        <MissionPredStimulus {...props} />
        <MissionPredOutputs {...props} />
        <MissionPredActions {...props} />
      </div>
    </Show>
  );
}
