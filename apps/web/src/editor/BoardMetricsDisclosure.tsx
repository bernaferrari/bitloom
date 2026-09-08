import { Show } from "solid-js";
import LucideGauge from "lucide-solid/icons/gauge";
import { uiText as t } from "../lib/i18n";
import { CanvasMetricsHud, type CanvasMetricsHudProps } from "./CanvasMetricsHud";
import { BoardThroughputHud, type BoardThroughputHudProps } from "./BoardThroughputHud";

export function BoardMetricsDisclosure(props: {
  metrics: CanvasMetricsHudProps;
  throughput: BoardThroughputHudProps;
}) {
  const failed = () =>
    props.metrics.check?.ok === false || props.metrics.check?.budgetFail === true;
  return (
    <Show
      when={
        !props.metrics.empty ||
        props.metrics.timedSimulation ||
        props.metrics.cpi ||
        failed() ||
        (props.throughput.visible && props.throughput.throughput) ||
        props.throughput.crossroadsResult
      }
    >
      <details class="cs-board-metrics-disclosure">
        <summary>
          <LucideGauge size={16} stroke-width={1.8} aria-hidden="true" />
          <span>{t("hud.metrics", props.metrics.locale)}</span>
          <Show when={failed()}>
            <span class="cs-metrics-verdict" role="status">
              {t(
                props.metrics.check?.completionBlocked ? "hud.buildRequired" : "hud.checkFailed",
                props.metrics.locale,
              )}
            </span>
          </Show>
        </summary>
        <div class="cs-board-overlay-stack cs-board-overlay-stack--metrics">
          <CanvasMetricsHud {...props.metrics} />
          <BoardThroughputHud {...props.throughput} />
        </div>
      </details>
    </Show>
  );
}
