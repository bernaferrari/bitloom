import { Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import type { SimStats } from "./simulation/session";

function Stat(props: { label: string; value: number }) {
  return (
    <div class="rounded-lg bg-muted/35 px-1 py-1.5 text-center">
      <div class="font-mono text-[12px] text-muted-foreground">{props.label}</div>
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
          <div class="grid grid-cols-4 gap-1" data-why-stats>
            <Stat label="Δ" value={stats().deltas ?? 0} />
            <Stat label="1" value={stats().high} />
            <Stat label="0" value={stats().low} />
            <button
              type="button"
              class="rounded-lg bg-muted/35 px-1 py-1.5 text-center hover:bg-muted/55"
              data-sim-stat-x
              title={t("why.statXTip", props.locale)}
              aria-label={t("why.statXTip", props.locale)}
              onClick={() => props.onInspectValue("X")}
            >
              <div class="font-mono text-[12px] text-muted-foreground">
                {t("why.statX", props.locale)}
              </div>
              <div class="font-mono text-sm font-semibold tabular-nums" data-sim-stat-x-n>
                {stats().unknown}
              </div>
            </button>
            <button
              type="button"
              class="rounded-lg bg-muted/35 px-1 py-1.5 text-center hover:bg-muted/55"
              data-sim-stat-z
              title={t("why.statZTip", props.locale)}
              aria-label={t("why.statZTip", props.locale)}
              onClick={() => props.onInspectValue("Z")}
            >
              <div class="font-mono text-[12px] text-muted-foreground">
                {t("why.statZ", props.locale)}
              </div>
              <div class="font-mono text-sm font-semibold tabular-nums" data-sim-stat-z-n>
                {stats().floating}
              </div>
            </button>
          </div>
          <Show when={stats().unknown + stats().floating > 0}>
            <p class="mt-1 text-[12px] leading-snug opacity-80" data-sim-xz-tip>
              {t("why.xzSplitTip", props.locale)}
            </p>
            <button
              type="button"
              class="cs-btn cs-btn--xs mt-1 w-full"
              data-sim-xz-tip-support-faq
              onClick={props.onOpenSupport}
            >
              {t("why.xzTipSupport", props.locale)}
            </button>
          </Show>
        </>
      )}
    </Show>
  );
}
