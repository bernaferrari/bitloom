/**
 * Factory crossroads — two-architecture tradeoff probe (plan 004 Step 3).
 *
 * The mission's win condition derives from measureFactoryThroughput over
 * executed simulation events, never from completion flags. Two board
 * architectures are legal and neither is punished:
 * - wide-stamp: parallel chip instances, short critical path, more parts.
 * - deep-reuse: one staged chain, fewer parts, longer critical path.
 */
import { architectureFromNetlist, type LiveTraceTransition } from "./factoryLiveBridge";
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

export type CrossroadsProbeOptions = Readonly<{
  /** Mission demand override; defaults to the authored Crossroads floor. */
  targetDelivered?: number;
  /** Mission timing budget override; defaults to the authored Crossroads window. */
  windowPs?: number;
}>;

/**
 * Grade an executed output trace against crossroads demand. Both
 * architectures pass when delivered reaches the target within the window;
 * a slow or contended trace fails with a bottleneck hint instead of blame.
 */
export function probeFactoryCrossroads(
  architecture: FactoryArchitecture | null | undefined,
  events: readonly FactorySimEvent[],
  options?: CrossroadsProbeOptions,
): CrossroadsProbeResult {
  const targetDelivered = Math.max(
    1,
    Math.floor(options?.targetDelivered ?? CROSSROADS_TARGET_DELIVERED),
  );
  const windowPs = Math.max(1, Math.floor(options?.windowPs ?? CROSSROADS_WINDOW_PS));
  const strategy = classifyCrossroadsArchitecture(architecture);
  if (strategy === "incomplete") {
    return {
      strategy,
      measurement: null,
      targetDelivered,
      windowPs,
      passed: false,
      message:
        "Stamp at least two NOT chips and wire them to Y before running the probe · Living Device",
    };
  }
  const measurement = measureFactoryThroughput(architecture!, events);
  const withinWindow = measurement.windowPs <= windowPs;
  const passed =
    measurement.delivered >= targetDelivered &&
    withinWindow &&
    measurement.bottleneckReason !== "contention";
  let message: string;
  if (measurement.bottleneckReason === "contention") {
    message = "Probe saw X/Z contention on Y — settle the drivers, then re-run · Living Device";
  } else if (passed && strategy === "wide-stamp") {
    message =
      "Wide stamping cleared the job — short critical path, more parts. Deep reuse clears it too with fewer stamps · Living Device";
  } else if (passed && strategy === "deep-reuse") {
    message =
      "Deep reuse cleared the job — fewer parts, longer critical path. Wide stamping clears it too with shorter paths · Living Device";
  } else if (measurement.delivered < targetDelivered) {
    message = `Probe delivered ${measurement.delivered}/${targetDelivered} items — widen the stamps or run the chain again · Living Device`;
  } else {
    message = `Probe window stretched to ${measurement.windowPs} ps (> ${windowPs}) — the critical path ate the margin · Living Device`;
  }
  return {
    strategy,
    measurement,
    targetDelivered,
    windowPs,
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
  options?: CrossroadsProbeOptions,
): CrossroadsProbeResult {
  if (!netlist) {
    return probeFactoryCrossroads(undefined, [], options);
  }
  const architecture = architectureFromNetlist(netlist, CROSSROADS_ARCHITECTURE_ID);
  // Scalar traces are keyed by the observed net, while throughput events are
  // keyed by sink gate id. Keep the bridge tolerant of either representation
  // so a real OUTPUT/LED transition counts as a delivered item.
  const sinkIdsByObservedNode = new Map<string, string[]>();
  for (const gate of netlist.gates) {
    if (!["OUTPUT", "LED", "PROBE", "ASSERT", "SCOPE"].includes(gate.kind)) continue;
    const observed = gate.inputs[0] ?? gate.output;
    if (!observed) continue;
    const sinkIds = sinkIdsByObservedNode.get(observed) ?? [];
    sinkIds.push(gate.id);
    sinkIdsByObservedNode.set(observed, sinkIds);
  }
  const events: FactorySimEvent[] = transitions.flatMap((transition) => {
    const sinkIds = sinkIdsByObservedNode.get(transition.node);
    return (sinkIds?.length ? sinkIds : [transition.node]).map((outputId) => ({
      atPs: transition.atPs,
      outputId,
      value: transition.value,
    }));
  });
  return probeFactoryCrossroads(architecture, events, options);
}

/** Persisted probe state — versioned so future migrations can detect old saves. */
export type CrossroadsSavedState = Readonly<{
  version: 1;
  strategy: CrossroadsStrategy;
  targetDelivered: number;
  windowPs: number;
  passed: boolean;
  message: string;
  measurement: FactoryThroughput | null;
}>;

/** Save/reload neutrality: JSON string carrying the full probe verdict. */
export function serializeCrossroadsState(result: CrossroadsProbeResult): string {
  return JSON.stringify({
    version: 1,
    strategy: result.strategy,
    targetDelivered: result.targetDelivered,
    windowPs: result.windowPs,
    passed: result.passed,
    message: result.message,
    measurement: result.measurement,
  } satisfies CrossroadsSavedState);
}

/**
 * Restore a saved probe state. Returns null on corrupt or foreign payloads —
 * a broken save must never revive a false win.
 */
export function deserializeCrossroadsState(input: string): CrossroadsSavedState | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(input);
  } catch {
    return null;
  }
  if (typeof parsed !== "object" || parsed === null) return null;
  const state = parsed as Partial<CrossroadsSavedState>;
  const strategies: readonly CrossroadsStrategy[] = ["wide-stamp", "deep-reuse", "incomplete"];
  if (
    state.version !== 1 ||
    !state.strategy ||
    !strategies.includes(state.strategy) ||
    typeof state.targetDelivered !== "number" ||
    typeof state.windowPs !== "number" ||
    typeof state.passed !== "boolean" ||
    typeof state.message !== "string" ||
    (state.measurement !== null && typeof state.measurement !== "object")
  ) {
    return null;
  }
  return {
    version: 1,
    strategy: state.strategy,
    targetDelivered: state.targetDelivered,
    windowPs: state.windowPs,
    passed: state.passed,
    message: state.message,
    measurement: state.measurement ?? null,
  };
}

const CROSSROADS_STORAGE_PREFIX = "circuit-studio.crossroads.v1:";

function crossroadsStorageKey(projectId: string): string {
  return `${CROSSROADS_STORAGE_PREFIX}${encodeURIComponent(projectId)}`;
}

/** Persist a probe per project, keeping one circuit's demand evidence isolated. */
export function saveCrossroadsState(
  projectId: string,
  result: CrossroadsProbeResult,
  storage: Pick<Storage, "setItem"> = globalThis.localStorage,
): void {
  try {
    storage.setItem(crossroadsStorageKey(projectId), serializeCrossroadsState(result));
  } catch {
    // Storage can be unavailable (private mode/quota); the live verdict remains valid.
  }
}

/** Restore the latest probe for a project without allowing malformed data to win. */
export function loadCrossroadsState(
  projectId: string,
  storage: Pick<Storage, "getItem"> = globalThis.localStorage,
): CrossroadsSavedState | null {
  try {
    const saved = storage.getItem(crossroadsStorageKey(projectId));
    return saved ? deserializeCrossroadsState(saved) : null;
  } catch {
    return null;
  }
}
