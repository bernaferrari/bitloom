import type { NodeExplanation } from "@signal-foundry/simulator-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import type { ErcIssue } from "./diagnostics/erc";
import type { SimulationDiagnostic } from "./simulation/SimulationSession";

export type ProbeRow = { node: string; name: string; val: string };

export type SimStats = {
  gateCount?: number;
  nodeCount?: number;
  high?: number;
  low?: number;
  unknown?: number;
  floating?: number;
  deltas?: number;
  oscillation?: boolean;
};

export function probeValueClass(value: string): string {
  if (value === "1") return "font-semibold text-primary";
  if (/^[01XZ]*X[01XZ]*$/i.test(value)) return "text-warning";
  if (/^[01Z]*Z[01Z]*$/i.test(value)) return "text-info";
  return "text-muted-foreground";
}

export function isProbeWatched(
  row: Pick<ProbeRow, "node" | "name">,
  watches: readonly string[],
): boolean {
  return watches.includes(row.node) || watches.includes(row.name);
}

export function watchedProbes(probes: readonly ProbeRow[], watches: readonly string[]): ProbeRow[] {
  return probes.filter((p) => isProbeWatched(p, watches));
}

export function formatErcIssueLine(
  issue: Pick<ErcIssue, "severity" | "code"> & { objectId?: string; pinId?: string },
): string {
  return `${issue.severity} · ${issue.code}${issue.objectId ? ` · ${issue.objectId}` : ""}${issue.pinId ? `.${issue.pinId}` : ""}`;
}

export function ercWaiverLabel(
  waiver: { reason: string; author: string },
  locale: LocaleId,
): string {
  return t("debug.ercWaived", locale)
    .replace("{reason}", waiver.reason)
    .replace("{author}", waiver.author);
}

export function ercCountLabel(count: number, locale: LocaleId): string {
  return t("debug.ercCount", locale).replace("{n}", String(count));
}

export type SimulationDiagnosticView = {
  backend: string;
  execution: string | null;
  reason: string | null;
  limitations: string | null;
  explanationUnavailable: boolean;
};

export function simulationDiagnosticView(
  diagnostic: SimulationDiagnostic | undefined,
): SimulationDiagnosticView {
  return {
    backend: diagnostic?.backend ?? "js",
    execution: diagnostic?.execution ?? null,
    reason: diagnostic?.reason ?? null,
    limitations:
      (diagnostic?.limitations.length ?? 0) > 0 ? `no ${diagnostic!.limitations.join(", ")}` : null,
    explanationUnavailable: diagnostic?.limitations.includes("explain") ?? false,
  };
}

export type DebugStatTile = { key: string; value: string; title: string };

export function debugStatTiles(stats: SimStats, locale: LocaleId): DebugStatTile[] {
  return [
    { key: "Δ", value: String(stats.deltas ?? 0), title: t("debug.deltaCycles", locale) },
    { key: "1", value: String(stats.high ?? 0), title: t("debug.drivenHigh", locale) },
    { key: "0", value: String(stats.low ?? 0), title: t("debug.drivenLow", locale) },
    {
      key: "X/Z",
      value: String((stats.unknown ?? 0) + (stats.floating ?? 0)),
      title: t("debug.unknownFloat", locale),
    },
  ];
}

export function explanationFanouts(
  explanation: NodeExplanation & { fanoutGateIds?: string[] },
): string[] {
  return explanation.fanoutGateIds ?? [];
}

export function driverInputValues(driver: { inputs?: readonly { value: string }[] }): string {
  return (driver.inputs ?? []).map((i) => i.value).join(", ");
}

export function fanoutLabel(count: number, locale: LocaleId): string {
  return t("debug.fanout", locale)
    .replace("{n}", String(count))
    .replace("{gates}", count === 1 ? t("debug.gate", locale) : t("debug.gates", locale));
}

export function waveformSignals(probes: readonly ProbeRow[]): { node: string; name: string }[] {
  return probes.map(({ node, name }) => ({ node, name }));
}

export function dispatchDebugSupport(): void {
  window.dispatchEvent(new CustomEvent("cs:open-support", { detail: { topic: "testStructure" } }));
}

export function debugHasErcIssues(issues: readonly { code?: string }[] | undefined): boolean {
  return !!issues && issues.length > 0;
}
