import { Show } from "solid-js";
import { uiText as t } from "../lib/i18n";
import type { MissionPredCoachProps } from "./missionPanelTypes";

export function MissionPredActions(props: MissionPredCoachProps) {
  const locale = () => props.locale;
  const mission = () => props.mission;
  return (
    <>
      <button
        type="button"
        class="cs-btn cs-btn--sm mt-2 w-full"
        data-pred-lock
        disabled={!props.canLock}
        onClick={() => {
          if (!props.canLock) return;
          props.onLock({ ...props.predLocal });
        }}
      >
        {t("mission.lockPredict", locale())}
      </button>
      <Show when={!props.canLock}>
        <p class="mt-1 text-[12px] text-muted-foreground" data-pred-need>
          {t("mission.predChooseAll", locale()).replace("{outputs}", mission().outputs.join(", "))}
        </p>
      </Show>
    </>
  );
}
