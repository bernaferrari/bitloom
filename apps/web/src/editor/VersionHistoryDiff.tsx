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
        <div class="border-b border-accent/25 bg-accent/5 px-3 py-2 text-xs" data-version-diff>
          <div class="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {t("chrome.overlayDiff", props.locale)}
          </div>
          <div class="mt-0.5 font-medium tracking-normal">{diff().summary}</div>
          <div class="mt-1 max-h-28 space-y-0.5 overflow-auto font-mono text-xs tabular-nums text-muted-foreground">
            <For each={diff().added}>
              {(part) => (
                <div class="text-success/90">
                  + {props.componentName(part.typeId)}
                  {part.label ? ` ${part.label}` : ""}
                </div>
              )}
            </For>
            <For each={diff().removed}>
              {(part) => (
                <div class="text-destructive/90">
                  − {props.componentName(part.typeId)}
                  {part.label ? ` ${part.label}` : ""}
                </div>
              )}
            </For>
            <For each={diff().moved}>
              {(part) => (
                <div>
                  ↔ {props.componentName(part.typeId)} ({part.from.x},{part.from.y})→({part.to.x},
                  {part.to.y})
                </div>
              )}
            </For>
          </div>
          <div class="mt-1">
            <Button variant="ghost" size="xs" onClick={props.onClearDiff}>
              {t("chrome.clearDiff", props.locale)}
            </Button>
          </div>
        </div>
      )}
    </Show>
  );
}
