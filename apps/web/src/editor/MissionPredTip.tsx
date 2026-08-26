import { Show } from "solid-js";
import { notTipForMission } from "../lib/notTip";
import type { MissionPredCoachProps } from "./missionPanelTypes";

export function MissionPredTip(props: MissionPredCoachProps) {
  const locale = () => props.locale;
  const mission = () => props.mission;
  return (
    <Show when={notTipForMission(mission().id, locale())}>
      <div
        class="mt-1.5 rounded border border-amber-500/25 bg-amber-500/10 px-2 py-1 text-[12px] leading-snug"
        data-pred-tip
        data-pred-tip-mission={mission().id}
      >
        <div class="font-650 opacity-90" data-pred-tip-goal>
          {notTipForMission(mission().id, locale())!.goal}
        </div>
        <div class="font-mono opacity-80" data-pred-tip-truth>
          {notTipForMission(mission().id, locale())!.truth}
        </div>
      </div>
    </Show>
  );
}
