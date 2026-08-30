import { For } from "solid-js";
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
      <SectionLabel class="mb-1.5">{t("debug.allSignals", props.locale)}</SectionLabel>
      <ul class="cs-scroll max-h-40 space-y-0.5 overflow-auto pr-0.5">
        <For each={props.probes}>
          {(row) => {
            const on = () => isProbeWatched(row, props.watches);
            const broken = () => !!props.breakpoints?.includes(row.node);
            return (
              <li class="flex items-center gap-1">
                <button
                  type="button"
                  class="flex min-w-0 flex-1 items-center justify-between rounded-lg px-2 py-1.5 font-mono text-[12px] hover:bg-muted/55"
                  onClick={() => props.onInspect(row.node)}
                  title={t("debug.explainValue", props.locale)}
                >
                  <span class="truncate text-muted-foreground">{row.name}</span>
                  <span class={probeValueClass(row.val)}>{row.val}</span>
                </button>
                <Button
                  variant={on() ? "soft" : "ghost"}
                  size="icon-xs"
                  aria-label={
                    on() ? t("debug.unwatch", props.locale) : t("debug.watch", props.locale)
                  }
                  onClick={() => props.onToggleWatch(row.node)}
                >
                  <LucideStar size={14} fill={on() ? "currentColor" : "none"} aria-hidden="true" />
                </Button>
                <Button
                  variant={broken() ? "soft" : "ghost"}
                  size="icon-xs"
                  aria-label={
                    broken()
                      ? t("debug.removeBreakpoint", props.locale)
                      : t("debug.addBreakpoint", props.locale)
                  }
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
    </div>
  );
}
