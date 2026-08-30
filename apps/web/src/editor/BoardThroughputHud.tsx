import { Show } from "solid-js";
import type { CrossroadsSavedState } from "../lib/factoryCrossroads";
import { formatRate, type ThroughputSnapshot } from "../lib/throughput";
import { uiText as t, type LocaleId } from "../lib/i18n";

export type BoardThroughputHudProps = Readonly<{
  locale: LocaleId;
  visible: boolean;
  throughput: ThroughputSnapshot | null;
  /** Last persisted Crossroads verdict, shown even after a save/reload. */
  crossroadsResult?: CrossroadsSavedState | null;
}>;

function bottleneckRow(
  bottleneck: NonNullable<ThroughputSnapshot["bottleneck"]>,
  locale: LocaleId,
): string {
  return t("throughput.bottleneck", locale)
    .replace("{node}", bottleneck.label)
    .replace("{reason}", t(`throughput.reason.${bottleneck.reason}` as const, locale));
}

export function BoardThroughputHud(props: BoardThroughputHudProps) {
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
