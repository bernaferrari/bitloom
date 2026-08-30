import { For } from "solid-js";
import { uiText as t } from "../lib/i18n";
import { firstStimulusPairs } from "./missionPanelModel";
import type { MissionPredCoachProps } from "./missionPanelTypes";

export function MissionPredStimulus(props: MissionPredCoachProps) {
  const locale = () => props.locale;
  const mission = () => props.mission;
  return (
    <div
      class="mt-2 rounded-lg border border-border/50 bg-background/40 px-2 py-1.5"
      data-pred-stimulus
    >
      <div class="mb-1 text-[12px] font-600 uppercase tracking-wide text-muted-foreground">
        {t("mission.firstStimulus", locale())}
      </div>
      <div class="font-mono text-[12px] text-foreground/90">
        <For each={firstStimulusPairs(mission().inputs, mission().rows[0]?.in)}>
          {(pair) => (
            <span class="mr-2 inline-block">
              {pair.key}=<span class="text-primary">{pair.value}</span>
            </span>
          )}
        </For>
      </div>
    </div>
  );
}
