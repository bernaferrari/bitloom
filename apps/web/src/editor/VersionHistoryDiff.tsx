import { Button } from "@signal-foundry/ui";
import { For, Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import type { StudioCircuitDiff } from "./versionHistoryTypes";

export function VersionHistoryDiff(props: {
  locale: LocaleId;
  diff: StudioCircuitDiff | null;
  componentName: (typeId: string) => string;
  onClearDiff: () => void;
}) {
  return (
    <Show when={props.diff}>
      {(diff) => (
        <div
          class="border-b border-violet-500/25 bg-violet-500/5 px-3 py-2 text-[12px]"
          data-version-diff
        >
          <div class="text-[12px] font-medium uppercase tracking-wide text-violet-200/90">
            {t("chrome.overlayDiff", props.locale)}
          </div>
          <div class="mt-0.5 font-medium tracking-normal">{diff().summary}</div>
          <div class="mt-1 max-h-28 space-y-0.5 overflow-auto font-mono text-[12px] text-muted-foreground">
            <For each={diff().added.slice(0, 8)}>
              {(part) => (
                <div class="text-emerald-400/90">
                  + {props.componentName(part.typeId)}
                  {part.label ? ` ${part.label}` : ""}
                </div>
              )}
            </For>
            <For each={diff().removed.slice(0, 8)}>
              {(part) => (
                <div class="text-rose-400/90">
                  − {props.componentName(part.typeId)}
                  {part.label ? ` ${part.label}` : ""}
                </div>
              )}
            </For>
            <For each={diff().moved.slice(0, 8)}>
              {(part) => (
                <div>
                  ↔ {props.componentName(part.typeId)} ({part.from.x},{part.from.y})→({part.to.x},
                  {part.to.y})
                </div>
              )}
            </For>
          </div>
          <Button variant="ghost" size="xs" class="mt-1" onClick={props.onClearDiff}>
            {t("chrome.clearDiff", props.locale)}
          </Button>
        </div>
      )}
    </Show>
  );
}
