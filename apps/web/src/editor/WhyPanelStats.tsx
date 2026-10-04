import { Show } from "solid-js";
import { Button } from "@signal-foundry/ui";
import { uiText as t, type LocaleId } from "../lib/i18n";
import type { SimStats } from "./simulation/session";

function Stat(props: { label: string; value: number; title: string }) {
  return (
    <div
      class="rounded-lg bg-muted/35 px-1 py-1.5 text-center"
      title={props.title}
      aria-label={`${props.title}: ${props.value}`}
    >
      <div class="font-mono text-xs text-muted-foreground">{props.label}</div>
      <div class="font-mono text-sm font-semibold tabular-nums">{props.value}</div>
    </div>
  );
}

export function WhyPanelStats(props: {
  locale: LocaleId;
  stats: SimStats | null;
  onInspectValue: (value: "X" | "Z") => void;
  onOpenSupport: () => void;
}) {
  return (
    <Show when={props.stats}>
      {(stats) => (
        <>
          <div class="grid grid-cols-3 gap-1" data-why-stats>
            <Stat
              label={t("debug.signal", props.locale)}
              value={stats().nodeCount}
              title={t("debug.allSignals", props.locale)}
            />
            <Stat
              label="Δ"
              value={stats().deltas ?? 0}
              title={t("debug.deltaCycles", props.locale)}
            />
            <Stat label="1" value={stats().high} title={t("debug.drivenHigh", props.locale)} />
            <Stat label="0" value={stats().low} title={t("debug.drivenLow", props.locale)} />
            <div class="grid rounded-lg bg-muted/35">
              <Button
                variant="ghost"
                size="md"
                data-sim-stat-x
                title={t("why.statXTip", props.locale)}
                aria-label={t("why.statXTip", props.locale)}
                onClick={() => props.onInspectValue("X")}
              >
                <span class="block text-center">
                  <span class="block font-mono text-xs text-muted-foreground">
                    {t("why.statX", props.locale)}
                  </span>
                  <span
                    class="block font-mono text-sm font-semibold tabular-nums"
                    data-sim-stat-x-n
                  >
                    {stats().unknown}
                  </span>
                </span>
              </Button>
            </div>
            <div class="grid rounded-lg bg-muted/35">
              <Button
                variant="ghost"
                size="md"
                data-sim-stat-z
                title={t("why.statZTip", props.locale)}
                aria-label={t("why.statZTip", props.locale)}
                onClick={() => props.onInspectValue("Z")}
              >
                <span class="block text-center">
                  <span class="block font-mono text-xs text-muted-foreground">
                    {t("why.statZ", props.locale)}
                  </span>
                  <span
                    class="block font-mono text-sm font-semibold tabular-nums"
                    data-sim-stat-z-n
                  >
                    {stats().floating}
                  </span>
                </span>
              </Button>
            </div>
          </div>
          <Show when={stats().unknown + stats().floating > 0}>
            <p class="mt-1 text-xs leading-snug opacity-80" data-sim-xz-tip>
              {t("why.xzSplitTip", props.locale)}
            </p>
            <div class="mt-1 grid">
              <Button
                variant="ghost"
                size="md"
                data-sim-xz-tip-support-faq
                onClick={props.onOpenSupport}
              >
                <span class="whitespace-normal">{t("why.xzTipSupport", props.locale)}</span>
              </Button>
            </div>
          </Show>
        </>
      )}
    </Show>
  );
}
