import { Show } from "solid-js";
import { uiText as t } from "../lib/i18n";
import { dispatchMissionSupport } from "./missionPanelModel";
import type { MissionPredCoachProps } from "./missionPanelTypes";
import { MissionPredActions } from "./MissionPredActions";
import { MissionPredOutputs } from "./MissionPredOutputs";

export function MissionPredLite(props: MissionPredCoachProps) {
  const locale = () => props.locale;
  return (
    <Show when={props.showLite}>
      <div
        class="mb-3 rounded-lg border border-amber-500/25 bg-amber-500/10 px-2.5 py-2"
        data-pred-coach-lite
      >
        <div class="text-[12px] font-700 uppercase tracking-wide text-amber-100/90">
          {t("mission.predictBefore", locale())}
        </div>
        <p class="mt-1 text-[12px] text-muted-foreground">{t("mission.centerCoach", locale())}</p>
        <button
          type="button"
          class="cs-btn cs-btn--xs mt-1.5 w-full"
          data-pred-coach-lite-support-faq
          onClick={() => dispatchMissionSupport("testStructure")}
        >
          {t("mission.predSupport", locale())}
        </button>
        <MissionPredOutputs {...props} />
        <MissionPredActions {...props} />
      </div>
    </Show>
  );
}
