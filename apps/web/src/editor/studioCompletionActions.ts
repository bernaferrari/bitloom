import { uiText as t, type LocaleId } from "../lib/i18n";
import { coachToastCopy } from "../lib/coachToastCopy";
import { missionCheckMessageCopy } from "../lib/missionCheckCopy";
import { missionCopy } from "../lib/missionCopy";
import {
  checkMission,
  markMissionComplete,
  MISSIONS,
  type Mission,
  type MissionCheck,
} from "../lib/missions";
import { getPredictionLocked, setMissionCheckGate } from "../lib/predGate";
import { getStudioSession, patchSession } from "../lib/studioSession";
import { coreLabPassed } from "../lib/coreLabGate";
import { loadCampaign, saveCampaign } from "../lib/campaignPaths";
import {
  scopeToContractFrame,
  makeContractFramePlaceOpts,
  placeFrameOrigin,
  CONTRACT_TYPE,
  DEFAULT_FRAME_SIZE,
} from "../lib/contractFrame";
import {
  applyEnsureContractFrame,
  applyScopedMissionCheck,
  findExistingContract,
  planContractFrame,
  scopedFramedMessage,
} from "./studioContractFrame";
import {
  applyFoundryBlocked,
  hierarchyGateForClear,
  persistStudioLabHint,
  recordStudioGhostClear,
} from "./studioCompleteMission";
import { runMissionFoundryCompletion } from "./features/missionFoundryCompletion";
import {
  applyMissionSimulationFeedback,
  isPredictionLocked,
} from "./simulation/missionFeedbackApply";
import { runStudioSimSync, studioOscillationStuck } from "./studioSimSync";
import { runCrossroadsProbeCheck } from "./studioCrossroadsCheck";
import { appendWaveSample, type SimStats, type WaveSample } from "./simulation/session";
import type { SimulationDiagnostic, SimulationSession } from "./simulation/SimulationSession";
import { type Logic, type Netlist } from "@signal-foundry/simulator-js";
import type { ThroughputBottleneck } from "../lib/throughput";
import type { PackedLogicValue } from "@signal-foundry/core";
import { getComponentDef } from "@signal-foundry/components";
import {
  listComponents,
  listWires,
  type CircuitBinding,
  type YComponent,
  type YJunction,
  type YWire,
} from "@signal-foundry/collab";
import type { ComponentId } from "@signal-foundry/core";
import { achievementsForMission, type AchievementId } from "../lib/achievements";
import { isUnderBudgetClear } from "../lib/clearFanfare";
import { markCertFinishedForDelay, markStageForPathDelay } from "../lib/delayedRetrieval";
import { syncMissionsToResearch, type ResearchProgress } from "../lib/researchTreeMulti";
import { syncMissionsToUnlocks, type UnlockProgress } from "../lib/unlocks";
import { markCapsuleComplete, type MasteryState } from "../lib/mastery";
import { applyCapsuleToOwnership, type OwnershipState } from "../lib/ownership";
import { cmosInvInspectSatisfied } from "../lib/firstHour";
import type { CostSnap, FoundryFloorState } from "../lib/foundryFloor";
import type { ImplementationLevel } from "../lib/implementationDepth";
import type { StuckState } from "../lib/steamBridge";
import type { MissionClearedToastPlan } from "./features/missionCompletionPlan";

import type { ThroughputSnapshot } from "../lib/throughput";
import type { ThroughputTrace } from "./simulation/runSync";
import { saveCrossroadsState } from "../lib/factoryCrossroads";
import type { LiveTraceTransition } from "../lib/factoryLiveBridge";
import type { PresentedSimulationExecution } from "./simulation/run";
import type { EditorCommand } from "./document/commands";
import type { AnalyticsEvent } from "../lib/analytics";
import type { WorkloadSlice } from "../lib/experience";
import {
  consumeFirstHourUserWorkloadRun,
  type FirstHourCampaignEvent,
} from "./firstHourCampaignOwner";
import { PLAY_FIRST_LIGHT_MISSION_ID } from "../lib/playOnboarding";
import { displayPressureObservationEventFromMetrics } from "../lib/firstHourCampaign";
import {
  buildScalarCircuitNetlist,
  unsupportedScalarComponent,
  type ScalarCircuitLibraryEntry,
} from "./simulation/projectSimulation";

