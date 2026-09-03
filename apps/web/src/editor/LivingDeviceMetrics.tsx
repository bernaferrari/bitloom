import { Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import {
  livingBottleneckCopyKey,
  livingFlag,
  livingTierLabel,
  type DeviceDemandModel,
  type LivingDeviceModel,
} from "./livingDevicePanelModel";

export function LivingDeviceMetrics(props: {
  readonly locale: LocaleId;
  readonly demand: DeviceDemandModel;
  readonly device: LivingDeviceModel;
}) {
  const bottleneckKey = () => livingBottleneckCopyKey(props.device.bottleneck);
  const tierLabel = () => livingTierLabel(props.demand.tier, props.locale);
  return (
    <>
      <div class="cs-metrics-row">
        <span>{t("living.coverage", props.locale)}</span>
        <span data-living-coverage>
          {t("living.coverageDetail", props.locale)
            .replace("{have}", String(props.device.emitterCount))
            .replace("{need}", String(props.device.socketsNeeded))}
        </span>
      </div>
      <div class="cs-metrics-row" data-living-capacity-row>
        <span>{t("living.capacityLabel", props.locale)}</span>
        <span
          data-living-capacity
          data-capacity-ok={livingFlag(props.device.capacityOk)}
          data-bottleneck={props.device.bottleneck}
        >
          {t("living.capacityDetail", props.locale)
            .replace("{have}", String(props.device.capacity))
            .replace("{need}", String(props.device.capacityNeed))}
        </span>
      </div>
      <Show when={props.device.economy?.state !== "unmeasured" ? props.device.economy : undefined}>
        {(economy) => (
          <div
            class="cs-metrics-row"
            data-demand-order
            data-demand-order-state={economy().state}
            data-demand-pressure={String(economy().pressure)}
          >
            <span>{t("living.orderLabel", props.locale)}</span>
            <span>
              {t("living.orderDetail", props.locale)
                .replace("{accepted}", String(economy().acceptedTransactions))
                .replace("{target}", String(economy().targetTransactions))
                .replace("{shortfall}", String(economy().shortfallTransactions))}
            </span>
          </div>
        )}
      </Show>
      <Show when={!props.device.flowing && bottleneckKey()}>
        {(key) => (
          <p class="cs-living-device__blurb" data-living-bottleneck={props.device.bottleneck}>
            {t(key(), props.locale)}
          </p>
        )}
      </Show>
      <div class="cs-metrics-row">
        <span>{t("living.demandLabel", props.locale)}</span>
        <span
          data-demand-level
          data-demand-tier={props.demand.tier}
          aria-label={t("living.demandLevelAria", props.locale)
            .replace("{n}", String(props.demand.level))
            .replace("{tier}", tierLabel())}
        >
          {props.demand.level} · {tierLabel()}
        </span>
      </div>
      <div class="cs-metrics-row">
        <span>
          {t("living.resolution", props.locale).replace("{n}", String(props.demand.resolution))}
        </span>
        <span>
          {t("living.refresh", props.locale).replace("{n}", String(props.demand.refreshHz))}
        </span>
      </div>
      <div class="cs-metrics-row">
        <span>
          {t("living.colorDepth", props.locale).replace("{n}", String(props.demand.colorBits))}
        </span>
        <span data-living-pxhz>
          {Math.round(props.device.measuredPixelHz).toLocaleString()} px·Hz
        </span>
      </div>
    </>
  );
}
