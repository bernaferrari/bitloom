import { createStudioBoardOverlayOwner } from "./studioBoardOverlayOwner";
import {
  batch,
  createEffect,
  createMemo,
  createSignal,
  onCleanup,
  onMount,
  untrack,
} from "solid-js";
import { type StudioCircuitDiff } from "./VersionHistoryPanel";
import { peerScreenCss } from "./studioBoardChromeOwner";
import { packedInputValueFor } from "./inspectorPropertiesModel";
import { toLibComp, toYComponents, toYWires, type LibComp } from "./studioCircuitAdapters";

import { runStudioAgentBuilder } from "./studioAgentBuilder";
import { acceptStudioProposal, rejectStudioProposal } from "./studioProposalActions";
import { buildPaletteGroups } from "./studioPaletteGroups";
import { applyFitCircuitToView, fitFallbackCamera } from "./studioFitCircuit";
import {
  createDemandNudgeAction,
  createStudioMissionFlowActions,
  createStudioMissionUiActions,
} from "./studioMissionFlowActions";
import { createStudioCampaignHelpers } from "./studioCampaignHelpers";
import {
  applyStudioFinishWire,
  buildWireAddCommand,
  connectionVerdictCopy as finishConnectionVerdictCopy,
  postWireFailStatus,
} from "./studioFinishWire";
import { goStudioFoundryFloorNav } from "./studioFoundryFloorNav";
import {
  applyFoundryBlocked,
  hierarchyGateForClear,
  markStudioOnboardAfterClear,
  persistStudioLabHint,
  recordStudioGhostClear,
} from "./studioCompleteMission";
import { planPrimaryNext } from "./studioPrimaryNext";
import { runStudioSimSync, studioOscillationStuck } from "./studioSimSync";
import { flatWirePoints } from "./studioSelectionEdit";
import { pinConnectedToWire } from "./studioSelectionText";
import {
  livingBoardGateCount,
  livingBoardSealedChips,
  livingEmittersFromComponents,
  packedValuesAsStrings,
  showFullRailChromeDecision,
} from "./studioLivingBoard";
import {
  applyFocusDataset,
  applyJobTitleDataset,
  applySimLiveDataset,
} from "./studioDocumentDatasets";
import {
  circuitToStarlarkSource as studioCircuitToStarlark,
  orthogonalizePoints,
} from "./studioOrthogonalize";
import { cameraStatusPlan, marqueeStatusPlan, pointerDownMessagePlan } from "./studioKeyboardEdit";
import { installStudioWindowListeners, resolveCanvasDblClick } from "./studioWindowKeys";
import {
  clockNextPhase,
  isPackedBusInput,
  scaffoldSimDecision,
  speakerRiseFromValues,
} from "./studioSimRun";
import { missionUiSessionPatch, postWireActionStatus } from "./studioMissionUi";
import { formatPredMismatchStatusLine } from "./studioInspectHost";
import { applyPlaceMinispecExample, installStudioDebugHooks } from "./studioHostLeftovers";
import {
  applyExportStarlark,
  applyRunStarlarkSource,
  applyExportBlif,
  applyExportSvg,
} from "./studioExportPlaceHost";
import {
  applyPlaceElaboratedNet,
  applyPlaceCodeToCircuit,
  applyPlaceAluBitNest,
  applyPlacePocketModule,
  applyPlaceCircuitOps,
  applyPlaceFsmExample,
  applyExportFsmBluespec,
  applyExportNetlistBluespec,
  applyPlaceCpuFactory,
  applyDoResearch,
} from "./studioPlaceHost";
import {
  applyExportPng,
  applyCopyRemixJson,
  applyDesktopSaveCircuit,
  applyDesktopOpenCircuit,
} from "./studioExportMedia";
import {
  pulseSpeakerFromValues as pulseSpeakerAudio,
  playFailPulse as playFailPulseAudio,
  playClearChime as playClearChimeAudio,
} from "./studioSpeakerAudio";
import { createWaveSession } from "./studioWaveSession";
import {
  completedCountChromeFrom,
  labDockOpenChromeFrom,
  seqCoachSnapFrom,
  wallMeterFrom,
} from "./studioFoundryHud";
import { createDocumentRefreshScheduler, createUndoReset } from "./studioDocumentRuntime";
import { createStudioFoundryWidthActions } from "./studioFoundryWidthActions";
import { createStudioSimClockActions } from "./studioSimClockActions";
import { createStudioExportMediaActions } from "./studioCircuitOpsActions";
import { createStudioInspectActions } from "./studioInspectActions";
import { createStudioCompletionActions } from "./studioCompletionActions";
import { createStudioBlueprintModuleActions } from "./studioBlueprintModuleActions";
import { createStudioWorkspacePersistActions } from "./studioWorkspacePersistActions";
import { createStudioWireFinishAction } from "./studioWireFinishHost";
import { createStudioCanvasNavActions } from "./studioCanvasNavActions";
import { createStudioExportWrappers } from "./studioExportWrappers";
import {
  studioImportExportPorts,
  studioLeftoverPorts,
  studioMissionCheckPorts,
  studioOnMountEnv,
  studioPointerDownPorts,
  studioRefreshPorts,
  studioSelectionPorts,
} from "./studioAppSession";
import {
  applyEnsureContractFrame,
  applyScopedMissionCheck,
  findExistingContract,
  layerIdForComponent,
  planContractFrame,
  scopedFramedMessage,
} from "./studioContractFrame";
import { runMissionFoundryCompletion } from "./features/missionFoundryCompletion";
import {
  buildBuildRescueModel,
  buildCollapseFailureModel,
  buildMissionClearedModel,
  buildWireBridgeModel,
  type MissionClearedState,
} from "./boardOverlayModels";
import { createStudioKeyboardOwner } from "./studioKeyboardOwner";
import { runStudioOnMount } from "./studioOnMountBootstrap";
import { CircuitStudioView } from "./CircuitStudioView";
import { applyStudioKeyboardWire } from "./studioKeyboardWire";
import {
  studioHitComponents,
  studioHitTest,
  studioHitTestAll,
  studioHitTestJunction,
  studioHitTestWire,
  studioSelectionPinOwners,
} from "./studioHitSelection";

import { clampDesignRailTab, type DesignRailTab } from "./designRailModel";
import { toProjectCircuit } from "./workspace/projectSnapshot";
import { selectionBoundsOf } from "./selection/geometry";

import { type SelectionClipboard } from "./selection/clipboard";
import { nearestPinAtPoint, screenPixelsToWorldDistance } from "./selection/hitTesting";

import { createCameraEffects } from "./workspace/effects";
import {
  beginMarqueeGesture,
  beginJunctionGesture,
  beginMoveGesture,
  beginWireSegmentGesture,
  type PointerGesture,
} from "./gestures/state";
import {
  rerouteOrthogonalSegment,
  validateConnection,
  wireSegmentHandles,
  type ConnectionVerdict,
} from "./wiring/connection";
import {
  dispatchEditorCommand,
  dispatchUndoableEditorCommand,
  type AddWireCommand,
  type BatchEditorCommand,
  type EditorCommand,
  type EditorCommandPorts,
  type PlaceComponentCommand,
} from "./document/commands";
import { createCollabCommandPorts } from "./document/collabCommandPorts";
import {
  componentGeometry as resolveComponentGeometry,
  componentSize as resolveComponentSize,
  componentWorldPins,
} from "./document/componentGeometry";
import { calculateBoardBudget } from "./workspace/boardBudget";
import {
  createStudioRefreshController,
  type StudioRefreshProfile,
} from "./workspace/studioRefresh";
import { type PlaceGestureState } from "./workspace/placePointer";
import { createPointerDownController } from "./workspace/pointerDownController";
import { scrollSupportFaq } from "./workspace/studioEventActions";
import { loadCircuitLibrary } from "./workspace/circuitLibrary";
import {
  applyMissionSimulationFeedback,
  isPredictionLocked,
} from "./simulation/missionFeedbackApply";
import { executeStudioMissionCheck, exposeStudioMissionCheck } from "./simulation/runMissionCheck";

import { appendWaveSample, type SimStats, type WaveSample } from "./simulation/session";
import { applyStarterSeed as applyStarterSeedImpl, resetStarterSeedGuard } from "./starterSeeds";
import {
  bringForward,
  bringToFront,
  captureVersion,
  createCircuitDoc,
  createUndoStack,
  diffCircuits,
  diffProposalDraft,
  ensureDefaultLayers,
  getActiveLayerId,
  listComponents,
  listJunctions,
  listPeers,
  listRemoteCursors,
  listWires,
  loadDocFromIdb,
  type LocalAwareness,
  rebindCircuitDoc,
  restoreSnapshot,
  sendBackward,
  sendToBack,
  setActiveLayerId,
  snapshotCircuit,
  ungroup,
  applyVersionUpdate,
  type CircuitBinding,
  type CircuitLayer,
  type NamedVersion,
  type UndoStack,
  type YComponent,
  type YGroup,
  type YJunction,
  type YThread,
  type YWire,
} from "@signal-foundry/collab";
import type { EditorDocumentSession } from "./document/session";
import {
  getComponentDef,
  getVariant,
  isInstrumentType,
  listPalette,
  listPaletteAll,
} from "@signal-foundry/components";
import {
  type Guide,
  CanvasRenderer,
  createCamera,
  formatZoom,
  lerpCamera,
  screenToWorld,
  snapToGrid,
  worldToScreen,
} from "@signal-foundry/renderer";
import {
  type CircuitId,
  type ComponentId,
  type PackedLogicValue,
  type Point,
  type WireId,
  type JunctionId,
} from "@signal-foundry/core";
// Point may be re-exported via renderer types
import {
  netlistFromCircuit,
  defaultCodeBlockSource,
  layoutCodeBlock,
  parseCodeBlock,
  type Logic,
  type Netlist,
  type NodeExplanation,
} from "@signal-foundry/simulator-js";
import { type SimulationDiagnostic, type SimulationSession } from "./simulation/SimulationSession";
import { StudioSimulationController } from "./simulation/controller";
import type { SimulationErcInput } from "./simulation/pipeline";
import { type StudioRuntime } from "./workspace/studioRuntime";

import {
  applyStudioInputDriveToggle,
  freezeStudioSim,
  seedStudioFirstLight,
  toggleStudioClock,
} from "./studioSimControl";
import { createStudioSelectionActions } from "./studioSelectionActions";
import { createStudioLeftoverSelectionActions } from "./studioLeftoverSelectionActions";
import { createStudioVersionActions } from "./studioVersionActions";
import { createStudioImportExportActions } from "./studioImportExportActions";
import { debugBoardSnapshot } from "./studioDebugBoard";
import { analyzeErc, type ErcIssue } from "./diagnostics/erc";
import { createErcDiagnosticsHost } from "./studioErcDiagnosticsHost";
import { createStudioPointerMoveAction } from "./studioPointerMoveHost";
import { applyStudioPointerUp } from "./studioPointerUpHost";
import { applyStudioFoldModule, applyStudioCoachAction } from "./studioFoldCoachActions";
import {
  missionById,
  checkMission,
  markMissionComplete,
  loadMissionProgress,
  saveMissionProgress,
  MISSIONS,
  type Mission,
  type MissionCheck,
} from "../lib/missions";
import { createStudyEventRecorder } from "../lib/telemetry";
import { getDesktopBridge } from "../lib/desktop";
import { missionCheckMessageCopy } from "../lib/missionCheckCopy";
import { addCircuitToProject, loadProject, saveProject } from "../lib/projectStore";
import { explainSummaryCopy } from "../lib/explainSummaryCopy";
import { coachToastCopy } from "../lib/coachToastCopy";
import { syllabusSummary } from "../lib/syllabusHours";
import { markCertFinishedForDelay, markStageForPathDelay } from "../lib/delayedRetrieval";
import { loadOnboard, markOnboardStep, type OnboardState } from "../lib/onboardingChecklist";
import { CURRICULUM_STAGES, capsuleTitle, firstLabPathStep } from "../lib/curriculumStages";
import {
  loadCampaign,
  saveCampaign,
  certificationComplete,
  needsPathChoice,
} from "../lib/campaignPaths";
import {
  applyCapsuleToOwnership,
  advanceModule,
  loadOwnership,
  type OwnershipState,
  ownershipFrontier,
} from "../lib/ownership";
import {
  loadMastery,
  markCapsuleComplete,
  readinessPercent,
  setPrediction,
  type MasteryState,
} from "../lib/mastery";
import { elaborateMinispec, estimateAreaDelay } from "../lib/minispec";
import {
  defaultLevelForType,
  elaborateExpr,
  type ImplementationLevel,
} from "../lib/implementationDepth";
import { placementFromNetwork, placementFromVectorNetwork } from "../lib/elaboratePlace";
import type { StudioCollaborationState } from "./CollaborationPanel";
import type { StudioCollaborationController } from "./collaboration/studioCollaborationController";

import { track } from "../lib/analytics";
import {
  buildBlueprintPlacement,
  type Blueprint,
  listBlueprints,
  saveBlueprint,
  createBlueprintFromSelection,
} from "../lib/blueprints";
import {
  scopeToContractFrame,
  makeContractFramePlaceOpts,
  placeFrameOrigin,
  CONTRACT_TYPE,
  DEFAULT_FRAME_SIZE,
} from "../lib/contractFrame";
import { loadModuleStack, pushModuleParent } from "../lib/modulePath";
import { assistForScaffold, assistForPathDifficulty } from "../lib/scaffoldAssist";

type CircuitLibEntry = { components: LibComp[]; wires: Array<{ id: string; points: number[] }> };
type ProbeRow = { node: string; name: string; val: string };
type EditorTool = string;

import {
  achievementById,
  achievementsForMission,
  loadAchievements,
  unlockAchievement,
  type AchievementId,
  type AchievementState,
} from "../lib/achievements";
import { achievementCopy } from "../lib/achievementCopy";
import { flushPlaySession, loadPlaytime, startPlaySession } from "../lib/playtime";
import { t, configuredLocale, type LocaleId } from "../lib/i18n";
import { missionCopy, scaffoldHintCopy } from "../lib/missionCopy";
import { componentCopy } from "../lib/componentCopy";
import { componentSimulationCapability } from "@signal-foundry/components";
import { downloadLocalBackup } from "../lib/localBackup";
import { defaultDeckMode, applyDeckMode } from "../lib/deckDetect";
import { defaultMuteSimSound } from "../lib/muteDefault";
import { applyUiScale, readUiScale } from "../lib/uiScale";
import { applyReduceMotion, readReduceMotion } from "../lib/reduceMotion";
import { playClearFanfare, isUnderBudgetClear, type FanfareKind } from "../lib/clearFanfare";
import { defaultPerfMode } from "../lib/perfDefault";
import { pulseHaptic } from "../lib/haptics";
import {
  queueSteamUnlock,
  emptyStuck,
  noteMissionCheckFail,
  stuckThreshold,
  type StuckState,
} from "../lib/steamBridge";
import {
  canAwardMissionClear,
  cmosInvInspectSatisfied,
  hasPrimaryAssembleCoach,
  recommendedPlaceType,
  wireMagnetPx,
} from "../lib/firstHour";
import { scoreCpi } from "../lib/cpiModel";
import { subscribeCoreLab, coreLabPassed } from "../lib/coreLabGate";
import { patchSession, markCmosForgeOpened, hasCmosForgeOpened } from "../lib/studioSession";

import {
  setPredLocked,
  setPredDraft,
  resetPredGate,
  getPredictionLocked,
  getPredictionDraft,
  setMissionCheckGate,
  setActiveMissionId,
  subscribePredGate,
} from "../lib/predGate";
import { CLEAR_AUTO_ADVANCE_MS, shouldAutoAdvanceClear } from "../lib/clearAdvance";
import { missionTrackOf, missionWantsSeqLabels, missionWantsPinValues } from "../lib/missionTrack";
import {
  analyzeEdgeTiming,
  countSubcircuits,
  formatEdgeWaveStrip,
  isFoundryFloorCircuit,
  jobTitleForMission,
  loadFoundryFloor,
  saveFoundryFloor,
  scoreFactory,
  type CostSnap,
  type EdgeWaveSample,
  type FoundryFloorState,
  type HierarchyGateResult,
} from "../lib/foundryFloor";
import { localizeWallMeter } from "../lib/wallMeterCopy";
import { localizeFactoryScore } from "../lib/factoryScoreCopy";
import { localizeTimingCoach } from "../lib/timingCoachCopy";
import { loadFocusPref, shouldFocusChrome, type FocusPref } from "../lib/focusMode";

