import { uiText as t, type LocaleId } from "../../lib/i18n";
import {
  computeExecutedTraceThroughput,
  type ThroughputBottleneck,
  type ThroughputSnapshot,
} from "../../lib/throughput";
import {
  architectureFromNetlist,
  measureLiveBottleneck,
  sinkOutputNodes,
} from "../../lib/factoryLiveBridge";
import { measureFactoryTransactions } from "../../lib/factoryTransactions";
import { displayFrameSamples } from "../../lib/displayWorkload";
import type { FlatPackedNetlistV2, Netlist } from "@signal-foundry/simulator-js";
import type { PackedStudioIssueCode } from "./packedStudioNetlist";
import type { WorkloadSlice } from "../../lib/experience";
import type { PackedSimulationExecution, ScalarSimulationExecution } from "./controller";
import {
  runStudioSimulation,
  type PresentedSimulationExecution,
  type StudioSimulationRunPorts,
} from "./run";

export const PACKED_ISSUE_STATUS_KEY = {
  "mixed-simulation-models": "status.packedMixed",
  "unsupported-packed-component": "status.packedUnsupported",
  "invalid-wire-endpoint": "status.packedEndpoint",
  "wire-width-mismatch": "status.packedWidth",
  "net-width-mismatch": "status.packedWidth",
} as const satisfies Record<
  PackedStudioIssueCode,
  "status.packedMixed" | "status.packedUnsupported" | "status.packedWidth" | "status.packedEndpoint"
>;

export function packedIssueStatusKey(
  code: PackedStudioIssueCode,
): (typeof PACKED_ISSUE_STATUS_KEY)[PackedStudioIssueCode] {
  return PACKED_ISSUE_STATUS_KEY[code];
}

export function scalarFeedbackStatus(
  feedback: ScalarSimulationExecution["feedback"],
  translate: typeof t,
  locale: LocaleId,
): string {
  if (feedback.kind === "assertion-failed") {
    return translate("status.assertFail", locale).replace("{n}", String(feedback.failed));
  }
  if (feedback.kind === "assertions-ok") return translate("status.assertAllOk", locale);
  if (feedback.kind === "four-state") return translate("status.fourStateTip", locale);
  return "";
}

export type SimulationOutcomeCopy = Readonly<{
  note: string;
  status: string | null;
  oscillation: boolean;
}>;

export function simulationOutcomeCopy(
  input: Readonly<{
    oscillation: boolean;
    workUnits: number;
    unknown: number;
    floating: number;
    collapse: boolean;
    locale: LocaleId;
    translate: typeof t;
  }>,
): SimulationOutcomeCopy {
  const note = input
    .translate(
      input.oscillation ? "status.oscillationDeltas" : "status.settledDeltas",
      input.locale,
    )
    .replace("{n}", String(input.workUnits));
  if (input.oscillation) {
    return { note, status: input.translate("status.oscillation", input.locale), oscillation: true };
  }
  if (input.collapse) return { note, status: null, oscillation: false };
  if (input.unknown + input.floating > 0) {
    return {
      note,
      status: input
        .translate("status.xzUnsettled", input.locale)
        .replace("{x}", String(input.unknown))
        .replace("{z}", String(input.floating)),
      oscillation: false,
    };
  }
  return { note, status: input.translate("status.live", input.locale), oscillation: false };
}

export type ThroughputTrace = Readonly<{
  /** Measurements are scoped to the revision-owned simulator timeline. */
  sessionKey?: string;
  previousTimePs: number;
  executedCycles: number;
  simulatedTimePs: number;
  toggles: number;
}>;

export type LiveBottleneckPorts = Readonly<{
  /** Scalar netlist for the executed run; null when unsupported/packed-only. */
  netlist: Netlist | null;
  /** Flat packed topology for the executed run; null on scalar runs. */
  packedFlat: FlatPackedNetlistV2 | null;
  /** Component display names keyed by component id, for human labels. */
  componentName: (component: Readonly<{ id: string; typeId: string; label?: string }>) => string;
}>;

/**
 * Derive the factory bottleneck from the executed timed trace plus topology.
 * Pure diagnosis: never gates mission completion, never uses wall time.
 */
