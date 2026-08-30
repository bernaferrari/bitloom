import { For, Show } from "solid-js";
import { SectionLabel } from "@signal-foundry/ui";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { type ProbeRow, probeValueClass } from "./debugPanelModel";

export function DebugWatchList(props: {
  locale: LocaleId;
  watched: ProbeRow[];
  onInspect: (node: string) => void;
}) {
  return (
    <div>
      <SectionLabel class="mb-1.5">{t("debug.watchlist", props.locale)}</SectionLabel>
      <Show
        when={props.watched.length > 0}
        fallback={
          <p class="rounded-lg border border-dashed border-border/80 px-2.5 py-2 text-[12px] text-muted-foreground">
            {t("debug.watchEmpty", props.locale)}
          </p>
        }
      >
        <ul class="space-y-0.5">
          <For each={props.watched}>
            {(row) => (
              <li>
                <button
                  type="button"
                  class="flex w-full items-center justify-between rounded-lg px-2 py-1.5 font-mono text-[12px] hover:bg-muted/55"
                  onClick={() => props.onInspect(row.node)}
                >
                  <span class="text-muted-foreground">{row.name}</span>
                  <span class={probeValueClass(row.val)}>{row.val}</span>
                </button>
              </li>
            )}
          </For>
        </ul>
      </Show>
    </div>
  );
}
