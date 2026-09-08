import { For } from "solid-js";
import { uiText as t } from "../lib/i18n";
import type { MissionPredCoachProps } from "./missionPanelTypes";

export function MissionPredOutputs(props: MissionPredCoachProps) {
  const locale = () => props.locale;
  const mission = () => props.mission;
  return (
    <div class="mt-2 space-y-1.5" data-pred-outputs>
      <div class="text-[12px] font-600 uppercase tracking-wide text-muted-foreground">
        {t("mission.yourOutputs", locale())}
      </div>
      <div class="flex flex-wrap gap-2">
        <For each={mission().outputs}>
          {(out) => (
            <div class="flex items-center gap-1.5 text-[12px]" data-pred-out={out}>
              <span class="font-mono text-muted-foreground">{out}</span>
              <div
                class="inline-flex overflow-hidden rounded-md border border-border"
                role="group"
                aria-label={`${t("mission.yourOutputs", locale())}: ${out}`}
              >
                <button
                  type="button"
                  class="h-11 w-11 font-mono text-[12px] font-650"
                  aria-label={`${out}=0`}
                  aria-pressed={props.predLocal[out] === "0"}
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
                  class="h-11 w-11 font-mono text-[12px] font-650"
                  aria-label={`${out}=1`}
                  aria-pressed={props.predLocal[out] === "1"}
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
