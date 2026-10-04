import { Show } from "solid-js";
import LucideGauge from "lucide-solid/icons/gauge";
import { uiText as t } from "../lib/i18n";
import { CanvasMetricsHud, type CanvasMetricsHudProps } from "./CanvasMetricsHud";
import { BoardThroughputHud, type BoardThroughputHudProps } from "./BoardThroughputHud";
import { canvasStatus } from "./canvasStatus";

export function BoardMetricsDisclosure(props: {
  metrics: CanvasMetricsHudProps;
  throughput: BoardThroughputHudProps;
}) {
  const status = () => canvasStatus(props.metrics);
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
      <details
        class="cs-board-metrics-disclosure"
        data-status-layer
        data-state={status().tone}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            event.stopPropagation();
            event.currentTarget.open = false;
            event.currentTarget.querySelector("summary")?.focus();
          }
        }}
      >
        <summary>
          <LucideGauge size={16} stroke-width={1.8} aria-hidden="true" />
          <span>{t("hud.metrics", props.metrics.locale)}</span>
          <span class="cs-metrics-verdict" role="status">
            {status().label}
          </span>
        </summary>
        <div class="cs-board-overlay-stack cs-board-overlay-stack--metrics">
          <p class="cs-metrics-next">{status().hint}</p>
          <CanvasMetricsHud {...props.metrics} />
          <BoardThroughputHud {...props.throughput} />
        </div>
      </details>
    </Show>
  );
}