export function liveBottleneckFromExecution(
  execution: PresentedSimulationExecution,
  ports: LiveBottleneckPorts | null,
): ThroughputBottleneck | null {
  const result = execution.result;
  if (!ports || !("transitions" in result) || !result.transitions?.length) return null;
  if (execution.kind !== "scalar" || !ports.netlist) return null;
  const transitions = result.transitions.map((transition) => {
    const raw = transition.value;
    // Scalar traces carry "0"/"1"/"X"/"Z"; packed values arrive as bit vectors.
    const value: "0" | "1" | "X" | "Z" =
      typeof raw === "string"
        ? raw
        : raw.bits.includes("1")
          ? "1"
          : raw.bits.includes("X")
            ? "X"
            : raw.bits.every((bit) => bit === "Z")
              ? "Z"
              : "0";
    return { atPs: transition.timePs, node: transition.node, value };
  });
  const netlist = ports.netlist;
  return measureLiveBottleneck({
    architecture: architectureFromNetlist(netlist),
    transitions,
    sinkNodes: sinkOutputNodes(netlist),
    // Sink gates observe their first input node; the trace records that wire.
    sinkIdFor: (sinkId) => netlist.gates.find((gate) => gate.id === sinkId)?.inputs[0] ?? sinkId,
  });
}

export function emptyThroughputTrace(): ThroughputTrace {
  return { previousTimePs: 0, executedCycles: 0, simulatedTimePs: 0, toggles: 0 };
}

export function nextThroughputTrace(
  previous: ThroughputTrace,
  input: Readonly<{
    timePs: number;
    transitionCount: number;
    timed: boolean;
  }>,
): ThroughputTrace {
  const modeledDeltaPs = input.timed ? Math.max(0, input.timePs - previous.previousTimePs) : 0;
  return {
    previousTimePs: input.timePs,
    executedCycles: previous.executedCycles + 1,
    simulatedTimePs: previous.simulatedTimePs + modeledDeltaPs,
    toggles: previous.toggles + input.transitionCount,
  };
}

export function presentedValueStrings(
  execution: PresentedSimulationExecution,
): Readonly<Record<string, string>> {
  return execution.kind === "packed"
    ? execution.presentation.valueStrings
    : execution.presentation.values;
}

export function simulationWorkUnits(execution: PresentedSimulationExecution): number {
  return "deltas" in execution.result ? execution.result.deltas : execution.result.events;
}

export function simulationTransitionCount(execution: PresentedSimulationExecution): number {
  const result = execution.result;
  if ("transitions" in result) return result.transitions?.length ?? 0;
  if ("changed" in result) return result.changed.length;
  return 0;
}

export type PresentedSimulationApplyPorts = Readonly<{
  /** Receives the canonical execution before mission feedback evaluates it. */
  onExecution?: (execution: PresentedSimulationExecution) => void;
  pulseSpeaker: (values: Readonly<Record<string, string>>) => void;
  track: (
    event: Readonly<{ type: "sim_run"; deltas: number; nodes: number; oscillation: boolean }>,
  ) => void;
  setSimNote: (note: string) => void;
  setStatus: (status: string) => void;
  collapse: boolean;
  locale: LocaleId;
  translate: typeof t;
  onOscillation: () => void;
  onMissionFeedback: () => void;
  refresh: () => void;
  throughput: ThroughputTrace;
  previousSnapshot?: ThroughputSnapshot | null;
  setThroughput: (throughput: ThroughputSnapshot) => void;
  commitThroughput: (trace: ThroughputTrace) => void;
  gateCount: number;
  wireCount: number;
  timed: boolean;
  /** Optional topology context; when present, the snapshot carries a diagnosis. */
  liveBottleneck?: LiveBottleneckPorts | null;
  /** Explicit opt-in for the transaction-backed Play/Display workload. */
  workloadSlice?: WorkloadSlice;
  workloadTransactionTarget?: number;
  onWorkloadTransactions?: (
    metrics: Readonly<{
      accepted: number;
      backpressured: number;
      acceptedTransactions: readonly Readonly<{ causalId: string }>[];
    }>,
  ) => void;
}>;

