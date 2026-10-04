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
      primaryCoachOwns: props.primaryCoachOwns && !props.searchActive,
      currentId: props.mission.id,
      completed: props.completed,
    });
  return (
    <Show when={choices().length > 1 || props.searchActive}>
      <div class="mt-2" data-capsule-list>
        <div class="mb-1 text-xs font-700 uppercase tracking-wide text-muted-foreground">
          {t("mission.capsules", locale())}
        </div>
        <Show
          when={choices().length > 0}
          fallback={
            <p class="text-xs leading-relaxed text-muted-foreground" role="status" data-lab-empty>
              {t("mission.noResults", locale())}
            </p>
          }
        >
          <ul class="space-y-1">
            <For each={choices()}>
              {(m) => (
                <li>
                  <button
                    type="button"
                    class="flex min-h-11 w-full items-center justify-between gap-2 rounded-md border border-transparent px-2 py-1.5 text-left text-xs hover:border-border/70 hover:bg-muted/30"
                    aria-current={m.id === props.mission.id ? "step" : undefined}
                    classList={{
                      "border-primary/40 bg-primary/10": m.id === props.mission.id,
                    }}
                    onClick={() => props.onSelect?.(m)}
                  >
                    <span class="truncate font-medium">{missionCopy(m.id, locale(), m).title}</span>
                    <span class="flex items-center gap-1">
                      <Show when={m.scaffold === "blueprint"}>
                        <span class="text-xs text-accent">
                          {t("mission.staticBadge", locale())}
                        </span>
                      </Show>
                      <Show when={props.completed.has(m.id)}>
                        <span
                          class="text-success"
                          role="img"
                          aria-label={t("mission.done", locale())}
                        >
                          ✓
                        </span>
                      </Show>
                    </span>
                  </button>
                </li>
              )}
            </For>
          </ul>
        </Show>
      </div>
    </Show>
  );
}
