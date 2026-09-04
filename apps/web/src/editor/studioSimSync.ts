import { uiText as t, type LocaleId } from "../lib/i18n";
import {
  packedIssueStatusKey,
  runEditorSimulationSync,
  scalarFeedbackStatus,
} from "./simulation/runSync";
import type { PresentedSimulationExecution } from "./simulation/run";
import { studioSimRequiresExplanation } from "./studioSimRun";
import { stuckThreshold } from "../lib/steamBridge";
import type { WorkloadSlice } from "../lib/experience";
import type { ThroughputSnapshot } from "../lib/throughput";

export type StudioSimSyncPorts = Readonly<{
  onExecution?: (execution: PresentedSimulationExecution) => void;
  bindingReady: boolean;
  documentRevision: () => number;
  listComponents: () => readonly { typeId: string }[];
  listWires: () => unknown;
  listJunctions: () => unknown;
  circuitLibrary: unknown;
  buildNetlist: unknown;
  packedInputValueFor: unknown;
  inputDrives: unknown;
  clockPhase: unknown;
  timedSim: () => boolean;
  componentDisplayName: unknown;
  pinSignalName: unknown;
  breakpoints: () => unknown;
  prepareWaveSession: unknown;
  controller: unknown;
  updateErcDiagnostics: unknown;
  locale: LocaleId;
  setStatus: (status: string) => void;
  setSimRunning: (running: boolean) => void;
  recordError: (missionId: string, code: string) => void;
  activeMissionId: () => string | undefined;
  rememberPacked: (presentation: {
    waveTime: number;
    breakpoint: { previous: Record<string, string> };
  }) => void;
  rememberScalar: (
    session: unknown,
    presentation: { waveTime: number; breakpoint: { previous: Record<string, string> } },
  ) => void;
  presentation: Record<string, unknown>;
  pulseSpeaker: unknown;
  track: unknown;
  setSimNote: unknown;
  collapse: boolean;
  onOscillation: () => void;
  onMissionFeedback: () => void;
  refresh: () => void;
  throughput: unknown;
  previousSnapshot?: ThroughputSnapshot | null;
  setThroughput: unknown;
  commitThroughput: (next: unknown) => void;
  gateCount: number;
  wireCount: number;
  liveBottleneck?: { netlist: unknown; packedFlat: unknown };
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

export async function runStudioSimSync(p: StudioSimSyncPorts): Promise<void> {
  if (!p.bindingReady) return;
  const revisionAtStart = p.documentRevision();
  const compsNow = p.listComponents();
  await runEditorSimulationSync({
    controller: p.controller,
    request: {
      components: compsNow,
      wires: p.listWires(),
      junctions: p.listJunctions(),
      circuitLibrary: p.circuitLibrary,
      buildNetlist: p.buildNetlist,
      packedInputValueFor: p.packedInputValueFor,
      inputDrives: p.inputDrives,
      clockPhase: p.clockPhase,
      revision: revisionAtStart,
      timed: p.timedSim(),
      defaultDelayPs: 100,
      requireExplanation: compsNow.some((component) =>
        studioSimRequiresExplanation(component.typeId),
      ),
      componentName: p.componentDisplayName,
      pinName: p.pinSignalName,
      breakpoints: p.breakpoints(),
      prepareWaveSession: p.prepareWaveSession,
      isCurrent: () => revisionAtStart === p.documentRevision(),
    },
    updateErcDiagnostics: p.updateErcDiagnostics,
    feedbackStatus: ({ feedback }) => scalarFeedbackStatus(feedback, t, p.locale),
    breakpointStatus: t("status.breakpoint", p.locale),
    onUnsupported: (code, detail) => {
      p.setStatus(t(packedIssueStatusKey(code), p.locale).replace("{detail}", detail));
      p.setSimRunning(false);
      const missionId = p.activeMissionId();
      if (missionId) p.recordError(missionId, `simulation.${code}`);
    },
    onPackedPresented: ({ presentation }) => p.rememberPacked(presentation),
    onScalarPresented: ({ session, presentation }) => p.rememberScalar(session, presentation),
    presentation: p.presentation,
    pulseSpeaker: p.pulseSpeaker,
    track: p.track,
    setSimNote: p.setSimNote,
    setStatus: p.setStatus,
    collapse: p.collapse,
    locale: p.locale,
    translate: t,
    onOscillation: p.onOscillation,
    onMissionFeedback: p.onMissionFeedback,
    onExecution: p.onExecution,
    refresh: p.refresh,
    throughput: p.throughput,
    previousSnapshot: p.previousSnapshot,
    setThroughput: p.setThroughput,
    commitThroughput: p.commitThroughput,
    gateCount: p.gateCount,
    wireCount: p.wireCount,
    timed: p.timedSim(),
    ...(p.liveBottleneck ? { liveBottleneck: p.liveBottleneck } : {}),
    ...(p.workloadSlice ? { workloadSlice: p.workloadSlice } : {}),
    ...(p.workloadTransactionTarget
      ? { workloadTransactionTarget: p.workloadTransactionTarget }
      : {}),
    onWorkloadTransactions: p.onWorkloadTransactions,
  } as Parameters<typeof runEditorSimulationSync>[0]).catch(() => {
    const missionId = p.activeMissionId();
    if (missionId) p.recordError(missionId, "simulation.run-failed");
    p.setSimRunning(false);
    p.setStatus(t("status.simRunFailed", p.locale));
    return null;
  });
}

export function studioOscillationStuck(
  missionId: string | undefined,
  recordError: (id: string, code: string) => void,
  noteFail: (signature: string) => { count: number },
  openStuck: () => void,
): void {
  if (!missionId) return;
  recordError(missionId, "simulation.oscillation");
  const next = noteFail("oscillation");
  if (next.count >= 2) openStuck();
}