import type { ProjectDocument } from "@signal-foundry/project-model";
import {
  bindComponentNets,
  componentToCode,
  evaluateStarlarkSource,
  netlistToBlif,
  type ComponentCodeLang,
  type ComponentHdlInput,
} from "@signal-foundry/hdl";
import {
  loadResearchProgress,
  syncMissionsToResearch,
  type ResearchProgress,
} from "../lib/researchTreeMulti";
import { loadIsaFamily, type IsaFamilyId } from "../lib/isaLab";
import { type ThroughputSnapshot } from "../lib/throughput";
import { demandProfile, type DemandLevel } from "../lib/demandDial";
import { sampleLivingDevice, type LivingEmitter } from "../lib/livingDevice";
import { livingDeviceGuide, type LivingGuideKind } from "../lib/livingDeviceGuide";
import type { VizLens, RepresentationMode, SimMode } from "../lib/productLenses";
import {
  UNLOCKS,
  loadUnlocks,
  crystallize,
  unlockDef,
  syncMissionsToUnlocks,
  type UnlockProgress,
} from "../lib/unlocks";
import type { ImportReport } from "@signal-foundry/logisim-compat";
import { AgentRuntime } from "@signal-foundry/agent-runtime";
import { componentDisplayName, humanizeExplainText, humanizeNode, pinSignalName } from "./labels";
import { researchNodeCopy, unlockCopy } from "../lib/researchCopy";
import type { WorkspaceHydrationState } from "./WorkspaceStateBar";
import { resolveWorkspaceLaunch } from "./workspace/workspaceLaunch";
import { firstLightSeedCommand } from "./workspace/starterCircuit";

import { generatedPlacementCommand } from "./workspace/generatedPlacement";
import { clearCircuitCommand } from "./workspace/clearCircuit";
import { createMissionHostActions } from "./workspace/missionHostActions";

const GRID = 10;
const MAGNET = 26;

export type CircuitStudioProps = {
  project: ProjectDocument;
  circuitId: string;
  circuitName: string;
  onSelectCircuit: (id: string) => void;
  focusOnMount?: boolean;
};

