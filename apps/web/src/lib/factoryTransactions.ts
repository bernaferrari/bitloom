/**
 * Additive transaction/workload measurements for factory traces.
 *
 * A sample is taken at a modeled clock edge. A beat is accepted exactly when
 * VALID and READY are both high on that edge. `causalId` is intentionally
 * required: metrics can therefore be explained by going back to the source
 * trace, rather than being inferred from a completion flag.
 */
export type HandshakePhase = "offer" | "complete";

export type FactoryHandshakeSample<T = unknown> = Readonly<{
  atPs: number;
  edge: number;
  channelId: string;
  phase: HandshakePhase;
  data: T;
  valid: boolean;
  ready: boolean;
  causalId: string;
}>;

export type AcceptedTransaction<T = unknown> = Readonly<{
  causalId: string;
  channelId: string;
  data: T;
  acceptedAtPs: number;
  completedAtPs?: number;
  latencyPs?: number;
}>;

export type BackpressuredOffer<T = unknown> = Readonly<{
  causalId: string;
  channelId: string;
  data: T;
  offeredAtPs: number;
}>;

export type FactoryTransactionMetrics<T = unknown> = Readonly<{
  acceptedTransactions: readonly AcceptedTransaction<T>[];
  accepted: number;
  completed: number;
  throughputPerNs: number;
  meanLatencyPs: number | null;
  offered: number;
  backpressured: number;
  backpressureRatio: number;
  /** Stable evidence for offers that could not enter the workload. */
  backpressuredOffers: readonly BackpressuredOffer<T>[];
}>;

const finitePs = (value: number): number => (Number.isFinite(value) ? Math.max(0, value) : 0);

function normalizeSample<T>(sample: FactoryHandshakeSample<T>, index: number): FactoryHandshakeSample<T> | null {
  const channelId = sample.channelId.trim() || "unknown-channel";
  const edge = Number.isFinite(sample.edge) ? Math.max(0, Math.floor(sample.edge)) : index;
  const atPs = finitePs(sample.atPs);
  // Native measurements must preserve the simulator's causal identity. A
  // generated ID would turn malformed evidence into fulfilled demand; only
  // explicitly labeled legacy adapters may synthesize IDs.
  if (typeof sample.causalId !== "string" || !sample.causalId.trim()) return null;
  const causalId = sample.causalId.trim();
  return { ...sample, channelId, causalId, edge, atPs };
}

/** Deterministically derive handshake metrics from a modeled edge trace. */
export function measureFactoryTransactions<T>(
  samples: readonly FactoryHandshakeSample<T>[],
): FactoryTransactionMetrics<T> {
  const ordered = samples
    .map((sample, index) => ({ sample: normalizeSample(sample, index), index }))
    .filter((entry): entry is { sample: FactoryHandshakeSample<T>; index: number } => entry.sample !== null)
    .sort((a, b) => a.sample.atPs - b.sample.atPs || a.sample.edge - b.sample.edge || a.index - b.index)
    .map(({ sample }) => sample);
  const accepted: AcceptedTransaction<T>[] = [];
  const byCausal = new Map<string, AcceptedTransaction<T>>();
  let offered = 0;
  let backpressured = 0;
  const backpressuredOffers: BackpressuredOffer<T>[] = [];
  for (const sample of ordered) {
    // Completion observations describe the other end of an already accepted
    // beat; they are never new offers and cannot create backpressure.
    if (sample.phase !== "offer") {
      if (!sample.valid || !sample.ready) continue;
      const prior = byCausal.get(sample.causalId);
      if (!prior || prior.completedAtPs !== undefined) continue;
      const completedAtPs = sample.atPs;
      const completed = { ...prior, completedAtPs, latencyPs: Math.max(0, completedAtPs - prior.acceptedAtPs) };
      byCausal.set(sample.causalId, completed);
      accepted[accepted.indexOf(prior)] = completed;
      continue;
    }
    if (!sample.valid) continue;
    offered += 1;
    if (!sample.ready) {
      backpressured += 1;
      backpressuredOffers.push({
        causalId: sample.causalId,
        channelId: sample.channelId,
        data: sample.data,
        offeredAtPs: sample.atPs,
      });
      continue;
    }
    if (sample.phase === "offer") {
      // First acceptance wins; duplicate trace rows cannot inflate demand.
      if (byCausal.has(sample.causalId)) continue;
      const transaction: AcceptedTransaction<T> = {
        causalId: sample.causalId,
        channelId: sample.channelId,
        data: sample.data,
        acceptedAtPs: finitePs(sample.atPs),
      };
      byCausal.set(sample.causalId, transaction);
      accepted.push(transaction);
    }
  }
  const completed = accepted.filter((transaction) => transaction.completedAtPs !== undefined);
  const durationPs = ordered.length > 1 ? Math.max(1, finitePs(ordered.at(-1)!.atPs) - finitePs(ordered[0]!.atPs)) : 1;
  const latencyTotal = completed.reduce((sum, transaction) => sum + (transaction.latencyPs ?? 0), 0);
  return {
    acceptedTransactions: accepted,
    accepted: accepted.length,
    completed: completed.length,
    throughputPerNs: accepted.length / (durationPs / 1000),
    meanLatencyPs: completed.length ? latencyTotal / completed.length : null,
    offered,
    backpressured,
    backpressureRatio: offered ? backpressured / offered : 0,
    backpressuredOffers,
  };
}

/**
 * Legacy adapter: old sink-transition traces represent completed work but do
 * not expose VALID/READY or causal origin. Every settled binary sink change is
 * completed work—zero-valued pixels are still pixels—so give each `0`/`1`
 * event a stable ID and mark it accepted at the sink.
 */
export function legacyFactoryEventsToTransactions<T extends string = string>(
  events: readonly { atPs: number; outputId: string; value: T }[],
  architectureId = "legacy",
): FactoryHandshakeSample<T>[] {
  return events
    .filter((event) => event.value === ("0" as T) || event.value === ("1" as T))
    .map((event, index) => ({
      atPs: finitePs(event.atPs),
      edge: index,
      channelId: event.outputId,
      phase: "offer" as const,
      data: event.value,
      valid: true,
      ready: true,
      causalId: `${architectureId}:legacy:${index}`,
    }));
}
