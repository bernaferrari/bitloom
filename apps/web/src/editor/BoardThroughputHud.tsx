import { Show } from "solid-js";
import { formatRate, type ThroughputSnapshot } from "../lib/throughput";
import { t, type LocaleId } from "../lib/i18n";

export type BoardThroughputHudProps = Readonly<{
  locale: LocaleId;
  visible: boolean;
  throughput: ThroughputSnapshot | null;
}>;

export function BoardThroughputHud(props: BoardThroughputHudProps) {
  return (
    <Show when={props.visible && props.throughput}>
      {(throughput) => (
        <div class="cs-metrics-hud" data-throughput-hud>
          <div class="cs-metrics-title">{t("rail.throughput", props.locale)}</div>
          <div class="cs-metrics-row"><span>{t("metrics.cps", props.locale)}</span><span>{formatRate(throughput().cps)}</span></div>
          <div class="cs-metrics-row"><span>{t("rail.activity", props.locale)}</span><span>{formatRate(throughput().activity)}</span></div>
          <div class="cs-metrics-row"><span>{t("metrics.parts", props.locale)}</span><span>{throughput().gateCount}</span></div>
        </div>
      )}
    </Show>
  );
}
