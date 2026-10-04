import { For, Show } from "solid-js";
import { Button, SectionLabel } from "@signal-foundry/ui";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { type ProbeRow, probeValueClass } from "./debugPanelModel";

export function DebugWatchList(props: {
  locale: LocaleId;
  watched: ProbeRow[];
  onInspect: (node: string) => void;
}) {
  return (
    <div class="space-y-1.5">
      <SectionLabel>{t("debug.watchlist", props.locale)}</SectionLabel>
      <Show
        when={props.watched.length > 0}
        fallback={
          <p class="rounded-lg border border-dashed border-border/80 px-2.5 py-2 text-xs text-muted-foreground">
            {t("debug.watchEmpty", props.locale)}
          </p>
        }
      >
        <ul class="space-y-0.5">
          <For each={props.watched}>
            {(row) => (
              <li class="grid min-w-0">
                <Button
                  variant="ghost"
                  size="md"
                  title={`${row.name} = ${row.val}`}
                  onClick={() => props.onInspect(row.node)}
                >
                  <span class="flex w-full min-w-0 items-center justify-between gap-2 font-mono text-left">
                    <span class="min-w-0 truncate text-muted-foreground">{row.name}</span>
                    <span
                      class={`max-w-32 shrink-0 truncate tabular-nums ${probeValueClass(row.val)}`}
                    >
                      {row.val}
                    </span>
                  </span>
                </Button>
              </li>
            )}
          </For>
        </ul>
      </Show>
    </div>
  );
}