export function CircuitStudio(props: CircuitStudioProps) {
  // Eager dev/QA hooks — onMount can lag behind first Test structure click in HMR
  try {
    const w = window as unknown as {
      __csPing?: string;
      __csRunMissionCheck?: () => unknown;
      __csDebugBoard?: () => unknown;
    };
    w.__csPing = "studio-alive";
  } catch {
    /* ignore */
  }
  const [projectLive, setProjectLive] = createSignal(props.project);
  const [moduleStack, setModuleStack] = createSignal<string[]>(loadModuleStack(props.project.id));
  /** Armed Foundry inventory module for C-SUBCIRCUIT place (stamp by hand). */
  const [armedFoundryMod, setArmedFoundryMod] = createSignal<{
    id: string;
    ref: string;
    name: string;
  } | null>(null);
  createEffect(() => setProjectLive(props.project));
  const [circuitLibrary, setCircuitLibrary] = createSignal<Record<string, CircuitLibEntry>>({});
  const [waveHistory, setWaveHistory] = createSignal<WaveSample[]>([]);
  let waveT = 0;
  const [simulationDiagnostic, setSimulationDiagnostic] = createSignal<SimulationDiagnostic>({
    backend: "js",
    limitations: [],
    reason: "wasm-initializing",
  });
  const [breakpoints, setBreakpoints] = createSignal<string[]>([]);
  const [breakArmed, setBreakArmed] = createSignal(false);
  let prevBreakValues: Record<string, string> = {};
  let buttonHeldId: string | null = null;

  let canvasEl: HTMLCanvasElement | undefined;
  const setCanvasEl = (element: HTMLCanvasElement | undefined) => {
    canvasEl = element;
  };
  const setPrevBreakValues = (next: Record<string, string>) => {
    prevBreakValues = next;
  };
  const setWaveT = (next: number) => {
    waveT = next;
  };

  let renderer: CanvasRenderer | undefined;
  let disposeCanvasLifecycle: (() => void) | undefined;
  let hoverRaf = 0;
  let binding: CircuitBinding | undefined;
  let documentSession: EditorDocumentSession | undefined;
  let awareness: LocalAwareness | undefined;
  let undo: UndoStack | undefined;
  let collaborationController: StudioCollaborationController | undefined;
  let studioRuntime: StudioRuntime | undefined;
  let studioRefreshController: ReturnType<typeof createStudioRefreshController> | undefined;
  let clockTimer: ReturnType<typeof setInterval> | undefined;
  const placeGestureState: PlaceGestureState = {
    lastAt: 0,
    lockedUntilUp: false,
  };
  let documentRevisionValue = 0;
  let gestureCaptureTimeout: number | null = null;
  let documentRefreshRaf = 0;
  let lastRefreshedDocumentRevision = -1;
  const [placeGestureReady, setPlaceGestureReady] = createSignal(true);
  const [documentRevision, setDocumentRevision] = createSignal(0);
  const [persistedRevision, setPersistedRevision] = createSignal(0);
  const [hydrationState, setHydrationState] = createSignal<WorkspaceHydrationState>("loading");
  const [persistenceError, setPersistenceError] = createSignal<string | null>(null);
  const [retryingPersistence, setRetryingPersistence] = createSignal(false);
  const [collaborationState, setCollaborationState] = createSignal<StudioCollaborationState>({
    mode: "local",
    roomId: null,
    role: null,
    peerCount: 0,
    peers: [],
    identityKind: null,
    displayName: null,
    reason: null,
  });

  const documentRefresh = createDocumentRefreshScheduler(() => refresh());
  const scheduleDocumentRefresh = () => documentRefresh.schedule();
  const undoReset = createUndoReset((next) => createUndoStack(next as CircuitBinding));
  function resetUndoForActiveBinding() {
    undoReset.reset(binding);
    undo = undoReset.undo as UndoStack | undefined;
    refreshUndoFlags();
  }

  const localCollaborationRoom = `circuit:${props.circuitId}`;
  const collaborationStorageKey = `cs.collaboration.${props.project.id}.${props.circuitId}`;
  const collaborationCredentialKey = `${collaborationStorageKey}.identity`;

  function updatePeerPresence() {
    if (!awareness) return;
    setPeers(
      listRemoteCursors(awareness).map((peer) => ({
        ...peer,
        tool: null,
        selection: [],
      })),
    );
  }

  createEffect(() => {
    if (!props.focusOnMount || hydrationState() === "loading") return;
    queueMicrotask(() => canvasEl?.focus({ preventScroll: true }));
  });

  function editorCommandPorts(): EditorCommandPorts | null {
    if (!binding) return null;
    return createCollabCommandPorts(binding);
  }

  function dispatchDocumentCommand(command: PlaceComponentCommand): ComponentId | null;
  function dispatchDocumentCommand(command: AddWireCommand): WireId | null;
  function dispatchDocumentCommand(command: BatchEditorCommand): void;
  function dispatchDocumentCommand(
    command: Exclude<EditorCommand, PlaceComponentCommand | AddWireCommand>,
  ): void;
  function dispatchDocumentCommand(
    command: EditorCommand,
  ): ComponentId | WireId | import("@signal-foundry/core").JunctionId | null | void {
    if (hydrationState() === "loading" || !collaborationController?.canMutate()) return null;
    const ports = editorCommandPorts();
    if (!ports) return null;
    return dispatchUndoableEditorCommand(
      command,
      ports,
      undo?.undoManager ?? { stopCapturing() {} },
    );
  }

  function dispatchGestureDocumentCommand(command: EditorCommand): void {
    const ports = editorCommandPorts();
    if (ports) dispatchEditorCommand(command, ports);
  }

  function beginGestureUndoCapture() {
    if (!undo || gestureCaptureTimeout !== null) return;
    undo.undoManager.stopCapturing();
    gestureCaptureTimeout = undo.undoManager.captureTimeout;
    undo.undoManager.captureTimeout = Number.MAX_SAFE_INTEGER;
  }

  function endGestureUndoCapture() {
    if (!undo || gestureCaptureTimeout === null) return;
    undo.undoManager.stopCapturing();
    undo.undoManager.captureTimeout = gestureCaptureTimeout;
    gestureCaptureTimeout = null;
  }

  function openSettingsSupport(topic = "softlock") {
    setSettingsSupportOpen(true);
    setSettingsOpen(true);
    setStatus(t("status.openSupportFaq", localeId()));
    queueMicrotask(() => {
      document
        .querySelector<HTMLElement>("[data-settings-support]")
        ?.scrollIntoView({ block: "nearest" });
      document
        .querySelector<HTMLElement>(`[data-support-faq="${topic}"]`)
        ?.scrollIntoView({ block: "nearest" });
    });
  }

  const [tool, setTool] = createSignal<EditorTool>("select");
  const [placeType, setPlaceType] = createSignal("C-AND");
  const [lastPlaceType, setLastPlaceType] = createSignal("C-AND");
  function choosePlaceType(typeId: string) {
    setRecentTypeIds((prev) => {
      const next = [typeId, ...prev.filter((id) => id !== typeId)].slice(0, 12);
      try {
        localStorage.setItem("cs.recentParts", JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
    setPlaceType(typeId);
    setLastPlaceType(typeId);
    setTool("place");
    setCommentMode(false);
    setBlueprintStamp(null);
    setStatus(
      t("status.place", localeId()).replace(
        "{name}",
        componentCopy(typeId, localeId(), { name: typeId.replace(/^C-/, "") }).name ||
          typeId.replace(/^C-/, ""),
      ),
    );
  }
  const [selectedIds, setSelectedIds] = createSignal<string[]>([]);
  const [selectedWireIds, setSelectedWireIds] = createSignal<string[]>([]);
  const [hoverId, setHoverId] = createSignal<string | null>(null);
  const [components, setComponents] = createSignal<YComponent[]>([]);
  const [componentCount, setComponentCount] = createSignal(0);
  const [wires, setWires] = createSignal<YWire[]>([]);
  const [junctions, setJunctions] = createSignal<YJunction[]>([]);
  const readWires = wires;
  const [wireCount, setWireCount] = createSignal(0);
  const [cursorWorld, setCursorWorld] = createSignal<Point>({ x: 0, y: 0 });
  const [lastPointerWorld, setLastPointerWorld] = createSignal<Point | null>(null);
  const [wireDraft, setWireDraft] = createSignal<Point[] | null>(null);
  const [wireActive, setWireActive] = createSignal(false);
  const [wireFlash, setWireFlash] = createSignal<Point[] | null>(null);
  let wireFlashTimer = 0;
  /** Wire gesture — plain fields (not signals) so pointerdown is re-entrant safe */
  let wireGesture = 0;
  let wireOrigin: {
    x: number;
    y: number;
    compId: string;
    pinId: string;
    dir: "in" | "out" | "inout";
    width: number;
  } | null = null;
  const [wirePreviewPts, setWirePreviewPts] = createSignal<Point[] | null>(null);
  const [wireConnectionPreview, setWireConnectionPreview] = createSignal<ConnectionVerdict | null>(
    null,
  );
  const [wireHintPosition, setWireHintPosition] = createSignal<Point | null>(null);
  const [wireNameEditor, setWireNameEditor] = createSignal<{
    wireId: string;
    initialName: string;
    returnFocus: HTMLElement | null;
  } | null>(null);
  const [magnet, setMagnet] = createSignal<Point | null>(null);
  const [status, setStatus] = createSignal(t("status.ready", configuredLocale()));
  const [simValues, setSimValues] = createSignal<Record<string, Logic>>({});
  const [packedSimValues, setPackedSimValues] = createSignal<Record<string, PackedLogicValue>>({});
  const [nodeByCompPin, setNodeByCompPin] = createSignal<Record<string, string>>({});
  const [signalNames, setSignalNames] = createSignal<Record<string, string>>({});
  const [simRunning, setSimRunning] = createSignal(false);
  const [inputDrives, setInputDrives] = createSignal<Record<string, Logic>>({});
  const [clockPhase, setClockPhase] = createSignal<Logic>("0");
  const [clockOn, setClockOn] = createSignal(false);
  const [simNote, setSimNote] = createSignal(t("status.simIdle", configuredLocale()));
  const [ercIssues, setErcIssues] = createSignal<ErcIssue[]>([]);
  const ercDiagnosticsHost = createErcDiagnosticsHost({
    documentRevision,
    setErcIssues,
  });
  onCleanup(() => {
    ercDiagnosticsHost.dispose();
  });
  const [peers, setPeers] = createSignal<
    {
      clientID: number;
      name: string;
      color: string;
      x: number;
      y: number;
      tool: string | null;
      selection: string[];
    }[]
  >([]);
  const [canUndo, setCanUndo] = createSignal(false);
  const [canRedo, setCanRedo] = createSignal(false);
  const [drag, setDrag] = createSignal<PointerGesture | null>(null);
  const [selectionMenu, setSelectionMenu] = createSignal<{ x: number; y: number } | null>(null);
  const [spaceDown, setSpaceDown] = createSignal(false);
  const [vhdlOpen, setVhdlOpen] = createSignal(false);
  const [vhdlText, setVhdlText] = createSignal("");
  const [importOpen, setImportOpen] = createSignal(false);
  const [importReport, setImportReport] = createSignal<ImportReport | null>(null);
  const [agentOpen, setAgentOpen] = createSignal(false);
  const [online, setOnline] = createSignal(
    typeof navigator === "undefined" ? true : navigator.onLine,
  );
  const [role, setRole] = createSignal<"owner" | "editor" | "viewer">(
    (typeof localStorage !== "undefined" &&
      (localStorage.getItem("cs.role") as "owner" | "editor" | "viewer")) ||
      "owner",
  );
  const [proposalDraft, setProposalDraft] = createSignal<{
    components: { id: string; typeId: string; x: number; y: number; label?: string }[];
    wires: { points: number[] }[];
    /** live AgentRuntime proposal doc for acceptInto */
    agent?: AgentRuntime;
  } | null>(null);
  const [selectedGhostIds, setSelectedGhostIds] = createSignal<string[]>([]);
  const [proposalStatus, setProposalStatus] = createSignal<
    "idle" | "draft" | "accepted" | "rejected"
  >("idle");
  const [proposalDiff, setProposalDiff] = createSignal<StudioCircuitDiff | null>(null);
  const [versionDiff, setVersionDiff] = createSignal<StudioCircuitDiff | null>(null);
  const [compareVersionId, setCompareVersionId] = createSignal<string | null>(null);
  const [selectionClipboard, setSelectionClipboard] = createSignal<SelectionClipboard | null>(null);
  const [agentLog, setAgentLog] = createSignal<string[]>([]);
  const [rail, setRail] = createSignal<"design" | "sim" | "ai" | "compat">("design");
  const [seededEmpty, setSeededEmpty] = createSignal(false);
  const [zoomLabel, setZoomLabel] = createSignal("100%");
  const [cameraRevision, setCameraRevision] = createSignal(0);
  const [showGrid, setShowGrid] = createSignal(true);
  const [magnetEnabled, setMagnetEnabled] = createSignal(true);
  const [guidesEnabled, setGuidesEnabled] = createSignal(true);
  const [styleClipboard, setStyleClipboard] = createSignal<{
    label?: string;
    variant?: string;
  } | null>(null);
  const [showLabels, setShowLabels] = createSignal(true);
  const [showPinNames, setShowPinNames] = createSignal(false);
  const [showValues, setShowValues] = createSignal(true);
  const [circuitLayers, setCircuitLayers] = createSignal<CircuitLayer[]>([]);
  const [activeLayerId, setActiveLayerIdUi] = createSignal("L0");
  /** Ghost other floors instead of hard-hide (3D-friendly: other z still exist). */
  const [ghostOtherLayers, setGhostOtherLayers] = createSignal(true);
  const [dupCascade, setDupCascade] = createSignal(0);
  const [guides, setGuides] = createSignal<Guide[]>([]);
  const [ctxPos, setCtxPos] = createSignal<{ left: string; top: string } | null>(null);
  const [groups, setGroups] = createSignal<YGroup[]>([]);
  const readGroups = groups;
  const [threads, setThreads] = createSignal<YThread[]>([]);
  const [activeThreadId, setActiveThreadId] = createSignal<string | null>(null);
  const [commentDraft, setCommentDraft] = createSignal("");
  const [commentMode, setCommentMode] = createSignal(false);
  const [peerList, setPeerList] = createSignal<
    {
      clientID: number;
      name: string;
      color: string;
      me: boolean;
      tool: string | null;
      selectionCount: number;
    }[]
  >([]);
  const [meUser, setMeUser] = createSignal<{ id: string; name: string; color: string } | null>(
    null,
  );
  const [selectedGroupId, setSelectedGroupId] = createSignal<string | null>(null);
  const [flowAnim, setFlowAnim] = createSignal(true);
  const [debugOpen, setDebugOpen] = createSignal(false);
  const [watches, setWatches] = createSignal<string[]>([]);
  const [explanation, setExplanation] = createSignal<NodeExplanation | null>(null);
  const [simStats, setSimStats] = createSignal<SimStats | null>(null);
  const [inspectorTab, setInspectorTab] = createSignal<DesignRailTab>("mission");
  const [codeLang, setCodeLang] = createSignal<ComponentCodeLang>("vhdl");
  /** Narrow screens hide the Design rail — open Code in a sheet instead. */
  const [mobileCodeOpen, setMobileCodeOpen] = createSignal(false);
  const [compactShell, setCompactShell] = createSignal(false);
  const [leftPanelOpen, setLeftPanelOpenSignal] = createSignal(true);
  const [rightPanelOpen, setRightPanelOpenSignal] = createSignal(false);
  const setLeftPanelOpen = (open: boolean) => {
    setLeftPanelOpenSignal(open);
    if (open && compactShell()) setRightPanelOpenSignal(false);
  };
  const setRightPanelOpen = (open: boolean) => {
    setRightPanelOpenSignal(open);
    if (open && compactShell()) setLeftPanelOpenSignal(false);
  };
  onMount(() => {
    const query = window.matchMedia("(max-width: 1024px)");
    const syncShell = () => {
      const compact = query.matches;
      setCompactShell(compact);
      if (compact) {
        setLeftPanelOpenSignal(false);
        setRightPanelOpenSignal(false);
      }
    };
    syncShell();
    query.addEventListener("change", syncShell);
    onCleanup(() => query.removeEventListener("change", syncShell));
  });
  const [iconOnlyAssets, setIconOnlyAssets] = createSignal(
    (() => {
      if (typeof localStorage === "undefined") return false;
      const v = localStorage.getItem("cs.assetsIcons");
      if (v === null) return false; // names visible by default — FigJam tiles are labeled in spirit
      return v === "1";
    })(),
  );
  const [dockMoreOpen, setDockMoreOpen] = createSignal(false);
  const [libCollapsed, setLibCollapsed] = createSignal<Record<string, boolean>>({
    sequential: true,
    wiring: true,
    memory: true,
    plexers: true,
  });
  const [recentTypeIds, setRecentTypeIds] = createSignal<string[]>(
    (() => {
      try {
        const raw = localStorage.getItem("cs.recentParts");
        if (!raw) return [];
        const parsed = JSON.parse(raw) as unknown;
        return Array.isArray(parsed)
          ? parsed.filter((x): x is string => typeof x === "string").slice(0, 12)
          : [];
      } catch {
        return [];
      }
    })(),
  );
  const [leftPanel, setLeftPanel] = createSignal<"assets" | "layers" | "versions">("assets");
  const [treeFocusRequest, setTreeFocusRequest] = createSignal(0);
  const [versions, setVersions] = createSignal<NamedVersion[]>([]);
  const [versionName, setVersionName] = createSignal("");
  const [paletteFocus, setPaletteFocus] = createSignal(0);
  const [moreOpen, setMoreOpen] = createSignal(false);
  const [settingsSupportOpen, setSettingsSupportOpen] = createSignal(false);
  const [settingsOpen, setSettingsOpen] = createSignal(false);
  createEffect(() => {
    if (!settingsOpen()) {
      setSettingsSupportOpen(false);
      return;
    }
    if (settingsSupportOpen()) {
      queueMicrotask(() => {
        document.querySelector<HTMLElement>("[data-settings-support]")?.scrollIntoView({
          block: "nearest",
          behavior:
            typeof matchMedia === "function" &&
            matchMedia("(prefers-reduced-motion: reduce)").matches
              ? "auto"
              : "smooth",
        });
      });
    }
  });
  const [cleanMode, setCleanMode] = createSignal(false);
  const [pausedStudio, setPausedStudio] = createSignal(false);
  const [circImportReport, setCircImportReport] = createSignal<ImportReport | null>(null);
  const [gamepadConnected, setGamepadConnected] = createSignal(false);
  const [nextUnlockToast, setNextUnlockToast] = createSignal<string | null>(null);
  const [stageToast, setStageToast] = createSignal<string | null>(null);
  const [stageToastNextId, setStageToastNextId] = createSignal<string | null>(null);
  const [stageToastUnlocks, setStageToastUnlocks] = createSignal<string[]>([]);
  const [labHint, setLabHint] = createSignal<{ stageId: string; stepId: string } | null>(null);
  const [clearNextLabId, setClearNextLabId] = createSignal<string | null>(null);
  const [stuckState, setStuckState] = createSignal<StuckState>(emptyStuck());
  const [stuckOpen, setStuckOpen] = createSignal(false);
  createEffect(() => {
    try {
      const raw = sessionStorage.getItem(`cs:labHint:${props.project.id}`);
      if (raw) {
        const p = JSON.parse(raw) as { stageId: string; stepId: string };
        setLabHint({ stageId: p.stageId, stepId: p.stepId });
      }
    } catch {
      /* ignore */
    }
  });
  const [perfMode, setPerfMode] = createSignal(defaultPerfMode());
  const [stayOnClear, setStayOnClear] = createSignal(
    typeof localStorage !== "undefined" &&
      localStorage.getItem("circuit-studio.stayOnClear") === "1",
  );
  const [uiScale, setUiScale] = createSignal(
    (() => {
      let deck = false;
      try {
        deck = defaultDeckMode();
      } catch {
        /* */
      }
      const v = readUiScale(undefined, deck);
      applyUiScale(v);
      return v;
    })(),
  );
  createEffect(() => applyUiScale(uiScale()));
  const [quitConfirm, setQuitConfirm] = createSignal(false);
  const [deckMode, setDeckMode] = createSignal(
    (() => {
      const v = defaultDeckMode();
      applyDeckMode(v);
      return v;
    })(),
  );
  createEffect(() => applyDeckMode(deckMode()));
  const [localeId, setLocaleId] = createSignal<LocaleId>(configuredLocale());
  const [glossaryFocus, setGlossaryFocus] = createSignal<{
    term: string;
    def: string;
    example: string;
  } | null>(null);
  const [forceReduceMotion, setForceReduceMotion] = createSignal(
    (() => {
      const v = readReduceMotion();
      applyReduceMotion(v);
      return v;
    })(),
  );
  createEffect(() => applyReduceMotion(forceReduceMotion()));
  const [muteSimSound, setMuteSimSound] = createSignal(defaultMuteSimSound());
  const [lastFailTrace, setLastFailTrace] = createSignal<{
    row: number;
    inn: Record<string, string>;
    outs: string[];
    missionId: string;
  } | null>(null);

  function performHistory(redo: boolean) {
    if (redo) {
      undo?.redo();
      return;
    }
    undo?.undo();
    const missionId = activeMission()?.id;
    if (missionId) studyEvents.recordUndo(missionId);
  }

  function exportStudyData() {
    const blob = new Blob([studyEvents.exportJson()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `signal-foundry-study-${props.project.id}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
    setStatus(t("status.studyDataDownloaded", localeId()));
  }
  createEffect(() => {
    try {
      const raw = sessionStorage.getItem(`cs:lastFail:${props.project.id}`);
      if (raw)
        setLastFailTrace(
          JSON.parse(raw) as {
            row: number;
            inn: Record<string, string>;
            outs: string[];
            missionId: string;
          },
        );
    } catch {
      /* ignore */
    }
  });
  const [controllerTip, setControllerTip] = createSignal(
    typeof localStorage !== "undefined" && localStorage.getItem("circuit-studio.padTip") !== "1",
  );
  const [keyboardTip, setKeyboardTip] = createSignal(
    typeof localStorage !== "undefined" && localStorage.getItem("circuit-studio.keyTip") !== "1",
  );
  const [playMs, setPlayMs] = createSignal(loadPlaytime().totalMs);
  createEffect(() => {
    if (typeof window === "undefined") return;
    let st = startPlaySession(loadPlaytime());
    setPlayMs(st.totalMs);
    const tick = () => {
      st = flushPlaySession(st);
      setPlayMs(st.totalMs);
    };
    const id = window.setInterval(tick, 30000);
    window.addEventListener("beforeunload", tick);
    onCleanup(() => {
      window.clearInterval(id);
      window.removeEventListener("beforeunload", tick);
      tick();
    });
  });
  const [tourStep, setTourStep] = createSignal(
    typeof localStorage !== "undefined"
      ? Number(localStorage.getItem("circuit-studio.tour.v1") || "0")
      : 0,
  );
  const [desktopInfo, setDesktopInfo] = createSignal<{
    version?: string;
    platform?: string;
    name?: string;
    userData?: string;
  } | null>(null);
  createEffect(() => {
    if (!settingsOpen()) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSettingsOpen(false);
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener("keydown", onEsc, true);
    onCleanup(() => window.removeEventListener("keydown", onEsc, true));
    try {
      const bridge = (
        window as unknown as {
          circuitStudioDesktop?: { getInfo?: () => Promise<Record<string, string>> };
        }
      ).circuitStudioDesktop;
      void bridge
        ?.getInfo?.()
        .then((info) => setDesktopInfo(info))
        .catch(() => setDesktopInfo(null));
    } catch {
      setDesktopInfo(null);
    }
  });

  createEffect(() => {
    /* save perf */
    try {
      localStorage.setItem("circuit-studio.perf", perfMode() ? "1" : "0");
      localStorage.setItem("circuit-studio.stayOnClear", stayOnClear() ? "1" : "0");
    } catch {
      /* ignore */
    }
  });

  createEffect(() => {
    onCleanup(
      installStudioWindowListeners({
        setGamepadConnected,
        settingsOpen,
        moreOpen,
        paused: pausedStudio,
        setSettingsOpen,
        setMoreOpen,
        setPaused: setPausedStudio,
        setQuitConfirm,
        onPause: () => {
          setWireDraft(null);
          setWirePreviewPts(null);
          setWireConnectionPreview(null);
          setMagnet(null);
          setWireActive(false);
          setBlueprintStamp(null);
          setDrag(null);
          setSelectedIds([]);
          setSelectedWireIds([]);
          setSelectedGroupId(null);
          setTool("select");
          setPausedStudio(true);
        },
        onHelp: () => {
          setSettingsSupportOpen(true);
          setSettingsOpen(true);
          setKeyboardTip(false);
          try {
            localStorage.setItem("circuit-studio.keyTip", "1");
          } catch {
            /* */
          }
        },
      }),
    );
  });
  const [assetQuery, setAssetQuery] = createSignal("");
  const [rightOpen, setRightOpen] = createSignal(true);
  const [activeMission, setActiveMissionSignal] = createSignal<Mission | null>(null);
  const studyEvents = createStudyEventRecorder({
    sessionId: `studio-${props.project.id}-${Date.now()}`,
  });
  let activeStudyTask: string | null = null;
  function setActiveMission(next: Mission | null) {
    const nextTask = next?.id ?? null;
    if (nextTask === activeStudyTask) {
      setActiveMissionSignal(next);
      return;
    }
    if (activeStudyTask) studyEvents.abandonTask(activeStudyTask);
    activeStudyTask = nextTask;
    if (nextTask) studyEvents.startTask(nextTask);
    setActiveMissionSignal(next);
  }
  function completeStudyTask(taskId: string) {
    studyEvents.completeTask(taskId);
    if (activeStudyTask === taskId) activeStudyTask = null;
  }
  onCleanup(() => {
    if (activeStudyTask) studyEvents.abandonTask(activeStudyTask);
  });
  createEffect(() => {
    if (activeMission()) return;
    void import("../lib/missions").then((mod) => {
      if (activeMission()) return;
      try {
        let mid = sessionStorage.getItem(`cs:mission:${props.project.id}`);
        let sid = sessionStorage.getItem(`cs:seed:${props.project.id}`);
        const launch = resolveWorkspaceLaunch({
          metadata: projectLive().metadata,
          sessionFreePlay: sessionStorage.getItem(`cs:freePlay:${props.project.id}`) === "1",
          sessionMissionId: mid,
          sessionSeed: sid,
        });
        mid = launch.missionId;
        const m =
          mod.missionById(mid) ??
          mod.missionBySeed(sid || undefined) ??
          (launch.freePlay ? null : mod.MISSIONS[0]);
        if (m) {
          setActiveMission(m);
          setStatus(
            t("status.mission", localeId()).replace(
              "{title}",
              missionCopy(m.id, localeId(), m).title || m.title,
            ),
          );
        } else if (launch.freePlay || launch.blank) {
          setActiveMission(null);
          setStatus(
            launch.blank ? t("status.blankCanvas", localeId()) : t("status.freePlay", localeId()),
          );
          try {
            setActiveMissionId("");
          } catch {
            /* optional */
          }
        }
      } catch {
        /* keep free-play if bootstrap fails on blank */
      }
    });
  });

  const [researchProg, setResearchProg] = createSignal<ResearchProgress>(loadResearchProgress());
  const [unlockProg, setUnlockProg] = createSignal<UnlockProgress>(loadUnlocks());
  const [vizLens, setVizLens] = createSignal<VizLens>("logic_propagation");
  const [isaFamily, setIsaFamily] = createSignal<IsaFamilyId>(loadIsaFamily());
  const [simMode, setSimMode] = createSignal<SimMode>("four_state");
  const [repMode, setRepMode] = createSignal<RepresentationMode>("structured_native");
  const [throughput, setThroughput] = createSignal<ThroughputSnapshot | null>(null);
  const [foundryFloor, setFoundryFloor] = createSignal<FoundryFloorState>(loadFoundryFloor());
  /** Living Device demand dial — display-first factory pressure. */
  const [demandLevel, setDemandLevel] = createSignal<DemandLevel>(0);
  /** Once-per-session soft demand nudge after a clear (factory pressure, not FOMO). */
  const [demandNudgeSeen, setDemandNudgeSeen] = createSignal(false);
  const demand = createMemo(() => demandProfile(demandLevel()));
  const livingEmitters = createMemo((): LivingEmitter[] =>
    livingEmittersFromComponents(components(), nodeByCompPin()),
  );
  const livingDevice = createMemo(() => {
    const comps = components();
    const sealedChips = livingBoardSealedChips(comps);
    const gates = livingBoardGateCount(comps);
    const packedValues = packedSimValues();
    const values =
      Object.keys(packedValues).length > 0 ? packedValuesAsStrings(packedValues) : simValues();
    return sampleLivingDevice({
      profile: demand(),
      emitters: livingEmitters(),
      values,
      throughput: throughput(),
      simRunning: simRunning(),
      board: {
        emitters: livingEmitters().length,
        sealedChips,
        moduleDefs: foundryFloor().modules.length,
        hierarchyDepth: moduleStack().length,
        gates,
      },
    });
  });
  const demandSatisfied = createMemo(() => livingDevice()?.flowing ?? false);
  const [livingGuideSeen, setLivingGuideSeen] = createSignal<Record<string, true>>({});
  const [livingGuideTip, setLivingGuideTip] = createSignal<{
    goal: string;
    blurb: string;
    kind: LivingGuideKind;
  } | null>(null);
  createEffect(() => {
    const living = livingDevice();
    const missionId = activeMission()?.id ?? null;
    const seen = new Set(Object.keys(livingGuideSeen()));
    const tip = livingDeviceGuide({
      locale: localeId(),
      living,
      demandLevel: demandLevel(),
      simRunning: simRunning(),
      moduleCount: foundryFloor().modules.length,
      missionId,
      seen,
    });
    if (!tip) return;
    setLivingGuideTip(tip);
    setLivingGuideSeen((prev) => ({ ...prev, [tip.kind]: true }));
    try {
      setNextUnlockToast(`${tip.goal} · ${tip.blurb}`);
      window.setTimeout(() => setNextUnlockToast(null), 5200);
    } catch {
      /* */
    }
  });

  let throughputTrace = { previousTimePs: 0, executedCycles: 0, simulatedTimePs: 0, toggles: 0 };
  const [missionCheck, setMissionCheck] = createSignal<MissionCheck | null>(null);
  const [missionOpen, setMissionOpen] = createSignal(true);
  const [masteryState, setMasteryState] = createSignal<MasteryState>(loadMastery());
  const gate1ReadinessPct = createMemo(() => readinessPercent(masteryState()));
  const [ownershipState, setOwnershipState] = createSignal<OwnershipState>(loadOwnership());
  const ownershipFrontierSnap = createMemo(() => ownershipFrontier(ownershipState()));
  const [blueprintMode, setBlueprintMode] = createSignal(false);
  const [implLevel, setImplLevel] = createSignal<ImplementationLevel>("gate");
  const [campaignEpoch, setCampaignEpoch] = createSignal(0);
  const missionAssist = createMemo(() => {
    campaignEpoch();
    return assistForPathDifficulty(
      assistForScaffold(activeMission()?.scaffold),
      loadCampaign().difficulty,
    );
  });
  /** Mission flag OR hardline path overlay — single source for pred gates. */
  const effectiveRequirePrediction = createMemo(() => {
    const m = activeMission();
    if (!m) return false;
    if (m.scaffold === "blueprint" || m.kind === "static_cert") return false;
    return !!(m.requirePrediction || missionAssist().requirePrediction);
  });
  const assistLabelLocalized = createMemo(() => {
    const a = missionAssist();
    const key = `status.assist.${a.id}` as Parameters<typeof t>[0];
    const out = t(key, localeId());
    if (out !== key) return out;
    // hardline/gentle overlays
    if (a.label.includes("Hardline") || a.label.includes("predict first")) {
      return t("status.assist.hardlineLiving", localeId());
    }
    if (a.label.includes("gentle")) {
      return t("status.assist.gentleLiving", localeId());
    }
    return a.label;
  });

  createEffect(() => {
    const active = inspectorTab();
    const next = clampDesignRailTab(active, missionAssist().whyEnabled);
    if (next !== active) setInspectorTab(next);
  });
  const [timedSim, setTimedSim] = createSignal(false);
  const [simTimePs, setSimTimePs] = createSignal(0);
  const [wireFlow, setWireFlow] = createSignal<Record<string, number>>({});
  const [bossPhase, setBossPhase] = createSignal<"living" | "static">("living");
  const boardBudget = createMemo(() => {
    const comps = components();
    const wires = binding ? listWires(binding) : [];
    return calculateBoardBudget(comps, wires, (typeId) => {
      const id = String(typeId);
      if (["C-INPUT", "C-OUTPUT", "C-CLOCK"].includes(id)) return false;
      try {
        if (isInstrumentType(id)) return false;
      } catch {
        /* */
      }
      if (
        [
          "C-LED",
          "C-PROBE",
          "C-HEXDIG",
          "C-SEVEN_SEG",
          "C-BITBAR",
          "C-SCOPE",
          "C-ASSERT",
          "C-LABEL",
        ].includes(id)
      )
        return false;
      return true;
    });
  });
  const boardCostSnap = (): CostSnap => {
    const b = boardBudget();
    return {
      gates: b.gates,
      wires: b.wires,
      area: b.area,
      delay: b.delay,
      modules: countSubcircuits(components() as { typeId: string }[]),
    };
  };

  // liveValues assist guard
  createEffect(() => {
    if (!missionAssist().liveValues) setSimValues({});
  });
  const predictionDraft = () => getPredictionDraft();
  const [predLockedUi, setPredictionLockedSig] = createSignal(getPredictionLocked());
  const runMissionCheckRef: { current: (() => unknown) | null } = { current: null };
  const setPredictionDraft = setPredDraft;
  const setPredictionLocked = (v: boolean) => {
    setPredLocked(v);
    setPredictionLockedSig(v);
  };
  // Keep Solid in sync with process-wide pred gate (MissionPanel / external locks)
  onMount(() => {
    // clear-advance-enter
    const onClearEnter = (e: KeyboardEvent) => {
      if (e.key !== "Enter" || e.repeat) return;
      const toast = clearedToast();
      if (!toast?.nextId) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || (e.target as HTMLElement)?.isContentEditable)
        return;
      e.preventDefault();
      runClearAdvance(toast.nextId);
    };
    window.addEventListener("keydown", onClearEnter);
    onCleanup(() => window.removeEventListener("keydown", onClearEnter));

    const sync = () => setPredictionLockedSig(getPredictionLocked());
    sync();
    onCleanup(subscribePredGate(sync));
    onCleanup(
      subscribeCoreLab(() => {
        const m = activeMission();
        if (m?.id === "sf.rv32i-sum") {
          queueMicrotask(() => (runMissionCheckRef.current ?? runMissionCheck)());
        }
      }),
    );
    try {
      (window as unknown as { __csPing?: string }).__csPing = "studio-alive";
    } catch {
      /* ignore */
    }
  });
  // RV core lab may complete before/without prediction lock
  createEffect(() => {
    const m = activeMission();
    if (!m || m.id !== "sf.rv32i-sum") return;
    if (completedMissions().includes(m.id)) return;
    // depend on core lab via polling tick not available — check each mission open
    if (!coreLabPassed("sum3")) return;
    queueMicrotask(() => (runMissionCheckRef.current ?? runMissionCheck)());
  });
  // sf.rv32i-sum core auto
  // When learner locks prediction, immediately score the living board (no second-click softlock).
  createEffect(() => {
    if (!predLockedUi() && !getPredictionLocked()) return;
    const m = activeMission();
    if (!m || !binding) return;
    if (!effectiveRequirePrediction()) return;
    if (m.scaffold === "blueprint" || m.kind === "static_cert") return;
    if (completedMissions().includes(m.id)) return;
    queueMicrotask(() => {
      if (!binding || !activeMission() || activeMission()!.id !== m.id) return;
      if (
        !predLockedUi() &&
        !getPredictionLocked() &&
        document.documentElement.dataset.predLocked !== "1"
      )
        return;
      try {
        const result = scopedMissionCheck(m);
        setMissionCheck(result);
        setMissionCheckGate(result);
        setCheckEpoch((n) => n + 1);
        patchSession({ check: result });
        if (result.ok && !completedMissions().includes(m.id)) {
          if (m.id === "sf.gate1-boss") {
            if (bossPhase() === "living") {
              enterBossStaticFinale();
              setStatus(t("status.livingHalfCleared", localeId()));
            } else {
              setStatus(t("status.staticFinaleQuest", localeId()));
              setInspectorTab("mission");
              setRightPanelOpen(true);
            }
          } else if (m.id === "sf.rv32i-sum" && !coreLabPassed("sum3")) {
            setStatus(t("status.runCoreLabSum", localeId()));
          } else {
            completionActions.completeMissionFoundry(m);
          }
        } else if (!result.ok) {
          setStatus(
            missionCheckMessageCopy(result.message, localeId()) ||
              t("status.lockedFixBoard", localeId()),
          );
        }
      } catch {
        /* ignore */
      }
    });
  });
  const [checkEpoch, setCheckEpoch] = createSignal(0);
  const [completedMissions, setCompletedMissions] = createSignal<string[]>([]);
  const [campaignTick, setCampaignTick] = createSignal(0);
  const [clearedToast, setClearedToast] = createSignal<MissionClearedState | null>(null);
  const [clearAdvanceLeft, setClearAdvanceLeft] = createSignal(0);
  let clearAdvanceTimer: ReturnType<typeof setInterval> | undefined;
  let clearAdvanceDeadline = 0;
  const clearClearAdvance = () => {
    if (clearAdvanceTimer) {
      clearInterval(clearAdvanceTimer);
      clearAdvanceTimer = undefined;
    }
    clearAdvanceDeadline = 0;
    setClearAdvanceLeft(0);
  };
  // clear-advance-effect wired after openMissionById exists via deferred refs
  const clearAdvanceApi: {
    open?: (id: string, opts?: { forceSeed?: boolean }) => void;
  } = {};
  const runClearAdvance = (nextId: string) => {
    clearClearAdvance();
    setClearedToast(null);
    try {
      clearAdvanceApi.open?.(nextId, { forceSeed: true });
    } catch {
      /* */
    }
  };
  const startClearAdvance = (nextId: string | undefined) => {
    clearClearAdvance();
    if (!shouldAutoAdvanceClear({ stayOnClear: stayOnClear(), nextId: nextId ?? null })) return;
    if (!nextId) return;
    clearAdvanceDeadline = Date.now() + CLEAR_AUTO_ADVANCE_MS;
    setClearAdvanceLeft(Math.ceil(CLEAR_AUTO_ADVANCE_MS / 1000));
    clearAdvanceTimer = setInterval(() => {
      const leftMs = clearAdvanceDeadline - Date.now();
      if (leftMs <= 0) {
        const toast = clearedToast();
        const id = toast?.nextId ?? nextId;
        clearClearAdvance();
        if (id) runClearAdvance(id);
        return;
      }
      setClearAdvanceLeft(Math.max(1, Math.ceil(leftMs / 1000)));
    }, 200);
  };
  createEffect(() => {
    const t = clearedToast();
    const stay = stayOnClear();
    if (!t?.nextId || stay) {
      clearClearAdvance();
      return;
    }
    startClearAdvance(t.nextId);
  });
  onCleanup(() => clearClearAdvance());

  const shouldOfferFold = () => {
    if (!binding) return false;
    const comps = listComponents(binding).filter(
      (c) => c.typeId !== CONTRACT_TYPE && c.typeId !== "C-SUBCIRCUIT",
    );
    // Multi-part clear: Make Chip must be discoverable without facilitator (Deck checklist).
    if (comps.length >= 2) return true;
    try {
      const snap = boardCostSnap();
      // Gate-heavy single-module boards (e.g. wide ALU before seal) still get the CTA.
      if (snap.gates >= 3 && snap.modules === 0) return comps.length >= 1;
    } catch {
      /* */
    }
    return false;
  };
  const leaveParentModule = () => {
    const stack = moduleStack();
    const parentId = stack[stack.length - 1];
    if (!parentId) return;
    const next = stack.slice(0, -1);
    setModuleStack(next);
    try {
      sessionStorage.setItem(`cs:moduleStack:${props.project.id}`, JSON.stringify(next));
    } catch {
      /* */
    }
    props.onSelectCircuit(parentId);
    setStatus(t("status.upToParent", localeId()));
  };

  const clearTakeaway = (m: Mission) => {
    const copy = missionCopy(m.id, localeId(), m);
    const goal = (copy.goal || m.goal || "").trim();
    const desire = (copy.desire || copy.blurb || m.desire || m.blurb || "").trim();
    return goal && desire ? `${desire} · ${goal}` : desire || goal || copy.reward || m.reward || "";
  };

  const campaignSnap = createMemo(() => {
    campaignTick();
    return loadCampaign();
  });
  const pathChoiceNeeded = createMemo(() => {
    const c = campaignSnap();
    return needsPathChoice(c) || (!!c.certificationComplete && !c.pathId);
  });

  // After cert, don't leave strangers staring at a closed Quest rail — path handoff must be visible.
  createEffect(() => {
    if (!pathChoiceNeeded()) return;
    setInspectorTab("mission");
    setRightOpen(true);
  });

  const campaignHelpers = createStudioCampaignHelpers({
    completedMissions: () => completedMissions(),
  });
  function campaignForUnlocks(extra: string[] = []) {
    return campaignHelpers.campaignForUnlocks(extra);
  }

  const [blueprints, setBlueprints] = createSignal<Blueprint[]>([]);
  const [blueprintStamp, setBlueprintStamp] = createSignal<Blueprint | null>(null);
  const [celebrate, setCelebrate] = createSignal(false);
  const [clearFanfareKind, setClearFanfareKind] = createSignal<FanfareKind>("clear");
  const [focusPref, setFocusPref] = createSignal<FocusPref>(loadFocusPref());
  const [ghostToast, setGhostToast] = createSignal<string | null>(null);
  const factoryScore = createMemo(() =>
    localizeFactoryScore(scoreFactory(foundryFloor()), localeId()),
  );
  const focusChrome = createMemo(() => {
    const m = activeMission();
    return shouldFocusChrome({
      pref: focusPref(),
      celebrate: celebrate(),
      stuckOpen: typeof stuckOpen === "function" ? !!stuckOpen() : false,
      ...(m?.id != null ? { missionId: m.id } : {}),
      ...(m?.scaffold != null ? { scaffold: m.scaffold } : {}),
      ...(m?.kind != null ? { kind: m.kind } : {}),
    });
  });
  const patchFoundry = (next: FoundryFloorState) => {
    setFoundryFloor(next);
    saveFoundryFloor(next);
  };
  createEffect(() => {
    applyFocusDataset(document.documentElement, focusChrome(), factoryScore().total);
  });
  createEffect(() => {
    const v = simValues();
    applySimLiveDataset(
      document.documentElement,
      !!(v && typeof v === "object" && Object.keys(v as object).length > 0),
    );
  });
  createEffect(() => {
    const m = activeMission();
    applyJobTitleDataset({
      el: document.documentElement,
      mission: m ? { id: m.id, title: m.title } : null,
      jobTitle: jobTitleForMission,
      wantsSeqLabels: !!m && missionWantsSeqLabels(m),
      wantsPinValues: !!m && missionWantsPinValues(m),
      setShowValues,
    });
  });
  const [collapse, setCollapse] = createSignal(false);
  const [failKind, setFailKind] = createSignal<"test" | "budget" | "predict">("test");
  const [achievements, setAchievements] = createSignal<AchievementState>(loadAchievements());
  const [onboard, setOnboard] = createSignal<OnboardState>(loadOnboard());
  const [railChromeMode, setRailChromeMode] = createSignal<"auto" | "full" | "compact">("auto");
  const showFullRailChrome = createMemo(() =>
    showFullRailChromeDecision({
      focusChrome: focusChrome(),
      mode: railChromeMode(),
      certDone: syllabusSummary(completedMissions(), undefined, localeId()).certDone,
      hasPrimaryAssembleCoach: hasPrimaryAssembleCoach(activeMission()?.id),
      certificationComplete: certificationComplete(completedMissions()),
    }),
  );
  const [achToast, setAchToast] = createSignal<{
    id: AchievementId;
    title: string;
    blurb: string;
  } | null>(null);
  const [coreCpiLive, setCoreCpiLive] = createSignal<{
    cpi: number;
    ipc: number;
    stalls: number;
  } | null>(null);

  const speakerPrev = new Map<string, string>();
  function pulseSpeakerFromValues(values: Record<string, string | number | undefined>) {
    if (!binding) return;
    pulseSpeakerAudio({
      muted: muteSimSound(),
      speakers: listComponents(binding)
        .filter((c) => c.typeId === "C-SPEAKER")
        .map((c) => ({ id: String(c.id), ...(c.label ? { label: c.label } : {}) })),
      values,
      prev: speakerPrev,
      rise: speakerRiseFromValues,
    });
  }
  const playFailPulse = () => playFailPulseAudio({ haptic: pulseHaptic });
  const playClearChime = (opts?: { underBudget?: boolean }) =>
    playClearChimeAudio({
      muted: muteSimSound(),
      haptic: pulseHaptic,
      ...(opts?.underBudget !== undefined ? { underBudget: opts.underBudget } : {}),
      setKind: setClearFanfareKind,
      playFanfare: playClearFanfare,
    });

  function crystallizeUnlock(id: string) {
    setUnlockProg(crystallize(unlockProg(), id));
    const def = unlockDef(id);
    setStatus(t("status.crystallizedNamed", localeId()).replace("{title}", def?.title ?? id));
  }

  function grantAchievement(id: AchievementId) {
    const { state, fresh } = unlockAchievement(achievements(), id);
    if (!fresh) return;
    setAchievements(state);
    queueSteamUnlock(id);
    const meta = achievementById(id);
    const achFace = achievementCopy(id, localeId(), { title: meta?.title, blurb: meta?.blurb });
    setAchToast({ id, title: achFace.title, blurb: achFace.blurb });
    window.setTimeout(() => setAchToast((cur) => (cur?.id === id ? null : cur)), 3200);
    setStatus(t("status.achievement", localeId()).replace("{title}", achFace.title));
  }
  const scopeHistory = new Map<string, number[]>();
  const simulationController = new StudioSimulationController();
  let lastEngine: SimulationSession | null = null;
  const waveSession = createWaveSession({
    setBreakArmed,
    setWaveHistory,
    resetThroughput: () => {
      waveT = 0;
      prevBreakValues = {};
      throughputTrace = { previousTimePs: 0, executedCycles: 0, simulatedTimePs: 0, toggles: 0 };
    },
    setThroughput,
  });
  function prepareWaveSession(key: string) {
    const result = waveSession.prepare(key);
    waveT = waveSession.waveT;
    prevBreakValues = waveSession.prevBreakValues;
    return result;
  }

  const palette = createMemo(() => listPalette());
  const filteredPalette = createMemo(() => {
    const q = assetQuery().trim().toLowerCase();
    const all = q ? listPaletteAll() : palette();
    if (!q) return all;
    return all.filter((item) => {
      const copy = componentCopy(item.typeId, localeId(), item);
      const hay = [
        item.name,
        item.family,
        item.typeId,
        item.description,
        copy.name,
        copy.description,
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  });
  onMount(() => {
    const onAch = (ev: Event) => {
      const id = (ev as CustomEvent).detail?.id as AchievementId | undefined;
      if (!id) return;
      try {
        const state = loadAchievements();
        setAchievements(state);
        const meta = achievementById(id);
        const achFace = achievementCopy(id, localeId(), { title: meta?.title, blurb: meta?.blurb });
        setAchToast({ id, title: achFace.title, blurb: achFace.blurb });
        window.setTimeout(() => setAchToast((cur) => (cur?.id === id ? null : cur)), 3200);
      } catch {
        /* */
      }
    };
    window.addEventListener("cs:achievement", onAch as EventListener);
    onCleanup(() => window.removeEventListener("cs:achievement", onAch as EventListener));
  });
  const versionActions = createStudioVersionActions({
    locale: localeId,
    projectId: props.project.id,
    circuitId: props.circuitId,
    binding: () => binding,
    bindingDoc: () => binding?.doc,
    versions,
    setVersions,
    setStatus,
    setVersionName,
    versionName,
    captureVersion,
    applyVersionUpdate,
    createTempBinding: (circuitId) => {
      const tmp = createCircuitDoc((circuitId || "ver") as CircuitId, "version");
      return { binding: tmp, doc: tmp.doc };
    },
    rebindCircuitDoc,
    resetUndoForActiveBinding,
    refresh,
    setVersionDiff,
    setCompareVersionId,
    snapshotCircuit,
    toYComponents: (parts) => toYComponents(parts),
    toYWires: (wires) =>
      toYWires(wires.map((wire) => ({ ...wire, points: wire.points as number[] }))),
    diffCircuits: (left, right) =>
      diffCircuits(
        { components: left.components as never, wires: left.wires as never },
        { components: right.components as never, wires: right.wires as never },
      ),
    track,
    listComponents: () =>
      binding
        ? listComponents(binding).map((c) => ({
            id: String(c.id),
            typeId: c.typeId,
            x: c.x,
            y: c.y,
            ...(c.label ? { label: c.label } : {}),
            ...(c.inputValue ? { inputValue: c.inputValue } : {}),
          }))
        : [],
    listWires: () =>
      binding
        ? listWires(binding).map((w) => ({ id: String(w.id), points: [...(w.points ?? [])] }))
        : [],
    storage: localStorage,
  });
  const {
    loadVersions,
    saveNamedVersion,
    restoreNamedVersion,
    compareNamedVersion,
    scheduleAutoCheckpoint,
    saveVersion,
  } = versionActions;

  const flatPalette = createMemo(() => filteredPalette());

  const paletteGroups = createMemo(() =>
    buildPaletteGroups({
      locale: localeId(),
      catalog: listPaletteAll(),
      filtered: filteredPalette(),
      recentTypeIds: recentTypeIds(),
      query: assetQuery(),
    }),
  );
  // Keep Why/mission tab sticky while learning — don't kick out on selection.

  const selectedOne = createMemo(() => {
    const ids = selectedIds();
    if (ids.length !== 1) return null;
    return components().find((c) => c.id === ids[0]) ?? null;
  });
  createEffect(() => {
    const c = selectedOne();
    if (c) setImplLevel(defaultLevelForType(c.typeId));
  });

  const selectedComponentCode = createMemo(() => {
    const c = selectedOne();
    if (!c) return "";
    const def = getComponentDef(c.typeId);
    const v = getVariant(c.typeId, c.variant);
    const pins = (v?.pins ?? def?.pins ?? []).map((p) => ({
      id: p.id,
      name: p.name,
      direction: (p.direction === "out" ? "out" : p.direction === "inout" ? "inout" : "in") as
        "in" | "out" | "inout",
    }));
    const baseView: ComponentHdlInput = {
      typeId: c.typeId,
      name: def?.name ?? c.typeId.replace(/^C-/, ""),
      instanceId: c.id,
      ...(c.label ? { label: c.label } : {}),
      pins,
    };
    let view: ComponentHdlInput = baseView;
    try {
      if (binding) {
        const parts = components().map((x) => toLibComp(x));
        const ws = listWires(binding).map((w) => ({
          id: String(w.id),
          points: w.points as number[],
        }));
        const nl = netlistFromCircuit(parts, ws, circuitLibrary());
        const asParts = parts.map((p) => ({
          id: p.id,
          typeId: p.typeId,
          x: p.x,
          y: p.y,
          ...(p.label ? { label: p.label } : {}),
        }));
        const nets = bindComponentNets(asParts, nl);
        const bound = nets.filter((n) => n.compId === String(c.id));
        if (bound.length) {
          view = { ...baseView, nets: bound };
        }
      }
    } catch {
      /* catalog-only fallback */
    }
    return componentToCode(view, codeLang());
  });

  const isEmpty = createMemo(() => {
    if (components().length > 0) return false;
    const m = activeMission();
    // Closed-tool / static desks intentionally ship zero parts — still show empty desk chrome.
    if (blueprintMode() || m?.scaffold === "blueprint" || m?.kind === "static_cert") {
      return true;
    }
    return !seededEmpty();
  });

  function refreshUndoFlags() {
    setCanUndo(undo?.canUndo() ?? false);
    setCanRedo(undo?.canRedo() ?? false);
  }

  function componentSize(component: YComponent) {
    return resolveComponentSize(component);
  }

  function observedComponentValues() {
    const nodes = nodeByCompPin();
    const values = simValues();
    const packedValues = packedSimValues();
    return components().map((component) => {
      const geometry = geometryForComponent(component);
      const pin =
        geometry.pins.find((candidate) => candidate.direction === "out") ??
        geometry.pins.find((candidate) => candidate.direction === "in");
      const node = pin ? nodes[`${component.id}.${pin.id}`] : undefined;
      const value = /^C-BUS(1|4|8)-INPUT$/.test(component.typeId)
        ? packedInputValueFor(component).bits.join("")
        : component.typeId === "C-INPUT"
          ? (inputDrives()[component.id] ?? "0")
          : node && packedValues[node]
            ? packedValues[node]!.bits.join("")
            : node
              ? (values[node] ?? "X")
              : "X";
      return { id: component.id, typeId: component.typeId, label: component.label ?? "", value };
    });
  }

  function updateCtxToolbar(bounds: { x: number; y: number; w: number; h: number } | null) {
    if (!renderer || !bounds) {
      setCtxPos(null);
      return;
    }
    const topCenter = worldToScreen(renderer.getCamera(), {
      x: bounds.x + bounds.w / 2,
      y: bounds.y,
    });
    const canvasWidth = canvasEl?.clientWidth || 800;
    const safeX = Math.max(132, Math.min(canvasWidth - 132, topCenter.x));
    setCtxPos({ left: `${safeX}px`, top: `${Math.max(54, topCenter.y)}px` });
  }

  function geometryForComponent(component: YComponent) {
    return resolveComponentGeometry(component, circuitLibrary());
  }

  function pinWorld(component: YComponent) {
    return componentWorldPins(component, circuitLibrary());
  }

  function nearestPin(
    world: Point,
    maxDistPx = MAGNET,
    prefer?: "in" | "out",
  ): {
    compId: string;
    pinId: string;
    x: number;
    y: number;
    dir: "in" | "out" | "inout";
    width: number;
  } | null {
    const maximumDistance = screenPixelsToWorldDistance(maxDistPx, renderer?.getCamera().zoom ?? 1);
    const owners = components()
      .filter(
        (component) =>
          component.typeId === "C-VIA" || (component.layerId ?? "L0") === activeLayerId(),
      )
      .map((component) => ({ id: component.id, pins: pinWorld(component) }));
    const direct = nearestPinAtPoint(world, owners, maximumDistance, prefer);
    if (direct) {
      return { ...direct, width: direct.width ?? 1 };
    }
    const hit = hitTest(world);
    const fallback = hit
      ? nearestPinAtPoint(
          world,
          owners.filter((owner) => owner.id === hit),
          Infinity,
          prefer,
        )
      : null;
    if (!fallback) return null;
    return { ...fallback, width: fallback.width ?? 1 };
  }

  function connectionVerdictCopy(verdict: ConnectionVerdict): string {
    return finishConnectionVerdictCopy(verdict, localeId());
  }

  function finishWireTo(snap: {
    compId: string;
    pinId: string;
    x: number;
    y: number;
    dir: "in" | "out" | "inout";
    width: number;
  }) {
    return studioWireFinishAction(snap);
  }

  function createWireFromKeyboard() {
    const selected = components().filter((component) => selectedIds().includes(component.id));
    applyStudioKeyboardWire({
      locale: localeId(),
      selected,
      pins: selected.flatMap((component) =>
        pinWorld(component).map((pin) => ({
          ...pin,
          compId: component.id,
          pinId: pin.id,
          width: pin.width,
        })),
      ),
      originCompId: wireOrigin?.compId ?? null,
      connected: (pin) => pinConnectedToWire(pin, binding ? listWires(binding) : []),
      setOrigin: (origin) => {
        wireOrigin = origin;
      },
      setWireActive,
      setWireDraft,
      finish: finishWireTo,
      setStatus,
      refresh,
    });
  }

  function hitComponents() {
    return studioHitComponents(components(), componentSize);
  }
  function hitTest(world: Point): string | null {
    return studioHitTest(world, hitComponents(), renderer?.getCamera().zoom ?? 1);
  }
  function hitTestAll(world: Point): string[] {
    return studioHitTestAll(world, hitComponents(), renderer?.getCamera().zoom ?? 1);
  }
  function selectionPinOwners() {
    return studioSelectionPinOwners(components(), (component) => pinWorld(component));
  }
  function hitTestWire(world: Point, thresholdPx = 7): string | null {
    return studioHitTestWire(
      world,
      binding ? listWires(binding) : [],
      renderer?.getCamera().zoom ?? 1,
      thresholdPx,
    );
  }
  function hitTestJunction(world: Point, thresholdPx = 10): string | null {
    return studioHitTestJunction(world, junctions(), renderer?.getCamera().zoom ?? 1, thresholdPx);
  }

  function syncLayersFromDoc() {
    if (!binding) return;
    const layers = ensureDefaultLayers(binding);
    setCircuitLayers(layers.map((l) => ({ ...l })));
    setActiveLayerIdUi(getActiveLayerId(binding));
  }

  function selectLayer(id: string) {
    if (!binding) return;
    setActiveLayerId(binding, id);
    setActiveLayerIdUi(id);
    setStatus(
      t("status.floor", localeId()).replace(
        "{name}",
        circuitLayers().find((l) => l.id === id)?.name ?? id,
      ),
    );
    grantAchievement("layer_walker");
    refresh();
  }

  function layerOf(c: { layerId?: string; typeId?: string }) {
    return layerIdForComponent(c.typeId, c.layerId, activeLayerId());
  }

  function refresh() {
    studioRefreshController?.refresh();
  }

  async function loadCircuitSnapshot(circuitId: string): Promise<CircuitLibEntry | null> {
    try {
      const doc = createCircuitDoc(circuitId as CircuitId, "tmp");
      const loaded =
        (await loadDocFromIdb(circuitId, doc.doc)) ||
        (await loadDocFromIdb(`circuit:${circuitId}`, doc.doc));
      void loaded;
      const comps = listComponents(doc).map((c) => toLibComp(c));
      const wires = listWires(doc).map((w) => ({ id: w.id as string, points: w.points }));
      return { components: comps, wires };
    } catch {
      return null;
    }
  }

  async function refreshCircuitLibrary() {
    const p = projectLive();
    const lib = await loadCircuitLibrary<LibComp>({
      circuits: p.circuits,
      activeCircuitId: props.circuitId,
      active: binding
        ? {
            components: listComponents(binding).map((component) => toLibComp(component)),
            wires: listWires(binding).map((wire) => ({ id: String(wire.id), points: wire.points })),
          }
        : null,
      load: loadCircuitSnapshot,
    });
    setCircuitLibrary(lib);
  }

  function scopedMissionCheck(m: Mission) {
    return completionActions.scopedMissionCheck(m);
  }

  // Sim/clock/input-drive/seed actions — extracted verbatim into
  // studioSimClockActions.ts; clockTimer stays app-owned via clear/start closures.
  const simClockActions = createStudioSimClockActions({
    activeMission,
    getPredictionLocked,
    blueprintMode,
    missionAssistAllowSim: () => missionAssist().allowSim,
    assistLabelLocalized,
    setStatus,
    locale: localeId,
    recordError: (id, code) => studyEvents.recordError(id, code),
    setSimRunning,
    refreshCircuitLibrary,
    runSimSync,
    setClockOn,
    clockOn,
    setSimNote,
    clearClockTimer: () => {
      if (clockTimer) {
        clearInterval(clockTimer);
        clockTimer = undefined;
      }
    },
    startClockTimer: () => {
      clockTimer = setInterval(() => {
        setClockPhase((phase) => clockNextPhase(phase));
        if (simRunning()) simClockActions.runSim();
      }, 380);
    },
    simRunning,
    components,
    packedInputValueFor,
    inputDrives: inputDrives as never,
    setInputDrives: setInputDrives as never,
    componentDisplayName,
    binding: () => binding,
    canMutate: () => !!collaborationController?.canMutate(),
    dispatchDocumentCommand,
    track: track as never,
    setSeededEmpty,
    setSelectedIds,
    setTool,
    refresh,
    fitCircuitToView: () => fitCircuitToView(),
  });
  function runSim() {
    simClockActions.runSim();
  }

  async function runSimSync() {
    await completionActions.runSimSync();
  }

  function updateErcDiagnostics(input: SimulationErcInput): void {
    ercDiagnosticsHost.update(input);
  }
  function freezeSim() {
    simClockActions.freezeSim();
  }

  function toggleClock() {
    simClockActions.toggleClock();
  }

  function toggleInputDrive(compId: string) {
    simClockActions.toggleInputDrive(compId);
  }

  function seedDemo() {
    simClockActions.seedDemo();
  }

  onMount(() => {
    if (!canvasEl) return;
    if (props.focusOnMount) canvasEl.focus({ preventScroll: true });
    setVersions(loadVersions());
    runStudioOnMount(studioOnMountEnv(s, canvasEl));
  });
  createEffect(() => {
    tool();
    placeType();
    selectedIds();
    selectedGroupId();
    hoverId();
    cursorWorld();
    wireDraft();
    magnet();
    magnetEnabled();
    guidesEnabled();
    simValues();
    drag();
    commentMode();
    flowAnim();
    untrack(refresh);
  });

  createEffect(() => {
    awareness?.setLocalStateField("tool", commentMode() ? "comment" : tool());
    awareness?.setLocalStateField("selection", selectedIds());
  });

  const s = {
    localeId,
    circuitId: props.circuitId,
    circuitName: props.circuitName,
    projectId: props.project.id,
    project: props.project,
    roomId: localCollaborationRoom,
    storageKey: collaborationStorageKey,
    credentialKey: collaborationCredentialKey,
    focusOnMount: !!props.focusOnMount,
    simulationController,
    runSim: () => runSim(),
    refresh: () => refresh(),
    setSimulationDiagnostic,
    setDesktopInfo,
    desktopOpenCircuit: (...args: never[]) => desktopOpenCircuit(...(args as [])),
    desktopSaveCircuit: (...args: never[]) => desktopSaveCircuit(...(args as [])),
    setBinding: (next: typeof binding) => {
      binding = next;
    },
    getBinding: () => binding,
    setStudioRuntime: (next: typeof studioRuntime) => {
      studioRuntime = next;
    },
    getStudioRuntime: () => studioRuntime,
    setDocumentSession: (next: typeof documentSession) => {
      documentSession = next;
    },
    getDocumentSession: () => documentSession,
    setAwareness: (next: typeof awareness) => {
      awareness = next;
    },
    getAwareness: () => awareness,
    setCollaborationController: (next: typeof collaborationController) => {
      collaborationController = next;
    },
    getCollaborationController: () => collaborationController,
    setRenderer: (next: typeof renderer) => {
      renderer = next;
    },
    getRenderer: () => renderer,
    setDisposeCanvas: (fn: typeof disposeCanvasLifecycle) => {
      disposeCanvasLifecycle = fn;
    },
    getDisposeCanvas: () => disposeCanvasLifecycle,
    resetUndoForActiveBinding,
    scheduleDocumentRefresh,
    setDocumentRevisionValue: (n: number) => {
      documentRevisionValue = n;
    },
    getDocumentRevisionValue: () => documentRevisionValue,
    getLastRefreshedDocumentRevision: () => lastRefreshedDocumentRevision,
    setLastRefreshedDocumentRevision: (n: number) => {
      lastRefreshedDocumentRevision = n;
    },
    setDocumentRevision,
    setComponentCount,
    setPersistedRevision,
    setHydrationState,
    hydrationState,
    setPersistenceError,
    setSelectedIds,
    setSelectedWireIds,
    setMeUser,
    setCollaborationState,
    setRole,
    updatePeerPresence,
    setProjectLive,
    role,
    components,
    componentSize,
    activeLayerId,
    dispatchPlace: (typeId: string, position: unknown, layerId?: string) => {
      const id = dispatchDocumentCommand({
        type: "component.place",
        typeId,
        position: position as { x: number; y: number },
        ...(layerId ? { options: { layerId } } : {}),
      });
      return id ? String(id) : undefined;
    },
    dispatchAddWire: (points: unknown, options: unknown) => {
      const opts = options as {
        start: { componentId: string; pinId?: string };
        end: { componentId: string; pinId?: string };
      };
      dispatchDocumentCommand({
        type: "wire.add",
        points: points as { x: number; y: number }[],
        options: {
          start: {
            componentId: opts.start.componentId as ComponentId,
            pinId: opts.start.pinId ?? "y",
            role: "source",
          },
          end: {
            componentId: opts.end.componentId as ComponentId,
            pinId: opts.end.pinId ?? "a",
            role: "target",
          },
        },
      } satisfies AddWireCommand);
    },
    dispatchDocumentCommand,
    dispatchGestureDocumentCommand,
    pinWorld,
    orthogonalize,
    setSeededEmpty,
    setStatus,
    setRecentTypeIds,
    setPlaceType,
    setLastPlaceType,
    setTool,
    connectionVerdictCopy,
    trackPlace: (typeId: string) => track({ type: "component_place", typeId }),
    onCleanup,
    projectLive,
    researchProg,
    setResearchProg,
    unlockProg,
    setUnlockProg,
    setCompletedMissions,
    bumpCampaign: () => setCampaignTick((n) => n + 1),
    setActiveMission,
    setInspectorTab,
    setRightPanelOpen,
    syncMissionUi,
    applyStarterSeed,
    choosePlaceType,
    tool,
    ensureContractFrame: (m: Mission) => completionActions.ensureContractFrame(m),
    requiresPrediction: effectiveRequirePrediction,
    fitCircuitToView: () => fitCircuitToView(),
    setVersions,
    setBlueprints,
    activeMission,
    setOnboard,
    setCameraRevision,
    exportVhdl: () => exportVhdl(),
    exportVerilog: () => exportVerilog(),
    setOnline,
    collaborationState,
    setLeftPanel,
    setLeftPanelOpen,
    missionAssist,
    setAgentOpen,
    setDebugOpen,
    simRunning,
    fitSelection: () => fitSelection(),
    setShowGrid,
    setTreeFocusRequest,
    selectedOne,
    toggleInputDrive,
    stepClockEdge: () => stepClockEdge(),
    foldModule: () => foldModule(),
    enterModule: (c: YComponent) => enterModule(c),
    moduleStack,
    leaveParentModule,
    setSettingsSupportOpen,
    setSettingsOpen,
    scrollSupportFaq,
    setImportOpen,
    cancelDocumentRefresh: () => documentRefresh.cancel(),
    clearPlaceReadyTimer: () => {
      if (placeGestureState.readyTimer) clearTimeout(placeGestureState.readyTimer);
    },
    destroyUndo: () => undo?.destroy(),
    destroyBinding: () => binding?.doc.destroy(),
    syncLayersFromDoc,
    readWires,
    junctions,
    readGroups,
    setComponents,
    setWires,
    setWireCount,
    setJunctions,
    setGroups,
    setThreads,
    setPeers,
    setPeerList,
    scheduleAutoCheckpoint: () => scheduleAutoCheckpoint(),
    nodeByCompPin,
    selectedIds,
    selectedWireIds,
    selectedGroupId,
    hoverId,
    drag,
    packedSimValues,
    simValues,
    inputDrives,
    blueprintMode,
    missionCheck,
    circuitLayers,
    ghostOtherLayers,
    showGrid,
    showLabels,
    showPinNames,
    showValues,
    flowAnim,
    vizLens,
    placeType,
    cursorWorld,
    wireDraft,
    wirePreviewPts,
    wireConnectionPreview,
    wireFlash,
    magnetEnabled,
    magnet,
    guidesEnabled,
    guides,
    timedSim,
    wireFlow,
    simTimePs,
    proposalDraft,
    scopeHistory,
    geometryForComponent,
    nearestPin,
    updateCtxToolbar,
    setZoomLabel,
    refreshUndoFlags,
    canvasEl: () => canvasEl,
    getWireOrigin: () => wireOrigin,
    setMagnet,
    lastPlaceType,
    getComponentDef,
    styleClipboard,
    setStyleClipboard,
    clipboardForSelection: (...args: never[]) => clipboardForSelection(...args),
    setSelectionClipboard,
    selectionClipboard,
    dupCascade,
    setDupCascade,
    copySelection: () => copySelection(),
    flipSelection: (axis: "h" | "v") => flipSelection(axis),
    lastPointerWorld,
    groups,
    selectionPinOwners,
    hitTestAll,
    hitTest,
    hitTestWire,
    setCursorWorld,
    setLastPointerWorld,
    setSelectionMenu,
    setWireNameEditor,
    track,
    circuitLibrary,
    setCircImportReport,
    setImportReport,
    setVhdlText,
    setVhdlOpen,
    buildNetlist: () => completionActions.buildNetlist(),
    spaceDown,
    commentMode,
    blueprintStamp,
    armedFoundryMod,
    meUser,
    commentDraft,
    placeGestureState,
    setPlaceGestureReady,
    setDrag,
    setWireActive,
    setWireDraft,
    setWirePreviewPts,
    setActiveThreadId,
    setCommentDraft,
    setCommentMode,
    grantAchievement,
    placeBlueprint: (bp: Blueprint, at: { x: number; y: number }) => placeBlueprint(bp, at),
    finishWireTo: (snap: Parameters<typeof finishWireTo>[0]) => finishWireTo(snap),
    setMobileCodeOpen,
    hitTestJunction,
    beginGestureUndoCapture,
    beginMoveGesture,
    beginJunctionGesture,
    beginWireSegmentGesture,
    beginMarqueeGesture,
    duplicateSelection: (includeWires?: boolean, preserveSelection?: boolean) =>
      duplicateSelection(includeWires, preserveSelection),
    setInputDrives,
    pointerDownMessagePlan,
    checkMission,
    effectiveRequirePrediction,
    getPredictionLocked,
    hasCmosForgeOpened,
    implLevel,
    bossPhase,
    scopedMissionCheck,
    cmosInvInspectSatisfied,
    stuckState,
    noteMissionCheckFail,
    setStuckState,
    stuckThreshold,
    formatPredMismatchStatusLine,
    getPredictionDraft,
    selectFailOutputs: (outs: string[] | null | undefined) =>
      inspectActions.selectFailOutputs(outs),
    applyFailVectorDrives: (failIn: Record<string, string> | null | undefined) =>
      inspectActions.applyFailVector(failIn),
    markOnboardStep,
    setCtxPos,
    setMissionCheck,
    recordFailTrace: (result: never, missionId: string) =>
      completionActions.recordFailTrace(result, missionId),
    setMissionCheckGate,
    setCheckEpoch,
    patchSession,
    setStuckOpen,
    setCelebrate,
    playFailPulse,
    setFailKind,
    setCollapse,
    enterBossStaticFinale,
    completeMissionFoundry: (m: Mission) => completionActions.completeMissionFoundry(m),
    emptyStuck,
    setSimRunning,
    setGuides,
    setHoverId,
    setWireHintPosition,
    setWireFlash,
    completedMissions,
    buttonHeldId: () => buttonHeldId,
    clearButtonHeldId: () => {
      buttonHeldId = null;
    },
    endGestureUndoCapture,
    hoverRafRef: {
      get: () => hoverRaf,
      set: (next: number) => {
        hoverRaf = next;
      },
    },
    loadCircuitSnapshot,
    setCircuitLibrary,
    setNextUnlockToast,
    patchFoundry,
    getArmFoundryModule: () => armFoundryModule,
    runSimSync,
    wireFlashTimerRef: {
      get: () => wireFlashTimer,
      set: (next: number) => {
        wireFlashTimer = next;
      },
    },
    clearWireOriginAndGesture: () => {
      wireOrigin = null;
      wireGesture = 0;
    },
    setWireOriginValue: (origin: typeof wireOrigin) => {
      wireOrigin = origin;
    },
    screenPixelsToWorldDistance,
    canAwardMissionClear,
    coachToastCopy,
    marqueeStatusPlan,
    setWireConnectionPreview,
    setRightOpen,
    foundryFloor,
    setImplLevel,
    setPredictionLocked,
    runCoachMissionCheck: () => (runMissionCheckRef.current ?? runMissionCheck)(),
  };

  // Finish-wire wrapper — extracted verbatim into studioWireFinishHost.ts; the
  // snap is the only per-call input, everything else rides on the s closure.
  const studioWireFinishAction = createStudioWireFinishAction(s);
  const studioPointerMoveAction = createStudioPointerMoveAction(s);

  function onPointerMove(e: PointerEvent) {
    studioPointerMoveAction(e);
  }

  const selectionActions = createStudioSelectionActions(studioSelectionPorts(s));
  const {
    clipboardForSelection,
    doGroup,
    copySelectionText,
    copySelection,
    snapAllToGrid,
    snapSelectionToGrid,
    flipSelection,
    rotateSelection,
    renameSelectedWire,
    groupSelection,
    ungroupSelection,
    cycleZOrder,
    toggleLockSelection,
    invertSelection,
    selectAllWires,
    selectAllComponents,
  } = selectionActions;

  function selectedWireHandleViews() {
    cameraRevision();
    const view = renderer;
    if (!view) return [];
    const wire = wires().find((candidate) => selectedWireIds().includes(String(candidate.id)));
    if (!wire) return [];
    const points = [...flatWirePoints(wire.points)];
    return wireSegmentHandles(points).map((handle) => ({
      ...handle,
      wireId: String(wire.id),
      points,
      screen: worldToScreen(view.getCamera(), handle),
    }));
  }

  const leftoverSelection = createStudioLeftoverSelectionActions(studioLeftoverPorts(s));
  const {
    copyComponentStyle,
    pasteComponentStyle,
    replaceSelectionType,
    selectSameType,
    clearSelection,
    deleteSelection,
    duplicateSelection,
    mirrorDuplicate,
    cutSelection,
    pasteSelection,
    alignSelection,
    distributeSelection,
    doUngroup,
    growSelection,
    selectConnectedWires,
    cycleSelectionAtCursor,
    onCanvasContextMenu,
  } = leftoverSelection;

  studioRefreshController = createStudioRefreshController(studioRefreshPorts(s));

  const pointerDownController = createPointerDownController(studioPointerDownPorts(s));

  function onPointerDown(event: PointerEvent) {
    pointerDownController.handle(event);
  }

  /** Pointer left the canvas: drop the place ghost so it never lingers frozen. */
  function clearPlacePreview() {
    setCursorWorld({ x: Number.NaN, y: Number.NaN });
  }

  function onPointerLeave() {
    clearPlacePreview();
    onPointerUp();
  }

  function onPointerUp() {
    applyStudioPointerUp(s);
  }

  const cameraEffects = createCameraEffects({
    renderer: () => renderer ?? null,
    viewport: () => canvasEl ?? null,
    bounds: () => {
      const ids = selectedIds();
      const all = components();
      return {
        bounds: selectionBoundsOf(
          ids.length ? ids : all.map((component) => component.id),
          all,
          componentSize,
        ),
        selectionOnly: ids.length > 0,
      };
    },
    onZoom: setZoomLabel,
    onRefresh: () => {
      setCameraRevision((revision) => revision + 1);
      refresh();
    },
    onStatus: (kind) => {
      const plan = cameraStatusPlan(kind);
      setStatus(
        "action" in plan
          ? t(plan.key, localeId()).replace("{action}", t(plan.action, localeId()))
          : t(plan.key, localeId()),
      );
    },
  });
  function onWheel(event: WheelEvent) {
    cameraEffects.wheel(event);
  }
  function fitSelection() {
    cameraEffects.fit();
  }
  function centerOnSelection() {
    cameraEffects.center();
  }
  function nudgeZoom(direction: 1 | -1) {
    cameraEffects.nudge(direction);
  }
  function resetZoom() {
    cameraEffects.reset();
  }

  const keyboardHandler = createStudioKeyboardOwner({
    locale: localeId,
    grid: GRID,
    paused: pausedStudio,
    settingsOpen,
    moreOpen,
    commentMode,
    wireDraft,
    wireActive,
    magnet,
    blueprintStamp,
    drag,
    selectedIds,
    selectedWireIds,
    selectedGroupId,
    tool,
    armedFoundry: armedFoundryMod,
    setPausedStudio,
    setQuitConfirm,
    setSettingsOpen,
    setMoreOpen,
    setCommentMode,
    setStatus,
    setWireDraft,
    setWirePreviewPts,
    setMagnet,
    setWireActive,
    clearWireGesture: () => {
      wireGesture = 0;
      wireOrigin = null;
    },
    setBlueprintStamp,
    setTool,
    setDrag,
    setSelectedIds,
    setSelectedWireIds,
    setSelectedGroupId,
    clearArmedFoundry: () => setArmedFoundryMod(null),
    setSettingsSupportOpen,
    setKeyboardTip,
    invertSelection,
    toggleLock: toggleLockSelection,
    groupSelection,
    ungroupSelection,
    renameWire: renameSelectedWire,
    binding: () => (binding ? { id: binding.circuitId } : undefined),
    listWires: () => (binding ? listWires(binding) : []),
    dispatchJunction: (position, wireId) =>
      dispatchDocumentCommand({ type: "junction.add", position, wireIds: [wireId as WireId] }),
    refresh,
    createWire: createWireFromKeyboard,
    lastPlaceType,
    choosePlaceType,
    freezeSimulation: freezeSim,
    beginSpacePan: () => setSpaceDown(true),
    history: performHistory,
    bringToFront: (ids) => {
      if (binding) bringToFront(binding, [...ids]);
    },
    sendToBack: (ids) => {
      if (binding) sendToBack(binding, [...ids]);
    },
    bringForward: (ids) => {
      if (binding) bringForward(binding, [...ids]);
    },
    sendBackward: (ids) => {
      if (binding) sendBackward(binding, [...ids]);
    },
    layers: circuitLayers,
    activeLayerId,
    selectLayer,
    copyStyle: copyComponentStyle,
    pasteStyle: pasteComponentStyle,
    copySelectionText: () => {
      void copySelectionText();
    },
    copySelection,
    cutSelection,
    rotateSelection,
    alignSelection,
    setFlowAnim,
    fitSelection,
    setGuidesEnabled,
    setMagnetEnabled,
    setShowGrid,
    snapSelection: snapSelectionToGrid,
    flipSelection,
    pasteSelection,
    mirrorDuplicate,
    duplicateSelection,
    selectAllWires,
    selectAllComponents,
    selectSameType,
    replaceSelectionType,
    centerSelection: centerOnSelection,
    resetZoom,
    cycleSelection: cycleSelectionAtCursor,
    deleteSelection,
    components,
    dispatchNudge: (commands) =>
      dispatchDocumentCommand({ type: "batch", commands: [...commands] }),
    focusCanvas: () => canvasEl?.focus({ preventScroll: true }),
    testMission: () => (runMissionCheckRef.current ?? runMissionCheck)(),
    setLeftPanel,
  });

  function onKeyDown(e: KeyboardEvent) {
    keyboardHandler(e);
  }

  function onKeyUp(e: KeyboardEvent) {
    if (e.code === "Space") setSpaceDown(false);
  }

  const importExport = createStudioImportExportActions(studioImportExportPorts(s));
  const {
    importCircFile,
    exportGit,
    exportVhdl,
    exportVerilog,
    scalarHdlCodeOrReport,
    buildPackedHdlDesign,
    onImportFile,
  } = importExport;

  function runAgentBuilder() {
    runStudioAgentBuilder({
      locale: localeId(),
      role,
      aiEnabled: () => missionAssist().aiEnabled,
      componentCount: () => components().length,
      snapshotProposal: (agent) => snapshotCircuit(agent.proposal),
      liveSnapshot: () =>
        binding
          ? {
              components: listComponents(binding).map((component) => ({
                id: String(component.id),
                typeId: component.typeId,
                x: component.x,
                y: component.y,
                label: component.label ?? "",
              })),
              wires: listWires(binding).map((wire) => ({
                id: String(wire.id),
                points: [...wire.points],
              })),
            }
          : null,
      diffProposal: diffProposalDraft,
      setProposalDraft,
      setSelectedGhostIds,
      setProposalDiff,
      setProposalStatus,
      setAgentLog,
      setStatus,
      setAgentOpen,
      setRail,
      refresh,
    });
  }

  const proposalPorts = () => ({
    locale: localeId(),
    role,
    canMutate: () => !!binding && !!collaborationController?.canMutate(),
    draft: proposalDraft,
    selectedGhostIds,
    snapshotCircuit,
    dispatchPlacement: (command: Parameters<typeof dispatchDocumentCommand>[0]) =>
      dispatchDocumentCommand(command),
    setProposalDraft: () => setProposalDraft(null),
    setProposalDiff: () => setProposalDiff(null),
    setSelectedGhostIds,
    setProposalStatus,
    appendAgentLog: (line: string) => setAgentLog((prev) => [...prev, line]),
    setSeededEmpty,
    refresh,
    setStatus,
  });
  const acceptProposal = (onlySelected = false) =>
    acceptStudioProposal(proposalPorts(), onlySelected);
  const rejectProposal = () => rejectStudioProposal(proposalPorts());

  const peerScreen = (p: { x: number; y: number }): { left: string; top: string } => {
    const view = renderer;
    return peerScreenCss(p, view ? (point) => worldToScreen(view.getCamera(), point) : null);
  };

  // Inspect / explain / fail-trace / ERC-locate — extracted verbatim into
  // studioInspectActions.ts.
  const inspectActions = createStudioInspectActions({
    locale: localeId,
    binding: () => binding,
    selectedOne,
    nodeByCompPin,
    probeRows: () => probeRows(),
    missionCheck,
    lastFailTrace,
    simRunning,
    setSimRunning,
    runSim,
    components,
    wires,
    inputDrives: inputDrives as never,
    setInputDrives: setInputDrives as never,
    setSelectedIds,
    setSelectedWireIds,
    signalNames,
    lastEngine: () => lastEngine,
    setSimulationDiagnostic: setSimulationDiagnostic as never,
    setExplanation: setExplanation as never,
    setDebugOpen,
    setInspectorTab: setInspectorTab as never,
    setRightPanelOpen,
    setStatus,
    track: track as never,
    fitSelection,
  });
  const { askWhy, askWhyOnFail, inspectNode, locateErcIssue } = inspectActions;

  // Export / media / circuit-ops placement actions — extracted verbatim into
  // studioCircuitOpsActions.ts.
  const downloadUrl = (url: string, filename: string) => {
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportMediaActions = createStudioExportMediaActions({
    locale: localeId,
    projectName: props.project.name,
    circuitName: props.circuitName,
    binding: () => binding,
    canMutate: () => !!collaborationController?.canMutate(),
    listComponents: () => (binding ? listComponents(binding) : []),
    listWires: () => (binding ? listWires(binding) : []),
    writeClipboard: (text: string) => navigator.clipboard.writeText(text),
    setStatus,
    track: track as never,
    canvas: () => canvasEl ?? null,
    downloadUrl,
    getDesktopBridge,
    restoreSnapshot: (next: unknown, snap: unknown) =>
      restoreSnapshot(next as CircuitBinding, snap as never),
    refresh,
    dispatch: dispatchDocumentCommand as never,
    layerId: activeLayerId,
    simRunning,
    setSimRunning,
    runSim,
    buildNetlist: () => completionActions.buildNetlist(),
    researchProg,
    setResearchProg,
    grantAchievement,
  });
  const {
    exportPng,
    copyRemixJson,
    placeCircuitOps,
    placeFsmExample,
    exportFsmBluespec,
    exportNetlistBluespec,
    placeCpuFactory,
    doResearch,
  } = exportMediaActions;
  function desktopSaveCircuit() {
    void exportMediaActions.desktopSaveCircuit();
  }
  function desktopOpenCircuit() {
    void exportMediaActions.desktopOpenCircuit();
  }
  // Export / starter-seed wrappers — extracted verbatim into studioExportWrappers.ts.
  const exportWrappers = createStudioExportWrappers({
    refresh,
    locale: localeId,
    projectName: props.project.name,
    circuitName: props.circuitName,
    binding: () => binding,
    role,
    canMutate: () => !!collaborationController?.canMutate(),
    setStatus,
    track: track as never,
    listComponents: () => (binding ? listComponents(binding) : []),
    listWires: () => (binding ? listWires(binding) : []),
    dispatchGenerated: (command: BatchEditorCommand) => dispatchDocumentCommand(command),
    fitCircuitToView,
    runSim,
    buildNetlist: () => completionActions.buildNetlist(),
    rendererScene: () => renderer?.getScene(),
    downloadBlob: (blob, name) => downloadUrl(URL.createObjectURL(blob), name),
    writeClipboard: (text) => navigator.clipboard.writeText(text),
    setSeededEmpty,
    choosePlaceType,
    setInputDrives: setInputDrives as never,
    inputDrives: inputDrives as never,
    setInspectorTab: setInspectorTab as never,
    setSelectedIds: setSelectedIds as never,
    setRightPanelOpen,
    seedDemo,
  });

  function runStarlarkSource(source: string, label = "generator") {
    return exportWrappers.runStarlarkSource(source, label);
  }
  function exportStarlark() {
    void exportWrappers.exportStarlark();
  }
  function exportBlif() {
    void exportWrappers.exportBlif();
  }
  function exportSvg() {
    exportWrappers.exportSvg();
  }
  function applyStarterSeed(kind: string) {
    exportWrappers.applyStarterSeed(kind);
  }

  function toggleWatch(node: string) {
    setWatches((w) => (w.includes(node) ? w.filter((x) => x !== node) : [...w, node]));
  }

  const probeRows = createMemo(() => {
    const packed = packedSimValues();
    const values: Record<string, string> = Object.keys(packed).length
      ? Object.fromEntries(
          Object.entries(packed).map(([node, value]) => [node, value.bits.join("")]),
        )
      : simValues();
    const names = signalNames();
    const rows = Object.entries(values)
      .map(([node, val]) => ({
        node,
        name: (names[node] ?? humanizeNode(node)).trim(),
        val,
      }))
      .filter((row) => {
        if (!row.name) return false;
        if (/net/i.test(row.name)) return false;
        if (/^n_/i.test(row.name)) return false;
        return true;
      });
    // Collapse duplicate labels (fanout nets share a name)
    const best = new Map<string, (typeof rows)[number]>();
    const rank = (v: string) => (v === "1" || v === "0" ? 2 : v === "Z" ? 1 : 0);
    for (const row of rows) {
      const prev = best.get(row.name);
      if (!prev || rank(String(row.val)) > rank(String(prev.val))) best.set(row.name, row);
    }
    return [...best.values()].sort((a, b) => a.name.localeCompare(b.name)).slice(0, 14);
  });

  function fitCircuitToView(pad = 56) {
    applyFitCircuitToView({
      ready: !!renderer && !!canvasEl,
      pad,
      components: binding ? listComponents(binding) : [],
      wires: binding ? listWires(binding) : [],
      measure: (component) => {
        if (component.typeId === "C-CODE") {
          const box = layoutCodeBlock(parseCodeBlock(component.code || defaultCodeBlockSource()));
          return { width: box.width, height: box.height };
        }
        const def = getComponentDef(component.typeId);
        return { width: def?.width ?? 40, height: def?.height ?? 28 };
      },
      viewport: { w: canvasEl?.clientWidth || 800, h: canvasEl?.clientHeight || 600 },
      getCamera: () => renderer!.getCamera(),
      setCamera: (camera) => renderer!.setCamera(camera),
      reducedMotion:
        forceReduceMotion() || !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,
      lerp: lerpCamera,
      bump: (zoom) => {
        setCameraRevision((revision) => revision + 1);
        setZoomLabel(formatZoom(zoom));
      },
      refresh,
      now: () => performance.now(),
      frame: requestAnimationFrame,
      fallback: () => {
        try {
          renderer!.setCamera(createCamera(fitFallbackCamera()));
          setCameraRevision((revision) => revision + 1);
          refresh();
        } catch {
          /* */
        }
      },
    });
  }

  installStudioDebugHooks({
    fit: (pad) => fitCircuitToView(pad ?? 72),
    debugBoard: () =>
      debugBoardSnapshot({
        bindingReady: !!binding,
        components: binding ? listComponents(binding) : [],
        wires: binding ? listWires(binding) : [],
        layers: circuitLayers(),
        activeLayerId: activeLayerId(),
        ghostOtherLayers: ghostOtherLayers(),
        missionId: activeMission()?.id ?? "",
        check: () => {
          const mission = activeMission();
          return mission && binding
            ? checkMission(mission, listComponents(binding), listWires(binding))
            : null;
        },
        camera: renderer?.getCamera?.(),
        tool: tool(),
        hasRenderer: !!renderer,
        sceneComps: renderer?.getScene?.()?.components ?? [],
        sceneWires: renderer?.getScene?.()?.wires ?? [],
        predictionLocked: getPredictionLocked(),
      }),
  });

  function runMissionCheck() {
    runMissionCheckRef.current = runMissionCheck;
    return executeStudioMissionCheck(studioMissionCheckPorts(s));
  }

  // Always expose latest check for browser QA / Steam smoke
  exposeStudioMissionCheck(runMissionCheck);

  // Mission-open UI sync + static finale (extracted; ports capture app signals).
  const missionUi = createStudioMissionUiActions({
    locale: localeId,
    requiresPrediction: effectiveRequirePrediction,
    setActiveMissionId,
    timedSim,
    setTimedSim,
    setImplLevel,
    setBlueprintMode,
    setSimValues: (values) => setSimValues(values),
    setBossPhase,
    setPredictionLocked,
    setMissionCheckGate,
    seedMissionBoard: (m, opts) => seedMissionBoard(m, opts),
    setInspectorTab,
    setRightPanelOpen,
    setStatus,
  });

  const demandNudge = createDemandNudgeAction({
    locale: localeId,
    demandNudgeSeen,
    demandLevel,
    setDemandNudgeSeen,
    setDemandLevel,
    setNextUnlockToast,
  });

  // Mission open/advance/seed flow (extracted; re-arms clearAdvanceApi on first open).
  const missionFlow = createStudioMissionFlowActions({
    locale: localeId,
    projectId: props.project.id,
    missions: MISSIONS,
    activeMission,
    completedMissions: () => completedMissions(),
    campaignForUnlocks: () => campaignForUnlocks(),
    clearAdvanceApi,
    binding: () => binding,
    canMutate: () => !!collaborationController?.canMutate(),
    listBindingComponents: () => listComponents(binding!),
    listBindingWires: () => listWires(binding!),
    listBindingJunctions: () => listJunctions(binding!),
    dispatchClear: dispatchDocumentCommand,
    clearBoard: () =>
      dispatchDocumentCommand(
        clearCircuitCommand({
          componentIds: listComponents(binding!).map((component) => String(component.id)),
          wireIds: listWires(binding!).map((wire) => String(wire.id)),
          junctionIds: listJunctions(binding!).map((junction) => String(junction.id)),
        }),
      ),
    refresh,
    applyStarterSeed,
    syncMissionUi,
    persistWorkspaceMode,
    setActiveMission: (mission) => setActiveMission(mission),
    setBlueprintMode: (on) => setBlueprintMode(on),
    setSimValuesEmpty: () => setSimValues({}),
    setLabHint,
    setMissionCheck,
    setMissionOpen,
    setSelectedIds: (ids) => setSelectedIds(ids),
    setSelectedWireIds: (ids) => setSelectedWireIds(ids),
    setTool: (tool) => setTool(tool),
    setEdgeWave: (wave) => setEdgeWave(wave),
    simRunning: () => simRunning(),
    setSimRunning: (on) => setSimRunning(on),
    requirePrediction: effectiveRequirePrediction,
    stayOnClear: () => stayOnClear(),
    setOnboard: (next) => setOnboard(next),
    setCompletedMissions: (ids) => setCompletedMissions(ids),
    setAchievements: (state) => setAchievements(state),
    bumpCheck: () => setCheckEpoch((n) => n + 1),
    setInspectorTab,
    setRightPanelOpen,
    setStatus,
  });

  const seedMissionBoard = (m: Mission, opts?: { force?: boolean }) =>
    missionFlow.seedMissionBoard(m, opts);
  const restoreActiveMissionSeed = () => missionFlow.restoreActiveMissionSeed();
  const focusCmosForge = () => missionFlow.focusCmosForge();
  const focusPredictCoach = () => missionFlow.focusPredictCoach();

  // Mission completion / contract frame / netlist / sim-sync actions — extracted
  // verbatim into studioCompletionActions.ts; clockTimer/lastEngine/waveT/
  // prevBreakValues stay app-owned via closure ports.
  const completionActions = createStudioCompletionActions({
    locale: localeId,
    projectId: props.project.id,
    circuitId: props.circuitId,
    binding: () => binding,
    canMutate: () => !!collaborationController?.canMutate(),
    effectiveRequirePrediction,
    activeMission,
    celebrate,
    setStatus,
    refresh,
    dispatchDocumentCommand: dispatchDocumentCommand as never,
    recordRetry: (missionId) => studyEvents.recordRetry(missionId),
    setLastFailTrace,
    circuitLibrary,
    setSimulationDiagnostic: setSimulationDiagnostic as never,
    boardCostSnap: () => boardCostSnap(),
    foundryFloor,
    patchFoundry,
    hasCmosForgeOpened,
    implLevel: implLevel as never,
    completedMissions,
    setCompletedMissions,
    setMissionCheck,
    setCheckEpoch,
    clearTakeaway,
    shouldOfferFold,
    stageToast,
    setCampaignTick,
    researchProg,
    setResearchProg,
    unlockProg,
    setUnlockProg,
    maybeNudgeDemandAfterClear,
    masteryState,
    setMasteryState,
    ownershipState,
    setOwnershipState,
    blueprintMode,
    grantAchievement,
    boardBudget,
    playClearChime,
    playFailPulse,
    focusCmosForge,
    setInspectorTab: setInspectorTab as never,
    setRightPanelOpen,
    setGhostToast,
    setStageToast,
    setStageToastUnlocks,
    setStageToastNextId,
    setLabHint,
    setNextUnlockToast,
    setClearNextLabId,
    setClearedToast,
    setCelebrate,
    setFailKind: setFailKind as never,
    markStudioOnboardAfterClear: () =>
      markStudioOnboardAfterClear((step) => setOnboard(markOnboardStep(step))),
    completeStudy: completeStudyTask,
    track: track as never,
    documentRevision,
    listComponents: () => (binding ? listComponents(binding) : []),
    listWires: () => (binding ? listWires(binding) : []),
    listJunctions: () => (binding ? listJunctions(binding) : []),
    packedInputValueFor,
    inputDrives: inputDrives as never,
    clockPhase,
    timedSim,
    simRunning,
    setSimRunning,
    componentDisplayName,
    pinSignalName,
    breakpoints,
    prepareWaveSession,
    controller: simulationController,
    updateErcDiagnostics,
    rememberPacked: (presentation) => {
      lastEngine = null;
      waveT = presentation.waveTime;
      prevBreakValues = presentation.breakpoint.previous;
    },
    rememberScalar: (session, presentation) => {
      lastEngine = session as SimulationSession | null;
      waveT = presentation.waveTime;
      prevBreakValues = presentation.breakpoint.previous;
    },
    setSimTimePs,
    setWireFlow,
    setSimValues,
    setPackedSimValues,
    setNodeByCompPin,
    setSignalNames,
    setWaveHistory,
    setBreakArmed,
    setSimStats,
    onBreakpoint: () => {
      if (clockTimer) {
        clearInterval(clockTimer);
        clockTimer = undefined;
      }
    },
    pulseSpeaker: pulseSpeakerFromValues,
    setSimNote,
    collapse,
    missionOpen,
    recordError: (id, code) => studyEvents.recordError(id, code),
    stuckState,
    noteMissionCheckFail,
    setStuckState,
    setStuckOpen,
    throughput: () => throughputTrace,
    setThroughput,
    commitThroughput: (next) => {
      throughputTrace = next as typeof throughputTrace;
    },
    lastBottleneck: () => throughput()?.bottleneck ?? null,
    components,
    wireCount,
    bossPhase,
    enterBossStaticFinale,
  });

  // Workspace snapshot / mode persistence / backup / retry — extracted verbatim
  // into studioWorkspacePersistActions.ts.
  const workspacePersistActions = createStudioWorkspacePersistActions({
    projectLive,
    binding: () => binding,
    circuitId: () => props.circuitId,
    projectId: () => props.project.id,
    setProjectLive,
    setStatus,
    locale: localeId,
    documentSession: () => documentSession,
    retryingPersistence,
    setRetryingPersistence,
  });

  function currentWorkspaceProject(): ProjectDocument {
    return workspacePersistActions.currentWorkspaceProject();
  }

  function persistWorkspaceMode(mode: "freeplay" | "mission", missionId?: string) {
    workspacePersistActions.persistWorkspaceMode(mode, missionId);
  }

  function downloadCurrentWorkspaceBackup() {
    workspacePersistActions.downloadCurrentWorkspaceBackup();
  }

  async function retryCurrentDocumentPersistence(): Promise<void> {
    await workspacePersistActions.retryCurrentDocumentPersistence();
  }

  function syncMissionUi(m: Mission | null) {
    missionUi.syncMissionUi(m);
  }

  function enterBossStaticFinale() {
    missionUi.enterBossStaticFinale();
  }
  const canPlace = () => !!binding && !!collaborationController?.canMutate();
  const dispatchGenerated = (placement: {
    components: readonly { typeId: string; x: number; y: number; label?: string; code?: string }[];
    wires: readonly {
      points: readonly { x: number; y: number }[];
      label?: string;
      bitWidth?: number;
    }[];
  }) => dispatchDocumentCommand(generatedPlacementCommand(placement, { layerId: activeLayerId() }));
  const advanceOwn = (id: string, state: Parameters<typeof advanceModule>[2]) =>
    setOwnershipState(advanceModule(ownershipState(), id, state));
  const placeElaboratedNet = (kind: "not" | "and" | "or" | "nand" | "nor" | "xor" | "xnor") =>
    applyPlaceElaboratedNet({
      ready: canPlace(),
      locale: localeId(),
      kind,
      elaborateExpr,
      placementFromNetwork,
      dispatch: dispatchGenerated,
      refresh,
      runSim,
      setStatus,
      openProps: () => setInspectorTab("props"),
    });
  const placeCodeToCircuit = (src?: string) =>
    applyPlaceCodeToCircuit({
      ready: canPlace(),
      locale: localeId(),
      src,
      selectedCode: selectedOne()?.code,
      dispatch: dispatchGenerated,
      estimate: estimateAreaDelay,
      grantAchievement,
      refresh,
      runSim,
      setStatus,
    });
  const placeAluBitNest = () =>
    applyPlaceAluBitNest({
      ready: canPlace(),
      locale: localeId(),
      dispatch: dispatchGenerated,
      advanceOwnership: advanceOwn,
      refresh,
      runSim,
      setStatus,
    });
  const placePocketModule = (moduleId: string) =>
    applyPlacePocketModule({
      ready: canPlace(),
      locale: localeId(),
      moduleId,
      componentCount: components().length,
      dispatchPlace: dispatchDocumentCommand,
      layerId: activeLayerId,
      advanceOwnership: advanceOwn,
      refresh,
      setStatus,
    });
  const placeMinispecExample = (src: string) =>
    applyPlaceMinispecExample({
      ready: canPlace(),
      locale: localeId(),
      src,
      elaborate: elaborateMinispec,
      elaborateExpr,
      placementFromNetwork,
      placementFromVectorNetwork,
      dispatch: dispatchGenerated,
      estimate: estimateAreaDelay,
      refresh,
      runSim,
      setStatus,
      openProps: () => setInspectorTab("props"),
    });
  const resetAllProgress = () => missionFlow.resetAllProgress();

  // --- Foundry floor / width / seq HUD bridge (Steam factory spine) ---
  const [hierarchyBlock, setHierarchyBlock] = createSignal<Extract<
    HierarchyGateResult,
    { ok: false }
  > | null>(null);

  const boardOverlayOwner = createStudioBoardOverlayOwner({
    activeMission,
    locale: localeId,
    clearedToast,
    clearAdvanceLeft,
    pathChoiceNeeded,
    missionCheck,
    boardBudget,
    factoryScore,
    failKind,
    focusPref,
    hasCmosForgeOpened,
    onboard,
    predLockedUi,
    components,
    setHierarchyBlock,
    boardCostSnap,
    foundryFloor: () => foundryFloor(),
    wireCount,
    stuckState,
    implLevel,
    bossPhase,
  });
  const {
    notTipSnap,
    missionClearedModel,
    collapseFailureModel,
    primaryNext,
    boardRescueModel,
    boardWireBridgeModel,
  } = boardOverlayOwner;

  const [edgeWave, setEdgeWave] = createSignal<EdgeWaveSample[]>([]);
  const edgeWaveStrip = createMemo(() => formatEdgeWaveStrip(edgeWave()));
  const timingCoachSnap = createMemo(() =>
    localizeTimingCoach(analyzeEdgeTiming(edgeWave()), localeId()),
  );
  const wallMeterSnap = createMemo(() => {
    const mid = activeMission()?.id;
    const cost = boardCostSnap();
    return wallMeterFrom(mid, cost, foundryFloor(), localeId());
  });
  const completedCountChrome = createMemo(() => completedCountChromeFrom(loadMissionProgress()));
  const labDockOpenChrome = createMemo(() =>
    labDockOpenChromeFrom(activeMission()?.id, completedCountChrome(), loadCampaign().difficulty),
  );
  const seqCoachSnap = createMemo(() => seqCoachSnapFrom(activeMission()?.id, components()));

  // Foundry floor width-stamp / clock-tree / primary-next actions — extracted verbatim
  // into studioFoundryWidthActions.ts; instantiated here AFTER wallMeterSnap because
  // stamp planning reads its `need`.
  const {
    armFoundryModule,
    stampWidthModules,
    chainWidthModules,
    distributeClockTree,
    sampleSeqLabeledValues,
    stepClockEdge,
    goFoundryFloorNav,
    runPrimaryNext,
  } = createStudioFoundryWidthActions({
    locale: localeId,
    binding: () => binding,
    canMutate: () => !!collaborationController?.canMutate(),
    floor: foundryFloor,
    patchFoundry,
    setArmedFoundryMod,
    choosePlaceType,
    setStatus,
    wallMeterSnap,
    components,
    snapToGrid,
    dispatchDocumentCommand,
    activeLayerId,
    setTool,
    simRunning,
    setSimRunning,
    runSim,
    refresh,
    probeRows,
    nodeByCompPin,
    inputDrives,
    lastEngine: () => lastEngine,
    clockPhase,
    setClockPhase,
    edgeWave,
    setEdgeWave,
    projectId: props.project.id,
    liveProject: () => projectLive(),
    fallbackProject: props.project,
    setProjectLive,
    onSelectCircuit: props.onSelectCircuit,
    primaryNext,
    goNextMission,
    runMissionCheckRef,
    setMissionOpen,
    setInspectorTab,
    setRightPanelOpen,
  });
  // Blueprint save/place — extracted verbatim into studioBlueprintModuleActions.ts.
  const blueprintModuleActions = createStudioBlueprintModuleActions({
    binding: () => binding,
    canMutate: () => !!collaborationController?.canMutate(),
    selectedIds,
    circuitLibrary,
    blueprints,
    setBlueprints,
    setSelectedIds,
    setBlueprintStamp: (stamp) => setBlueprintStamp(stamp),
    setTool,
    setStatus,
    locale: localeId,
    track,
    dispatchDocumentCommand,
    refresh,
    runSim: () => runSim(),
  });

  // Canvas double-click nav + wire orthogonalization — extracted verbatim into
  // studioCanvasNavActions.ts.
  const canvasNavActions = createStudioCanvasNavActions({
    renderer: () => renderer,
    binding: () => binding,
    components,
    componentDefSize: (typeId) => {
      const def = getComponentDef(typeId);
      return { width: def?.width ?? 40, height: def?.height ?? 28 };
    },
    tool,
    hitTest,
    fitCircuitToView: () => fitCircuitToView(),
    setSelectedIds,
    setSelectedWireIds,
    setInspectorTab,
    setRightPanelOpen,
    projectId: () => props.project.id,
    circuitId: () => props.circuitId,
    setModuleStack,
    onSelectCircuit: props.onSelectCircuit,
    setImplLevel,
    markCmosForgeOpened,
    grantAchievement,
    setStatus,
    locale: localeId,
    refresh,
  });

  const onFoundryFloor = createMemo(() => {
    const p = projectLive();
    return isFoundryFloorCircuit(props.circuitId, {
      circuits: p.circuits.map((c) => ({ id: String(c.id), name: c.name })),
      ...(p.metadata ? { metadata: { ...p.metadata } } : {}),
    });
  });

  function openMissionById(id: string, opts?: { forceSeed?: boolean }) {
    missionFlow.openMissionById(id, opts);
  }

  // CMOS inspect: each entry to sf.cmos-inv requires re-opening forge
  let lastCmosMission = "";
  createEffect(() => {
    const id = activeMission()?.id ?? "";
    if (id !== "sf.cmos-inv") {
      lastCmosMission = id;
      return;
    }
    if (lastCmosMission === "sf.cmos-inv") return;
    lastCmosMission = "sf.cmos-inv";
    patchSession({ cmosForgeOpened: false });
    try {
      delete document.documentElement.dataset.cmosOpen;
    } catch {
      /* */
    }
    setImplLevel("gate");
  });

  // Arm palette when entering I/O-only predict labs (and/mux/half-add).
  let lastArmedMission = "";
  createEffect(() => {
    const m = activeMission();
    const id = m?.id ?? "";
    const comps = components();
    const rec = recommendedPlaceType(m, comps);
    if (!id) return;
    // Re-arm when mission changes or when next gate becomes recommended (half-add XOR→AND)
    const armKey = `${id}:${rec ?? "done"}`;
    if (!rec) return;
    if (armKey === lastArmedMission && placeType() === rec) return;
    lastArmedMission = armKey;
    choosePlaceType(rec);
    setStatus(t("status.clickPlaceWire", localeId()).replace("{name}", rec.replace(/^C-/, "")));
  });

  function goNextMission() {
    missionFlow.goNextMission();
  }

  function saveBlueprint() {
    blueprintModuleActions.saveBlueprint();
  }

  function maybeNudgeDemandAfterClear() {
    demandNudge.maybeNudgeDemandAfterClear();
  }

  async function foldModule() {
    await applyStudioFoldModule(s);
  }

  function placeBlueprint(bp: Blueprint, at: { x: number; y: number }) {
    blueprintModuleActions.placeBlueprint(bp, at);
  }
  function enterModule(component: YComponent) {
    canvasNavActions.enterModule(component);
  }

  function onCanvasDblClick(e: MouseEvent) {
    canvasNavActions.onCanvasDblClick(e);
  }

  function orthogonalize(a: Point, b: Point): Point[] {
    return canvasNavActions.orthogonalize(a, b);
  }

  function runCoachAction() {
    applyStudioCoachAction(s);
  }

  const missionHostActions = createMissionHostActions({
    locale: localeId,
    activeMission,
    predictionDraft,
    setPredictionDraft,
    setPredLocked,
    setPredictionLocked,
    setOnboard,
    runSim,
    setBlueprintMode,
    setSimValues,
    setBossPhase,
    completedMissions,
    completeMissionFoundry: (m: Mission) => completionActions.completeMissionFoundry(m),
    markMissionComplete,
    setCompletedMissions,
    masteryState,
    setMasteryState,
    setPrediction,
    ownershipState,
    setOwnershipState,
    getPredictionLocked,
    setStatus,
    setMissionCheck,
    setMissionCheckGate,
    setCheckEpoch,
    openMissionById,
    goNextMission,
    setInspectorTab,
    setRightPanelOpen,
    runMissionCheck: () => {
      void (runMissionCheckRef.current ?? runMissionCheck)();
    },
    missionTitle: (mission) => missionCopy(mission.id, localeId(), mission).title || mission.title,
    onPathChosen: () => {
      setCheckEpoch((n) => n + 1);
      try {
        const stage =
          CURRICULUM_STAGES.find((entry) => entry.id === "boolean") || CURRICULUM_STAGES[0];
        const step = firstLabPathStep(stage) || stage?.labPath?.[0] || "sf.alu-or";
        openMissionById(step, { forceSeed: true });
        setStatus(
          t("status.pathLockedLab", localeId()).replace(
            "{step}",
            capsuleTitle(step, localeId()) || step,
          ),
        );
      } catch {
        setStatus(t("status.pathLocked", localeId()));
      }
    },
  });

  return (
    <CircuitStudioView
      ctx={{
        acceptProposal,
        achToast,
        achievements,
        activeLayerId,
        activeMission,
        agentLog,
        agentOpen,
        armFoundryModule,
        armedFoundryMod,
        askWhy,
        askWhyOnFail,
        assetQuery,
        assistLabelLocalized,
        beginGestureUndoCapture,
        binding,
        blueprintMode,
        blueprintStamp,
        boardBudget,
        boardRescueModel,
        boardWireBridgeModel,
        bossPhase,
        breakArmed,
        breakpoints,
        buildNetlist: () => completionActions.buildNetlist(),
        campaignEpoch,
        campaignForUnlocks,
        canRedo,
        canUndo,
        canvasEl,
        setCanvasEl,
        celebrate,
        chainWidthModules,
        checkEpoch,
        choosePlaceType,
        circImportReport,
        circuitLayers,
        circuitLibrary,
        cleanMode,
        clearFanfareKind,
        clearNextLabId,
        clearedToast,
        clockPhase,
        codeLang,
        collaborationController,
        collaborationState,
        collapse,
        collapseFailureModel,
        commentMode,
        compactShell,
        compareVersionId,
        completedCountChrome,
        completedMissions,
        componentCount,
        components,
        connectionVerdictCopy,
        controllerTip,
        copyRemixJson,
        coreCpiLive,
        crystallizeUnlock,
        ctxPos,
        currentWorkspaceProject,
        debugOpen,
        deckMode,
        demand,
        demandLevel,
        demandSatisfied,
        desktopInfo,
        dispatchDocumentCommand,
        distributeClockTree,
        doResearch,
        dockMoreOpen,
        documentRevision,
        downloadCurrentWorkspaceBackup,
        drag,
        edgeWaveStrip,
        effectiveRequirePrediction,
        enterModule,
        ercIssues,
        explanation,
        exportBlif,
        exportFsmBluespec,
        exportNetlistBluespec,
        exportPng,
        exportStarlark,
        exportStudyData,
        exportSvg,
        fitSelection,
        flatPalette,
        focusCmosForge,
        focusPredictCoach,
        focusPref,
        foldModule,
        forceReduceMotion,
        foundryFloor,
        gamepadConnected,
        gate1ReadinessPct,
        ghostOtherLayers,
        ghostToast,
        glossaryFocus,
        goFoundryFloorNav,
        goNextMission,
        grantAchievement,
        hierarchyBlock,
        hydrationState,
        iconOnlyAssets,
        implLevel,
        importOpen,
        importReport,
        inputDrives,
        inspectNode,
        inspectorTab,
        isEmpty,
        isaFamily,
        junctions,
        keyboardTip,
        labDockOpenChrome,
        labHint,
        lastFailTrace,
        leaveParentModule,
        leftPanel,
        leftPanelOpen,
        libCollapsed,
        livingDevice,
        livingGuideTip,
        localeId,
        locateErcIssue,
        masteryState,
        missionAssist,
        missionCheck,
        missionClearedModel,
        missionHostActions,
        mobileCodeOpen,
        moduleStack,
        moreOpen,
        muteSimSound,
        nextUnlockToast,
        nodeByCompPin,
        notTipSnap,
        nudgeZoom,
        observedComponentValues,
        onCanvasDblClick,
        onKeyDown,
        onKeyUp,
        onPointerDown,
        onPointerMove,
        onPointerLeave,
        onPointerUp,
        clearPlacePreview,
        onWheel,
        onboard,
        online,
        openMissionById,
        openSettingsSupport,
        ownershipFrontierSnap,
        ownershipState,
        packedSimValues,
        paletteFocus,
        paletteGroups,
        pathChoiceNeeded,
        pausedStudio,
        peerScreen,
        peers,
        perfMode,
        performHistory,
        persistWorkspaceMode,
        persistedRevision,
        persistenceError,
        placeAluBitNest,
        placeCodeToCircuit,
        placeCpuFactory,
        placeElaboratedNet,
        placeFsmExample,
        placeGestureReady,
        placeMinispecExample,
        placePocketModule,
        placeType,
        playMs,
        predLockedUi,
        predictionDraft,
        prevBreakValues,
        setPrevBreakValues,
        primaryNext,
        probeRows,
        projectLive,
        proposalDiff,
        proposalDraft,
        proposalStatus,
        props,
        quitConfirm,
        refresh,
        refreshCircuitLibrary,
        rejectProposal,
        renderer,
        repMode,
        researchProg,
        resetAllProgress,
        resetZoom,
        restoreActiveMissionSeed,
        retryCurrentDocumentPersistence,
        retryingPersistence,
        rightPanelOpen,
        role,
        runAgentBuilder,
        runCoachAction,
        runMissionCheck,
        runPrimaryNext,
        runSim,
        runStarlarkSource,
        sampleSeqLabeledValues,
        saveBlueprint,
        seedDemo,
        seedMissionBoard,
        selectLayer,
        selectedComponentCode,
        selectedIds,
        selectedOne,
        selectedWireHandleViews,
        selectedWireIds,
        selectionMenu,
        seqCoachSnap,
        setActiveMission,
        setActiveThreadId,
        setAgentOpen,
        setAssetQuery,
        setBlueprintMode,
        setBreakArmed,
        setBreakpoints,
        setCampaignEpoch,
        setCampaignTick,
        setCelebrate,
        setCheckEpoch,
        setCleanMode,
        setClearNextLabId,
        setClearedToast,
        setCodeLang,
        setCommentMode,
        setCompareVersionId,
        setCompletedMissions,
        setControllerTip,
        setCoreCpiLive,
        setDebugOpen,
        setDeckMode,
        setDemandLevel,
        setDockMoreOpen,
        setDrag,
        setEdgeWave,
        setFocusPref,
        setForceReduceMotion,
        setGhostOtherLayers,
        setGlossaryFocus,
        setIconOnlyAssets,
        setImplLevel,
        setImportOpen,
        setInspectorTab,
        setIsaFamily,
        setKeyboardTip,
        setLabHint,
        setLeftPanel,
        setLeftPanelOpen,
        setLibCollapsed,
        setLocaleId,
        setMissionCheck,
        setMissionOpen,
        setMobileCodeOpen,
        setModuleStack,
        setMoreOpen,
        setMuteSimSound,
        setOnboard,
        setPaletteFocus,
        setPausedStudio,
        setPerfMode,
        setPredictionDraft,
        setPredictionLockedSig,
        setProjectLive,
        setQuitConfirm,
        setRailChromeMode,
        setRepMode,
        setRightOpen,
        setRightPanelOpen,
        setSelectedIds,
        setSelectedWireIds,
        setSelectionMenu,
        setSettingsOpen,
        setSettingsSupportOpen,
        setShowGrid,
        setShowValues,
        setSimRunning,
        setStageToast,
        setStageToastNextId,
        setStageToastUnlocks,
        setStatus,
        setStayOnClear,
        setStuckOpen,
        setStuckState,
        setTimedSim,
        setTool,
        setTourStep,
        setUiScale,
        setVersionDiff,
        setVersionName,
        setVhdlOpen,
        setVizLens,
        setWaveHistory,
        setWireNameEditor,
        settingsOpen,
        settingsSupportOpen,
        showFullRailChrome,
        showValues,
        signalNames,
        simNote,
        simRunning,
        simStats,
        simTimePs,
        simValues,
        simulationDiagnostic,
        spaceDown,
        stageToast,
        stageToastNextId,
        stageToastUnlocks,
        stampWidthModules,
        status,
        stayOnClear,
        stepClockEdge,
        stuckOpen,
        stuckState,
        studyEvents,
        syncLayersFromDoc,
        threads,
        throughput,
        timedSim,
        timingCoachSnap,
        toggleInputDrive,
        toggleWatch,
        tool,
        tourStep,
        treeFocusRequest,
        uiScale,
        undo,
        unlockProg,
        versionDiff,
        versionName,
        versions,
        vhdlOpen,
        vhdlText,
        vizLens,
        wallMeterSnap,
        watches,
        waveHistory,
        waveT,
        setWaveT,
        wireActive,
        wireConnectionPreview,
        wireCount,
        wireHintPosition,
        wireNameEditor,
        wires,
        zoomLabel,
        versionActions,
        selectionActions,
        leftoverSelection,
        importExport,
      }}
    />
  );
}
