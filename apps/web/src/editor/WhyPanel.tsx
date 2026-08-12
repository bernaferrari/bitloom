import type { NodeExplanation } from "@signal-foundry/simulator-js";
import { For, Show } from "solid-js";
import { t, type LocaleId } from "../lib/i18n";
import { humanizeNode } from "./labels";
import type { SimStats } from "./simulation/session";

type ProbeRow = { node: string; name: string; val: string };

export type WhyPanelProps = {
  locale: LocaleId;
  hasSelection: boolean;
  stats: SimStats | null;
  probes: readonly ProbeRow[];
  explanation: NodeExplanation | null;
  signalNames: Readonly<Record<string, string>>;
  onRunExplain: () => void;
  onOpenSupport: () => void;
  onInspectValue: (value: "X" | "Z") => void;
  onInspectNode: (node: string) => void;
  onSelectDriver: (driver: NodeExplanation["drivers"][number]) => void;
};

export function WhyPanel(props: WhyPanelProps) {
  return (
    <div class="cs-scroll min-h-0 flex-1 space-y-3 overflow-auto p-3" data-why-panel>
      <div>
        <div class="text-[12px] font-700 uppercase tracking-wide text-muted-foreground">{t("why.title", props.locale)}</div>
        <p class="mt-0.5 text-[12px] leading-snug text-muted-foreground">{t("why.blurb", props.locale)}</p>
      </div>
      <button type="button" class="cs-btn cs-btn--sm w-full" data-why-run-ask onClick={props.onRunExplain}>
        {props.hasSelection ? t("why.explainSelected", props.locale) : t("why.runExplain", props.locale)}
      </button>
      <button type="button" class="cs-btn cs-btn--sm w-full" data-why-support-faq onClick={props.onOpenSupport}>{t("why.supportFaq", props.locale)}</button>
      <Show when={props.stats}>
        {(stats) => (
          <>
            <div class="grid grid-cols-4 gap-1" data-why-stats>
              <Stat label="Δ" value={stats().deltas ?? 0} />
              <Stat label="1" value={stats().high} />
              <Stat label="0" value={stats().low} />
              <button type="button" class="rounded-lg bg-muted/35 px-1 py-1.5 text-center hover:bg-muted/55" data-sim-stat-x title={t("why.statXTip", props.locale)} aria-label={t("why.statXTip", props.locale)} onClick={() => props.onInspectValue("X")}>
                <div class="font-mono text-[12px] text-muted-foreground">{t("why.statX", props.locale)}</div>
                <div class="font-mono text-sm font-semibold tabular-nums" data-sim-stat-x-n>{stats().unknown}</div>
              </button>
              <button type="button" class="rounded-lg bg-muted/35 px-1 py-1.5 text-center hover:bg-muted/55" data-sim-stat-z title={t("why.statZTip", props.locale)} aria-label={t("why.statZTip", props.locale)} onClick={() => props.onInspectValue("Z")}>
                <div class="font-mono text-[12px] text-muted-foreground">{t("why.statZ", props.locale)}</div>
                <div class="font-mono text-sm font-semibold tabular-nums" data-sim-stat-z-n>{stats().floating}</div>
              </button>
            </div>
            <Show when={stats().unknown + stats().floating > 0}>
              <p class="mt-1 text-[12px] leading-snug opacity-80" data-sim-xz-tip>{t("why.xzSplitTip", props.locale)}</p>
              <button type="button" class="cs-btn cs-btn--xs mt-1 w-full" data-sim-xz-tip-support-faq onClick={props.onOpenSupport}>{t("why.xzTipSupport", props.locale)}</button>
            </Show>
          </>
        )}
      </Show>
      <ul class="space-y-0.5" data-why-probes>
        <For
          each={props.probes}
          fallback={
            <li class="rounded-lg border border-dashed border-border/60 px-2 py-2 text-[12px] text-muted-foreground" data-why-empty>
              {t("why.empty", props.locale)}
              <span class="mt-1 block text-[12px] leading-snug opacity-90" data-why-empty-tip>{t("why.emptyTip", props.locale)}</span>
              <button type="button" class="cs-btn cs-btn--xs mt-1 w-full" data-why-empty-tip-support-faq onClick={props.onOpenSupport}>{t("why.emptySupport", props.locale)}</button>
            </li>
          }
        >
          {(probe) => (
            <li class="cs-probe-row grid grid-cols-[1fr_auto] items-center gap-2">
              <button type="button" class="truncate text-left text-[12px] hover:text-primary" data-why-probe={probe.name} onClick={() => props.onInspectNode(probe.node)}>{probe.name}</button>
              <span class="cs-probe-val font-mono" data-v={String(probe.val)}>{probe.val}</span>
            </li>
          )}
        </For>
      </ul>
      <Show
        when={props.explanation}
        fallback={<div class="rounded-xl border border-border/70 bg-muted/15 p-2.5 text-[12px] leading-relaxed text-muted-foreground" data-why-placeholder>{t("why.placeholder", props.locale)}</div>}
      >
        {(explanation) => (
          <div class="rounded-xl border border-sky-500/30 bg-sky-500/10 p-2.5" data-why-explanation>
            <div class="mb-1 text-[12px] font-700 uppercase tracking-wide text-sky-100/90">{t("why.thisValue", props.locale)}</div>
            <p class="text-[12px] leading-relaxed text-sky-50/95">{explanation().summary}</p>
            <Show when={explanation().drivers.length > 0}>
              <div class="mt-2 space-y-1.5" data-why-drivers>
                <div class="text-[12px] font-700 uppercase tracking-wide text-sky-100/80">{t("why.drivers", props.locale)}</div>
                <For each={explanation().drivers}>
                  {(driver) => (
                    <div class="rounded-lg border border-sky-400/20 bg-sky-950/40 px-2 py-1.5" data-why-driver={driver.gateId}>
                      <button type="button" class="flex w-full items-center justify-between gap-2 text-left text-[12px] text-sky-50/95 hover:text-primary" data-why-driver-select={driver.gateId} onClick={() => props.onSelectDriver(driver)}>
                        <span class="font-650">{driver.kind}<span class="ml-1 font-mono opacity-80">{driver.contribution}</span></span>
                        <span class="text-[12px] opacity-70">{t("why.walkIn", props.locale)}</span>
                      </button>
                      <Show when={(driver.inputs?.length ?? 0) > 0}>
                        <div class="mt-1 flex flex-wrap gap-1" data-why-driver-inputs>
                          <For each={driver.inputs ?? []}>
                            {(input) => (
                              <button type="button" class="cs-chip cs-chip--xs" data-why-driver-input={input.node} onClick={() => props.onInspectNode(input.node)}>
                                {(props.signalNames[input.node] ?? humanizeNode(input.node)) + "=" + String(input.value)}
                              </button>
                            )}
                          </For>
                        </div>
                      </Show>
                    </div>
                  )}
                </For>
              </div>
            </Show>
          </div>
        )}
      </Show>
    </div>
  );
}

function Stat(props: { label: string; value: number }) {
  return (
    <div class="rounded-lg bg-muted/35 px-1 py-1.5 text-center">
      <div class="font-mono text-[12px] text-muted-foreground">{props.label}</div>
      <div class="font-mono text-sm font-semibold tabular-nums">{props.value}</div>
    </div>
  );
}
