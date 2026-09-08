import { For, Show } from "solid-js";
import { uiText as t } from "../lib/i18n";
import { missionCopy } from "../lib/missionCopy";
import { visibleCapsuleList } from "./missionPanelModel";
import type { MissionPanelProgressProps } from "./missionPanelTypes";

export function MissionPanelCapsuleList(props: MissionPanelProgressProps) {
  const locale = () => props.locale;
  const choices = () =>
    visibleCapsuleList({
      missions: props.capsules,
      primaryCoachOwns: props.primaryCoachOwns,
      currentId: props.mission.id,
      completed: props.completed,
    });
  return (
    <Show when={choices().length > 1}>
      <div class="mt-2" data-capsule-list>
        <div class="mb-1 text-[12px] font-700 uppercase tracking-wide text-muted-foreground">
          {t("mission.capsules", locale())}
        </div>
        <ul class="space-y-1">
          <For each={choices()}>
            {(m) => (
              <li>
                <button
                  type="button"
                  class="flex w-full items-center justify-between gap-2 rounded-md border border-transparent px-2 py-1.5 text-left text-[12px] hover:border-border/70 hover:bg-muted/30"
                  classList={{
                    "border-primary/40 bg-primary/10": m.id === props.mission.id,
                  }}
                  onClick={() => props.onSelect?.(m)}
                >
                  <span class="truncate font-medium">{missionCopy(m.id, locale(), m).title}</span>
                  <span class="flex items-center gap-1">
                    <Show when={m.scaffold === "blueprint"}>
                      <span class="text-[12px] text-violet-300">
                        {t("mission.staticBadge", locale())}
                      </span>
                    </Show>
                    <Show when={props.completed.has(m.id)}>
                      <span class="text-emerald-400">✓</span>
                    </Show>
                  </span>
                </button>
              </li>
            )}
          </For>
        </ul>
      </div>
    </Show>
  );
}
