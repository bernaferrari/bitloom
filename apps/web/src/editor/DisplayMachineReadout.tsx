import { Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { LivingDeviceMatrix } from "./LivingDeviceMatrix";
import {
  livingCompactTierLabel,
  type DeviceDemandModel,
  type LivingDeviceModel,
} from "./livingDevicePanelModel";

/** The machine's observable result, before its diagnostics or progression. */
export function DisplayMachineReadout(props: {
  locale: LocaleId;
  demand: DeviceDemandModel;
  device: LivingDeviceModel;
  running: boolean;
}) {
  const economy = () => props.device.economy;
  const measured = () => economy() && economy()?.state !== "unmeasured";
  const target = () => props.demand.transactionTarget ?? props.device.socketsNeeded;
  const feedback = () => {
    if (!props.running || !measured()) return t("living.displayRun", props.locale);
    if ((economy()?.lateTransactions ?? 0) > 0) {
      return t("living.displayLate", props.locale)
        .replace("{n}", String(economy()?.lateTransactions))
        .replace("{budget}", String(props.demand.deadlinePs));
    }
    if ((economy()?.untimedTransactions ?? 0) > 0) return t("living.displayUntimed", props.locale);
    const missing = economy()?.shortfallTransactions ?? 0;
    return missing > 0
      ? t("living.displayMissing", props.locale).replace("{n}", String(missing))
      : t("living.displayComplete", props.locale);
  };
  return (
    <section
      class="cs-display-readout"
      aria-label={t("living.displayTitle", props.locale)}
      data-display-readout
    >
      <LivingDeviceMatrix locale={props.locale} device={props.device} limitToOrder />
      <p class="cs-display-legend">{t("living.displayLegend", props.locale)}</p>
      <div class="cs-living-device__summary" data-living-summary>
        <div class="cs-metrics-row">
          <span>{t("living.compactDemand", props.locale)}</span>
          <span data-demand-tier={props.demand.tier}>
            {livingCompactTierLabel(props.demand.tier, props.locale)}
          </span>
        </div>
        <div class="cs-metrics-row" data-display-target>
          <span>{t("living.displayPixels", props.locale)}</span>
          <span>{target()}</span>
        </div>
        <Show when={props.demand.deadlinePs}>
          <div class="cs-metrics-row" data-display-budget>
            <span>{t("living.displayBudget", props.locale)}</span>
            <span>{props.demand.deadlinePs} ps</span>
          </div>
        </Show>
        <Show when={measured()}>
          <div
            class="cs-metrics-row"
            data-demand-order
            data-demand-order-state={economy()?.state}
            data-demand-pressure={String(economy()?.pressure ?? 0)}
          >
            <span>{t("living.displayDelivered", props.locale)}</span>
            <span>
              {economy()?.acceptedTransactions}/{target()}
            </span>
          </div>
        </Show>
      </div>
      <p class="cs-display-feedback" data-display-feedback>
        {feedback()}
      </p>
    </section>
  );
}
