import { createSignal, Show } from "solid-js";
import type { CrossroadsSavedState } from "../lib/factoryCrossroads";
import { formatRate, type ThroughputSnapshot } from "../lib/throughput";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { explainFactoryFailure, type CausalExplanationStep } from "../lib/factoryCausalExplanation";
import type { WorkloadSlice } from "../lib/experience";

export type BoardThroughputHudProps = Readonly<{
  locale: LocaleId;
  visible: boolean;
  throughput: ThroughputSnapshot | null;
  /** Last persisted Crossroads verdict, shown even after a save/reload. */
  crossroadsResult?: CrossroadsSavedState | null;
  workloadSlice?: WorkloadSlice;
  onInspectNode?: (node: string) => void;
  transactionTarget?: number;
}>;

function causalStepLabel(step: CausalExplanationStep, locale: LocaleId): string {
  if (step.kind === "goal") {
    return step.code === "no-data"
      ? t("throughput.causalNoData", locale)
      : t("throughput.causalGoal", locale)
          .replace("{accepted}", String(step.accepted ?? 0))
          .replace("{target}", String(step.target ?? 0));
  }
  if (step.code === "backpressure" && step.channelId) return t("throughput.causalBackpressure", locale).replace("{channel}", step.channelId);
  if (step.code === "accepted" && step.kind === "work" && step.channelId) return t("throughput.causalAccepted", locale).replace("{channel}", step.channelId);
  if (step.code === "inspect" && step.nodeId) return t("throughput.causalInspect", locale).replace("{node}", step.label.replace("Inspect ", ""));
  return step.label;
}

function bottleneckRow(
  bottleneck: NonNullable<ThroughputSnapshot["bottleneck"]>,
  locale: LocaleId,
): string {
  return t("throughput.bottleneck", locale)
    .replace("{node}", bottleneck.label)
    .replace("{reason}", t(`throughput.reason.${bottleneck.reason}` as const, locale));
}

export function BoardThroughputHud(props: BoardThroughputHudProps) {
  const [explanationOpen, setExplanationOpen] = createSignal(false);
  const transactionMetrics = () => props.throughput?.transactions;
  const explanation = () => {
    const throughput = props.throughput;
    if (props.workloadSlice !== "display-foundry" || props.transactionTarget == null || !throughput)
      return null;
    return explainFactoryFailure({
      targetAccepted: props.transactionTarget,
      metrics: transactionMetrics(),
      ...(throughput.bottleneck ? { bottleneck: throughput.bottleneck } : {}),
    });
  };
  return (
    <Show when={(props.visible && props.throughput) || props.crossroadsResult}>
      <div class="cs-metrics-hud" data-throughput-hud>
        <Show when={props.visible && props.throughput}>
          {(throughput) => (
            <>
              <div class="cs-metrics-title">{t("rail.throughput", props.locale)}</div>
              <div class="cs-metrics-row">
                <span>{t("metrics.cps", props.locale)}</span>
                <span>{formatRate(throughput().cps)}</span>
              </div>
              <div class="cs-metrics-row">
                <span>{t("rail.activity", props.locale)}</span>
                <span>{Math.round(throughput().activity * 100)}%</span>
              </div>
              <div class="cs-metrics-row">
                <span>{t("metrics.parts", props.locale)}</span>
                <span>{throughput().gateCount}</span>
              </div>
              <Show when={throughput().bottleneck}>
                {(bottleneck) => (
                  <div class="cs-metrics-row" data-throughput-bottleneck>
                    <span>{bottleneckRow(bottleneck(), props.locale)}</span>
                  </div>
                )}
              </Show>
              <Show when={explanation()}>
                {(causal) => (
                  <div class="mt-2 border-t border-border/50 pt-2" data-throughput-causal>
                    <button
                      type="button"
                      class="min-h-11 rounded border border-border px-3 text-left text-[12px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                      aria-expanded={explanationOpen()}
                      onClick={() => {
                        setExplanationOpen((open) => !open);
                      }}
                    >
                      {t(explanationOpen() ? "throughput.explainClose" : "throughput.explain", props.locale)}
                    </button>
                    <Show when={explanationOpen()}>
                      <ol class="mt-2 list-decimal space-y-1 pl-5 text-[12px]" data-causal-chain>
                        {causal().steps.map((step) => (
                          <li>
                            <Show when={step.kind === "navigation" && step.nodeId} fallback={causalStepLabel(step, props.locale)}>
                              <button type="button" class="min-h-11 underline focus-visible:outline focus-visible:outline-2" onClick={() => step.nodeId && props.onInspectNode?.(step.nodeId)}>
                                {causalStepLabel(step, props.locale)}
                              </button>
                            </Show>
                          </li>
                        ))}
                      </ol>
                    </Show>
                  </div>
                )}
              </Show>
            </>
          )}
        </Show>
        <Show when={props.crossroadsResult}>
          {(result) => {
            const measurement = () => result().measurement;
            return (
              <div
                class="mt-2 border-t border-border/50 pt-2 text-[12px]"
                data-crossroads-result
                data-crossroads-restored={!props.visible || !props.throughput ? "1" : "0"}
                data-crossroads-passed={result().passed ? "1" : "0"}
                data-crossroads-strategy={result().strategy}
                data-crossroads-delivered={String(measurement()?.delivered ?? 0)}
              >
                <div class="font-600">{t("throughput.crossroadsResult", props.locale)}</div>
                <div class="mt-1 text-muted-foreground">
                  {t(
                    result().passed ? "throughput.crossroadsMet" : "throughput.crossroadsNotMet",
                    props.locale,
                  )}{" "}
                  · {result().strategy}
                </div>
                <div class="text-muted-foreground">
                  {t("throughput.crossroadsItems", props.locale)
                    .replace("{delivered}", String(measurement()?.delivered ?? 0))
                    .replace("{target}", String(result().targetDelivered))
                    .replace("{window}", String(measurement()?.windowPs ?? result().windowPs))}
                </div>
                <p class="mt-1 leading-snug text-muted-foreground">{result().message}</p>
              </div>
            );
          }}
        </Show>
      </div>
    </Show>
  );
}