/** Mirrors the app-local circuit library entry shape (kept structural). */
export type CircuitLibEntry = ScalarCircuitLibraryEntry;

/** Loose mission-check shape consumed by the fail-trace recorder. */
export type StudioFailCheckResult = {
  ok?: boolean;
  failRow?: number;
  failIn?: Record<string, string>;
  failOutputs?: string[];
};

export type StudioFailTrace = {
  row: number;
  inn: Record<string, string>;
  outs: string[];
  missionId: string;
};

export type StudioCompletionPorts = Readonly<{
  locale: () => LocaleId;
  projectId: string;
  circuitId: string;
  binding: () => CircuitBinding | undefined;
  canMutate: () => boolean;
  effectiveRequirePrediction: () => boolean;
  recordRetry: (missionId: string) => void;
  setStatus: (status: string) => void;
  refresh: () => void;
  dispatchDocumentCommand: (command: EditorCommand) => unknown;
  activeMission: () => Mission | null;
  celebrate: () => boolean;
  setClearedToast: (toast: MissionClearedToastPlan) => void;
  setLastFailTrace: (trace: StudioFailTrace | null) => void;
  // buildNetlist
  circuitLibrary: () => Record<string, CircuitLibEntry>;
  setSimulationDiagnostic: (diagnostic: SimulationDiagnostic) => void;
  // completeMissionFoundry
  boardCostSnap: () => CostSnap;
  foundryFloor: () => FoundryFloorState | null;
  patchFoundry: (next: FoundryFloorState) => void;
  hasCmosForgeOpened: () => boolean;
  implLevel: () => ImplementationLevel;
  completedMissions: () => readonly string[];
  setCompletedMissions: (ids: string[]) => void;
  setMissionCheck: (check: MissionCheck | null) => void;
  setCrossroadsResult?: (result: import("../lib/factoryCrossroads").CrossroadsProbeResult) => void;
  setCheckEpoch: (updater: (n: number) => number) => void;
  clearTakeaway: (m: Mission) => string;
  shouldOfferFold: () => boolean;
  stageToast: () => string | null;
  setCampaignTick: (updater: (n: number) => number) => void;
  researchProg: () => ResearchProgress;
  setResearchProg: (next: ResearchProgress) => void;
  unlockProg: () => UnlockProgress;
  setUnlockProg: (next: UnlockProgress) => void;
  maybeNudgeDemandAfterClear: () => void;
  masteryState: () => MasteryState;
  setMasteryState: (next: MasteryState) => void;
  ownershipState: () => OwnershipState;
  setOwnershipState: (next: OwnershipState) => void;
  blueprintMode: () => boolean;
  grantAchievement: (id: AchievementId) => void;
  boardBudget: () => { gates: number; wires: number; delay: number };
  playClearChime: (opts?: { underBudget?: boolean }) => void;
  playFailPulse: () => void;
  focusCmosForge: () => void;
  setInspectorTab: (tab: "mission" | "props") => void;
  setRightPanelOpen: (open: boolean) => void;
  setGhostToast: (text: string | null) => void;
  setStageToast: (message: string | null) => void;
  setStageToastUnlocks: (unlocks: string[]) => void;
  setStageToastNextId: (id: string | null) => void;
  setLabHint: (hint: { stageId: string; stepId: string } | null) => void;
  setNextUnlockToast: (message: string | null) => void;
  setClearNextLabId: (id: string | null) => void;
  setCelebrate: (on: boolean) => void;
  setFailKind: (kind: "budget") => void;
  markStudioOnboardAfterClear: () => void;
  completeStudy: (taskId: string) => void;
  track: (event: Extract<AnalyticsEvent, { type: "mission_complete" }>) => void;
  // runSimSync
  documentRevision: () => number;
  listComponents: () => YComponent[];
  listWires: () => YWire[];
  listJunctions: () => YJunction[];
  packedInputValueFor: (component: YComponent) => { bits: readonly string[] };
  inputDrives: () => Record<string, Logic>;
  clockPhase: () => Logic;
  timedSim: () => boolean;
  simRunning: () => boolean;
  setSimRunning: (on: boolean) => void;
  componentDisplayName: (component: YComponent) => string;
  pinSignalName: unknown;
  breakpoints: () => string[];
  prepareWaveSession: (key: string) => unknown;
  controller: unknown;
  updateErcDiagnostics: unknown;
  rememberPacked: (presentation: {
    waveTime: number;
    breakpoint: { previous: Record<string, string> };
  }) => void;
  rememberScalar: (
    session: unknown,
    presentation: { waveTime: number; breakpoint: { previous: Record<string, string> } },
  ) => void;
  setSimTimePs: (ps: number) => void;
  setWireFlow: (flow: Record<string, number>) => void;
  setSimValues: (values: Record<string, Logic>) => void;
  setPackedSimValues: (values: Record<string, PackedLogicValue>) => void;
  setNodeByCompPin: (map: Record<string, string>) => void;
  setSignalNames: (map: Record<string, string>) => void;
  setWaveHistory: (updater: (previous: WaveSample[]) => WaveSample[]) => void;
  setBreakArmed: (on: boolean) => void;
  setSimStats: (stats: SimStats | null) => void;
  onBreakpoint: () => void;
  pulseSpeaker: unknown;
  setSimNote: (note: string) => void;
  collapse: () => boolean;
  missionOpen: () => boolean;
  recordError: (id: string, code: string) => void;
  stuckState: () => StuckState;
  noteMissionCheckFail: (state: StuckState, missionId: string, signature: string) => StuckState;
  setStuckState: (next: StuckState) => void;
  setStuckOpen: (open: boolean) => void;
  throughput: () => ThroughputTrace;
  lastThroughputSnapshot?: () => ThroughputSnapshot | null;
  setThroughput: (next: ThroughputSnapshot | null) => void;
  commitThroughput: (next: ThroughputTrace) => void;
  /** Live factory diagnosis from the last executed run; null when unknown. Optional keeps ports narrow. */
  lastBottleneck?: () => ThroughputBottleneck | null;
  workloadSlice?: () => WorkloadSlice;
  demandLevel?: () => number;
  workloadTransactionTarget?: () => number;
  onPlayCampaignEvent?: (event: FirstHourCampaignEvent) => void;
  components: () => YComponent[];
  wireCount: () => number;
  // applyMissionSimulationFeedback
  bossPhase: () => "living" | "static";
  enterBossStaticFinale: () => void;
}>;

