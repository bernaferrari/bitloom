import { For, Show } from "solid-js";
import { t, type LocaleId } from "../lib/i18n";

type DemandTier = "lamp" | "matrix" | "color" | "panel" | "console" | "computer";

export type LivingDeviceModel = {
  grid: number;
  cells: Array<{ lit: boolean; emitterId?: string | null }>;
  emitterCount: number;
  socketsNeeded: number;
  capacityOk: boolean;
  bottleneck: "none" | "chips" | "depth" | "throughput" | "emitters";
  capacity: number;
  capacityNeed: number;
  flowing: boolean;
  measuredPixelHz: number;
};

export type DeviceDemandModel = {
  level: number;
  tier: DemandTier;
  resolution: number;
  refreshHz: number;
  colorBits: number;
};

export type LivingDevicePanelProps = {
  locale: LocaleId;
  demandLevel: number;
  demand: DeviceDemandModel;
  device: LivingDeviceModel;
  simulationRunning: boolean;
  demandSatisfied: boolean;
  guide: { kind: string; goal: string; blurb: string } | null;
  onRunSimulation: () => void;
  onEaseDemand: () => void;
  onRaiseDemand: () => void;
  onOpenSupport: (topic: "factory" | "progress") => void;
};

const TIER_COPY: Record<DemandTier, Parameters<typeof t>[0]> = {
  lamp: "living.tier.lamp",
  matrix: "living.tier.matrix",
  color: "living.tier.color",
  panel: "living.tier.panel",
  console: "living.tier.console",
  computer: "living.tier.computer",
};

