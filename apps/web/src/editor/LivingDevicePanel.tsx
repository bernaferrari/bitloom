import { Show } from "solid-js";
import { uiText as t } from "../lib/i18n";
import { LivingDeviceActions } from "./LivingDeviceActions";
import { LivingDeviceMatrix } from "./LivingDeviceMatrix";
import { LivingDeviceMetrics } from "./LivingDeviceMetrics";
import {
  livingDemandStatusKey,
  livingFlag,
  type LivingDevicePanelProps,
} from "./livingDevicePanelModel";

export type {
  DeviceDemandModel,
  LivingDeviceModel,
  LivingDevicePanelProps,
} from "./livingDevicePanelModel";

export function LivingDevicePanel(props: LivingDevicePanelProps) {
  return (
    <div
      class="cs-living-device"
      data-living-device
      data-demand-dial
      data-demand-level={String(props.demandLevel)}
      data-demand-max={livingFlag(props.demandLevel >= 5)}
      data-sim-running={livingFlag(props.simulationRunning)}
      data-living-flowing={livingFlag(props.demandSatisfied)}
    >
      <div class="cs-living-device__head">
        <div class="cs-metrics-title">{t("living.deviceTitle", props.locale)}</div>
        <span class="cs-badge" data-demand-status>
          {t(livingDemandStatusKey(props.demandSatisfied), props.locale)}
        </span>
      </div>
      <p class="cs-living-device__blurb">{t("living.deviceBlurb", props.locale)}</p>
      <button
        type="button"
        class="cs-btn cs-btn--xs mt-1 w-full"
        data-living-device-support-faq
        onClick={() => props.onOpenSupport("factory")}
      >
        {t("living.headerSupport", props.locale)}
      </button>
      <Show when={!props.simulationRunning}>
        <button
          type="button"
          class="cs-living-device__tip cs-living-device__tip-run"
          data-living-sim-off
          data-living-run
          aria-label={t("dock.runAria", props.locale)}
          title={t("dock.runAria", props.locale)}
          onClick={props.onRunSimulation}
        >
          {t("living.simOffHint", props.locale)}
        </button>
      </Show>
      <LivingDeviceMatrix locale={props.locale} device={props.device} />
      <LivingDeviceMetrics locale={props.locale} demand={props.demand} device={props.device} />
      <LivingDeviceActions
        locale={props.locale}
        demandLevel={props.demandLevel}
        guide={props.guide}
        onEaseDemand={props.onEaseDemand}
        onRaiseDemand={props.onRaiseDemand}
        onOpenSupport={props.onOpenSupport}
      />
    </div>
  );
}
