import { For, Show } from "solid-js";
import { uiText as t } from "../lib/i18n";
import { predSuggestionsFor } from "./missionPanelModel";
import type { MissionPredCoachProps } from "./missionPanelTypes";

type I18nKey = Parameters<typeof t>[0];

export function MissionPredOutputs(props: MissionPredCoachProps) {
  const locale = () => props.locale;
  const mission = () => props.mission;
  return (
    <div class="mt-2 space-y-1.5" data-pred-outputs>
      <div class="text-[12px] font-600 uppercase tracking-wide text-muted-foreground">
        {t("mission.yourOutputs", locale())}
      </div>
      <Show when={predSuggestionsFor(mission().id, mission().outputs)}>
        {(sug) => (
          <div
            class="mb-1 flex flex-wrap gap-1.5"
            data-pred-suggest
            {...(sug().attr !== "pred-suggest" ? { [`data-${sug().attr}`]: "" } : {})}
          >
            <button
              type="button"
              class="rounded-md border border-primary/40 bg-primary/10 px-2 py-1 font-mono text-[12px] text-primary"
              {...{ [`data-${sug().okAttr}`]: "" }}
              onClick={() => props.onPredChange({ ...props.predLocal, ...sug().ok })}
            >
              {t(sug().okKey as I18nKey, locale())}
            </button>
            <button
              type="button"
              class="rounded-md border border-border/70 px-2 py-1 font-mono text-[12px] text-muted-foreground"
              {...{ [`data-${sug().badAttr}`]: "" }}
              onClick={() => props.onPredChange({ ...props.predLocal, ...sug().bad })}
            >
              {t(sug().badKey as I18nKey, locale())}
            </button>
          </div>
        )}
      </Show>
      <div class="flex flex-wrap gap-2">
        <For each={mission().outputs}>
          {(out) => (
            <div class="flex items-center gap-1.5 text-[12px]" data-pred-out={out}>
              <span class="font-mono text-muted-foreground">{out}</span>
              <div class="inline-flex overflow-hidden rounded-md border border-border">
                <button
                  type="button"
                  class="h-9 w-10 font-mono text-[12px] font-650"
                  classList={{
                    "bg-primary text-primary-foreground": props.predLocal[out] === "0",
                    "bg-background text-muted-foreground hover:bg-muted/50":
                      props.predLocal[out] !== "0",
                  }}
                  onClick={() => props.onPredChange({ ...props.predLocal, [out]: "0" })}
                >
                  0
                </button>
                <button
                  type="button"
                  class="h-9 w-10 font-mono text-[12px] font-650"
                  classList={{
                    "bg-primary text-primary-foreground": props.predLocal[out] === "1",
                    "bg-background text-muted-foreground hover:bg-muted/50":
                      props.predLocal[out] !== "1",
                  }}
                  onClick={() => props.onPredChange({ ...props.predLocal, [out]: "1" })}
                >
                  1
                </button>
              </div>
            </div>
          )}
        </For>
      </div>
    </div>
  );
}
