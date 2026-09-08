import { For, Show } from "solid-js";
import { uiText as t } from "../lib/i18n";
import { lockedPredValue } from "./missionPanelModel";
import type { MissionPredCoachProps } from "./missionPanelTypes";
import { MissionPredictionReview } from "./MissionPredictionReview";

export function MissionPredLocked(props: MissionPredCoachProps) {
  const locale = () => props.locale;
  const mission = () => props.mission;
  return (
    <Show when={props.showLocked}>
      <div class="mb-3 rounded-lg border border-border/70 bg-muted/20 px-2.5 py-2" data-pred-locked>
        <div class="text-[12px] font-700 uppercase tracking-wide text-muted-foreground">
          {t("mission.predLocked", locale())}
        </div>
        <p class="mt-1 font-mono text-[12px] text-foreground/90">
          <For each={mission().outputs}>
            {(k) => (
              <span class="mr-2">
                {k}=
                <span class="text-foreground">
                  {lockedPredValue(k, props.predLocal, props.prediction)}
                </span>
              </span>
            )}
          </For>
        </p>
        <MissionPredictionReview {...props} />
      </div>
    </Show>
  );
}
