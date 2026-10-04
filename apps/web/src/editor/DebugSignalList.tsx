import { For, Show } from "solid-js";
import { Button, SectionLabel } from "@signal-foundry/ui";
import LucideCircleDot from "lucide-solid/icons/circle-dot";
import LucideStar from "lucide-solid/icons/star";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { type ProbeRow, isProbeWatched, probeValueClass } from "./debugPanelModel";

export function DebugSignalList(props: {
  locale: LocaleId;
  probes: ProbeRow[];
  watches: string[];
  breakpoints?: string[] | undefined;
  onInspect: (node: string) => void;
  onToggleWatch: (node: string) => void;
  onToggleBreakpoint: (node: string) => void;
}) {
  return (
    <div>
      <SectionLabel>{t("debug.allSignals", props.locale)}</SectionLabel>
      <Show
        when={props.probes.length > 0}
        fallback={
          <p
            class="mt-1.5 rounded-lg border border-dashed border-border/80 px-2.5 py-3 text-xs leading-relaxed text-muted-foreground"
            data-debug-signals-empty
          >
            {t("debug.signalsEmpty", props.locale)}
          </p>
        }
      >
        <ul class="cs-scroll mt-1.5 max-h-56 space-y-0.5 overflow-auto pr-0.5">
          <For each={props.probes}>
            {(row) => {
              const on = () => isProbeWatched(row, props.watches);
              const broken = () => !!props.breakpoints?.includes(row.node);
              return (
                <li class="flex items-center gap-1">
                  <div class="grid min-w-0 flex-1">
                    <Button
                      variant="ghost"
                      size="md"
                      onClick={() => props.onInspect(row.node)}
                      title={`${t("debug.explainValue", props.locale)} · ${row.name} = ${row.val}`}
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
                  </div>
                  <Button
                    variant={on() ? "soft" : "ghost"}
                    size="md"
                    aria-label={`${on() ? t("debug.unwatch", props.locale) : t("debug.watch", props.locale)} · ${row.name}`}
                    aria-pressed={on()}
                    data-debug-watch={row.node}
                    onClick={() => props.onToggleWatch(row.node)}
                  >
                    <LucideStar
                      size={14}
                      fill={on() ? "currentColor" : "none"}
                      aria-hidden="true"
                    />
                  </Button>
                  <Button
                    variant={broken() ? "soft" : "ghost"}
                    size="md"
                    aria-label={`${
                      broken()
                        ? t("debug.removeBreakpoint", props.locale)
                        : t("debug.addBreakpoint", props.locale)
                    } · ${row.name}`}
                    aria-pressed={broken()}
                    data-debug-breakpoint={row.node}
                    onClick={() => props.onToggleBreakpoint(row.node)}
                  >
                    <LucideCircleDot size={14} aria-hidden="true" />
                  </Button>
                </li>
              );
            }}
          </For>
        </ul>
      </Show>
    </div>
  );
}