export function LivingDevicePanel(props: LivingDevicePanelProps) {
  const tierLabel = () => t(TIER_COPY[props.demand.tier], props.locale);

  return (
    <div
      class="cs-living-device"
      data-living-device
      data-demand-dial
      data-demand-level={String(props.demandLevel)}
      data-demand-max={props.demandLevel >= 5 ? "1" : "0"}
      data-sim-running={props.simulationRunning ? "1" : "0"}
      data-living-flowing={props.demandSatisfied ? "1" : "0"}
    >
      <div class="cs-living-device__head">
        <div class="cs-metrics-title">{t("living.deviceTitle", props.locale)}</div>
        <span class="cs-badge" data-demand-status>{props.demandSatisfied ? t("living.demandMet", props.locale) : t("living.demandStarved", props.locale)}</span>
      </div>
      <p class="cs-living-device__blurb">{t("living.deviceBlurb", props.locale)}</p>
      <button type="button" class="cs-btn cs-btn--xs mt-1 w-full" data-living-device-support-faq onClick={() => props.onOpenSupport("factory")}>{t("living.headerSupport", props.locale)}</button>
      <Show when={!props.simulationRunning}>
        <button type="button" class="cs-living-device__tip cs-living-device__tip-run" data-living-sim-off data-living-run aria-label={t("dock.runAria", props.locale)} title={t("dock.runAria", props.locale)} onClick={props.onRunSimulation}>
          {t("living.simOffHint", props.locale)}
        </button>
      </Show>
      <div class="cs-living-matrix" data-living-matrix role="img" aria-label={t("living.matrixAria", props.locale)} style={{ "--living-grid": String(props.device.grid) }}>
        <For each={props.device.cells}>{(cell) => (
          <i
            class={`cs-living-cell${cell.lit ? " is-lit" : ""}${cell.emitterId ? "" : " is-empty"}`}
            data-living-cell
            data-lit={cell.lit ? "1" : "0"}
            data-empty={cell.emitterId ? "0" : "1"}
            title={cell.emitterId ? `${cell.emitterId}: ${cell.lit ? t("living.lit", props.locale) : t("living.dark", props.locale)}` : t("living.emptySocket", props.locale)}
          />
        )}</For>
      </div>
      <div class="cs-metrics-row">
        <span>{t("living.coverage", props.locale)}</span>
        <span data-living-coverage>{t("living.coverageDetail", props.locale).replace("{have}", String(props.device.emitterCount)).replace("{need}", String(props.device.socketsNeeded))}</span>
      </div>
      <div class="cs-metrics-row" data-living-capacity-row>
        <span>{t("living.capacityLabel", props.locale)}</span>
        <span data-living-capacity data-capacity-ok={props.device.capacityOk ? "1" : "0"} data-bottleneck={props.device.bottleneck}>
          {t("living.capacityDetail", props.locale).replace("{have}", String(props.device.capacity)).replace("{need}", String(props.device.capacityNeed))}
        </span>
      </div>
      <Show when={!props.device.flowing && props.device.bottleneck !== "none"}>
        <p class="cs-living-device__blurb" data-living-bottleneck={props.device.bottleneck}>
          {props.device.bottleneck === "chips"
            ? t("living.bottleneckChips", props.locale)
            : props.device.bottleneck === "depth"
              ? t("living.bottleneckDepth", props.locale)
              : props.device.bottleneck === "throughput"
                ? t("living.bottleneckThroughput", props.locale)
                : t("living.bottleneckEmitters", props.locale)}
        </p>
      </Show>
      <div class="cs-metrics-row">
        <span>{t("living.demandLabel", props.locale)}</span>
        <span data-demand-level data-demand-tier={props.demand.tier} aria-label={t("living.demandLevelAria", props.locale).replace("{n}", String(props.demand.level)).replace("{tier}", tierLabel())}>
          {props.demand.level} · {tierLabel()}
        </span>
      </div>
      <div class="cs-metrics-row">
        <span>{t("living.resolution", props.locale).replace("{n}", String(props.demand.resolution))}</span>
        <span>{t("living.refresh", props.locale).replace("{n}", String(props.demand.refreshHz))}</span>
      </div>
      <div class="cs-metrics-row">
        <span>{t("living.colorDepth", props.locale).replace("{n}", String(props.demand.colorBits))}</span>
        <span data-living-pxhz>{Math.round(props.device.measuredPixelHz).toLocaleString()} px·Hz</span>
      </div>
      <div class="cs-living-device__actions">
        <button type="button" class="cs-btn cs-btn--sm" data-demand-ease aria-label={t("living.demandEaseAria", props.locale)} title={props.demandLevel <= 0 ? t("living.demandMinHint", props.locale) : t("living.demandEaseAria", props.locale)} disabled={props.demandLevel <= 0} onClick={props.onEaseDemand}>{t("living.demandEase", props.locale)}</button>
        <button type="button" class="cs-btn cs-btn--sm cs-btn--primary" data-demand-raise data-demand-raise-maxed={props.demandLevel >= 5 ? "1" : "0"} aria-label={t("living.demandRaiseAria", props.locale)} title={props.demandLevel >= 5 ? t("living.demandMaxHint", props.locale) : t("living.demandRaiseAria", props.locale)} disabled={props.demandLevel >= 5} onClick={props.onRaiseDemand}>{t("living.demandRaise", props.locale)}</button>
        <button type="button" class="cs-btn cs-btn--sm" data-demand-support-faq onClick={() => props.onOpenSupport("progress")}>{t("living.demandSupport", props.locale)}</button>
      </div>
      <Show when={props.demandLevel >= 5}>
        <div class="mt-1 rounded border border-emerald-500/25 bg-emerald-500/10 px-2 py-1 text-[12px] leading-snug" data-demand-max-tip>
          <div class="font-650 opacity-90" data-demand-max-tip-goal>{t("living.demandMaxHint", props.locale)}</div>
          <div class="opacity-85" data-demand-max-tip-blurb>{t("living.demandMaxMakeChip", props.locale)}</div>
        </div>
      </Show>
      <Show when={props.guide}>{(guide) => (
        <div class="cs-living-guide" data-living-guide data-living-guide-kind={guide().kind}>
          <strong>{guide().goal}</strong><span>{guide().blurb}</span>
          <button type="button" class="cs-btn cs-btn--xs mt-1 w-full" data-living-guide-support-faq onClick={() => props.onOpenSupport("progress")}>{t("living.guideSupport", props.locale)}</button>
        </div>
      )}</Show>
      <p class="cs-living-device__tip">{t("living.makeChipTip", props.locale)}</p>
    </div>
  );
}
