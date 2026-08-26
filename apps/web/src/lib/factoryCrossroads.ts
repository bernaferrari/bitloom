/**
 * Factory crossroads — two-architecture tradeoff probe (plan 004 Step 3).
 *
 * The mission's win condition derives from measureFactoryThroughput over
 * executed simulation events, never from completion flags. Two board
 * architectures are legal and neither is punished:
 * - wide-stamp: parallel chip instances, short critical path, more parts.
 * - deep-reuse: one staged chain, fewer parts, longer critical path.
 */
import {
  architectureFromNetlist,
  type LiveTraceTransition,
} from "./factoryLiveBridge";
import type { Netlist } from "@signal-foundry/simulator-js";
import {
  measureFactoryThroughput,
  type FactoryArchitecture,
  type FactorySimEvent,
  type FactoryThroughput,
} from "./factoryThroughput";

/** Mission tuning — the demand bar both strategies must clear. */
export const CROSSROADS_ARCHITECTURE_ID = "sf.factory-crossroads";
export const CROSSROADS_TARGET_DELIVERED = 4;
export const CROSSROADS_WINDOW_PS = 400;

/**
 * Classify a learner's trace into one of the two viable architectures from
 * topology alone: fan-out from the source to multiple chips = wide; a single
 * chip sequence = deep. Ambiguous/empty boards report "incomplete".
 */
export type CrossroadsStrategy = "wide-stamp" | "deep-reuse" | "incomplete";

export function classifyCrossroadsArchitecture(
  architecture: FactoryArchitecture | null | undefined,
): CrossroadsStrategy {
  if (!architecture) return "incomplete";
  const sources = architecture.nodes.filter((n) => n.kind === "source");
  const chips = architecture.nodes.filter((n) => n.kind === "chip");
  if (!sources.length || !chips.length) return "incomplete";
  const sourceIds: Record<string, true> = {};
  for (const s of sources) sourceIds[s.id] = true;
  const fanned = architecture.edges.filter(
    (e) => sourceIds[e.from] && chips.some((c) => c.id === e.to),
  );
  // Wide stamping drives ≥2 chips in parallel off the source.
  return fanned.length >= 2 ? "wide-stamp" : "deep-reuse";
}

export type CrossroadsProbeResult = Readonly<{
  strategy: CrossroadsStrategy;
  measurement: FactoryThroughput | null;
  targetDelivered: number;
  windowPs: number;
  /** True only when the simulated trace met the demand inside the window. */
  passed: boolean;
  /** Coach line naming the tradeoff — never punishes either choice. */
  message: string;
}>;

/**
 * Grade an executed output trace against crossroads demand. Both
 * architectures pass when delivered reaches the target within the window;
 * a slow or contended trace fails with a bottleneck hint instead of blame.
 */
export function probeFactoryCrossroads(
  architecture: FactoryArchitecture | null | undefined,
  events: readonly FactorySimEvent[],
): CrossroadsProbeResult {
  const strategy = classifyCrossroadsArchitecture(architecture);
  if (strategy === "incomplete") {
    return {
      strategy,
      measurement: null,
      targetDelivered: CROSSROADS_TARGET_DELIVERED,
      windowPs: CROSSROADS_WINDOW_PS,
      passed: false,
      message:
        "Stamp at least two NOT chips and wire them to Y before running the probe · Living Device",
    };
  }
  const measurement = measureFactoryThroughput(architecture!, events);
  const withinWindow = measurement.windowPs <= CROSSROADS_WINDOW_PS;
  const passed =
    measurement.delivered >= CROSSROADS_TARGET_DELIVERED &&
    withinWindow &&
    measurement.bottleneckReason !== "contention";
  let message: string;
  if (measurement.bottleneckReason === "contention") {
    message =
      "Probe saw X/Z contention on Y — settle the drivers, then re-run · Living Device";
  } else if (passed && strategy === "wide-stamp") {
    message =
      "Wide stamping cleared the job — short critical path, more parts. Deep reuse clears it too with fewer stamps · Living Device";
  } else if (passed && strategy === "deep-reuse") {
    message =
      "Deep reuse cleared the job — fewer parts, longer critical path. Wide stamping clears it too with shorter paths · Living Device";
  } else if (measurement.delivered < CROSSROADS_TARGET_DELIVERED) {
    message = `Probe delivered ${measurement.delivered}/${CROSSROADS_TARGET_DELIVERED} items — widen the stamps or run the chain again · Living Device`;
  } else {
    message = `Probe window stretched to ${measurement.windowPs} ps (> ${CROSSROADS_WINDOW_PS}) — the critical path ate the margin · Living Device`;
  }
  return {
    strategy,
    measurement,
    targetDelivered: CROSSROADS_TARGET_DELIVERED,
    windowPs: CROSSROADS_WINDOW_PS,
    passed,
    message,
  };
}

/**
 * Live-board probe: derive the architecture from the elaborated scalar
 * netlist and grade an executed timed trace (transitions observed on sink
 * net nodes). Pure — the caller owns when to run it.
 */
export function probeFactoryCrossroadsLive(
  netlist: Netlist | null | undefined,
  transitions: readonly LiveTraceTransition[],
): CrossroadsProbeResult {
  if (!netlist) {
    return probeFactoryCrossroads(undefined, []);
  }
  const architecture = architectureFromNetlist(netlist, CROSSROADS_ARCHITECTURE_ID);
  const events: FactorySimEvent[] = transitions.map((transition) => ({
    atPs: transition.atPs,
    outputId: transition.node,
    value: transition.value,
  }));
  return probeFactoryCrossroads(architecture, events);
}
