/**
 * Deterministic simulation throughput.
 *
 * Demand may only use measurements derived from simulated time or an explicit
 * design clock. Browser/host wall time is useful for profiling, but it says
 * nothing about the circuit's modeled throughput.
 */

export type ThroughputBasis =
  "simulated-time" | "declared-clock" | "logical-cycles" | "legacy-wall-clock";

export type ThroughputBottleneckReason = "critical-path" | "contention" | "starved" | "none";

/**
 * Diagnosis of which modeled element limits flow, derived from executed
 * simulation traces and netlist topology — never from completion flags.
 */
export type ThroughputBottleneck = Readonly<{
  nodeId: string;
  /** Human label resolved from presentation signal names when available. */
  label: string;
  reason: ThroughputBottleneckReason;
  itemsPerNs: number;
}>;

export type ThroughputSnapshot = {
  /** Modeled cycles/second. Zero when the trace has no modeled time basis. */
  cps: number;
  /** Toggle density per evaluated gate-cycle, clamped to 0..1. */
  activity: number;
  gateCount: number;
  wireCount?: number;
  toggles?: number;
  executedCycles: number;
  simulatedTimePs?: number;
  /** Explains exactly how cps was derived. */
  basis: ThroughputBasis;
  /** Only true when the measurement can prove a modeled refresh rate. */
  demandEligible: boolean;
  /** Present only when an executed trace + topology yield a diagnosis. */
  bottleneck?: ThroughputBottleneck;
  /** Optional canonical workload evidence for transaction-backed factory slices. */
  transactions?: import("./factoryTransactions").FactoryTransactionMetrics<unknown>;
};

export type ExecutedTraceThroughputArgs = {
  /** Logical cycles actually executed in this trace window. */
  executedCycles: number;
  gateCount: number;
  wireCount?: number;
  /** Signal transitions observed in the executed trace. */
  toggles?: number;
  /** Modeled duration covered by the trace. Preferred when available. */
  simulatedTimePs?: number;
  /** Explicit design clock used when an untimed engine has no ps timeline. */
  declaredClockHz?: number;
};

function finiteNonNegative(value: number | undefined): number {
  return Number.isFinite(value) ? Math.max(0, value ?? 0) : 0;
}

function roundedRate(value: number): number {
  return Math.round(value * 10) / 10;
}

function optionalCount(value: number | undefined): number | undefined {
  return value === undefined ? undefined : Math.floor(finiteNonNegative(value));
}

/**
 * Compute modeled throughput from an executed simulation trace.
 *
 * A positive simulated duration is authoritative. Untimed engines may instead
 * supply an explicit design clock. Without either, the result remains useful
 * for deterministic activity/cycle reporting but cannot satisfy Demand Dial.
 */
export function computeExecutedTraceThroughput(
  args: ExecutedTraceThroughputArgs,
): ThroughputSnapshot {
  const executedCycles = Math.floor(finiteNonNegative(args.executedCycles));
  const gateCount = Math.floor(finiteNonNegative(args.gateCount));
  const wireCount = optionalCount(args.wireCount);
  const toggles = optionalCount(args.toggles);
  const simulatedTimePs = finiteNonNegative(args.simulatedTimePs);
  const declaredClockHz = finiteNonNegative(args.declaredClockHz);

  let basis: ThroughputBasis = "logical-cycles";
  let cps = 0;
  let demandEligible = false;

  if (executedCycles > 0 && simulatedTimePs > 0) {
    basis = "simulated-time";
    cps = (executedCycles * 1_000_000_000_000) / simulatedTimePs;
    demandEligible = true;
  } else if (executedCycles > 0 && declaredClockHz > 0) {
    basis = "declared-clock";
    cps = declaredClockHz;
    demandEligible = true;
  }

  const activity = Math.min(
    1,
    finiteNonNegative(toggles) / Math.max(1, gateCount * Math.max(1, executedCycles)),
  );
  const snapshot: ThroughputSnapshot = {
    cps: roundedRate(cps),
    activity,
    gateCount,
    executedCycles,
    basis,
    demandEligible,
  };
  if (wireCount !== undefined) snapshot.wireCount = wireCount;
  if (toggles !== undefined) snapshot.toggles = toggles;
  if (simulatedTimePs > 0) snapshot.simulatedTimePs = simulatedTimePs;
  return snapshot;
}

/**
 * Compatibility adapter for the old HUD sampler.
 *
 * This preserves host-performance display behavior while callers migrate to
 * computeExecutedTraceThroughput(). Its result is deliberately ineligible for
 * circuit demand because browser wall time is not simulated time.
 */
export function computeThroughput(args: {
  cycles: number;
  wallMs: number;
  gateCount: number;
  wireCount?: number;
  toggles?: number;
}): ThroughputSnapshot {
  const cycles = Math.floor(finiteNonNegative(args.cycles));
  const sec = Math.max(0.001, finiteNonNegative(args.wallMs) / 1000);
  const gateCount = Math.floor(finiteNonNegative(args.gateCount));
  const wireCount = optionalCount(args.wireCount);
  const toggles = optionalCount(args.toggles);
  const snapshot: ThroughputSnapshot = {
    cps: roundedRate(cycles / sec),
    activity: Math.min(
      1,
      finiteNonNegative(toggles) / Math.max(1, gateCount * Math.max(1, cycles)),
    ),
    gateCount,
    executedCycles: cycles,
    basis: "legacy-wall-clock",
    demandEligible: false,
  };
  if (wireCount !== undefined) snapshot.wireCount = wireCount;
  if (toggles !== undefined) snapshot.toggles = toggles;
  return snapshot;
}

export function formatRate(n: number): string {
  if (!Number.isFinite(n)) return "—";
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M/s`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k/s`;
  if (n >= 10) return `${Math.round(n)}/s`;
  return `${n.toFixed(1)}/s`;
}
