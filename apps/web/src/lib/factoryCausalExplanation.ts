import type { FactoryTransactionMetrics } from "./factoryTransactions";
import type { ThroughputBottleneck } from "./throughput";

export type CausalExplanationStep = Readonly<{
  kind: "goal" | "evidence" | "work" | "navigation";
  code: "no-data" | "missed-goal" | "backpressure" | "accepted" | "inspect";
  label: string;
  accepted?: number;
  target?: number;
  causalId?: string;
  channelId?: string;
  eventAtPs?: number;
  nodeId?: string;
}>;

export type FactoryCausalExplanation = Readonly<{
  status: "no-data" | "failed";
  steps: readonly CausalExplanationStep[];
}>;

/**
 * Build a stable, UI-neutral explanation for a failed transaction workload.
 * The final step points at the existing canvas node when topology evidence exists.
 */
export function explainFactoryFailure(args: Readonly<{
  targetAccepted: number;
  metrics: FactoryTransactionMetrics | null | undefined;
  bottleneck?: ThroughputBottleneck | null;
}>): FactoryCausalExplanation | null {
  if (!args.metrics) {
    return {
      status: "no-data",
      steps: [{ kind: "goal", code: "no-data", label: "Workload goal has no transaction data" }],
    };
  }
  if (args.metrics.accepted >= Math.max(0, args.targetAccepted)) return null;

  const steps: CausalExplanationStep[] = [
    {
      kind: "goal",
      code: "missed-goal",
      label: `Missed workload goal: ${args.metrics.accepted}/${args.targetAccepted} accepted`,
      accepted: args.metrics.accepted,
      target: args.targetAccepted,
    },
  ];
  const blocked = args.metrics.backpressuredOffers[0];
  if (blocked) {
    steps.push({
      kind: "evidence",
      code: "backpressure",
      label: `Backpressured offer on ${blocked.channelId}`,
      causalId: blocked.causalId,
      channelId: blocked.channelId,
      eventAtPs: blocked.offeredAtPs,
    });
  } else if (args.metrics.backpressured > 0) {
    steps.push({ kind: "evidence", code: "backpressure", label: `${args.metrics.backpressured} offers backpressured` });
  } else {
    steps.push({ kind: "evidence", code: "accepted", label: `${args.metrics.accepted} transactions accepted` });
  }
  const work = args.metrics.acceptedTransactions[0];
  if (work) {
    steps.push({
      kind: "work",
      code: "accepted",
      label: `Accepted work on ${work.channelId}`,
      causalId: work.causalId,
      channelId: work.channelId,
      eventAtPs: work.acceptedAtPs,
    });
  }
  if (args.bottleneck?.nodeId) {
    steps.push({
      kind: "navigation",
      code: "inspect",
      label: `Inspect ${args.bottleneck.label}`,
      nodeId: args.bottleneck.nodeId,
    });
  }
  return { status: "failed", steps };
}
