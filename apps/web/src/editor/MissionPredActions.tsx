import { Show } from "solid-js";
import { uiText as t } from "../lib/i18n";
import { fillFirstRowPrediction } from "./missionPanelModel";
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
      <Show when={props.showFillHint}>
        <button
          type="button"
          class="cs-btn cs-btn--ghost cs-btn--sm mt-1.5 w-full"
          data-pred-hint
          onClick={() => props.onPredChange(fillFirstRowPrediction(mission(), props.predLocal))}
        >
          {t("mission.fillFirstRow", locale())}
        </button>
      </Show>
      <Show when={!props.canLock}>
        <p class="mt-1 text-[12px] text-amber-100/80" data-pred-need>
          Pick 0/1 for every output ({mission().outputs.join(", ")}) before locking.
        </p>
      </Show>
    </>
  );
}
