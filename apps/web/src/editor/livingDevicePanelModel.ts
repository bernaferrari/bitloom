import type { LocaleId } from "../lib/i18n";
import { uiText as t } from "../lib/i18n";
import type { DemandEconomySnapshot } from "../lib/demandEconomy";

export type DemandTier = "lamp" | "matrix" | "color" | "panel" | "console" | "computer";

export type LivingDeviceModel = {
  readonly grid: number;
  readonly cells: ReadonlyArray<{ lit: boolean; emitterId?: string | null; value?: string | null }>;
  readonly emitterCount: number;
  readonly socketsNeeded: number;
  readonly capacityOk: boolean;
  readonly bottleneck: "none" | "chips" | "depth" | "throughput" | "emitters";
  readonly capacity: number;
  readonly capacityNeed: number;
  readonly flowing: boolean;
  readonly measuredPixelHz: number;
  readonly economy?: DemandEconomySnapshot;
};

export type DeviceDemandModel = {
  readonly level: number;
  readonly tier: DemandTier;
  readonly resolution: number;
  readonly refreshHz: number;
  readonly colorBits: number;
  readonly transactionTarget?: number;
  readonly deadlinePs?: number;
};

export type LivingDevicePanelProps = {
  readonly locale: LocaleId;
  readonly demandLevel: number;
  readonly demand: DeviceDemandModel;
  readonly device: LivingDeviceModel;
  readonly simulationRunning: boolean;
  readonly demandSatisfied: boolean;
  readonly guide: { kind: string; goal: string; blurb: string } | null;
  readonly onRunSimulation: () => void;
  readonly onEaseDemand: () => void;
  readonly onRaiseDemand: () => void;
  readonly onOpenSupport: (topic: "factory" | "progress") => void;
};

const TIER_COPY = {
  lamp: "living.tier.lamp",
  matrix: "living.tier.matrix",
  color: "living.tier.color",
  panel: "living.tier.panel",
  console: "living.tier.console",
  computer: "living.tier.computer",
} as const;

const COMPACT_TIER_COPY = {
  lamp: "living.compactTier.lamp",
  matrix: "living.compactTier.matrix",
  color: "living.compactTier.color",
  panel: "living.compactTier.panel",
  console: "living.compactTier.console",
  computer: "living.compactTier.computer",
} as const;

const BOTTLENECK_COPY = {
  chips: "living.bottleneckChips",
  depth: "living.bottleneckDepth",
  throughput: "living.bottleneckThroughput",
  emitters: "living.bottleneckEmitters",
} as const;

export function livingTierCopyKey(tier: DemandTier): (typeof TIER_COPY)[DemandTier] {
  return TIER_COPY[tier];
}

export function livingDemandStatusKey(
  satisfied: boolean,
): "living.demandMet" | "living.demandStarved" {
  return satisfied ? "living.demandMet" : "living.demandStarved";
}

export function livingBottleneckCopyKey(
  bottleneck: LivingDeviceModel["bottleneck"],
): (typeof BOTTLENECK_COPY)[keyof typeof BOTTLENECK_COPY] | null {
  if (bottleneck === "none") return null;
  return BOTTLENECK_COPY[bottleneck];
}

export function livingFlag(on: boolean): "1" | "0" {
  return on ? "1" : "0";
}

export function livingCellClass(cell: { lit: boolean; emitterId?: string | null }): string {
  return `cs-living-cell${cell.lit ? " is-lit" : ""}${cell.emitterId ? "" : " is-empty"}`;
}

export function livingCellTitle(
  cell: { lit: boolean; emitterId?: string | null },
  litLabel: string,
  darkLabel: string,
  emptyLabel: string,
): string {
  if (!cell.emitterId) return emptyLabel;
  return `${cell.emitterId}: ${cell.lit ? litLabel : darkLabel}`;
}

export function livingTierLabel(tier: DemandTier, locale: LocaleId): string {
  return t(livingTierCopyKey(tier), locale);
}

export function livingCompactTierLabel(tier: DemandTier, locale: LocaleId): string {
  return t(COMPACT_TIER_COPY[tier], locale);
}
