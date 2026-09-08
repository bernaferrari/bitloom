import type { DemandProfile } from "./demandDial";

/**
 * The Demand Dial is an order book, not an XP meter. A selected tier creates
 * one finite order for the current simulation run; only accepted transactions
 * can settle that order. The model is deliberately stateless so re-running a
 * board cannot accumulate hidden debt, streaks, or timer pressure.
 */
export type DemandEconomyState = "unmeasured" | "flowing" | "starved" | "backpressured";

export type DemandEconomySnapshot = Readonly<{
  /** Number of sink transactions this tier asks for in one run. */
  targetTransactions: number;
  /** Offers observed in the executed trace. */
  offeredTransactions: number;
  /** Accepted offers with a causal origin that can settle this order. */
  acceptedTransactions: number;
  /** Offers held by a downstream-ready failure. */
  backpressuredTransactions: number;
  /** Remaining finite order after accepted work is counted. */
  shortfallTransactions: number;
  /** Accepted ÷ target, clamped to 0..1. */
  fulfillment: number;
  /** Unfilled portion of the selected order, clamped to 0..1. */
  pressure: number;
  state: DemandEconomyState;
  /** Stable IDs that let the UI explain exactly which work was accepted. */
  causalIds: readonly string[];
  /** Work with a known origin that missed the selected modeled frame budget. */
  lateTransactions?: number;
  lateCausalIds?: readonly string[];
  /** Timed tiers cannot accept traces that omit completion latency. */
  untimedTransactions?: number;
}>;

export type DemandEconomyMetrics = Readonly<{
  /** Compatibility aggregate; acceptedTransactions is the settlement authority. */
  accepted: number;
  offered?: number;
  backpressured?: number;
  acceptedTransactions?: readonly Readonly<{ causalId: string; latencyPs?: number }>[];
}>;

/** Keep the order ledger finite even if a malformed trace reports huge counts. */
export const MAX_DEMAND_ORDER = 64;

function count(value: number | undefined, limit = MAX_DEMAND_ORDER): number {
  return Number.isFinite(value) ? Math.min(limit, Math.max(0, Math.floor(value ?? 0))) : 0;
}

function ratio(value: number, total: number): number {
  return total > 0 ? Math.min(1, Math.max(0, value / total)) : 0;
}

/**
 * Resolve a deterministic order from a demand tier and executed transaction
 * evidence. Missing evidence stays `unmeasured`; it never becomes a made-up
 * failure. This makes pausing, previewing, and legacy boards neutral.
 */
export function evaluateDemandEconomy(
  profile: Pick<DemandProfile, "transactionTarget" | "deadlinePs">,
  metrics: DemandEconomyMetrics | null | undefined,
): DemandEconomySnapshot {
  const targetTransactions = count(profile.transactionTarget ?? 1);
  if (!metrics) {
    return {
      targetTransactions,
      offeredTransactions: 0,
      acceptedTransactions: 0,
      backpressuredTransactions: 0,
      shortfallTransactions: targetTransactions,
      fulfillment: 0,
      pressure: 0,
      state: "unmeasured",
      causalIds: [],
    };
  }

  const offeredTransactions = count(metrics.offered);
  const backpressuredTransactions = count(metrics.backpressured);
  // Fulfillment is settled work with an inspectable origin. Never trust a
  // detached aggregate accepted count to manufacture a flowing order.
  const unique = new Map<string, { latencyPs?: number }>();
  for (const transaction of metrics.acceptedTransactions ?? []) {
    const id = typeof transaction.causalId === "string" ? transaction.causalId.trim() : "";
    if (id && !unique.has(id)) unique.set(id, transaction);
  }
  const causalIds: string[] = [];
  const lateCausalIds: string[] = [];
  let untimedTransactions = 0;
  for (const [id, transaction] of unique) {
    if (profile.deadlinePs !== undefined) {
      const latency = transaction.latencyPs;
      if (latency === undefined || !Number.isFinite(latency) || latency < 0) {
        untimedTransactions += 1;
        continue;
      }
      if (latency > profile.deadlinePs) {
        lateCausalIds.push(id);
        continue;
      }
    }
    causalIds.push(id);
  }
  const uniqueCausalIds = causalIds.slice(0, targetTransactions);
  const acceptedTransactions = uniqueCausalIds.length;
  const shortfallTransactions = Math.max(0, targetTransactions - acceptedTransactions);
  const fulfilled = targetTransactions > 0 && acceptedTransactions >= targetTransactions;
  const state: DemandEconomyState = fulfilled
    ? "flowing"
    : backpressuredTransactions > 0 || lateCausalIds.length > 0
      ? "backpressured"
      : "starved";
  return {
    targetTransactions,
    offeredTransactions,
    acceptedTransactions,
    backpressuredTransactions,
    shortfallTransactions,
    fulfillment: ratio(acceptedTransactions, targetTransactions),
    pressure: ratio(shortfallTransactions, targetTransactions),
    state,
    causalIds: uniqueCausalIds,
    lateTransactions: Math.min(targetTransactions, lateCausalIds.length),
    lateCausalIds: lateCausalIds.slice(0, targetTransactions),
    untimedTransactions: Math.min(targetTransactions, untimedTransactions),
  };
}