export function applyPresentedSimulation(
  execution: PresentedSimulationExecution,
  ports: PresentedSimulationApplyPorts,
): ThroughputTrace {
  const presented = presentedValueStrings(execution);
  ports.pulseSpeaker(presented);
  const workUnits = simulationWorkUnits(execution);
  ports.track({
    type: "sim_run",
    deltas: workUnits,
    nodes: Object.keys(execution.result.values ?? {}).length,
    oscillation: execution.result.oscillation,
  });
  const unknown =
    "unknown" in execution.presentation.stats ? execution.presentation.stats.unknown : 0;
  const floating =
    "floating" in execution.presentation.stats ? execution.presentation.stats.floating : 0;
  const outcome = simulationOutcomeCopy({
    oscillation: execution.result.oscillation,
    workUnits,
    unknown,
    floating,
    collapse: ports.collapse,
    locale: ports.locale,
    translate: ports.translate,
  });
  ports.setSimNote(outcome.note);
  if (outcome.status) ports.setStatus(outcome.status);
  if (outcome.oscillation) ports.onOscillation();
  ports.onMissionFeedback();
  ports.refresh();
  const sessionKey = execution.session?.key;
  const sameSession = sessionKey === undefined || ports.throughput.sessionKey === sessionKey;
  const previousTrace = sameSession
    ? ports.throughput
    : {
        previousTimePs: 0,
        executedCycles: 0,
        simulatedTimePs: 0,
        toggles: 0,
      };
  const next = {
    ...nextThroughputTrace(previousTrace, {
      timePs: execution.presentation.timePs,
      transitionCount: simulationTransitionCount(execution),
      timed: ports.timed,
    }),
    ...(sessionKey === undefined ? {} : { sessionKey }),
  };
  ports.commitThroughput(next);
  const snapshot = computeExecutedTraceThroughput({
    executedCycles: next.executedCycles,
    gateCount: ports.gateCount,
    wireCount: ports.wireCount,
    toggles: next.toggles,
    ...(next.simulatedTimePs > 0 ? { simulatedTimePs: next.simulatedTimePs } : {}),
  });
  if (
    ports.workloadSlice === "display-foundry" &&
    sameSession &&
    !snapshot.transactions &&
    ports.previousSnapshot?.transactions
  ) {
    snapshot.transactions = ports.previousSnapshot.transactions;
  }
  // Display Foundry's bounded workload path consumes canonical timed sink
  // state. Keep the adapter deliberately narrow: internal transitions and
  // untimed executions do not count, while legacy missions keep their existing
  // completion checks.
  if (
    ports.workloadSlice === "display-foundry" &&
    execution.kind === "scalar" &&
    ports.liveBottleneck?.netlist &&
    ports.timed
  ) {
    const sinkNodes = new Set(sinkOutputNodes(ports.liveBottleneck.netlist));
    const frameId = `${ports.liveBottleneck.netlist.gates[0]?.id ?? "display"}:frame:${next.executedCycles}`;
    const previousRunTimePs = Math.max(0, previousTrace.previousTimePs);
    const sinkSettledAt = new Map<string, number>();
    for (const transition of execution.result.transitions ?? []) {
      if (sinkNodes.has(transition.node)) {
        sinkSettledAt.set(
          transition.node,
          Math.max(sinkSettledAt.get(transition.node) ?? previousRunTimePs, transition.timePs),
        );
      }
    }
    const samples = displayFrameSamples({
      frameId,
      targetPixels: ports.workloadTransactionTarget ?? 1,
      orderOpenPs: previousRunTimePs,
      settleAtPs: execution.presentation.timePs,
      sinks: [...sinkNodes].map((outputId) => ({
        outputId,
        value: execution.result.values[outputId] ?? "X",
        // A previously defined, unchanged lane was ready at the run boundary.
        // An unrelated slow branch must not make every pixel appear late.
        settledAtPs: sinkSettledAt.get(outputId) ?? previousRunTimePs,
      })),
    });
    if (samples.length > 0) {
      const metrics = measureFactoryTransactions(samples);
      snapshot.transactions = metrics;
      ports.onWorkloadTransactions?.(metrics);
    }
  }
  const bottleneck = liveBottleneckFromExecution(execution, ports.liveBottleneck ?? null);
  if (bottleneck) snapshot.bottleneck = bottleneck;
  ports.setThroughput(snapshot);
  return next;
}

export async function runEditorSimulationSync(
  ports: StudioSimulationRunPorts & PresentedSimulationApplyPorts,
): Promise<PresentedSimulationExecution | null> {
  const execution = await runStudioSimulation(ports);
  if (!execution) return null;
  ports.onExecution?.(execution);
  applyPresentedSimulation(execution, ports);
  return execution;
}
