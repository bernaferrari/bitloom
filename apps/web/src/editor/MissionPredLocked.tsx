import { For, Show } from "solid-js";
import { uiText as t } from "../lib/i18n";
import { lockedPredValue } from "./missionPanelModel";
import type { MissionPredCoachProps } from "./missionPanelTypes";

export function MissionPredLocked(props: MissionPredCoachProps) {
  const locale = () => props.locale;
  const mission = () => props.mission;
  return (
    <Show when={props.showLocked}>
      <div
        class="mb-3 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-2"
        data-pred-locked
      >
        <div class="text-[12px] font-700 uppercase tracking-wide text-emerald-200/90">
          {t("mission.predLocked", locale())}
        </div>
        <p class="mt-1 font-mono text-[12px] text-foreground/90">
          <For each={mission().outputs}>
            {(k) => (
              <span class="mr-2">
                {k}=
                <span class="text-emerald-300">
                  {lockedPredValue(k, props.predLocal, props.prediction)}
                </span>
              </span>
            )}
          </For>
        </p>
      </div>
    </Show>
  );
}
