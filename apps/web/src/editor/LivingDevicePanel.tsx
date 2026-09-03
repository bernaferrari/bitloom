import { Show } from "solid-js";
import { uiText as t } from "../lib/i18n";
import { LivingDeviceActions } from "./LivingDeviceActions";
import { LivingDeviceMatrix } from "./LivingDeviceMatrix";
import { LivingDeviceMetrics } from "./LivingDeviceMetrics";
import {
  livingDemandStatusKey,
  livingCompactTierLabel,
  livingFlag,
  type LivingDevicePanelProps,
} from "./livingDevicePanelModel";

export type {
  DeviceDemandModel,
  LivingDeviceModel,
  LivingDevicePanelProps,
} from "./livingDevicePanelModel";

export function LivingDevicePanel(
  props: LivingDevicePanelProps & { readonly variant?: "full" | "mission" },
) {
  const missionVariant = () => props.variant === "mission";
  return (
    <div
      class="cs-living-device"
      data-living-device
      data-living-device-variant={props.variant ?? "full"}
      data-demand-dial
      data-demand-level={String(props.demandLevel)}
      data-demand-max={livingFlag(props.demandLevel >= 5)}
      data-sim-running={livingFlag(props.simulationRunning)}
      data-living-flowing={livingFlag(props.demandSatisfied)}
    >
      <div class="cs-living-device__head">
        <div class="cs-metrics-title">{t("living.deviceTitle", props.locale)}</div>
        <span class="cs-badge" data-demand-status>
          {missionVariant()
            ? t(props.demandSatisfied ? "living.compactMet" : "living.compactStarved", props.locale)
            : t(livingDemandStatusKey(props.demandSatisfied), props.locale)}
        </span>
      </div>
      <Show
        when={missionVariant()}
        fallback={
          <>
            <p class="cs-living-device__blurb">{t("living.deviceBlurb", props.locale)}</p>
            <button
              type="button"
              class="cs-btn cs-btn--xs mt-1 w-full"
              data-living-device-support-faq
              onClick={() => props.onOpenSupport("factory")}
            >
              {t("living.headerSupport", props.locale)}
            </button>
          </>
        }
      >
        <p class="cs-living-device__blurb">{t("living.compactBlurb", props.locale)}</p>
        <div class="cs-living-device__summary" data-living-summary>
          <div class="cs-metrics-row">
            <span>{t("living.compactDemand", props.locale)}</span>
            <span data-demand-tier={props.demand.tier}>
              {props.demand.level} · {livingCompactTierLabel(props.demand.tier, props.locale)}
            </span>
          </div>
          <div class="cs-metrics-row">
            <span>{t("living.compactCapacity", props.locale)}</span>
            <span data-living-capacity data-capacity-ok={livingFlag(props.device.capacityOk)}>
              {props.device.capacity}/{props.device.capacityNeed}
            </span>
          </div>
          <Show
            when={props.device.economy?.state !== "unmeasured" ? props.device.economy : undefined}
          >
            {(economy) => (
              <div
                class="cs-metrics-row"
                data-demand-order
                data-demand-order-state={economy().state}
                data-demand-pressure={String(economy().pressure)}
              >
                <span>{t("living.compactOrder", props.locale)}</span>
                <span>
                  {economy().acceptedTransactions}/{economy().targetTransactions}
                </span>
              </div>
            )}
          </Show>
        </div>
      </Show>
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
      <Show
        when={missionVariant()}
        fallback={
          <>
            <LivingDeviceMatrix locale={props.locale} device={props.device} />
            <LivingDeviceMetrics
              locale={props.locale}
              demand={props.demand}
              device={props.device}
            />
            <LivingDeviceActions
              locale={props.locale}
              demandLevel={props.demandLevel}
              guide={props.guide}
              onEaseDemand={props.onEaseDemand}
              onRaiseDemand={props.onRaiseDemand}
              onOpenSupport={props.onOpenSupport}
            />
          </>
        }
      >
        <div class="cs-living-device__actions cs-living-device__actions--compact">
          <button
            type="button"
            class="cs-btn cs-btn--sm"
            data-demand-ease
            aria-label={t("living.demandEaseAria", props.locale)}
            disabled={props.demandLevel <= 0}
            onClick={props.onEaseDemand}
          >
            {t("living.compactEase", props.locale)}
          </button>
          <button
            type="button"
            class="cs-btn cs-btn--sm cs-btn--primary"
            data-demand-raise
            data-demand-raise-maxed={livingFlag(props.demandLevel >= 5)}
            aria-label={t("living.demandRaiseAria", props.locale)}
            disabled={props.demandLevel >= 5}
            onClick={props.onRaiseDemand}
          >
            {t("living.compactRaise", props.locale)}
          </button>
        </div>
      </Show>
    </div>
  );
}
