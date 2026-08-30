import { For, Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { debugStatTiles, type SimStats } from "./debugPanelModel";

export function DebugPanelStats(props: { locale: LocaleId; stats: SimStats | null }) {
  return (
    <>
      <Show when={props.stats}>
        {(s) => (
          <div class="grid grid-cols-4 gap-1.5">
            <For each={debugStatTiles(s(), props.locale)}>
              {(tile) => (
                <div
                  class="rounded-lg border border-border/80 bg-background/55 px-1.5 py-1.5 text-center"
                  title={tile.title}
                >
                  <div class="font-mono text-[12px] uppercase tracking-[0.12em] text-muted-foreground">
                    {tile.key}
                  </div>
                  <div class="mt-0.5 font-mono text-sm font-semibold tabular-nums">
                    {tile.value}
                  </div>
                </div>
              )}
            </For>
          </div>
        )}
      </Show>
      <Show when={props.stats?.oscillation}>
        <div class="rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-2 text-[12px] leading-snug text-amber-100">
          {t("debug.oscillation", props.locale)}
        </div>
      </Show>
    </>
  );
}