export interface StudioCompletionActions {
  recordFailTrace(result: StudioFailCheckResult, missionId: string): void;
  scopedMissionCheck(m: Mission): MissionCheck;
  ensureContractFrame(m: Mission): void;
  buildNetlist(): Netlist | null;
  completeMissionFoundry(m: Mission): void;
  runSimSync(): Promise<void>;
}

/**
 * Mission completion / contract frame / netlist / sim-sync actions (verbatim move).
 * clockTimer, lastEngine, waveT, prevBreakValues and throughputTrace stay app-owned
 * via closure ports, mirroring the studioSimClockActions split.
 */
export function createStudioCompletionActions(p: StudioCompletionPorts): StudioCompletionActions {
  let lastExecutedTransitions: readonly LiveTraceTransition[] = [];
  let lastExecutionRevision = -1;

  function captureExecution(execution: PresentedSimulationExecution): void {
    if (execution.kind !== "scalar") {
      lastExecutedTransitions = [];
      lastExecutionRevision = p.documentRevision();
      return;
    }
    // A settled run may legitimately emit no new edge (for example, the
    // learner probes the same input twice). Preserve the already measured
    // trace so an idle probe cannot erase valid demand evidence.
    if (!execution.result.transitions?.length) return;
    const transitions: LiveTraceTransition[] = execution.result.transitions.map((transition) => ({
      atPs: transition.timePs,
      node: transition.node,
      value: transition.value,
    }));
    const revision = p.documentRevision();
    lastExecutedTransitions =
      lastExecutionRevision === revision
        ? [...lastExecutedTransitions, ...transitions]
        : transitions;
    lastExecutionRevision = revision;
  }

  function recordFailTrace(result: StudioFailCheckResult, missionId: string) {
    if (result?.ok) {
      p.setLastFailTrace(null);
      return;
    }
    p.recordRetry(missionId);
    if (result?.failRow == null) return;
    const trace = {
      row: result.failRow,
      inn: { ...(result.failIn ?? {}) },
      outs: [...(result.failOutputs ?? [])],
      missionId,
    };
    p.setLastFailTrace(trace);
    try {
      sessionStorage.setItem(`cs:lastFail:${p.projectId}`, JSON.stringify(trace));
    } catch {
      /* ignore */
    }
  }

  function scopedMissionCheck(m: Mission) {
    const crossroads = runCrossroadsProbeCheck(m, {
      buildNetlist,
      executedTransitions: () =>
        lastExecutionRevision === p.documentRevision() ? lastExecutedTransitions : [],
    });
    if (crossroads) {
      saveCrossroadsState(p.projectId, crossroads.crossroads);
      p.setCrossroadsResult?.(crossroads.crossroads);
      return crossroads;
    }
    return applyScopedMissionCheck({
      bindingReady: !!p.binding(),
      mission: m,
      wantsFrame: m.scaffold === "living" || p.effectiveRequirePrediction(),
      ensureFrame: ensureContractFrame,
      scope: (missionId) =>
        scopeToContractFrame(
          missionId,
          listComponents(p.binding()!),
          listWires(p.binding()!),
          (c) => {
            const def = getComponentDef(c.typeId);
            return { w: def?.width ?? 40, h: def?.height ?? 40 };
          },
        ),
      check: (mission, components, wires) =>
        checkMission(mission, components, wires, p.circuitLibrary()),
      framedMessage: scopedFramedMessage,
      baseMessage: (result) => {
        const base = result.message
          ? missionCheckMessageCopy(result.message, p.locale()) ||
            t("coach.genericFail", p.locale())
          : "";
        // Bottleneck-on-fail coaching: one localized sentence naming the live
        // bottleneck when a check fails while a diagnosis exists. Diagnosis
        // only — never gates completion.
        const suffix =
          !result.ok && p.lastBottleneck?.()
            ? bottleneckCoachSuffix(p.lastBottleneck(), p.locale())
            : "";
        return base + suffix;
      },
      scopedFail: t("status.scopedContractFrame", p.locale()),
      clearSuffix: t("status.contractFrameClearSuffix", p.locale()),
      framedClear: coachToastCopy("Contract frame clear", p.locale()),
    });
  }

  function ensureContractFrame(m: Mission) {
    if (m.id === PLAY_FIRST_LIGHT_MISSION_ID || p.workloadSlice?.() === "display-foundry") return;
    const bound = p.binding();
    applyEnsureContractFrame({
      ready: !!bound && p.canMutate(),
      components: bound ? listComponents(bound) : [],
      contractType: CONTRACT_TYPE,
      mission: m,
      pad: 64,
      defaultSize: DEFAULT_FRAME_SIZE,
      origin: placeFrameOrigin(bound ? listComponents(bound) : [], DEFAULT_FRAME_SIZE, 64),
      findExisting: findExistingContract,
      plan: planContractFrame,
      move: (id, x, y) =>
        p.dispatchDocumentCommand({
          type: "component.move",
          id: id as ComponentId,
          position: { x, y },
        }),
      place: (x, y) =>
        p.dispatchDocumentCommand({
          type: "component.place",
          typeId: CONTRACT_TYPE,
          position: { x, y },
          options: makeContractFramePlaceOpts(m.id, m.title),
        }),
      announce: () => {
        p.setStatus(
          t("status.contractFrame", p.locale()).replace(
            "{title}",
            missionCopy(m.id, p.locale(), m).title || m.title,
          ),
        );
        p.refresh();
      },
    });
  }

  function buildNetlist(): Netlist | null {
    const binding = p.binding();
    if (!binding) return null;
    const comps = listComponents(binding);
    const library = p.circuitLibrary();
    const unsupported = unsupportedScalarComponent(comps, library);
    if (unsupported) {
      p.setStatus(t("status.simUnsupported", p.locale()).replace("{type}", unsupported));
      p.setSimulationDiagnostic({
        backend: "js",
        limitations: ["unsupported-component"],
        reason: unsupported,
      });
      return null;
    }
    const wires = listWires(binding);
    return buildScalarCircuitNetlist({
      circuitId: p.circuitId,
      components: comps,
      wires,
      circuitLibrary: library,
    });
  }

  /** One localized coach sentence naming the live bottleneck. Pure — unit-testable without a binding. */
  function bottleneckCoachSuffix(
    bottleneck: ThroughputBottleneck | null | undefined,
    locale: LocaleId,
  ): string {
    if (!bottleneck || bottleneck.reason === "none") return "";
    return (
      " " +
      t("coach.throughputBottleneck", locale)
        .replace("{node}", bottleneck.label)
        .replace("{reason}", t(`throughput.reason.${bottleneck.reason}` as const, locale))
    );
  }

  function completeMissionFoundry(m: Mission) {
    const hierarchyGate = hierarchyGateForClear(
      m.id,
      p.boardCostSnap(),
      p.foundryFloor(),
      p.locale(),
    );
    runMissionFoundryCompletion(m, {
      locale: p.locale(),
      projectId: p.projectId,
      hierarchyOk: hierarchyGate.ok,
      hierarchyMessage: hierarchyGate.message,
      cmosSatisfied: cmosInvInspectSatisfied({
        structureOk: true,
        forgeOpened: p.hasCmosForgeOpened(),
        implLevel: p.implLevel(),
      }),
      cmosToast: coachToastCopy(
        "Double-click the NOT gate → open CMOS depth (pMOS up, nMOS down)",
        p.locale(),
      ),
      completedBefore: p.completedMissions(),
      markComplete: markMissionComplete,
      persistCompleted: (ids) => {
        p.setCompletedMissions([...ids]);
        patchSession({ completedIds: [...ids] });
      },
      setStatus: p.setStatus,
      markOnboard: p.markStudioOnboardAfterClear,
      loadCampaign,
      catalogIds: MISSIONS.map((entry) => entry.id),
      takeaway: p.clearTakeaway(m),
      offerFold: p.shouldOfferFold(),
      stageToastVisible: !!p.stageToast(),
      saveCampaign,
      onCertificationComplete: markCertFinishedForDelay,
      bumpCampaign: () => p.setCampaignTick((n) => n + 1),
      syncResearch: (completed) =>
        p.setResearchProg(syncMissionsToResearch(p.researchProg(), [...completed])),
      syncUnlocks: (completed) =>
        p.setUnlockProg(syncMissionsToUnlocks(p.unlockProg(), [...completed])),
      setClearedToast: p.setClearedToast,
      nudgeDemand: p.maybeNudgeDemandAfterClear,
      completeMastery: (id) => p.setMasteryState(markCapsuleComplete(p.masteryState(), id)),
      applyOwnership: (id) =>
        p.setOwnershipState(
          applyCapsuleToOwnership(p.ownershipState(), id, {
            hadPrediction: getPredictionLocked(),
            staticOk: p.blueprintMode() || m.scaffold === "blueprint",
          }),
        ),
      grantAchievements: (id) => {
        for (const aid of achievementsForMission(id)) p.grantAchievement(aid);
      },
      boardBudget: p.boardBudget,
      playClearChime: (underBudget) => p.playClearChime({ underBudget }),
      underBudget: (mission, cost) => isUnderBudgetClear(mission.budget, cost),
      recordGhost: (mission, underBudget) =>
        recordStudioGhostClear({
          mission,
          locale: p.locale(),
          snap: p.boardCostSnap(),
          floor: p.foundryFloor() as FoundryFloorState,
          underBudget,
          patchFoundry: p.patchFoundry,
        }),
      applyBlocked: (gate) =>
        applyFoundryBlocked(gate, {
          checkedCircuit: getStudioSession().missionId === m.id ? getStudioSession().check : null,
          setStatus: p.setStatus,
          setMissionCheck: p.setMissionCheck,
          setMissionCheckGate,
          setFailKind: p.setFailKind,
          playFailPulse: p.playFailPulse,
          focusCmosForge: p.focusCmosForge,
          setInspectorTab: p.setInspectorTab,
          setRightPanelOpen: p.setRightPanelOpen,
        }),
      setGhostToast: p.setGhostToast,
      setStageToast: p.setStageToast,
      setStageToastUnlocks: (unlocks) => p.setStageToastUnlocks([...unlocks]),
      setStageToastNextId: p.setStageToastNextId,
      setLabHint: p.setLabHint,
      persistLabHint: (hint) => persistStudioLabHint(sessionStorage, p.projectId, hint),
      markStageDelay: markStageForPathDelay,
      setNextUnlockToast: p.setNextUnlockToast,
      setClearNextLabId: p.setClearNextLabId,
      schedule: (task, delayMs) => window.setTimeout(task, delayMs),
      celebrate: () => p.setCelebrate(true),
      stopCelebrate: () => p.setCelebrate(false),
      trackComplete: (id) => p.track({ type: "mission_complete", missionId: id }),
      completeStudy: p.completeStudy,
      onSuccess: (mission) => {
        if (mission.id !== "sf.blink") return;
        p.onPlayCampaignEvent?.("inversion-wired");
        if (isPredictionLocked(getPredictionLocked)) {
          p.onPlayCampaignEvent?.("prediction-made");
        }
      },
    });
  }

  async function runSimSync() {
    await runStudioSimSync({
      bindingReady: !!p.binding(),
      documentRevision: p.documentRevision,
      listComponents: p.listComponents,
      listWires: p.listWires,
      listJunctions: p.listJunctions,
      circuitLibrary: p.circuitLibrary(),
      buildNetlist,
      packedInputValueFor: p.packedInputValueFor,
      inputDrives: p.inputDrives(),
      clockPhase: p.clockPhase(),
      timedSim: p.timedSim,
      componentDisplayName: p.componentDisplayName,
      pinSignalName: p.pinSignalName,
      breakpoints: p.breakpoints,
      prepareWaveSession: p.prepareWaveSession,
      controller: p.controller,
      updateErcDiagnostics: p.updateErcDiagnostics,
      locale: p.locale(),
      setStatus: p.setStatus,
      setSimRunning: p.setSimRunning,
      recordError: p.recordError,
      activeMissionId: () => p.activeMission()?.id,
      rememberPacked: p.rememberPacked,
      rememberScalar: p.rememberScalar,
      presentation: {
        setSimulationDiagnostic: p.setSimulationDiagnostic,
        setSimTimePs: p.setSimTimePs,
        setWireFlow: p.setWireFlow,
        setSimValues: p.setSimValues,
        setPackedSimValues: p.setPackedSimValues,
        setNodeByCompPin: p.setNodeByCompPin,
        setSignalNames: p.setSignalNames,
        appendWaveSample: (sample: WaveSample) =>
          p.setWaveHistory((previous) => appendWaveSample(previous, sample)),
        setBreakArmed: p.setBreakArmed,
        setSimStats: p.setSimStats,
        setSimRunning: p.setSimRunning,
        setStatus: p.setStatus,
        onBreakpoint: p.onBreakpoint,
        refresh: p.refresh,
      },
      pulseSpeaker: p.pulseSpeaker,
      track: p.track,
      setSimNote: p.setSimNote,
      collapse: p.collapse(),
      onOscillation: () => {
        const mission = p.activeMission();
        studioOscillationStuck(
          mission?.id,
          (id, code) => p.recordError(id, code),
          (signature) => {
            if (!mission) return { count: 0 };
            const next = p.noteMissionCheckFail(p.stuckState(), mission.id, signature);
            p.setStuckState(next);
            return { count: next.fails };
          },
          () => p.setStuckOpen(true),
        );
      },
      onMissionFeedback: () => {
        if (!p.missionOpen()) return;
        queueMicrotask(() => applyMissionSimulationFeedbackFromStudio());
      },
      onExecution: captureExecution,
      refresh: p.refresh,
      throughput: p.throughput(),
      previousSnapshot: p.lastThroughputSnapshot?.() ?? null,
      setThroughput: p.setThroughput,
      commitThroughput: (next) => p.commitThroughput(next as ThroughputTrace),
      gateCount: p.components().length,
      wireCount: p.wireCount(),
      liveBottleneck: { netlist: buildNetlist(), packedFlat: null },
      ...(p.workloadSlice ? { workloadSlice: p.workloadSlice() } : {}),
      ...(p.workloadTransactionTarget
        ? { workloadTransactionTarget: p.workloadTransactionTarget() }
        : {}),
      onWorkloadTransactions: (metrics) => {
        const explicitRun = consumeFirstHourUserWorkloadRun(p.projectId);
        const causalIds = new Set(
          metrics.acceptedTransactions
            .map((transaction) =>
              typeof transaction.causalId === "string" ? transaction.causalId.trim() : "",
            )
            .filter((causalId) => causalId.length > 0),
        );
        if (explicitRun && causalIds.size > 0) {
          p.onPlayCampaignEvent?.("workload-run");
        }
        const target = p.workloadTransactionTarget?.() ?? 1;
        const pressureObservation = displayPressureObservationEventFromMetrics(
          metrics,
          target,
          p.demandLevel?.() ?? 0,
        );
        if (explicitRun && pressureObservation) {
          p.onPlayCampaignEvent?.(pressureObservation);
        }
        if (
          explicitRun &&
          (p.demandLevel?.() ?? 0) > 0 &&
          causalIds.size >= target &&
          metrics.backpressured === 0
        ) {
          p.onPlayCampaignEvent?.("display-pressure");
        }
      },
    });
  }

  function applyMissionSimulationFeedbackFromStudio() {
    applyMissionSimulationFeedback({
      bindingReady: !!p.binding(),
      missionOpen: p.missionOpen(),
      celebrationActive: p.celebrate(),
      mission: p.activeMission(),
      requiresPrediction: p.effectiveRequirePrediction(),
      predictionLocked: isPredictionLocked(getPredictionLocked),
      check: scopedMissionCheck,
      completedIds: p.completedMissions(),
      bossPhase: p.bossPhase(),
      coreLabSumPassed: coreLabPassed("sum3"),
      clearCheck: () => {
        p.setMissionCheck(null);
        setMissionCheckGate(null);
      },
      applyCheck: (mission, result) => {
        p.setMissionCheck(result);
        recordFailTrace(result, mission.id);
        setMissionCheckGate(result);
        p.setCheckEpoch((n) => n + 1);
        patchSession({ check: result });
      },
      onBossLiving: () => {
        p.enterBossStaticFinale();
        p.setStatus(t("status.livingHalfCleared", p.locale()));
      },
      onBossStatic: () => {
        p.setStatus(t("status.staticFinaleQuest", p.locale()));
        p.setInspectorTab("mission");
        p.setRightPanelOpen(true);
      },
      onCoreLabSum: () => p.setStatus(t("status.runCoreLabSum", p.locale())),
      completeMission: completeMissionFoundry,
    });
  }

  return {
    recordFailTrace,
    scopedMissionCheck,
    ensureContractFrame,
    buildNetlist,
    completeMissionFoundry,
    runSimSync,
  };
}
