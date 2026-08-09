import { notTipForMission } from "../lib/notTip";
import { localizePrimaryNextDetail, localizePrimaryNextLabel } from "../lib/primaryNextCopy";
import { moduleStateCopy, pocketModuleCopy } from "../lib/ownershipCopy";
import {
  batch,
  createEffect,
  createMemo,
  createSignal,
  For,
  onCleanup,
  onMount,
  Show,
  untrack,
  ErrorBoundary} from "solid-js";
import { MissionRailHost } from "./MissionRailHost";
import { componentIdsInRect, selectionBoundsOf, wireIdsInRect } from "./selection/geometry";
import { applyMarqueeSelection, cycleSelectionId } from "./selection/model";
import { centerCameraOnBounds, fitCameraToBounds } from "./workspace/camera";
import {
  beginMarqueeGesture,
  beginMoveGesture,
  beginPanGesture,
  cameraForPanGesture,
  updateMarqueeGesture,
  type PointerGesture,
} from "./gestures/state";
import {
  dispatchEditorCommand,
  type AddWireCommand,
  type AtomicEditorCommand,
  type EditorCommand,
  type PlaceComponentCommand,
} from "./document/commands";
import { applyStarterSeed as applyStarterSeedImpl, resetStarterSeedGuard } from "./starterSeeds";
import { A } from "@solidjs/router";
import {
  addLayer,
  addWire,
  bindBroadcastSync,
  bindIdbPersistence,
  bringForward,
  bringToFront,
  captureVersion,
  createCircuitDoc,
  createThread,
  createUndoStack,
  defaultAwarenessState,
  deleteComponent,
  deleteThread,
  deleteWire,
  diffCircuits,
  diffProposalDraft,
  ensureDefaultLayers,
  getActiveLayerId,
  groupComponents,
  listComponents,
  listGroups,
  listLayers,
  listPeers,
  listRemoteCursors,
  listThreads,
  listWires,
  loadDocFromIdb,
  LocalAwareness,
  moveComponent,
  moveGroup,
  placeComponent,
  rebindCircuitDoc,
  replyToThread,
  resolveThread,
  restoreSnapshot,
  sendBackward,
  sendToBack,
  setActiveLayerId,
  setComponentFields,
  setLayers,
  setWireFields,
  snapshotCircuit,
  ungroup,
  applyVersionUpdate,
  type CircuitBinding,
  type CircuitDiff,
  type CircuitLayer,
  type NamedVersion,
  type UndoStack,
  type YComponent,
  type YGroup,
  type YThread,
  type YWire} from "@signal-foundry/collab";
import {
  getComponentDef,
  getVariant,
  isInstrumentType,
  listPalette,
  listPaletteAll,
  layoutSubcircuitBox,
  portsFromCircuitComponents,
  type ComponentDef} from "@signal-foundry/components";
import { type Guide,
  type Scene,
  CanvasRenderer,
  cameraForBounds,
  createCamera,
  formatZoom,
  lerpCamera,
  sceneToSvg,
  screenToWorld,
  snapToGrid,
  worldToScreen,
  zoomAt} from "@signal-foundry/renderer";
import { createComponentId, createWireId, type CircuitId, type ComponentId, type Point, type WireId } from "@signal-foundry/core";
// Point may be re-exported via renderer types
import {
  JsEngine,
  netlistFromCircuit,
  defaultCodeBlockSource,
  layoutCodeBlock,
  parseCodeBlock,
  type Logic,
  type Netlist,
  type NodeExplanation} from "@signal-foundry/simulator-js";
import { Button } from "@signal-foundry/ui";
import {
  modelBlueprintAnswer,
  scoreBlueprintAnswer, blueprintFailStatus, missionById,
  checkMission,
  markMissionComplete,
  loadMissionProgress,
  saveMissionProgress,
  MISSIONS,
  type Mission,
  type MissionCheck,
  coachFirstFail,
  buildScaffoldHint
} from "../lib/missions";
import { blueprintKeyPhrases } from "../lib/blueprintCopy";
import { seedForMissionId } from "../lib/missionSeed";
import { missionCheckMessageCopy } from "../lib/missionCheckCopy";
import { statusToolFailed } from "../lib/statusErrorCopy";
import { placeLabelsCopy, placeWhatCopy } from "../lib/placeTokenCopy";
import { explainSummaryCopy } from "../lib/explainSummaryCopy";
import { coachToastCopy } from "../lib/coachToastCopy";
import { syllabusSummary, hoursForMission, pathHoursLabel } from "../lib/syllabusHours";
import { glossaryTermsIn, glossaryEntryCopy } from "../lib/glossary";
import { missingSkillPrereqs, relatedMissionLinks } from "../lib/prereqs";
import { capsuleLockedReason, capsuleTitle, CURRICULUM_STAGES, remainingRequiredInCurrentStage, spineProgressLine, stageClearEvent, stageProgressSummary, currentStage, nextLabPathStep, firstLabPathStep, highestClearedStageIndex, labBeatProgress, labBeatHint, labPathBeatChunks, labBeatForCapsule,
  teachingSpineComplete} from "../lib/curriculumStages";
import { stageCopy } from "../lib/stageCopy";
import { MASTERY_DIMS } from "../lib/foundryCurriculum";
import { masteryDimCopy, domainCopy } from "../lib/foundryCopy";
import { markCertFinishedForDelay, delayedReadyOrDebug, msUntilDelayed, markStageForPathDelay, pathDelayedReady, markPathDelayedComplete } from "../lib/delayedRetrieval";
import { examPassed } from "../lib/examGate";
import {
  ONBOARD_STEPS,
  dismissOnboard,
  loadOnboard,
  markOnboardStep,
  onboardComplete,
  type OnboardState} from "../lib/onboardingChecklist";
import { onboardStepCopy } from "../lib/onboardCopy";
import { supportFaqItems, gate2TransferCatalog } from "../lib/supportFaq";
import { pathChallengeScore, setCampaignDifficulty, PATH_DIFFICULTIES,
  ARCHITECTURE_PATHS,
  chooseArchitecturePath,
  loadCampaign,
  saveCampaign,
  certificationComplete,
  needsPathChoice,
  certificationProgress,
  markGate1StaticReady,
  syncCampaignFromMissions,
  unlockedCapsuleIds} from "../lib/campaignPaths";
import { pathCopy, difficultyCopy } from "../lib/pathCopy";
import { nextMissionAfterClear } from "../lib/nextMission";

import { loadCrashes } from "../lib/telemetry";
import {
  applyCapsuleToOwnership,
  advanceModule,
  loadOwnership,
  pocketModuleSeed,
  POCKET_MODULES,
  type OwnershipState,
  ownershipFrontier} from "../lib/ownership";
import {
  computeReadiness,
  emptyMastery,
  loadMastery,
  markCapsuleComplete,
  readinessPercent,
  saveMastery,
  recordEvidence,
  setPrediction,
  type MasteryState} from "../lib/mastery";
import { elaborateMinispec, estimateAreaDelay } from "../lib/minispec";
import {
  defaultLevelForType,
  elaborateExpr,
  type ImplementationLevel} from "../lib/implementationDepth";
import { placementFromNetwork, placementFromVectorNetwork } from "../lib/elaboratePlace";
import { CmosForgePanel } from "./CmosForgePanel";
import { CoreLabPanel } from "./CoreLabPanel";
import { ShareCard } from "./ShareCard";
import { MissionPanel } from "./MissionPanel";
import { DebugPanel } from "./DebugPanel";
import { ThemeToggle } from "../components/ThemeToggle";
import { track } from "../lib/analytics";
import { type Blueprint, listBlueprints, saveBlueprint, createBlueprintFromSelection, deleteBlueprint } from "../lib/blueprints";
import { foldSelectionToModule } from "../lib/foldModule";
import { promoteFoldPorts, childHasIoPorts } from "../lib/promoteFoldPorts";
import { scopeToContractFrame, makeContractFramePlaceOpts, placeFrameOrigin, CONTRACT_TYPE, DEFAULT_FRAME_SIZE } from "../lib/contractFrame";
import { loadModuleStack, pushModuleParent, navigateModuleStack, clearModuleStack } from "../lib/modulePath";
import { getDesktopBridge } from "../lib/desktop";
import { themeResolved } from "../lib/theme";
import { assistForScaffold, assistForPathDifficulty } from "../lib/scaffoldAssist";

type WaveSample = { t: number; values: Record<string, Logic> };
type LibComp = {
  id: string;
  typeId: string;
  x: number;
  y: number;
  label?: string;
  variant?: string;
  refCircuitId?: string;
  code?: string;
};
type CircuitLibEntry = { components: LibComp[]; wires: Array<{ id: string; points: number[] }> };
type ProbeRow = { node: string; name: string; val: Logic };
type SimStats = {
  gateCount?: number;
  nodeCount?: number;
  high?: number;
  low?: number;
  unknown?: number;
  floating?: number;
  deltas?: number;
  oscillation?: boolean;
};
type EditorTool = string;
type StudioDiffPart = { id: string; typeId: string; label: string; x?: number; y?: number };
type StudioDiffMoved = { id: string; typeId: string; from: { x: number; y: number }; to: { x: number; y: number } };
type StudioCircuitDiff = {
  added: StudioDiffPart[];
  removed: StudioDiffPart[];
  moved: StudioDiffMoved[];
  changed: string[];
  wireAdded: string[];
  wireRemoved: string[];
  summary: string;
};

function copyTitleBlurb(meta?: { title?: string; blurb?: string } | null): { title?: string; blurb?: string } {
  const o: { title?: string; blurb?: string } = {};
  if (meta?.title !== undefined) o.title = meta.title;
  if (meta?.blurb !== undefined) o.blurb = meta.blurb;
  return o;
}

function toLibComp(c: {
  id: string | ComponentId;
  typeId: string;
  x: number;
  y: number;
  label?: string;
  variant?: string;
  refCircuitId?: string;
  code?: string;
}): LibComp {
  const row: LibComp = { id: String(c.id), typeId: c.typeId, x: c.x, y: c.y };
  if (c.label) row.label = c.label;
  if (c.variant !== undefined) row.variant = c.variant;
  if (c.refCircuitId !== undefined) row.refCircuitId = c.refCircuitId;
  if (c.code !== undefined) row.code = c.code;
  return row;
}

function toYComponents(
  list: { id: string; typeId: string; x: number; y: number; label?: string; variant?: string }[],
): YComponent[] {
  return list.map((c) => {
    const row: YComponent = {
      id: c.id as ComponentId,
      typeId: c.typeId,
      x: c.x,
      y: c.y,
      rotation: 0,
      label: c.label ?? "",
    };
    if (c.variant !== undefined) row.variant = c.variant;
    return row;
  });
}

function toYWires(list: { id: string; points: number[] }[]): YWire[] {
  return list.map((w) => ({ id: w.id as WireId, points: w.points }));
}


import {
  achievementById,
  achievementsForMission,
  loadAchievements,
  unlockAchievement,
  ACHIEVEMENTS,
  type AchievementId,
  type AchievementState,
} from "../lib/achievements";
import { achievementCopy } from "../lib/achievementCopy";
import { formatPlaytime, flushPlaySession, loadPlaytime, startPlaySession } from "../lib/playtime";
import { t, availableLocales, configuredLocale, setLocale, type LocaleId } from "../lib/i18n";
import { coachCtaLabel, gate1BossCtaLabel, coachTitleLabel } from "../lib/coachCta";
import { missionCopy,
  scaffoldHintCopy
} from "../lib/missionCopy";
import { componentCopy } from "../lib/componentCopy";
import { applyLocalBackup, collectLocalBackup, parseBackupJson } from "../lib/localBackup";
import { resetLocalProgress, SOFTLOCK_STRANGER_TIP, SOFTLOCK_STRANGER_LAW } from "../lib/softlockRecovery";
import { defaultDeckMode, persistDeckMode, applyDeckMode } from "../lib/deckDetect";
import { defaultMuteSimSound } from "../lib/muteDefault";
import { applyUiScale, persistUiScale, readUiScale } from "../lib/uiScale";
import { applyReduceMotion, persistReduceMotion, readReduceMotion } from "../lib/reduceMotion";
import { playClearFanfare, isUnderBudgetClear, bumpClearStreak, resetClearStreak, clearFanfareLabel, type FanfareKind } from "../lib/clearFanfare";
import { defaultPerfMode } from "../lib/perfDefault";
import { pulseHaptic } from "../lib/haptics";
import { queueSteamUnlock, emptyStuck, noteMissionCheckFail, stuckThreshold, type StuckState } from "../lib/steamBridge";
import {
  FIRST_HOUR_SOFTLOCK_TIP,
  CODE_AND_SOLUTION,
  PLA_SOP_SOLUTION,
  ADD2_SOLUTION,
  MUTEX_LIGHT_SOLUTION,
  aluOrTextbookPlan,
  andBridgeSegments,
  andTextbookPlan,
  branchPcTextbookPlan,
  canAwardMissionClear,
  cmosInvInspectSatisfied,
  cmpEqBridgeSegments,
  counter4TextbookPlan,
  firstLightBridgeSegments,
  firstLightTextbookPlan,
  fsmToggleBridgeSegments,
  fullAdderTextbookPlan,
  gate1BossNandBridgeSegments,
  gray2TextbookPlan,
  halfAddBridgeSegments,
  halfAddTextbookPlan,
  hasPrimaryAssembleCoach,
  muxBridgeSegments,
  muxTextbookPlan,
  needsAndWireBridge,
  orCoverTextbookPlan,
  needsOrCoverAssemble,
  orCoverBridgeSegments,
  needsOrCoverWireBridge,
  twoFfTextbookPlan,
  counter2TextbookPlan,
  romLutTextbookPlan,
  memBitTextbookPlan,
  trafficTextbookPlan,
  needsTrafficAssemble,
  jkFfTextbookPlan,
  needsJkFfAssemble,
  aluBitTextbookPlan,
  needsAluBitAssemble,
  needsMemBitAssemble,
  dec24TextbookPlan,
  needsDec24Assemble,
  priEncTextbookPlan,
  needsPriEncAssemble,
  needsRomLutAssemble,
  seq10TextbookPlan,
  needsSeq10Assemble,
  setupLiveTextbookPlan,
  needsSetupLiveAssemble,
  cmpGtTextbookPlan,
  needsCmpGtAssemble,
  needsCounter2Assemble,
  srNorTextbookPlan,
  needsSrNorAssemble,
  edgeRiseTextbookPlan,
  needsEdgeRiseAssemble,
  needsTwoFfAssemble,
  muxSpineSpec,
  muxSpineTextbookPlan,
  needsMuxSpineAssemble,
  needsMuxSpineWireBridge,
  binarySpineSpec,
  binarySpineTextbookPlan,
  binarySpineBridgeSegments,
  needsBinarySpineAssemble,
  needsBinarySpineWireBridge,
  needsBuildRescue,
  needsCmosOpen,
  needsCmpEqWireBridge,
  needsCodeAndFix,
  needsCoreLabSum,
  needsFirstLightWireBridge,
  needsFsmToggleWireBridge,
  needsFullAddAssemble,
  needsGate1BossWireBridge,
  needsHalfAddWireBridge,
  needsMuxWireBridge,
  needsRegHoldWireBridge,
  needsSeedRescue,
  needsShiftRegWireBridge,
  recommendedPlaceType,
  regHoldBridgeSegments,
  regW4TextbookPlan,
  regfile2TextbookPlan,
  ring3TextbookPlan,
  rv32iBuildSpineWires,
  rvDecodeTextbookPlan,
  shift2TextbookPlan,
  shiftRegBridgeSegments,
  shouldAcceptPlaceGesture,
  shouldArmWireAfterPlace,
  uartShiftTextbookPlan,
  widthCodeSolution,
  wireMagnetPx,
} from "../lib/firstHour";
import { budgetCoachCopy } from "../lib/budgetCoachCopy";
import { codeToCircuit, placeAluBitBlock } from "../lib/codeToCircuit";
import { detectFactoryOnBoard, scoreCpi } from "../lib/cpiModel";
import { markCoreLabPass, subscribeCoreLab, coreLabPassed, resetCoreLabPass } from "../lib/coreLabGate";
import { DEMO_PROGRAMS, runProgram, checkExpect } from "../lib/rv32iMini";
import { patchSession, getStudioSession, markCmosForgeOpened, hasCmosForgeOpened } from "../lib/studioSession";

import { setPredLocked, setPredDraft, resetPredGate, getPredictionLocked, getPredictionDraft, setMissionCheckGate, setActiveMissionId, getActiveMissionId, subscribePredGate, predictionMismatchLines } from "../lib/predGate";
import { SymbolIcon } from "../components/SymbolIcon";
import { LabCoachDock } from "./LabCoachDock";
import {
  CLEAR_AUTO_ADVANCE_MS,
  clearAdvanceLabel,
  shouldAutoAdvanceClear,
} from "../lib/clearAdvance";
import {
  labCoachDockAllowed,
  primaryNextAction,
  primaryNextVerb,
} from "../lib/labCoachPolicy";
import { missionTrackOf, missionWantsSeqLabels, missionWantsPinValues } from "../lib/missionTrack";
import { isPipeCoachMission } from "../lib/pipeCoach";
import { isCacheCoachMission } from "../lib/cacheCoach";
import { isDatapathCoachMission } from "../lib/datapathCoach";
import { isHandshakeCoachMission } from "../lib/handshakeCoach";
import { isFsmCoachMission } from "../lib/fsmCoach";
import { isRvCoachMission } from "../lib/rvCoach";
import { isBranchPcCoachMission } from "../lib/branchPcCoach";
import { preferredLabCoachTab } from "../lib/labCoachPolicy";
import {
  analyzeEdgeTiming,
  chainStatusLine,
  checkHierarchyWall,
  hierarchyReliefHint,
  clockTreeSegments,
  clockTreeStatusLine,
  computeFloorJobBayDelta,
  countSubcircuits,
  edgeStepStatusLine,
  ensureFoundryFloorCircuit,
  floorBayStatusLine,
  foreshadowHierarchyWall,
  formatEdgeWaveStrip,
  hierarchyReliefLabel,
  isFoundryFloorCircuit,
  jobTitleForMission,
  loadFoundryFloor,
  missionUsesFoundryFloor,
  needsClockTree,
  needsStampChain,
  pushEdgeWaveSample,
  edgeKind,
  recordGhostClear,
  registerFoldedModule,
  saveFoundryFloor,
  scoreFactory,
  sequentialCoach,
  stampChainSegments,
  stampRowOrigins,
  stampStatusLine,
  touchModuleUse,
  translateFlatPoints,
  wallBudgetMeter,
  type CostSnap,
  type EdgeWaveSample,
  type FoundryFloorState,
  type HierarchyGateResult,
} from "../lib/foundryFloor";
import { addCircuitToProject, loadProject, saveProject } from "../lib/projectStore";
import { localizeHierarchyMessage, localizeHierarchyReliefHint, localizeHierarchyReliefLabel } from "../lib/hierarchyWallCopy";
import { localizeGhostDelta } from "../lib/ghostDeltaCopy";
import { localizeWallMeter } from "../lib/wallMeterCopy";
import { localizeFactoryScore } from "../lib/factoryScoreCopy";
import { localizeTimingCoach } from "../lib/timingCoachCopy";
import {
  isFocusInspectorTab,
  loadFocusPref,
  saveFocusPref,
  shouldFocusChrome,
  shouldShowStatusInFocus,
  type FocusPref,
} from "../lib/focusMode";

import { exportProjectFolder, type ProjectDocument } from "@signal-foundry/project-model";
import {
  bindComponentNets,
  componentToCode,
  evaluateStarlarkSource,
  materializeCircuit,
  exampleInverterProgram,
  exampleHalfAdderProgram,
  netlistToBlif,
  netlistToVhdl,
  netlistToVerilog,
  type ComponentCodeLang,
  type ComponentHdlInput,
  compileFsmToCircuit,
  exampleTrafficFsm,
  exampleCounterFsm,
  architecturePackFromFsm,
  netlistToBluespec,
  fsmToBluespec} from "@signal-foundry/hdl";
import {
  RESEARCH_NODES,
  loadResearchProgress,
  saveResearchProgress,
  researchNode,
  syncMissionsToResearch,
  isNodeResearched,
  type ResearchProgress} from "../lib/researchTreeMulti";
import { CPU_FACTORIES, factoryById } from "../lib/cpuFactoriesMulti";
import { ISA_FAMILIES, loadIsaFamily, saveIsaFamily, type IsaFamilyId } from "../lib/isaLab";
import { isaFamilyCopy } from "../lib/isaCopy";
import { cpuFactoryCopy } from "../lib/cpuFactoryCopy";
import { computeThroughput, formatRate, type ThroughputSnapshot } from "../lib/throughput";
import {
  demandMet,
  demandProfile,
  easeDemand,
  estimatePixelHz,
  raiseDemand,
  type DemandLevel,
  type DemandProfile,
} from "../lib/demandDial";
import {
  isLivingEmitterType,
  sampleLivingDevice,
  type LivingEmitter,
} from "../lib/livingDevice";
import { livingDeviceGuide, type LivingGuideKind } from "../lib/livingDeviceGuide";
import {
  NORTH_STAR,
  VIZ_LENSES,
  type VizLens,
  REPRESENTATION_MODES,
  type RepresentationMode,
  SIM_MODES,
  type SimMode} from "../lib/productLenses";
import { lensTitle, lensLegend } from "../lib/lensCopy";
import { representationCopy } from "../lib/productModelCopy";
import {
  UNLOCKS,
  loadUnlocks,
  crystallize,
  syncMissionsToUnlocks,
  isUnlocked,
  type UnlockProgress} from "../lib/unlocks";
import { CodeView } from "./CodeView";
import { parseCircXml, type ImportReport } from "@signal-foundry/logisim-compat";
import { AgentRuntime } from "@signal-foundry/agent-runtime";
import { componentDisplayName, humanizeExplainText, humanizeNode, pinSignalName } from "./labels";
import { researchNodeCopy, unlockCopy, researchTrackCopy } from "../lib/researchCopy";

const GRID = 10;
const MAGNET = 26;

async function tryLoadWasm(): Promise<{ available: boolean }> {
  try {
    // Optional native/wasm sim — browser builds may omit it.
    return { available: false };
  } catch {
    return { available: false };
  }
}


export type CircuitStudioProps = {
  project: ProjectDocument;
  circuitId: string;
  circuitName: string;
  onSelectCircuit: (id: string) => void;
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
  const [armedFoundryMod, setArmedFoundryMod] = createSignal<{ id: string; ref: string; name: string } | null>(null);
  createEffect(() => setProjectLive(props.project));
  const [circuitLibrary, setCircuitLibrary] = createSignal<Record<string, CircuitLibEntry>>({});
  const [waveHistory, setWaveHistory] = createSignal<WaveSample[]>([]);
  let waveT = 0;
  const [wasmReady, setWasmReady] = createSignal(false);
  const [breakpoints, setBreakpoints] = createSignal<string[]>([]);
  const [breakArmed, setBreakArmed] = createSignal(false);
  let prevBreakValues: Record<string, string> = {};
  let buttonHeldId: string | null = null;

  let canvasEl: HTMLCanvasElement | undefined;
  let renderer: CanvasRenderer | undefined;
  let hoverRaf = 0;
  let binding: CircuitBinding | undefined;
  let awareness: LocalAwareness | undefined;
  let undo: UndoStack | undefined;
  let unbindPersist: (() => void) | undefined;
  let unbindBroadcast: (() => void) | undefined;
  let clockTimer: ReturnType<typeof setInterval> | undefined;
  let placeGestureReadyTimer: ReturnType<typeof setTimeout> | undefined;
  let documentRevisionValue = 0;
  const [placeGestureReady, setPlaceGestureReady] = createSignal(true);
  const [documentRevision, setDocumentRevision] = createSignal(0);
  const [persistedRevision, setPersistedRevision] = createSignal(0);

  function dispatchDocumentCommand(command: PlaceComponentCommand): ComponentId | null;
  function dispatchDocumentCommand(command: AddWireCommand): WireId | null;
  function dispatchDocumentCommand(command: Exclude<EditorCommand, PlaceComponentCommand | AddWireCommand>): void;
  function dispatchDocumentCommand(command: EditorCommand): ComponentId | WireId | null | void {
    if (!binding) return null;
    return dispatchEditorCommand(command, {
      placeComponent: (typeId, position, options) => placeComponent(binding!, typeId, position, options),
      moveComponent: (id, position, origin) => moveComponent(binding!, id, position, origin),
      deleteComponent: (id, origin) => deleteComponent(binding!, id, origin),
      updateComponent: (id, fields, origin) => setComponentFields(binding!, id, fields, origin),
      addWire: (points, options) => addWire(binding!, points, options),
      deleteWire: (id, origin) => deleteWire(binding!, id, origin),
      transact: (origin, run) => binding!.doc.transact(run, origin),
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
    setStatus(t("status.place", localeId()).replace("{name}", componentCopy(typeId, localeId(), { name: typeId.replace(/^C-/, "") }).name || typeId.replace(/^C-/, "")));
  }
  const [selectedIds, setSelectedIds] = createSignal<string[]>([]);
  const [selectedWireIds, setSelectedWireIds] = createSignal<string[]>([]);
  const [hoverId, setHoverId] = createSignal<string | null>(null);
  const [components, setComponents] = createSignal<YComponent[]>([]);
  const [wireCount, setWireCount] = createSignal(0);
  const [cursorWorld, setCursorWorld] = createSignal<Point>({ x: 0, y: 0 });
  const [wireDraft, setWireDraft] = createSignal<Point[] | null>(null);
  const [wireActive, setWireActive] = createSignal(false);
  const [wireFlash, setWireFlash] = createSignal<Point[] | null>(null);
  let wireFlashTimer = 0;
  /** Wire gesture — plain fields (not signals) so pointerdown is re-entrant safe */
  let wireGesture = 0;
  let wireOrigin: { x: number; y: number; compId: string; pinId: string } | null = null;
  let lastPlaceGestureAt = 0;
  let placeLockUntilUp = false;
  const [wirePreviewPts, setWirePreviewPts] = createSignal<Point[] | null>(null);
  const [magnet, setMagnet] = createSignal<Point | null>(null);
  const [status, setStatus] = createSignal(t("status.ready", configuredLocale()));
  const [simValues, setSimValues] = createSignal<Record<string, Logic>>({});
  const [nodeByCompPin, setNodeByCompPin] = createSignal<Record<string, string>>({});
  const [signalNames, setSignalNames] = createSignal<Record<string, string>>({});
  const [simRunning, setSimRunning] = createSignal(false);
  const [inputDrives, setInputDrives] = createSignal<Record<string, Logic>>({});
  const [clockPhase, setClockPhase] = createSignal<Logic>("0");
  const [clockOn, setClockOn] = createSignal(false);
  const [simNote, setSimNote] = createSignal(t("status.simIdle", configuredLocale()));
  const [peers, setPeers] = createSignal<
    { clientID: number; name: string; color: string; x: number; y: number; tool: string | null; selection: string[] }[]
  >([]);
  const [canUndo, setCanUndo] = createSignal(false);
  const [canRedo, setCanRedo] = createSignal(false);
  const [drag, setDrag] = createSignal<PointerGesture | null>(null);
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
  const [proposalDraft, setProposalDraft] = createSignal<
    {
      components: { id: string; typeId: string; x: number; y: number; label?: string }[];
      wires: { points: number[] }[];
      /** live AgentRuntime proposal doc for acceptInto */
      agent?: AgentRuntime;
    } | null
  >(null);
  const [selectedGhostIds, setSelectedGhostIds] = createSignal<string[]>([]);
  const [proposalStatus, setProposalStatus] = createSignal<"idle" | "draft" | "accepted" | "rejected">("idle");
  const [proposalDiff, setProposalDiff] = createSignal<StudioCircuitDiff | null>(null);
  const [versionDiff, setVersionDiff] = createSignal<StudioCircuitDiff | null>(null);
  const [compareVersionId, setCompareVersionId] = createSignal<string | null>(null);
  const [selectionClipboard, setSelectionClipboard] = createSignal<{
    comps: { typeId: string; dx: number; dy: number; label?: string; variant?: string; rotation?: 0 | 90 | 180 | 270 }[];
    wires: { points: { dx: number; dy: number }[] }[];
    originX: number;
    originY: number;
  } | null>(null);
  const [agentLog, setAgentLog] = createSignal<string[]>([]);
  const [rail, setRail] = createSignal<"design" | "sim" | "ai" | "compat">("design");
  const [seededEmpty, setSeededEmpty] = createSignal(false);
  const [zoomLabel, setZoomLabel] = createSignal("100%");
  const [showGrid, setShowGrid] = createSignal(true);
  const [magnetEnabled, setMagnetEnabled] = createSignal(true);
  const [guidesEnabled, setGuidesEnabled] = createSignal(true);
  const [styleClipboard, setStyleClipboard] = createSignal<{ label?: string; variant?: string } | null>(null);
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
  const [threads, setThreads] = createSignal<YThread[]>([]);
  const [activeThreadId, setActiveThreadId] = createSignal<string | null>(null);
  const [commentDraft, setCommentDraft] = createSignal("");
  const [commentMode, setCommentMode] = createSignal(false);
  const [peerList, setPeerList] = createSignal<
    { clientID: number; name: string; color: string; me: boolean; tool: string | null; selectionCount: number }[]
  >([]);
  const [meUser, setMeUser] = createSignal<{ id: string; name: string; color: string } | null>(null);
  const [selectedGroupId, setSelectedGroupId] = createSignal<string | null>(null);
  const [flowAnim, setFlowAnim] = createSignal(true);
  const [debugOpen, setDebugOpen] = createSignal(false);
  const [watches, setWatches] = createSignal<string[]>([]);
  const [explanation, setExplanation] = createSignal<NodeExplanation | null>(null);
  const [simStats, setSimStats] = createSignal<SimStats | null>(null);
  const [inspectorTab, setInspectorTab] = createSignal<"props" | "code" | "mission" | "research" | "arch" | "debug" | "share">("mission");
  const [codeLang, setCodeLang] = createSignal<ComponentCodeLang>("vhdl");
  /** Narrow screens hide the Design rail — open Code in a sheet instead. */
  const [mobileCodeOpen, setMobileCodeOpen] = createSignal(false);
  const [leftPanelOpen, setLeftPanelOpen] = createSignal(true);
  const [rightPanelOpen, setRightPanelOpen] = createSignal(true);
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
    plexers: true});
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
        document
          .querySelector<HTMLElement>("[data-settings-support]")
          ?.scrollIntoView({
          block: "nearest",
          behavior:
            typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches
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
    typeof localStorage !== "undefined" && localStorage.getItem("circuit-studio.stayOnClear") === "1",
  );
    const [uiScale, setUiScale] = createSignal((() => {
    let deck = false;
    try {
      deck = defaultDeckMode();
    } catch {
      /* */
    }
    const v = readUiScale(undefined, deck);
    applyUiScale(v);
    return v;
  })());
  createEffect(() => applyUiScale(uiScale()));
  const [quitConfirm, setQuitConfirm] = createSignal(false);
  const [deckMode, setDeckMode] = createSignal((() => {
    const v = defaultDeckMode();
    applyDeckMode(v);
    return v;
  })());
  createEffect(() => applyDeckMode(deckMode()));
  const [localeId, setLocaleId] = createSignal<LocaleId>(configuredLocale());
  const [glossaryFocus, setGlossaryFocus] = createSignal<{ term: string; def: string; example: string } | null>(null);
  const [forceReduceMotion, setForceReduceMotion] = createSignal((() => {
    const v = readReduceMotion();
    applyReduceMotion(v);
    return v;
  })());
  createEffect(() => applyReduceMotion(forceReduceMotion()));
  const [muteSimSound, setMuteSimSound] = createSignal(defaultMuteSimSound());
  const [lastFailTrace, setLastFailTrace] = createSignal<{
    row: number;
    inn: Record<string, string>;
    outs: string[];
    missionId: string;
  } | null>(null);
  function recordFailTrace(
    result: { ok?: boolean; failRow?: number; failIn?: Record<string, string>; failOutputs?: string[] },
    missionId: string,
  ) {
    if (result?.ok) {
      setLastFailTrace(null);
      return;
    }
    if (result?.failRow == null) return;
    const trace = {
      row: result.failRow,
      inn: { ...(result.failIn ?? {}) },
      outs: [...(result.failOutputs ?? [])],
      missionId};
    setLastFailTrace(trace);
    try {
      sessionStorage.setItem(`cs:lastFail:${props.project.id}`, JSON.stringify(trace));
    } catch {
      /* ignore */
    }
  }
  createEffect(() => {
    try {
      const raw = sessionStorage.getItem(`cs:lastFail:${props.project.id}`);
      if (raw) setLastFailTrace(JSON.parse(raw) as { row: number; inn: Record<string, string>; outs: string[]; missionId: string });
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
    typeof localStorage !== "undefined" ? Number(localStorage.getItem("circuit-studio.tour.v1") || "0") : 0,
  );
  const [desktopInfo, setDesktopInfo] = createSignal<{ version?: string; platform?: string; name?: string; userData?: string } | null>(null);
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
      const bridge = (window as unknown as { circuitStudioDesktop?: { getInfo?: () => Promise<Record<string, string>> } }).circuitStudioDesktop;
      void bridge?.getInfo?.().then((info) => setDesktopInfo(info)).catch(() => setDesktopInfo(null));
    } catch {
      setDesktopInfo(null);
    }
  });

  createEffect(() => {
    /* save perf */
    try {
      localStorage.setItem("circuit-studio.perf", perfMode() ? "1" : "0");
      localStorage.setItem("circuit-studio.stayOnClear", stayOnClear() ? "1" : "0");
    } catch { /* ignore */ }
  });

  createEffect(() => {
    const syncPads = () => {
      try {
        const pads = navigator.getGamepads?.() ?? [];
        setGamepadConnected(Array.from(pads).some((p) => !!p));
      } catch {
        setGamepadConnected(false);
      }
    };
    syncPads();
    const onC = () => { setGamepadConnected(true); };
    const onD = () => syncPads();
    window.addEventListener("gamepadconnected", onC);
    window.addEventListener("gamepaddisconnected", onD);
    const onWinEsc = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if ((e.target as HTMLElement | null)?.isContentEditable) return;
      if (settingsOpen()) {
        setSettingsOpen(false);
        e.preventDefault();
        return;
      }
      if (moreOpen()) {
        setMoreOpen(false);
        e.preventDefault();
        return;
      }
      // Steam Deck / browser: Escape pauses even when canvas stole focus
      if (pausedStudio()) {
        setPausedStudio(false);
        setQuitConfirm(false);
        e.preventDefault();
        return;
      }
      setWireDraft(null);
      setWirePreviewPts(null);
      setMagnet(null);
      setWireActive(false);
      setBlueprintStamp(null);
      setDrag(null);
      setSelectedIds([]);
      setSelectedWireIds([]);
      setSelectedGroupId(null);
      setTool("select");
      setPausedStudio(true);
      e.preventDefault();
    };
    window.addEventListener("keydown", onWinEsc, true);
   
    const onWinHelp = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (!(e.key === "?" || (e.shiftKey && e.key === "/"))) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if ((e.target as HTMLElement | null)?.isContentEditable) return;
      e.preventDefault();
      setSettingsSupportOpen(true);
      setSettingsOpen(true);
      setKeyboardTip(false);
      try {
        localStorage.setItem("circuit-studio.keyTip", "1");
      } catch {
        /* */
      }
    };
    window.addEventListener("keydown", onWinHelp, true);
 onCleanup(() => {
      window.removeEventListener("gamepadconnected", onC);
      window.removeEventListener("gamepaddisconnected", onD);
      window.removeEventListener("keydown", onWinEsc, true);
      window.removeEventListener("keydown", onWinHelp, true);
    });
  });
  const [assetQuery, setAssetQuery] = createSignal("");
  const [rightOpen, setRightOpen] = createSignal(true);
  const [activeMission, setActiveMission] = createSignal<Mission | null>(null);
  createEffect(() => {
    if (activeMission()) return;
    void import("../lib/missions").then((mod) => {
      if (activeMission()) return;
      try {
        let mid = sessionStorage.getItem(`cs:mission:${props.project.id}`);
        let sid = sessionStorage.getItem(`cs:seed:${props.project.id}`);
        if (!mid && !sid) {
          for (let i = 0; i < sessionStorage.length; i++) {
            const k = sessionStorage.key(i);
            if (k?.startsWith("cs:mission:")) mid = sessionStorage.getItem(k);
            if (k?.startsWith("cs:seed:")) sid = sessionStorage.getItem(k);
          }
        }
        const freePlayFlag =
          sessionStorage.getItem(`cs:freePlay:${props.project.id}`) === "1";
        // blank seed + explicit missionId is a named lab open (home still-required), not free play
        const freePlaySeed =
          ((sid === "blank" || sid === "or") && !mid) || (freePlayFlag && !mid);
        const blank = (sid === "blank" && !mid) || (freePlayFlag && !mid);
        const m =
          mod.missionById(mid) ??
          mod.missionBySeed(sid || undefined) ??
          (freePlaySeed ? null : mod.MISSIONS[0]);
        if (m) {
          setActiveMission(m);
          setStatus(t("status.mission", localeId()).replace("{title}", missionCopy(m.id, localeId(), m).title || m.title));
        } else if (freePlaySeed || blank) {
          setActiveMission(null);
          setStatus(blank ? t("status.blankCanvas", localeId()) : t("status.freePlay", localeId()));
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
  const livingEmitters = createMemo((): LivingEmitter[] => {
    const comps = components();
    const pinMap = nodeByCompPin();
    const out: LivingEmitter[] = [];
    for (const c of comps) {
      if (!isLivingEmitterType(c.typeId)) continue;
      const nodeKey =
        pinMap[`${c.id}.a`] ??
        pinMap[`${c.id}.A`] ??
        pinMap[`${c.id}.in`] ??
        pinMap[`${c.id}.y`] ??
        undefined;
      const emitter: LivingEmitter = {
        id: String(c.id),
        typeId: c.typeId,
        x: Number(c.x) || 0,
        y: Number(c.y) || 0,
      };
      if (nodeKey !== undefined) emitter.nodeKey = nodeKey;
      out.push(emitter);
    }
    return out;
  });
  const livingDevice = createMemo(() => {
    const comps = components();
    const sealedChips = comps.filter((c) => c.typeId === "C-SUBCIRCUIT").length;
    const gates = comps.filter(
      (c) =>
        !isLivingEmitterType(c.typeId) &&
        c.typeId !== "C-INPUT" &&
        c.typeId !== "C-OUTPUT" &&
        c.typeId !== "C-NOTE" &&
        c.typeId !== "C-LABEL" &&
        c.typeId !== "C-CONTRACT" &&
        c.typeId !== "C-SUBCIRCUIT",
    ).length;
    return sampleLivingDevice({
      profile: demand(),
      emitters: livingEmitters(),
      values: simValues() as Record<string, string>,
      cps: throughput()?.cps ?? 0,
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
  const [livingGuideTip, setLivingGuideTip] = createSignal<{ goal: string; blurb: string; kind: LivingGuideKind } | null>(null);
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


  let thrWindow = { t0: 0, cycles: 0, toggles: 0 };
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
    const key = (`status.assist.${a.id}` as Parameters<typeof t>[0]);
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
    if (!missionAssist().whyEnabled && inspectorTab() === "debug") {
      setInspectorTab("mission");
    }
  });
const [timedSim, setTimedSim] = createSignal(false);
  const [simTimePs, setSimTimePs] = createSignal(0);
  const [wireFlow, setWireFlow] = createSignal<Record<string, number>>({});
  const [bossPhase, setBossPhase] = createSignal<"living" | "static">("living");
  const boardBudget = createMemo(() => {
    const comps = components();
    const wiresN = wireCount();
    const gates = comps.filter((c) => {
      const id = String(c.typeId);
      if (["C-INPUT", "C-OUTPUT", "C-CLOCK"].includes(id)) return false;
      try { if (isInstrumentType(id)) return false; } catch { /* */ }
      if (["C-LED","C-PROBE","C-HEXDIG","C-SEVEN_SEG","C-BITBAR","C-SCOPE","C-ASSERT","C-LABEL"].includes(id)) return false;
      return true;
    });
    // Poly Bridge–style construction budget (area weights, critical-path proxy)
    const AREA: Record<string, number> = {
      "C-NOT": 1, "C-NAND": 2, "C-NOR": 2, "C-AND": 3, "C-OR": 3, "C-XOR": 4, "C-XNOR": 4, "C-REGISTER": 6};
    const DELAY: Record<string, number> = {
      "C-NOT": 1, "C-NAND": 1, "C-NOR": 1, "C-AND": 2, "C-OR": 2, "C-XOR": 3, "C-XNOR": 3, "C-REGISTER": 2};
    let area = 0;
    for (const g of gates) area += AREA[String(g.typeId)] ?? 2;
    // Levels-of-logic proxy: longest path on gates ordered by x, linked when a wire
    // endpoint falls near both boxes (MIT τ pressure without full pin extraction).
    const wires = binding ? listWires(binding) : [];
    const box = (g: (typeof gates)[number]) => {
      const x = Number(g.x) || 0;
      const y = Number(g.y) || 0;
      return { x0: x - 4, y0: y - 4, x1: x + 48, y1: y + 40 };
    };
    const near = (b: { x0: number; y0: number; x1: number; y1: number }, px: number, py: number) =>
      px >= b.x0 && px <= b.x1 && py >= b.y0 && py <= b.y1;
    const ptsOf = (w: { points?: unknown }) => {
      const p = w.points as unknown;
      if (!p) return [] as { x: number; y: number }[];
      if (Array.isArray(p) && p.length && typeof p[0] === "number") {
        const out: { x: number; y: number }[] = [];
        for (let i = 0; i + 1 < (p as number[]).length; i += 2) out.push({ x: (p as number[])[i]!, y: (p as number[])[i + 1]! });
        return out;
      }
      if (Array.isArray(p)) return (p as { x: number; y: number }[]).map((q) => ({ x: Number(q.x) || 0, y: Number(q.y) || 0 }));
      return [];
    };
    const linked = (a: (typeof gates)[number], b: (typeof gates)[number]) => {
      const ba = box(a);
      const bb = box(b);
      for (const w of wires) {
        const pts = ptsOf(w as never);
        if (pts.length < 2) continue;
        const hitA = pts.some((q) => near(ba, q.x, q.y));
        const hitB = pts.some((q) => near(bb, q.x, q.y));
        if (hitA && hitB) return true;
      }
      return false;
    };
    const order = gates
      .map((g, i) => ({ g, i, x: Number(g.x) || 0 }))
      .sort((a, b) => a.x - b.x || a.i - b.i);
    const best: number[] = order.map(({ g }) => DELAY[String(g.typeId)] ?? 1);
    for (let i = 0; i < order.length; i++) {
      for (let j = 0; j < i; j++) {
        if (!linked(order[j]!.g, order[i]!.g)) continue;
        const cand = best[j]! + (DELAY[String(order[i]!.g.typeId)] ?? 1);
        if (cand > best[i]!) best[i] = cand;
      }
    }
    const crit = best.length ? Math.max(...best) : 0;
    return {
      parts: comps.length,
      wires: wiresN,
      gates: gates.length,
      area,
      delay: crit};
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
      if (tag === "INPUT" || tag === "TEXTAREA" || (e.target as HTMLElement)?.isContentEditable) return;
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
      if (!predLockedUi() && !getPredictionLocked() && document.documentElement.dataset.predLocked !== "1") return;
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
            completeMissionFoundry(m);
          }
        } else if (!result.ok) {
          setStatus(missionCheckMessageCopy(result.message, localeId()) || t("status.lockedFixBoard", localeId()));
        }
      } catch {
        /* ignore */
      }
    });
  });
  const [checkEpoch, setCheckEpoch] = createSignal(0);
  const [completedMissions, setCompletedMissions] = createSignal<string[]>([]);
  const [campaignTick, setCampaignTick] = createSignal(0);
  const [clearedToast, setClearedToast] = createSignal<{ title: string; nextId?: string; nextTitle?: string; takeaway?: string; spineDone?: boolean; offerFold?: boolean } | null>(null);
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
  // clear-advance-effect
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
      sessionStorage.setItem(
        `cs:moduleStack:${props.project.id}`,
        JSON.stringify(next),
      );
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
    if (goal && desire) return `${desire} · ${goal}`;
    return desire || goal || copy.reward || m.reward || "";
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

  /** Mission ∪ campaign clears — lock/unlock must not disagree with either store. */
  function mergedCompletedIds(extra: string[] = []): string[] {
    try {
      const prog = loadMissionProgress();
      const camp = loadCampaign();
      return Array.from(
        new Set([
          ...(Array.isArray(prog.completed) ? prog.completed.map(String) : []),
          ...(Array.isArray(camp.completed) ? camp.completed.map(String) : []),
          ...completedMissions().map(String),
          ...extra.map(String),
        ]),
      );
    } catch {
      return Array.from(new Set([...completedMissions().map(String), ...extra.map(String)]));
    }
  }

  function campaignForUnlocks(extra: string[] = []): ReturnType<typeof loadCampaign> {
    const camp = loadCampaign();
    const merged = mergedCompletedIds(extra);
    const cert = camp.certificationComplete || certificationComplete(merged);
    return { ...camp, completed: merged, certificationComplete: cert };
  }

  const [blueprints, setBlueprints] = createSignal<Blueprint[]>([]);
  const [blueprintStamp, setBlueprintStamp] = createSignal<Blueprint | null>(null);
  const [celebrate, setCelebrate] = createSignal(false);
  const [clearFanfareKind, setClearFanfareKind] = createSignal<FanfareKind>("clear");
  const [focusPref, setFocusPref] = createSignal<FocusPref>(loadFocusPref());
  const [ghostToast, setGhostToast] = createSignal<string | null>(null);
  const factoryScore = createMemo(() => localizeFactoryScore(scoreFactory(foundryFloor()), localeId()));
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
    try {
      document.documentElement.dataset.focusMode = focusChrome() ? "1" : "0";
      document.documentElement.dataset.foundryScore = String(factoryScore().total);
    } catch {
      /* */
    }
  });
  createEffect(() => {
    try {
      const v = simValues();
      const hot = v && typeof v === "object" && Object.keys(v as object).length > 0;
      document.documentElement.dataset.simLive = hot ? "1" : "0";
    } catch {
      /* */
    }
  });
  createEffect(() => {
    const m = activeMission();
    try {
      if (!m) {
        delete document.documentElement.dataset.jobTitle;
        delete document.documentElement.dataset.seqLabels;
        delete document.documentElement.dataset.pinValues;
        return;
      }
      document.documentElement.dataset.jobTitle = jobTitleForMission(m.id, m.title);
      if (missionWantsSeqLabels(m)) {
        document.documentElement.dataset.seqLabels = "1";
      } else {
        delete document.documentElement.dataset.seqLabels;
      }
      if (missionWantsPinValues(m)) {
        document.documentElement.dataset.pinValues = "1";
        // MIT arithmetic + capture: S/Cout/D/Q nets readable without hunting Values.
        setShowValues(true);
      } else {
        delete document.documentElement.dataset.pinValues;
      }
    } catch {
      /* */
    }
  });
  const [collapse, setCollapse] = createSignal(false);
  const [failKind, setFailKind] = createSignal<"test" | "budget" | "predict">("test");
  const [achievements, setAchievements] = createSignal<AchievementState>(loadAchievements());
  const [onboard, setOnboard] = createSignal<OnboardState>(loadOnboard());
  const [railChromeMode, setRailChromeMode] = createSignal<"auto" | "full" | "compact">("auto");
  const showFullRailChrome = createMemo(() => {
    // Foundry focus mode — cull syllabus chrome (Shenzhen calm canvas)
    if (focusChrome()) return false;
    const mode = railChromeMode();
    if (mode === "full") return true;
    if (mode === "compact") return false;
    const done = syllabusSummary(completedMissions(), undefined, localeId()).certDone;
    // Auto: hide syllabus/spine noise on primary coach beats and very early cert.
    if (hasPrimaryAssembleCoach(activeMission()?.id)) return false;
    if (certificationComplete(completedMissions())) return true;
    if (done >= 5) return true;
    return done >= 3;
  });
  const [achToast, setAchToast] = createSignal<{ id: AchievementId; title: string; blurb: string } | null>(null);
  const [coreCpiLive, setCoreCpiLive] = createSignal<{
    cpi: number;
    ipc: number;
    stalls: number;
  } | null>(null);

  
  const speakerPrev = new Map<string, string>();
  function pulseSpeakerFromValues(values: Record<string, string | number | undefined>) {
    if (muteSimSound()) return;
    if (!binding) return;
    try {
      const comps = listComponents(binding).filter((c) => c.typeId === "C-SPEAKER");
      if (!comps.length) return;
      let rise = false;
      for (const c of comps) {
        // instrument node naming follows `${id}:a` or label patterns used by probes
        const keys = Object.keys(values).filter((k) => k.includes(c.id as string) || (c.label && k.includes(c.label)));
        let v = "0";
        for (const k of keys) {
          const raw = values[k];
          if (raw === 1 || raw === "1") { v = "1"; break; }
        }
        // also check plain pin maps from sim stats
        const prev = speakerPrev.get(c.id as string) ?? "0";
        if (prev !== "1" && v === "1") rise = true;
        speakerPrev.set(c.id as string, v);
      }
      if (!rise) return;
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "square";
      o.frequency.value = 440;
      g.gain.value = 0.04;
      o.connect(g);
      g.connect(ctx.destination);
      o.start();
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.08);
      o.stop(ctx.currentTime + 0.09);
      o.onended = () => void ctx.close();
    } catch {
      /* autoplay / private */
    }
  }

function playFailPulse() {
    try {
      resetClearStreak();
    } catch {
      /* */
    }
    try {
      pulseHaptic("fail");
    } catch {
      /* */
    }
  }
  function playClearChime(opts?: { underBudget?: boolean }) {
    const streak = bumpClearStreak();
    const plan = playClearFanfare({
      muted: muteSimSound(),
      underBudget: !!opts?.underBudget,
      streak,
      haptic: (k) => {
        try {
          pulseHaptic(k === "fail" ? "fail" : "clear");
        } catch {
          /* */
        }
      },
    });
    try {
      setClearFanfareKind(plan.kind);
    } catch {
      /* */
    }
    return plan;
  }

  function grantAchievement(id: AchievementId) {
    const { state, fresh } = unlockAchievement(achievements(), id);
    if (!fresh) return;
    setAchievements(state);
    queueSteamUnlock(id);
    const meta = achievementById(id);
    const achFace = achievementCopy(id, localeId(), copyTitleBlurb(meta));
    setAchToast({ id, title: achFace.title, blurb: achFace.blurb });
    window.setTimeout(() => setAchToast((cur) => (cur?.id === id ? null : cur)), 3200);
    setStatus(t("status.achievement", localeId()).replace("{title}", achFace.title));
  }
  const scopeHistory = new Map<string, number[]>();
  let lastEngine: JsEngine | null = null;

  const palette = createMemo(() => listPalette());
  const filteredPalette = createMemo(() => {
    const q = assetQuery().trim().toLowerCase();
    // Empty query: curated palette (no aliases/TTL noise). Search unlocks full catalog.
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
    

  onMount(() => {
    const onAch = (ev: Event) => {
      const id = (ev as CustomEvent).detail?.id as AchievementId | undefined;
      if (!id) return;
      try {
        const state = loadAchievements();
        setAchievements(state);
        const meta = achievementById(id);
        const achFace = achievementCopy(id, localeId(), copyTitleBlurb(meta));
        setAchToast({ id, title: achFace.title, blurb: achFace.blurb });
        window.setTimeout(() => setAchToast((cur) => (cur?.id === id ? null : cur)), 3200);
      } catch {
        /* */
      }
    };
    window.addEventListener("cs:achievement", onAch as EventListener);
    onCleanup(() => window.removeEventListener("cs:achievement", onAch as EventListener));
  });
  return hay.includes(q);
    });
  });
  function versionsKey() {
    return `cs:versions:${props.project.id}:${props.circuitId}`;
  }

  function loadVersions(): NamedVersion[] {
    try {
      const raw = localStorage.getItem(versionsKey());
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as NamedVersion[]) : [];
    } catch {
      return [];
    }
  }

  function persistVersions(list: NamedVersion[]) {
    try {
      localStorage.setItem(versionsKey(), JSON.stringify(list));
    } catch {
      /* quota */
    }
    setVersions(list);
  }

  function snapshotNamedVersion(ver: NamedVersion) {
    const tmp = createCircuitDoc((props.circuitId || "ver") as CircuitId, "version");
    applyVersionUpdate(tmp.doc, ver.update ?? []);
    rebindCircuitDoc(tmp);
    return snapshotCircuit(tmp);
  }

  function saveNamedVersion() {
    if (!binding) return;
    const name = versionName().trim() || t("status.versionName", localeId()).replace("{n}", String(versions().length + 1));
    const ver = captureVersion(binding, name);
    const next = [ver, ...versions()].slice(0, 40);
    persistVersions(next);
    setVersionName("");
    setStatus(t("status.savedNamed", localeId()).replace("{name}", name));
    track({ type: "version_save", name });
  }

  function restoreNamedVersion(ver: NamedVersion) {
    if (!binding || !ver.update) return;
    applyVersionUpdate(binding.doc, ver.update);
    rebindCircuitDoc(binding);
    refresh();
    setVersionDiff(null);
    setCompareVersionId(null);
    setStatus(t("status.restoredNamed", localeId()).replace("{name}", ver.name));
    track({ type: "version_restore", name: ver.name });
  }

  function compareNamedVersion(ver: NamedVersion) {
    if (!binding) return;
    const leftSnap = snapshotNamedVersion(ver);
    const cur = snapshotCircuit(binding);
    const d = diffCircuits(
      { components: toYComponents(leftSnap.components.map((c) => ({
          id: String(c.id),
          typeId: c.typeId,
          x: c.x,
          y: c.y,
          label: c.label ?? "",
          ...(c.variant !== undefined ? { variant: c.variant } : {}),
        }))),
        wires: toYWires(leftSnap.wires.map((w) => ({ id: String(w.id), points: [...w.points] }))) },
      { components: toYComponents(cur.components.map((c) => ({
          id: String(c.id),
          typeId: c.typeId,
          x: c.x,
          y: c.y,
          label: c.label ?? "",
          ...(c.variant !== undefined ? { variant: c.variant } : {}),
        }))),
        wires: toYWires(cur.wires.map((w) => ({ id: String(w.id), points: [...w.points] }))) },
    );
    const leftComps = leftSnap.components;
    const rightComps = cur.components;
    const byIdLeft = new Map(leftComps.map((c) => [String(c.id), c]));
    const byIdRight = new Map(rightComps.map((c) => [String(c.id), c]));
    const rich: StudioCircuitDiff = {
      changed: d.changed,
      wireAdded: d.wireAdded,
      wireRemoved: d.wireRemoved,
      summary: t("versions.diffSummary", localeId())
        .replace("{added}", String(d.added.length))
        .replace("{removed}", String(d.removed.length))
        .replace("{moved}", String(d.moved.length)),
      added: d.added.map((id) => {
        const c = byIdRight.get(String(id));
        return {
          id: String(id),
          typeId: c?.typeId ?? "C-UNKNOWN",
          label: c?.label ?? "",
        };
      }),
      removed: d.removed.map((id) => {
        const c = byIdLeft.get(String(id));
        return {
          id: String(id),
          typeId: c?.typeId ?? "C-UNKNOWN",
          label: c?.label ?? "",
        };
      }),
      moved: d.moved.map((id) => {
        const a = byIdLeft.get(String(id));
        const b = byIdRight.get(String(id));
        return {
          id: String(id),
          typeId: b?.typeId ?? a?.typeId ?? "C-UNKNOWN",
          from: { x: Number(a?.x) || 0, y: Number(a?.y) || 0 },
          to: { x: Number(b?.x) || 0, y: Number(b?.y) || 0 },
        };
      }),
    };
    setVersionDiff(rich);
    setCompareVersionId(ver.id);
    setStatus(
      t("status.diffVs", localeId())
        .replace("{name}", ver.name)
        .replace("{summary}", rich.summary),
    );
  }

  let autoCheckpointTimer: ReturnType<typeof setTimeout> | undefined;
  let lastAutoSig = "";

  function circuitSignature(): string {
    if (!binding) return "";
    const comps = listComponents(binding)
      .map((c) => `${c.id}:${c.typeId}:${c.x},${c.y}:${c.label}`)
      .sort()
      .join("|");
    const wires = listWires(binding)
      .map((w) => `${w.id}:${w.points.join(",")}`)
      .sort()
      .join("|");
    return `${comps}#${wires}`;
  }

  function scheduleAutoCheckpoint() {
    if (!binding) return;
    if (autoCheckpointTimer) clearTimeout(autoCheckpointTimer);
    autoCheckpointTimer = setTimeout(() => {
      if (!binding) return;
      const sig = circuitSignature();
      if (!sig || sig === lastAutoSig) return;
      // skip empty boards
      if (listComponents(binding).length === 0 && listWires(binding).length === 0) {
        lastAutoSig = sig;
        return;
      }
      lastAutoSig = sig;
      const ver = captureVersion(binding, `Auto ${new Date().toLocaleTimeString()}`);
      persistVersions([ver, ...versions()].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)).slice(0, 40));
    }, 2500);
  }

  const flatPalette = createMemo(() => filteredPalette());

  const paletteGroups = createMemo(() => {
    const order = ["io", "debug", "gates", "hdl", "sequential", "wiring", "memory", "plexers", "other"] as const;
    const labels: Record<string, string> = {
      io: t("palette.io", localeId()),
      debug: t("palette.debug", localeId()),
      gates: t("palette.gates", localeId()),
      hdl: t("palette.hdl", localeId()),
      sequential: t("palette.sequential", localeId()),
      wiring: t("palette.wiring", localeId()),
      memory: t("palette.memory", localeId()),
      plexers: t("palette.plexers", localeId()),
      other: t("palette.other", localeId()),
    };
    const byId = new Map(listPaletteAll().map((item) => [item.typeId, item]));
    const map = new Map<string, ComponentDef[]>();
    const seenGlobal = new Set<string>();
    for (const item of filteredPalette()) {
      if (seenGlobal.has(item.typeId)) continue;
      seenGlobal.add(item.typeId);
      const fam = item.family || "other";
      const list = map.get(fam) ?? [];
      list.push(item);
      map.set(fam, list);
    }
    const groups: { id: string; label: string; items: ComponentDef[] }[] = [];
    const q = assetQuery().trim().toLowerCase();
    if (!q) {
      const recents = recentTypeIds()
        .map((id) => byId.get(id))
        .filter((x): x is NonNullable<typeof x> => !!x)
        .slice(0, 8);
      if (recents.length) groups.push({ id: "recents", label: t("palette.recents", localeId()), items: recents });
    }
    // Default browse = short core lists (FigJam "Basic"). Search unlocks the long tail.
    const coreByFamily: Record<string, string[]> = {
      io: [
        "C-INPUT",
        "C-OUTPUT",
        "C-CLOCK",
        "C-SPEAKER",
        "C-PIXEL",
        "C-CONTRACT",
        "C-LED",
        "C-PROBE",
        "C-VIA",
        "C-HEXDIG",
        "C-SEVEN_SEG",
        "C-BITBAR",
        "C-SCOPE",
        "C-ASSERT",
        "C-LABEL",
      ],
      gates: [
        "C-AND",
        "C-OR",
        "C-NOT",
        "C-NAND",
        "C-NOR",
        "C-XOR",
        "C-XNOR",
        "C-BUF",
        "C-MUX2",
        "C-HALFADD",
        "C-ADDER",
      ],
      sequential: ["C-REGISTER", "C-DFF", "C-TFF", "C-JKFF", "C-LATCH", "C-SR", "C-CLOCK"],
      wiring: ["C-VIA", "C-INPUT", "C-OUTPUT", "C-PROBE", "C-LABEL", "C-TRI", "C-PULL"],
      memory: ["C-ROM4", "C-RAM8"],
      plexers: ["C-MUX2", "C-DEMUX12", "C-DECODER24"],
      arith: ["C-HALFADD", "C-ADDER"],
    };
    const browsing = !q;
    for (const id of order) {
      let items = map.get(id);
      if (!items?.length) continue;
      if (browsing && coreByFamily[id]) {
        const rank = new Map(coreByFamily[id]!.map((tid, i) => [tid, i]));
        items = items
          .filter((it) => rank.has(it.typeId))
          .sort((a, b) => (rank.get(a.typeId) ?? 99) - (rank.get(b.typeId) ?? 99));
      } else {
        items = [...items].sort((a, b) => a.name.localeCompare(b.name));
      }
      // Defensive: one tile per typeId (catalog should already be unique).
      const seen = new Set<string>();
      items = items.filter((it) => {
        if (seen.has(it.typeId)) return false;
        seen.add(it.typeId);
        return true;
      });
      if (items.length) groups.push({ id, label: labels[id] ?? id, items });
    }
    for (const [id, items] of map.entries()) {
      if (!(order as readonly string[]).includes(id) && items.length) {
        groups.push({ id, label: labels[id] ?? t("palette.other", localeId()), items });
      }
    }
    return groups;
  });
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
        | "in"
        | "out"
        | "inout"}));
    const baseView: ComponentHdlInput = {
      typeId: c.typeId,
      name: def?.name ?? c.typeId.replace(/^C-/, ""),
      instanceId: c.id,
      ...(c.label ? { label: c.label } : {}),
      pins};
    let view: ComponentHdlInput = baseView;
    try {
      if (binding) {
        const parts = components().map((x) => toLibComp(x));
        const ws = listWires(binding).map((w) => ({
          id: String(w.id),
          points: w.points as number[]}));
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
    if (
      blueprintMode() ||
      m?.scaffold === "blueprint" ||
      m?.kind === "static_cert"
    ) {
      return true;
    }
    return !seededEmpty();
  });

  function refreshUndoFlags() {
    setCanUndo(undo?.canUndo() ?? false);
    setCanRedo(undo?.canRedo() ?? false);
  }

  
  function componentSize(c: YComponent) {
    if (c.typeId === "C-CONTRACT" || c.typeId === CONTRACT_TYPE) {
      return { w: DEFAULT_FRAME_SIZE.w, h: DEFAULT_FRAME_SIZE.h };
    }
    const v = getVariant(c.typeId, c.variant);
    const w = v?.width ?? getComponentDef(c.typeId)?.width ?? 40;
    const h = v?.height ?? getComponentDef(c.typeId)?.height ?? 28;
    const rot = (c.rotation ?? 0) as number;
    if (rot === 90 || rot === 270) return { w: h, h: w };
    return { w, h };
  }

  function computeGuides(movingIds: string[], comps: YComponent[]): Guide[] {
    const others = comps.filter((c) => !movingIds.includes(c.id));
    if (!others.length || !movingIds.length) return [];
    const moving = comps.filter((c) => movingIds.includes(c.id));
    const targets: { v: number[]; h: number[] } = { v: [], h: [] };
    for (const c of others) {
      const { w, h } = componentSize(c);
      targets.v.push(c.x, c.x + w / 2, c.x + w);
      targets.h.push(c.y, c.y + h / 2, c.y + h);
    }
    const thresh = 4;
    const guidesOut: Guide[] = [];
    const usedV = new Set<number>();
    const usedH = new Set<number>();
    for (const c of moving) {
      const { w, h } = componentSize(c);
      const xs = [c.x, c.x + w / 2, c.x + w];
      const ys = [c.y, c.y + h / 2, c.y + h];
      for (const x of xs) {
        for (const t of targets.v) {
          if (Math.abs(x - t) <= thresh && !usedV.has(t)) {
            usedV.add(t);
            guidesOut.push({ kind: "x", value: t });
          }
        }
      }
      for (const y of ys) {
        for (const t of targets.h) {
          if (Math.abs(y - t) <= thresh && !usedH.has(t)) {
            usedH.add(t);
            guidesOut.push({ kind: "y", value: t });
          }
        }
      }
    }
    return guidesOut.slice(0, 6);
  }

  function snapMoveDelta(
    ids: readonly string[],
    starts: Readonly<Record<string, Point>>,
    origin: Point,
    world: Point,
    comps: YComponent[],
  ): { dx: number; dy: number; guides: Guide[] } {
    let dx = world.x - origin.x;
    let dy = world.y - origin.y;
    // candidate positions after raw delta
    const others = comps.filter((c) => !ids.includes(c.id));
    const targetsV: number[] = [];
    const targetsH: number[] = [];
    for (const c of others) {
      const { w, h } = componentSize(c);
      targetsV.push(c.x, c.x + w / 2, c.x + w);
      targetsH.push(c.y, c.y + h / 2, c.y + h);
    }
    const thresh = 5;
    let bestDxAdj = 0;
    let bestDyAdj = 0;
    let bestAbsX = thresh + 1;
    let bestAbsY = thresh + 1;
    const guidesOut: Guide[] = [];
    for (const id of ids) {
      const s = starts[id];
      const c = comps.find((x) => x.id === id);
      if (!s || !c) continue;
      const { w, h } = componentSize(c);
      const nx = s.x + dx;
      const ny = s.y + dy;
      for (const edge of [nx, nx + w / 2, nx + w]) {
        for (const t of targetsV) {
          const d = t - edge;
          if (Math.abs(d) < bestAbsX) {
            bestAbsX = Math.abs(d);
            bestDxAdj = d;
          }
        }
      }
      for (const edge of [ny, ny + h / 2, ny + h]) {
        for (const t of targetsH) {
          const d = t - edge;
          if (Math.abs(d) < bestAbsY) {
            bestAbsY = Math.abs(d);
            bestDyAdj = d;
          }
        }
      }
    }
    if (bestAbsX <= thresh) {
      dx += bestDxAdj;
      // guide at snapped target
      for (const id of ids) {
        const s = starts[id];
        const c = comps.find((x) => x.id === id);
        if (!s || !c) continue;
        const { w } = componentSize(c);
        for (const edge of [s.x + dx, s.x + dx + w / 2, s.x + dx + w]) {
          for (const t of targetsV) {
            if (Math.abs(edge - t) < 0.6) guidesOut.push({ kind: "x", value: t });
          }
        }
      }
    }
    if (bestAbsY <= thresh) {
      dy += bestDyAdj;
      for (const id of ids) {
        const s = starts[id];
        const c = comps.find((x) => x.id === id);
        if (!s || !c) continue;
        const { h } = componentSize(c);
        for (const edge of [s.y + dy, s.y + dy + h / 2, s.y + dy + h]) {
          for (const t of targetsH) {
            if (Math.abs(edge - t) < 0.6) guidesOut.push({ kind: "y", value: t });
          }
        }
      }
    }
    // unique guides
    const key = new Set<string>();
    const uniq: Guide[] = [];
    for (const g of guidesOut) {
      const k = `${g.kind ?? ""}:${g.value ?? ""}`;
      if (!key.has(k)) {
        key.add(k);
        uniq.push(g);
      }
    }
    return { dx, dy, guides: uniq.slice(0, 4) };
  }

  function updateCtxToolbar(bounds: { x: number; y: number; w: number; h: number } | null) {
    if (!renderer || !bounds) {
      setCtxPos(null);
      return;
    }
    const cam = renderer.getCamera();
    const topCenter = worldToScreen(cam, { x: bounds.x + bounds.w / 2, y: bounds.y });
    setCtxPos({ left: `${topCenter.x}px`, top: `${Math.max(10, topCenter.y - 52)}px` });
  }


  function rotateOffset(ox: number, oy: number, w: number, h: number, rot: number) {
    // rotate pin offset around component top-left box; swap extents for 90/270
    if (rot === 90) return { x: h - oy, y: ox };
    if (rot === 180) return { x: w - ox, y: h - oy };
    if (rot === 270) return { x: oy, y: w - ox };
    return { x: ox, y: oy };
  }

  function rotateDir(dir: string, rot: number): string {
    if (dir !== "in" && dir !== "out") return dir;
    // cosmetic only for magnets
    return dir;
  }

  function pinWorld(c: YComponent) {
    const geom = geometryForComponent(c);
    const rot = (c.rotation ?? 0) as number;
    const baseW = geom.baseWidth ?? geom.width;
    const baseH = geom.baseHeight ?? geom.height;
    return geom.pins.map((p) => {
      const off = rotateOffset(p.offset.x, p.offset.y, baseW, baseH, rot);
      return {
        id: p.id,
        name: p.name,
        dir: rotateDir(p.direction, rot),
        x: c.x + off.x,
        y: c.y + off.y};
    });
  }

  function geometryForComponent(c: YComponent): {
    width: number;
    height: number;
    baseWidth?: number;
    baseHeight?: number;
    pins: { id: string; name: string; direction: "in" | "out" | "inout"; offset: Point }[];
  } {
    if (c.typeId === "C-CODE") {
      const model = parseCodeBlock(c.code || defaultCodeBlockSource());
      const box = layoutCodeBlock(model);
      return {
        width: box.width,
        height: box.height,
        baseWidth: box.width,
        baseHeight: box.height,
        pins: box.pins};
    }
    if (c.typeId === "C-SUBCIRCUIT" && c.refCircuitId) {
      // Prefer live child doc ports when available from library cache
      const lib = circuitLibrary();
      const child = lib[c.refCircuitId];
      if (child) {
        const ports = portsFromCircuitComponents(
          child.components.map((x) => ({
            typeId: x.typeId,
            id: x.id,
            ...(x.label ? { label: x.label } : {})})),
        );
        if (ports.length) {
          const box = layoutSubcircuitBox(ports);
          return {
            width: box.width,
            height: box.height,
            pins: box.pins.map((p) => ({
              id: p.id,
              name: p.name,
              direction: p.direction,
              offset: p.offset}))};
        }
      }
    }
    const v = getVariant(c.typeId, c.variant);
    const def = getComponentDef(c.typeId);
    const pins = (v?.pins ?? def?.pins ?? []).map((p) => ({
      id: p.id,
      name: p.name,
      direction: p.direction,
      offset: p.offset}));
    const bw = v?.width ?? def?.width ?? 40;
    const bh = v?.height ?? def?.height ?? 28;
    const rot = (c.rotation ?? 0) as number;
    const swap = rot === 90 || rot === 270;
    return {
      width: swap ? bh : bw,
      height: swap ? bw : bh,
      baseWidth: bw,
      baseHeight: bh,
      pins};
  }



  function nearestPin(
    world: Point,
    maxDist = MAGNET,
    prefer?: "in" | "out",
  ): { compId: string; pinId: string; x: number; y: number; dir: string } | null {
    const z = renderer?.getCamera().zoom ?? 1;
    const maxW = Math.max(maxDist, 28 / z);
    type Hit = { compId: string; pinId: string; x: number; y: number; dir: string };
    let best: Hit | null = null;
    let bestScore = Infinity;
    const consider = (cId: string, p: { id: string; x: number; y: number; dir: string }, d: number) => {
      if (d > maxW && !prefer) return;
      // score: distance, with preference bonus
      let score = d;
      if (prefer === "out" && (p.dir === "out" || p.dir === "inout")) score -= 8;
      if (prefer === "in" && (p.dir === "in" || p.dir === "inout")) score -= 8;
      if (score < bestScore) {
        bestScore = score;
        best = { compId: cId, pinId: p.id, x: p.x, y: p.y, dir: p.dir };
      }
    };
    const floor = activeLayerId();
    for (const c of components()) {
      // Vias punch all floors; other parts only snap on their floor (or active when unset).
      const cl = c.typeId === "C-VIA" ? floor : (c.layerId ?? "L0");
      if (c.typeId !== "C-VIA" && cl !== floor) continue;
      for (const p of pinWorld(c)) {
        const d = Math.hypot(p.x - world.x, p.y - world.y);
        if (d <= maxW) consider(c.id, p, d);
      }
    }
    if (best) return best;
    // Body snap: nearest pin on hit component
    const hit = hitTest(world);
    if (!hit) return null;
    const c = components().find((x) => x.id === hit);
    if (!c) return null;
    best = null;
    bestScore = Infinity;
    for (const p of pinWorld(c)) {
      const d = Math.hypot(p.x - world.x, p.y - world.y);
      consider(c.id, p, d);
    }
    return best;
  }

  function finishWireTo(snap: { compId: string; pinId: string; x: number; y: number }) {
    if (!binding || !wireOrigin) {
      return false;
    }
    const a = { x: wireOrigin.x, y: wireOrigin.y };
    const pt = { x: snap.x, y: snap.y };
    if (Math.hypot(a.x - pt.x, a.y - pt.y) < 1) {
      setStatus(t("status.pickDifferentPort", localeId()));
      return false;
    }
    const pts = orthogonalize(a, pt);
    dispatchDocumentCommand({ type: "wire.add", points: pts, options: { layerId: activeLayerId() } });
    // success flash along new wire
    setWireFlash(pts);
    if (wireFlashTimer) window.clearTimeout(wireFlashTimer);
    wireFlashTimer = window.setTimeout(() => setWireFlash(null), 380);
    wireOrigin = null;
    wireGesture = 0;
    setWireActive(false);
    setWireDraft(null);
    setWirePreviewPts(null);
    setMagnet({ x: snap.x, y: snap.y });
    window.setTimeout(() => {
      if (!wireOrigin) setMagnet(null);
    }, 220);
    const dst = components().find((c) => c.id === snap.compId);
    const dstName = dst ? componentDisplayName(dst) : "port";
    setStatus(t("status.connectedPin", localeId()).replace("{dst}", `${dstName}.${snap.pinId.toUpperCase()}`));
    track({ type: "wire_add" });
    // Factorio loop: bits should move immediately
    if (!simRunning()) setSimRunning(true);
    queueMicrotask(() => {
      runSim();
      const m = activeMission();
      if (!m || !binding) return;
      if (completedMissions().includes(m.id)) return;
      const result = scopedMissionCheck(m);
      setMissionCheck(result);
      if (activeMission()) recordFailTrace(result as never, activeMission()!.id);
      setMissionCheckGate(result);
      setCheckEpoch((n) => n + 1);
      patchSession({ check: result });
      if (
        result.ok &&
        canAwardMissionClear({
          requirePrediction: effectiveRequirePrediction(),
          predictionLocked: getPredictionLocked(),
          structureOk: true,
          ...(m.scaffold !== undefined ? { scaffold: m.scaffold } : {}),
          ...(m.kind !== undefined ? { kind: m.kind } : {})})
      ) {
        // Boss living half must not auto-complete cert — force static finale
        if (m.id === "sf.gate1-boss") {
          if (bossPhase() === "living") {
            enterBossStaticFinale();
            setStatus(t("status.livingHalfCleared", localeId()));
          } else {
            setStatus(t("status.staticFinaleQuest", localeId()));
            setInspectorTab("mission");
            setRightPanelOpen(true);
          }
        } else {
          completeMissionFoundry(m);
          setStatus(t("status.connectedHolds", localeId()));
        }
      } else if (result.ok && effectiveRequirePrediction() && !getPredictionLocked()) {
        setStatus(t("status.connectedMatches", localeId()));
      } else if (result.message) {
        // Keep wire tool; coach the next gap without a second Test click
        setStatus(t("status.connectedMsg", localeId()).replace("{message}", missionCheckMessageCopy(result.message, localeId()) || t("coach.genericFail", localeId())));
      }
    });
    refresh();
    return true;
  }


  function hitTest(world: Point): string | null {
    const comps = components();
    const pad = 6;
    for (let i = comps.length - 1; i >= 0; i--) {
      const c = comps[i]!;
      const def = getComponentDef(c.typeId);
      const w = def?.width ?? 40;
      const h = def?.height ?? 28;
      if (
        world.x >= c.x - pad &&
        world.x <= c.x + w + pad &&
        world.y >= c.y - pad &&
        world.y <= c.y + h + pad
      ) {
        return c.id;
      }
    }
    return null;
  }

  function hitTestAll(world: Point): string[] {
    const comps = components();
    const pad = 6;
    const hits: string[] = [];
    for (let i = comps.length - 1; i >= 0; i--) {
      const c = comps[i]!;
      const { w, h } = componentSize(c);
      if (
        world.x >= c.x - pad &&
        world.x <= c.x + w + pad &&
        world.y >= c.y - pad &&
        world.y <= c.y + h + pad
      ) {
        hits.push(c.id as string);
      }
    }
    return hits;
  }

  
  
  function growSelection() {
    const ids = new Set(selectedIds());
    if (!ids.size && !selectedWireIds().length) {
      setStatus(t("status.selectPartsFirst", localeId()));
      return;
    }
    const thresh = 10;
    // pins of current selection
    const pinPts: { x: number; y: number }[] = [];
    for (const id of ids) {
      const c = components().find((x) => x.id === id);
      if (!c) continue;
      for (const p of pinWorld(c)) pinPts.push({ x: p.x, y: p.y });
    }
    // endpoints of selected wires
    for (const wid of selectedWireIds()) {
      const w = (binding ? listWires(binding) : []).find((x) => x.id === wid);
      if (!w || w.points.length < 4) continue;
      pinPts.push({ x: w.points[0]!, y: w.points[1]! });
      pinPts.push({
        x: w.points[w.points.length - 2]!,
        y: w.points[w.points.length - 1]!});
    }
    if (!pinPts.length) return;
    // add wires touching those points
    const wids = new Set(selectedWireIds());
    for (const w of binding ? listWires(binding) : []) {
      const pts = w.points;
      if (pts.length < 4) continue;
      const ends = [
        { x: pts[0]!, y: pts[1]! },
        { x: pts[pts.length - 2]!, y: pts[pts.length - 1]! },
      ];
      if (ends.some((e) => pinPts.some((p) => Math.hypot(p.x - e.x, p.y - e.y) <= thresh))) {
        wids.add(w.id as string);
        pinPts.push(...ends);
      }
    }
    // add components whose pins touch expanded points
    for (const c of components()) {
      if (ids.has(c.id as string)) continue;
      for (const p of pinWorld(c)) {
        if (pinPts.some((q) => Math.hypot(p.x - q.x, p.y - q.y) <= thresh)) {
          ids.add(c.id as string);
          break;
        }
      }
    }
    setSelectedIds([...ids]);
    setSelectedWireIds([...wids]);
    setStatus(t("status.grewTo", localeId()).replace("{parts}", String(ids.size)).replace("{wires}", String(wids.size)));
    refresh();
  }

function selectConnectedWires() {
    const ids = selectedIds();
    if (!ids.length) {
      setStatus(t("status.selectPartFirst", localeId()));
      return;
    }
    const thresh = 10;
    const pinPts: { x: number; y: number }[] = [];
    for (const id of ids) {
      const c = components().find((x) => x.id === id);
      if (!c) continue;
      for (const p of pinWorld(c)) pinPts.push({ x: p.x, y: p.y });
    }
    if (!pinPts.length) return;
    const hit: string[] = [];
    for (const w of binding ? listWires(binding) : []) {
      const pts = w.points;
      if (pts.length < 4) continue;
      const ends = [
        { x: pts[0]!, y: pts[1]! },
        { x: pts[pts.length - 2]!, y: pts[pts.length - 1]! },
      ];
      for (const e of ends) {
        if (pinPts.some((p) => Math.hypot(p.x - e.x, p.y - e.y) <= thresh)) {
          hit.push(w.id as string);
          break;
        }
      }
    }
    setSelectedWireIds(hit);
    setStatus(hit.length ? t("status.selectedConnectedWires", localeId()).replace("{n}", String(hit.length)) : t("status.nothingSelect", localeId()));
    refresh();
  }

function hitTestWire(world: Point, thresh = 7): string | null {
    let best: string | null = null;
    let bestD = thresh;
    for (const w of (binding ? listWires(binding) : [])) {
      const pts = w.points;
      for (let i = 0; i + 3 < pts.length; i += 2) {
        const ax = pts[i]!;
        const ay = pts[i + 1]!;
        const bx = pts[i + 2]!;
        const by = pts[i + 3]!;
        const dx = bx - ax;
        const dy = by - ay;
        const len2 = dx * dx + dy * dy;
        let tt = 0;
        if (len2 > 1e-6) {
          tt = ((world.x - ax) * dx + (world.y - ay) * dy) / len2;
          tt = Math.max(0, Math.min(1, tt));
        }
        const px = ax + tt * dx;
        const py = ay + tt * dy;
        const d = Math.hypot(world.x - px, world.y - py);
        if (d < bestD) {
          bestD = d;
          best = w.id as string;
        }
      }
    }
    return best;
  }


  function cycleSelectionAtCursor(reverse = false) {
    const world = cursorWorld();
    if (!world) {
      setStatus(t("status.moveOverStacked", localeId()));
      return;
    }
    const hits = hitTestAll(world);
    if (hits.length < 2) {
      if (hits.length === 1) {
        setSelectedIds([hits[0]!]);
        setStatus(t("status.oneUnderCursor", localeId()));
      } else setStatus(t("status.noStacked", localeId()));
      return;
    }
    const id = cycleSelectionId(hits, selectedIds()[0], reverse)!;
    const idx = hits.indexOf(id);
    setSelectedIds([id]);
    setSelectedGroupId(null);
    setStatus(t("status.cycle", localeId()).replace("{a}", String(idx + 1)).replace("{b}", String(hits.length)));
    refresh();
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
    setStatus(t("status.floor", localeId()).replace("{name}", circuitLayers().find((l) => l.id === id)?.name ?? id));
    grantAchievement("layer_walker");
    refresh();
  }

  function layerOf(c: { layerId?: string; typeId?: string }) {
    // Vias span all floors
    if (c.typeId === "C-VIA") return activeLayerId();
    return c.layerId ?? "L0";
  }

  function refresh() {
    if (!binding || !renderer) return;
    try {
    syncLayersFromDoc();
    const comps = listComponents(binding);
    const wires = listWires(binding);
    const gs = listGroups(binding);
    setComponents(comps);
    setWireCount(wires.length);
    setGroups(gs);
    scheduleAutoCheckpoint();
    setThreads(listThreads(binding));
    if (awareness) {
      setPeers(listRemoteCursors(awareness).map((p) => ({ ...p, tool: null, selection: [] })));
      setPeerList(listPeers(awareness).map((p, i) => ({
        clientID: Number(p.id) || i,
        name: p.name ?? `User ${p.id}`,
        color: p.color ?? "#6c8cff",
        me: false,
        tool: null,
        selectionCount: 0,
      })));
    }
    const values = blueprintMode() || activeMission()?.scaffold === "blueprint" ? {} : simValues();
    const pinMap = nodeByCompPin();
    const selected = new Set(selectedIds());
    const d = drag();

    const failHighlightIds = (() => {
        const ck = missionCheck();
        if (!ck || ck.ok || !ck.failOutputs?.length) return undefined;
        // highlight outputs whose labels mismatch
        const ids: string[] = [];
        for (const c of comps) {
          const lab = String((c as { label?: string }).label ?? "").toUpperCase();
          if (ck.failOutputs.some((o) => o.toUpperCase() === lab) && (c.typeId === "C-OUTPUT" || c.typeId === "C-LED")) {
            ids.push(String(c.id));
          }
        }
        return ids.length ? ids : undefined;
      })();
    const scene: Scene = {
      gridSize: showGrid() ? GRID : 0,
      animateFlow: flowAnim() && simRunning() && (vizLens() === "logic_propagation" || vizLens() === "teaching_electrons" || vizLens() === "power" || (vizLens() as string) === "electron_flow"),
      showLabels: showLabels(),
      showPinNames: showPinNames(),
      showValues: showValues(),
      highlightPorts: tool() === "wire",
      ...(failHighlightIds ? { failHighlightIds } : {}),
      components: [
        ...comps.filter((c) => {
          if (c.typeId === "C-VIA") return true;
          const lid = c.layerId ?? "L0";
          const layer = circuitLayers().find((l) => l.id === lid);
          if (layer && layer.visible === false) return ghostOtherLayers();
          if (lid !== activeLayerId() && !ghostOtherLayers()) return false;
          return true;
        }).map((c) => {
        const def = getComponentDef(c.typeId);
        const variant = getVariant(c.typeId, c.variant);
        const pins = pinWorld(c).map((p) => {
          const node = pinMap[`${c.id}.${p.id}`];
          const mag = magnet();
          const isMag = !!mag && Math.hypot(mag.x - p.x, mag.y - p.y) < 0.5;
          return {
            id: p.id,
            x: p.x,
            y: p.y,
            dir: p.dir,
            ...(p.name ? { name: p.name } : {}),
            ...(node && values[node] ? { value: values[node] } : {}),
            ...(isMag ? { magnet: true } : {})};
        });
        const geom = geometryForComponent(c);
        const outPin = geom.pins.find((p) => p.direction === "out");
        const probePin =
          outPin ??
          (c.typeId === "C-OUTPUT" ||
            c.typeId === "C-LED" ||
            c.typeId === "C-PROBE" ||
            c.typeId === "C-HEXDIG" ||
            c.typeId === "C-SEVEN_SEG" ||
            c.typeId === "C-BITBAR" ||
            c.typeId === "C-SCOPE" ||
            c.typeId === "C-ASSERT" ||
            c.typeId === "C-LABEL"
            ? geom.pins.find((p) => p.direction === "in")
            : undefined);
        const outNode = probePin ? pinMap[`${c.id}.${probePin.id}`] : undefined;
        let value = outNode ? values[outNode] : undefined;
        if ((c.typeId === "C-INPUT" || c.typeId === "C-CLOCK") && (value == null || value === "X")) {
          value = (inputDrives()[c.id as string] as Logic | undefined) ?? "0";
        }
        if ((c.typeId === "C-OUTPUT" || c.typeId === "C-LED" || c.typeId === "C-PROBE" || c.typeId === "C-SCOPE" || c.typeId === "C-ASSERT" || c.typeId === "C-LABEL") && value == null) {
          const probe = pinMap[`${c.id}.a`] ?? pinMap[`${c.id}.probe`];
          if (probe) value = values[probe];
          // last resort: any value key ending with this output id
          if (value == null) {
            for (const [k, v] of Object.entries(values)) {
              if (k.startsWith(`${c.id}.`) || k === `${c.id}`) { value = v; break; }
            }
          }
        }
        return {
          id: c.id,
          typeId: c.typeId,
          rotation: c.rotation ?? 0,
          locked: !!c.locked,
          x: c.x,
          y: c.y,
          width: geometryForComponent(c).width,
          height: geometryForComponent(c).height,
          label: componentDisplayName(c),
          selected: selected.has(c.id) || (!!c.groupId && c.groupId === selectedGroupId()),
          hovered: hoverId() === c.id,
          pins,
          ...(value ? { value } : {}),
          ...(c.typeId === "C-HEXDIG"
            ? {
                hexDigit: (() => {
                  const bits = ["d3", "d2", "d1", "d0"].map((pid) => {
                    const n = pinMap[`${c.id}.${pid}`];
                    return n && values[n] === "1" ? 1 : 0;
                  });
                  const n = (bits[0]! << 3) | (bits[1]! << 2) | (bits[2]! << 1) | bits[3]!;
                  return n.toString(16).toUpperCase();
                })()}
            : {}),
          ...(c.typeId === "C-SEVEN_SEG"
            ? {
                segments: ["a", "b", "c", "d", "e", "f", "g"]
                  .map((pid) => {
                    const n = pinMap[`${c.id}.${pid}`];
                    return n && values[n] === "1" ? "1" : "0";
                  })
                  .join("")}
            : {}),
          ...(c.typeId === "C-BITBAR"
            ? {
                bits: ["b3", "b2", "b1", "b0"]
                  .map((pid) => {
                    const n = pinMap[`${c.id}.${pid}`];
                    const v = n ? values[n] : undefined;
                    return v === "1" ? "1" : v === "0" ? "0" : "X";
                  })
                  .join("")}
            : {}),
          ...(c.typeId === "C-SCOPE"
            ? {
                scope: (() => {
                  const id = String(c.id);
                  const prev = scopeHistory.get(id) ?? [];
                  const bit = value === "1" ? 1 : 0;
                  const next = [...prev, bit].slice(-32);
                  scopeHistory.set(id, next);
                  return next;
                })()}
            : {}),
          ...(c.typeId === "C-ASSERT"
            ? {
                assertOk: value === "1"}
            : {}),
          layerId: c.layerId ?? "L0",
          layerDim: (() => {
            if (c.typeId === "C-VIA") return false;
            const lid = c.layerId ?? "L0";
            const layer = circuitLayers().find((l) => l.id === lid);
            if (layer && layer.visible === false) return true;
            if (lid !== activeLayerId() && ghostOtherLayers()) return true;
            if (lid !== activeLayerId() && !ghostOtherLayers()) return true;
            return false;
          })()};
      }),
        ...(proposalDraft()?.components ?? []).map((p, idx) => {
          const def = getComponentDef(p.typeId);
          const w = def?.width ?? 40;
          const h = def?.height ?? 28;
          return {
            id: p.id ?? `proposal-ghost-${idx}`,
            typeId: p.typeId,
            x: p.x,
            y: p.y,
            width: w,
            height: h,
            label:
              p.label ||
              componentCopy(p.typeId, localeId(), {
                name: p.typeId.replace(/^C-/, ""),
              }).name ||
              p.typeId.replace(/^C-/, ""),
            ghost: true,
            pins: []};
        }),
      ],
      groups: gs.map((g) => ({
        id: g.id,
        name: g.name,
        x: g.x,
        y: g.y,
        w: g.w,
        h: g.h,
        selected: selectedGroupId() === g.id})),
      wires: wires.filter((w) => {
        const lid = (w as { layerId?: string }).layerId ?? "L0";
        const layer = circuitLayers().find((l) => l.id === lid);
        if (layer && layer.visible === false) return ghostOtherLayers();
        if (lid !== activeLayerId() && !ghostOtherLayers()) return false;
        return true;
      }).map((w) => {
        const pts: Point[] = [];
        for (let i = 0; i + 1 < w.points.length; i += 2) {
          pts.push({ x: w.points[i]!, y: w.points[i + 1]! });
        }
        const selected = selectedWireIds().includes(w.id as string);
        let value: string | undefined;
        if (pts[0]) {
          const pin = nearestPin(pts[0], 18);
          if (pin) {
            const node = pinMap[`${pin.compId}.${pin.pinId}`];
            if (node) value = values[node];
          }
        }
        return {
          id: w.id,
          selected,
          points: pts,
          ...(value ? { value } : {}),
          ...((w as { bitWidth?: number }).bitWidth
            ? { bitWidth: (w as { bitWidth?: number }).bitWidth }
            : {}),
          ...((w as { label?: string }).label
            ? { label: (w as { label?: string }).label }
            : {}),
          ...(timedSim()
            ? {
                flowT:
                  wireFlow()[String(w.id)] ??
                  (value === "1" ? Math.min(1, (simTimePs() % 800) / 800) : 0)}
            : {}),
          layerId: (w as { layerId?: string }).layerId ?? "L0",
          layerDim: (() => {
            const lid = (w as { layerId?: string }).layerId ?? "L0";
            return lid !== activeLayerId() || (circuitLayers().find((l) => l.id === lid)?.visible === false);
          })()};
      }),
      activeLayerId: activeLayerId()};

    if (tool() === "place") {
      const def = getComponentDef(placeType());
      const p = snapToGrid(cursorWorld(), GRID);
      scene.preview = {
        kind: "component",
        typeId: placeType(),
        x: p.x,
        y: p.y,
        width: def?.width ?? 40,
        height: def?.height ?? 28,
        pins: (def?.pins ?? []).map((pin) => ({
          x: p.x + pin.offset.x,
          y: p.y + pin.offset.y,
          dir: pin.direction,
          name: pin.name}))};
    } else if (tool() === "wire" && wireDraft()) {
      const draft = wireDraft()!;
      const cached = wirePreviewPts();
      const snap = nearestPin(cursorWorld(), wireMagnetPx(activeMission()?.id, MAGNET));
      const end = snap ? { x: snap.x, y: snap.y } : cursorWorld();
      if (snap) setMagnet({ x: snap.x, y: snap.y });
      else setMagnet(null);
      scene.preview = {
        kind: "wire",
        points: cached && cached.length >= 2 ? cached : orthogonalize(draft[0]!, end)};
    }

    if (d?.kind === "marquee") {
      const x = Math.min(d.start.x, d.current.x);
      const y = Math.min(d.start.y, d.current.y);
      scene.marquee = {
        x,
        y,
        w: Math.abs(d.current.x - d.start.x),
        h: Math.abs(d.current.y - d.start.y)};
    }

    const m = magnetEnabled() ? magnet() : null;
    if (m) scene.magnet = m;

    const flash = wireFlash();
    if (flash && flash.length >= 2 && !(tool() === "wire" && wireOrigin)) {
      scene.preview = { kind: "wire", points: flash };
    }

    const g = guidesEnabled() ? guides() : [];
    if (g.length) scene.guides = g;

    const sb = selectionBoundsOf(selectedIds(), comps, componentSize);
    if (sb) scene.selectionBounds = sb;
    updateCtxToolbar(sb);
    if (renderer) setZoomLabel(formatZoom(renderer.getCamera().zoom));

    renderer.setScene(scene);
    refreshUndoFlags();
    try {
      (window as unknown as { __csSceneN?: number }).__csSceneN = scene.components.length;
    } catch {
      /* */
    }
    } catch (err) {
      console.error("refresh failed", err);
      try {
        (window as unknown as { __csRefreshErr?: string }).__csRefreshErr = String(err);
      } catch {
        /* */
      }
    }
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
    const lib: Record<string, CircuitLibEntry> = {};
    for (const c of p.circuits) {
      if (c.id === props.circuitId) {
        // current circuit from live binding
        if (binding) {
          lib[c.id] = {
            components: listComponents(binding).map((x) => toLibComp(x)),
            wires: listWires(binding).map((w) => ({ id: w.id as string, points: w.points }))};
        }
        continue;
      }
      const snap = await loadCircuitSnapshot(c.id);
      if (snap) lib[c.id] = snap;
    }
    setCircuitLibrary(lib);
  }


  
function scopedMissionCheck(m: Mission) {
    if (!binding) {
      return checkMission(m, [], []);
    }
    if (m.scaffold === "living" || effectiveRequirePrediction()) {
      try {
        ensureContractFrame(m);
      } catch {
        /* */
      }
    }
    const scoped = scopeToContractFrame(
      m.id,
      listComponents(binding),
      listWires(binding),
      (c) => {
        const def = getComponentDef(c.typeId);
        return { w: def?.width ?? 40, h: def?.height ?? 40 };
      },
    );
    const result = checkMission(m, scoped.components, scoped.wires);
    if (scoped.framed && !result.ok && result.message) {
      const base = missionCheckMessageCopy(result.message, localeId()) || t("coach.genericFail", localeId());
      return {
        ...result,
        message: `${base} · ${t("status.scopedContractFrame", localeId())}`,
      };
    }
    if (scoped.framed && result.ok) {
      const base = result.message
        ? missionCheckMessageCopy(result.message, localeId()) || t("coach.genericFail", localeId())
        : "";
      return {
        ...result,
        message: base
          ? `${base} · ${t("status.contractFrameClearSuffix", localeId())}`
          : coachToastCopy("Contract frame clear", localeId()),
      };
    }
    return result;
  }

  function ensureContractFrame(m: Mission) {
    if (!binding) return;
    const comps = listComponents(binding);
    const existing = comps.find(
      (c) =>
        c.typeId === CONTRACT_TYPE &&
        (c.code === m.id || c.label === m.id || c.label === m.title || c.label === `contract:${m.id}`),
    );
    const parts = comps.filter((c) => c.typeId !== CONTRACT_TYPE);
    if (!parts.length && existing) return;
    const pad = 64;
    if (parts.length) {
      const minX = Math.min(...parts.map((c) => c.x)) - pad;
      const minY = Math.min(...parts.map((c) => c.y)) - pad;
      const maxX = Math.max(...parts.map((c) => c.x + 48)) + pad;
      const maxY = Math.max(...parts.map((c) => c.y + 40)) + pad;
      const needW = Math.max(DEFAULT_FRAME_SIZE.w, maxX - minX);
      const needH = Math.max(DEFAULT_FRAME_SIZE.h, maxY - minY);
      if (existing) {
        // Reposition frame to cover build; geometry is fixed catalog size — move origin only.
        if (existing.x > minX + 8 || existing.y > minY + 8) {
          moveComponent(binding, existing.id as ComponentId, { x: minX, y: minY });
        }
        return;
      }
      const opts = makeContractFramePlaceOpts(m.id, m.title);
      placeComponent(binding, CONTRACT_TYPE, { x: minX, y: minY }, opts);
      void needW;
      void needH;
      setStatus(t("status.contractFrame", localeId()).replace("{title}", missionCopy(m.id, localeId(), m).title || m.title));
      refresh();
      return;
    }
    if (existing) return;
    const opts = makeContractFramePlaceOpts(m.id, m.title);
    const at = placeFrameOrigin(comps, DEFAULT_FRAME_SIZE, pad);
    placeComponent(binding, CONTRACT_TYPE, at, opts);
    setStatus(t("status.contractFrame", localeId()).replace("{title}", missionCopy(m.id, localeId(), m).title || m.title));
    refresh();
  }

function buildNetlist(): Netlist | null {
    if (!binding) return null;
    const comps = listComponents(binding);
    const wires = listWires(binding);
    // always include live current circuit in lib for nested self-refs guard
    const lib: Record<string, CircuitLibEntry> = { ...circuitLibrary() };
    lib[props.circuitId] = {
      components: comps.map((c) => toLibComp(c)),
      wires: wires.map((w) => ({ id: w.id as string, points: w.points }))};
    return netlistFromCircuit(
      comps.map((c) => toLibComp(c)),
      wires.map((w) => ({ id: w.id as string, points: w.points })),
      lib,
    );
  }

  
  function completeMissionFoundry(m: Mission) {
    try {
      const snap = boardCostSnap();
      const hier = checkHierarchyWall(m.id, { gates: snap.gates, modules: snap.modules }, foundryFloor());
      if (!hier.ok) {
        setStatus(localizeHierarchyMessage(hier, localeId()));
        const failMsg = {
          ok: false as const,
          missingInputs: [] as string[],
          missingOutputs: [] as string[],
          rows: [] as never[],
          passed: 0,
          total: m.rows?.length || 0,
          message: hier.message,
        };
        setMissionCheck(failMsg as never);
        setMissionCheckGate(failMsg as never);
        setFailKind("budget");
        try {
          playFailPulse();
        } catch {
          /* */
        }
        setInspectorTab("mission");
        setRightPanelOpen(true);
        return;
      }
    } catch {
      /* */
    }

    // Hard gate: CMOS inspect capsules require forge open before cert progress
    if (
      m.id === "sf.cmos-inv" &&
      !cmosInvInspectSatisfied({
        structureOk: true,
        forgeOpened: hasCmosForgeOpened(),
        implLevel: implLevel()})
    ) {
      setStatus(t("status.openCmosFirst", localeId()));
      focusCmosForge();
      setMissionCheck({
        ok: false,
        missingInputs: [],
        missingOutputs: [],
        rows: [],
        passed: 0,
        total: m.rows.length,
        message: coachToastCopy("Double-click the NOT gate → open CMOS depth (pMOS up, nMOS down)", localeId())} as never);
      setMissionCheckGate({
        ok: false,
        missingInputs: [],
        missingOutputs: [],
        rows: [],
        passed: 0,
        total: m.rows.length,
        message: coachToastCopy("Double-click the NOT gate → open CMOS depth (pMOS up, nMOS down)", localeId())} as never);
      setInspectorTab("props");
      setRightPanelOpen(true);
      return;
    }
    const before = completedMissions();
    const prog = markMissionComplete(m.id);
    setCompletedMissions(prog.completed);
    patchSession({ completedIds: prog.completed });
    setStatus(t("status.missionCleared", localeId()).replace("{title}", missionCopy(m.id, localeId(), m).title || m.title));
    try {
      setOnboard(markOnboardStep("test_structure"));
      setOnboard(markOnboardStep("next_mission"));
    } catch {
      /* */
    }
    // Merge campaign+mission clears BEFORE next-mission / unlock toasts so cert flip unlocks Stage-1 correctly.
    let completedForSync = prog.completed.map(String);
    try {
      const camp = loadCampaign();
      const merged = Array.from(
        new Set([...(camp.completed || []), ...prog.completed.map(String)]),
      );
      completedForSync = merged;
      const certDone = camp.certificationComplete || certificationComplete(merged);
      saveCampaign({
        ...camp,
        completed: merged,
        certificationComplete: certDone});
      // Start MIT delayed-retrieval cooldown as soon as Gate-1 cert finishes
      if (certDone) markCertFinishedForDelay();
      // Recompute pathChoiceNeeded / unlocked labs after cert flips
      setCampaignTick((n) => n + 1);
    } catch {
      /* ignore */
    }
    setResearchProg(syncMissionsToResearch(researchProg(), completedForSync));
    setUnlockProg(syncMissionsToUnlocks(unlockProg(), completedForSync));
    try {
      const camp = campaignForUnlocks();
      const unlocked = new Set(unlockedCapsuleIds(camp));
      const catalog = MISSIONS.map((x) => x.id);
      const nextId = nextMissionAfterClear({
        completed: completedForSync,
        currentId: m.id,
        unlockedIds: unlocked,
        catalogIds: catalog,
        ...(camp.pathId != null ? { pathId: camp.pathId } : {})});
      const next = nextId ? missionById(nextId) : undefined;
      const nextTitle = next ? (missionCopy(next.id, localeId(), next).title || next.title) : undefined;
      const takeaway = clearTakeaway(m);
      setClearedToast({
        title: missionCopy(m.id, localeId(), m).title || m.title,
        offerFold: shouldOfferFold(),
        spineDone:
          !next &&
          !!camp.pathId &&
          (teachingSpineComplete(completedForSync) ||
            highestClearedStageIndex(completedForSync) >= 6),
        ...(next?.id ? { nextId: next.id } : {}),
        ...(nextTitle ? { nextTitle } : {}),
        ...(takeaway ? { takeaway } : {}),
      });
      maybeNudgeDemandAfterClear();
    } catch {
      setClearedToast({
        title: missionCopy(m.id, localeId(), m).title || m.title,
        takeaway: clearTakeaway(m),
        offerFold: shouldOfferFold(),
      });
      maybeNudgeDemandAfterClear();
    }

    let ms = markCapsuleComplete(masteryState(), m.id);
    setMasteryState(ms);
    setOwnershipState(
      applyCapsuleToOwnership(ownershipState(), m.id, {
        hadPrediction: getPredictionLocked(),
        staticOk: blueprintMode() || m.scaffold === "blueprint"}),
    );
    for (const aid of achievementsForMission(m.id)) grantAchievement(aid);
    const cost = boardBudget();
    const snap = boardCostSnap();
    const under = isUnderBudgetClear(m.budget, cost);
    playClearChime({ underBudget: under });
    try {
      const prevGhost = foundryFloor().ghosts[m.id];
      patchFoundry(
        recordGhostClear(foundryFloor(), m.id, snap, {
          title: missionCopy(m.id, localeId(), m).title || m.title,
          underBudget: under,
        }),
      );
      const gd = localizeGhostDelta(prevGhost, snap, localeId());
      if (gd) {
        setGhostToast(gd.text);
        window.setTimeout(() => setGhostToast(null), 5200);
      }
    } catch {
      /* */
    }
    // Stage clear + next unlock toasts
    try {
      const ev = stageClearEvent(before, prog.completed, localeId());
      if (ev) {
        const clearedTitle = stageCopy(ev.cleared.id, localeId(), ev.cleared).title;
        const nextTitle = ev.next ? stageCopy(ev.next.id, localeId(), ev.next).title : "";
        const unlocked =
          ev.unlockedTitles?.length
            ? t("toast.stageOpens", localeId()).replace(
                "{list}",
                ev.unlockedTitles.slice(0, 4).join(", "),
              )
            : "";
        const msg = ev.next
          ? t("toast.stageClearedNext", localeId())
              .replace("{index}", String(ev.cleared.index))
              .replace("{cleared}", clearedTitle)
              .replace("{next}", nextTitle)
              .replace("{opens}", unlocked)
          : t("toast.stageClearedSpine", localeId())
              .replace("{index}", String(ev.cleared.index))
              .replace("{cleared}", clearedTitle);
        setStageToast(msg);
        setStageToastUnlocks([...(ev.unlockedTitles ?? [])].slice(0, 6));
        try {
          markStageForPathDelay(ev.cleared.id);
        } catch {
          /* ignore */
        }
        const handoff = firstLabPathStep(ev.next);
        setStageToastNextId(handoff);
        if (handoff && ev.next) {
          const hint = { stageId: ev.next.id, stepId: handoff };
          setLabHint(hint);
          sessionStorage.setItem(
            `cs:labHint:${props.project.id}`,
            JSON.stringify({ ...hint, at: Date.now() }),
          );
        }
        window.setTimeout(() => {
          setStageToast(null);
          setStageToastNextId(null);
          setStageToastUnlocks([]);
        }, 8000);
      } else {
        // MIT lab-beat pacing: celebrate when a beat boundary clears without a full stage flip
        const beforeBeat = labBeatProgress(currentStage(before), before);
        const afterBeat = labBeatProgress(currentStage(prog.completed), prog.completed);
        if (
          beforeBeat &&
          afterBeat &&
          afterBeat.beat > beforeBeat.beat &&
          !stageToast()
        ) {
          const theme =
            labBeatHint(currentStage(before), beforeBeat.beat, localeId()) ?? "";
          const beatMsg = (
            theme
              ? t("toast.beatCleared", localeId())
                  .replace("{beat}", String(beforeBeat.beat))
                  .replace("{beats}", String(beforeBeat.beats))
                  .replace("{theme}", theme)
              : t("toast.beatCleared", localeId())
                  .replace("{beat}", String(beforeBeat.beat))
                  .replace("{beats}", String(beforeBeat.beats))
                  .replace(" · {theme}", "")
                  .replace("{theme}", "")
          );
          setStageToast(beatMsg);
          setStageToastUnlocks([]);
          setStageToastNextId(nextLabPathStep(prog.completed));
          window.setTimeout(() => {
            setStageToast(null);
            setStageToastNextId(null);
            setStageToastUnlocks([]);
          }, 5200);
        }
      }
      const campNow = campaignForUnlocks();
      const unlocked = unlockedCapsuleIds(campNow);
      // Gate-1 spine first (mux21 after and) — never MISSIONS catalog order
      const nextId = nextMissionAfterClear({
        completed: completedForSync,
        currentId: m.id,
        unlockedIds: unlocked,
        catalogIds: MISSIONS.map((x) => x.id),
        ...(campNow.pathId != null ? { pathId: campNow.pathId } : {})});
      const next = nextId ? MISSIONS.find((x) => x.id === nextId) : undefined;
      if (next) {
        const nb = labBeatForCapsule(currentStage(completedForSync), next.id, localeId());
        const nextTitle = capsuleTitle(next.id, localeId()) || next.title;
        setNextUnlockToast(
          nb
            ? t("toast.nextMissionBeat", localeId())
                .replace("{title}", nextTitle)
                .replace("{beat}", String(nb.beat))
                .replace("{beats}", String(nb.beats))
                .replace("{theme}", nb.theme ? ` · ${nb.theme}` : "")
            : t("toast.nextMission", localeId()).replace("{title}", nextTitle),
        );
        window.setTimeout(() => setNextUnlockToast(null), 4200);
      } else if (highestClearedStageIndex(completedForSync) >= 6) {
        setNextUnlockToast(t("toast.spineComplete", localeId()));
        window.setTimeout(() => setNextUnlockToast(null), 5200);
      }
      // Advance continue chip: lab path, else certification spine next
      try {
        const nxt =
          nextLabPathStep(completedForSync, m.id) ||
          certificationProgress(completedForSync).nextId ||
          null;
        const st = currentStage(completedForSync);
        if (nxt) {
          setClearNextLabId(nxt);
          try {
            const nextTitle =
              capsuleTitle(nxt, localeId()) ||
              missionCopy(nxt, localeId(), {}).title ||
              nxt;
            setStatus(
              t("status.clearNextLab", localeId()).replace("{title}", String(nextTitle)),
            );
          } catch {
            /* title best-effort */
          }
          if (st?.labPath?.includes(nxt)) {
            const hint = { stageId: st.id, stepId: nxt };
            setLabHint(hint);
            sessionStorage.setItem(
              `cs:labHint:${props.project.id}`,
              JSON.stringify({ ...hint, at: Date.now() }),
            );
          }
        } else {
          setLabHint(null);
          setClearNextLabId(null);
          sessionStorage.removeItem(`cs:labHint:${props.project.id}`);
        }
      } catch {
        /* ignore */
      }
    } catch {
      /* ignore */
    }

    setCelebrate(true);
    window.setTimeout(() => {
      setCelebrate(false);
      /* keep clearNextLabId so Continue lab chip still works if toast fades */
    }, 5000);
    setStatus(t("status.bridgeHolds", localeId()).replace("{title}", missionCopy(m.id, localeId(), m).title || m.title).replace("{gates}", String(boardBudget().gates)).replace("{wires}", String(boardBudget().wires)));
    track({ type: "mission_complete", missionId: m.id });
    window.setTimeout(() => setCelebrate(false), 2200);
  }

function runSim() {
    const m = activeMission();
    if (m?.requirePrediction && !getPredictionLocked() && !blueprintMode() && m.scaffold !== "blueprint") {
      // soft: do not block simulation
    }
    if (blueprintMode() || m?.scaffold === "blueprint" || !missionAssist().allowSim) {
      // Blueprint / closed-tool scaffold: no live sim assistance
      if (!missionAssist().allowSim && m?.scaffold && m.scaffold !== "living") {
        setStatus(t("status.scaffoldPaused", localeId()).replace("{title}", assistLabelLocalized()));
      }
      return;
    }
    void (async () => {
      await refreshCircuitLibrary();
      runSimSync();
    })();
  }

  function runSimSync() {
    const nl = buildNetlist();
    if (!nl || !binding) return;
    const eng = new JsEngine(nl, timedSim() ? { timed: true, defaultDelayPs: 100 } : undefined);
    if (timedSim()) eng.setTimed(true, 100);
    const drives = inputDrives();
    for (const g of nl.gates) {
      if (g.kind === "INPUT") eng.setInput(g.id, drives[g.id] ?? "0");
      if (g.kind === "CLOCK" || (g.kind as string) === "CLOCKEN") eng.setInput(g.id, clockPhase());
    }
    const result = timedSim() ? eng.settleTimed() : eng.settle();
    lastEngine = eng;
    setSimTimePs(result.timePs ?? 0);
    // map node delays to wire flow phase 0..1 by topological rank proxy
    if (timedSim() && result.timePs && result.timePs > 0) {
      const flow: Record<string, number> = {};
      for (const [node, val] of Object.entries(result.values)) {
        if (val === "1") flow[node] = Math.min(1, (result.timePs % 800) / 800);
      }
      setWireFlow(flow);
    } else {
      setWireFlow({});
    }
    setSimValues(result.values);
    // Living Device verification lamps (C-ASSERT expect-high)
    try {
      const compsNow = listComponents(binding);
      let failN = 0;
      let assertN = 0;
      for (const c of compsNow) {
        if (c.typeId !== "C-ASSERT") continue;
        assertN++;
        const node = nodeByCompPin()[`${c.id}.a`] ?? nodeByCompPin()[`${c.id}.probe`];
        const v = node ? String((result.values as Record<string, string>)[node] ?? "X") : "X";
        if (v !== "1") failN++;
      }
      if (assertN > 0) {
        if (failN > 0) {
          setStatus(
            t("status.assertFail", localeId()).replace("{n}", String(failN)),
          );
        } else {
          // soft OK — mission fail toasts can overwrite on next Test
          setStatus(t("status.assertAllOk", localeId()));
        }
      } else {
        // Four-state pedagogy when fabric is unsettled (no asserts on board)
        const vals = Object.values(result.values as Record<string, string>);
        const u = vals.filter((v) => v === "X").length;
        const f = vals.filter((v) => v === "Z").length;
        if (u + f > 0 && result.oscillation !== true) {
          const vals = Object.values(result.values as Record<string, string>);
          const hasX = vals.some((v) => v === "X");
          const hasZ = vals.some((v) => v === "Z");
          if (hasX || hasZ) {
            setStatus(t("status.fourStateTip", localeId()));
          }
        }
      }
    } catch {
      /* binding/node map */
    }
    pulseSpeakerFromValues(result.values as Record<string, string | number | undefined>);
    waveT += 1;
    setWaveHistory((prev) => {
      const next = [...prev, { t: waveT, values: { ...result.values } }];
      return next.length > 96 ? next.slice(next.length - 96) : next;
    });
    // Breakpoints: pause free-running clock when a watched node changes
    const bps = breakpoints();
    if (bps.length) {
      let hit = false;
      for (const n of bps) {
        const cur = result.values[n];
        if (cur !== undefined && prevBreakValues[n] !== undefined && prevBreakValues[n] !== cur) {
          hit = true;
        }
        if (cur !== undefined) prevBreakValues[n] = cur;
      }
      if (hit) {
        setBreakArmed(true);
        if (clockTimer) {
          clearInterval(clockTimer);
          clockTimer = undefined;
        }
        setStatus(t("status.breakpoint", localeId()));
      }
    } else {
      prevBreakValues = {};
      setBreakArmed(false);
    }
    setSimRunning(true);
    {
      const vals = Object.values((result.values ?? {}) as Record<string, string>);
      let high = 0,
        low = 0,
        unknown = 0,
        floating = 0;
      for (const v of vals) {
        if (v === "1") high++;
        else if (v === "0") low++;
        else if (v === "Z") floating++;
        else unknown++;
      }
      setSimStats({
        high,
        low,
        unknown,
        floating,
        deltas: result.deltas,
        oscillation: result.oscillation,
        nodeCount: vals.length});
    }
    track({
      type: "sim_run",
      deltas: result.deltas,
      nodes: Object.keys(result.values ?? {}).length,
      oscillation: result.oscillation});

    const comps = listComponents(binding);
    const byId = new Map<string, YComponent>(comps.map((c) => [c.id as string, c]));
    const map: Record<string, string> = {};
    const names: Record<string, string> = {};

    for (const g of nl.gates) {
      const comp = byId.get(g.id);
      if (g.kind === "INPUT" || g.kind === "CLOCK") {
        map[`${g.id}.y`] = g.output;
        names[g.output] = comp ? componentDisplayName(comp) : g.id;
      } else if (g.kind === "OUTPUT" || g.kind === "LED" || g.kind === "PROBE" || g.kind === "ASSERT" || g.kind === "LABEL" || g.kind === "SCOPE") {
        const n = g.inputs[0] ?? g.output;
        map[`${g.id}.a`] = n;
        map[`${g.id}.probe`] = g.output;
        names[g.output] = comp ? componentDisplayName(comp) : g.id;
        if (comp) names[n] = names[n] ?? pinSignalName(comp, "a");
      } else if (g.kind === "NOT") {
        if (g.inputs[0]) {
          map[`${g.id}.a`] = g.inputs[0];
          if (comp) names[g.inputs[0]] = names[g.inputs[0]] ?? pinSignalName(comp, "a");
        }
        map[`${g.id}.y`] = g.output;
        if (comp) names[g.output] = pinSignalName(comp, "y");
      } else if (g.kind === "REGISTER") {
        if (g.inputs[0]) map[`${g.id}.d`] = g.inputs[0];
        if (g.inputs[1]) map[`${g.id}.clk`] = g.inputs[1];
        map[`${g.id}.q`] = g.output;
        if (comp) names[g.output] = pinSignalName(comp, "q");
      } else if (g.kind === "CODE") {
        const inNames = g.inNames ?? [];
        g.inputs.forEach((n, i) => {
          const pn = inNames[i] ?? `i${i}`;
          map[`${g.id}.${pn}`] = n;
          if (comp) names[n] = names[n] ?? pinSignalName(comp, pn);
        });
        const outs = g.outputs ?? [g.output];
        const outNames = g.outNames ?? [];
        outs.forEach((n, i) => {
          const pn = outNames[i] ?? `o${i}`;
          map[`${g.id}.${pn}`] = n;
          if (comp) names[n] = pinSignalName(comp, pn);
        });
      } else {
        if (g.inputs[0]) map[`${g.id}.a`] = g.inputs[0];
        if (g.inputs[1]) map[`${g.id}.b`] = g.inputs[1];
        map[`${g.id}.y`] = g.output;
        if (comp) names[g.output] = pinSignalName(comp, "y");
      }
    }
    setNodeByCompPin(map);
    setSignalNames(names);
    setSimNote(
      result.oscillation
        ? t("status.oscillationDeltas", localeId()).replace("{n}", String(result.deltas ?? 0))
        : t("status.settledDeltas", localeId()).replace("{n}", String(result.deltas ?? 0)),
    );
    if (result.oscillation) {
      setStatus(t("status.oscillation", localeId()));
    } else if (!collapse()) {
      // MIT four-state literacy: X≠Z — tip when fabric is not fully legal 0/1 (don't clobber fail toast).
      const st = simStats();
      const x = Number(st?.unknown ?? 0);
      const z = Number(st?.floating ?? 0);
      if (x + z > 0) {
        setStatus(
          t("status.xzUnsettled", localeId())
            .replace("{x}", String(x))
            .replace("{z}", String(z)),
        );
      } else {
        setStatus(t("status.live", localeId()));
      }
    }
    // MIT: oscillation is a softlock-class failure — surface rescue before strangers thrash forever.
    if (result.oscillation && activeMission()) {
      const st = noteMissionCheckFail(stuckState(), activeMission()!.id, "oscillation");
      setStuckState(st);
      if (stuckThreshold(st, 2)) setStuckOpen(true);
    }
    if (missionOpen() && activeMission() && !celebrate()) {
      // Soft truth-table feedback. Auto-clear only when prediction rules allow.
      queueMicrotask(() => {
        if (!binding || !activeMission()) return;
        const m = activeMission()!;
        const needsPred = effectiveRequirePrediction();
        const predOk =
          getPredictionLocked() ||
          (typeof document !== "undefined" && document.documentElement.dataset.predLocked === "1") ||
          !!(globalThis as unknown as { __csPredGate?: { locked?: boolean } }).__csPredGate?.locked;
        const result = scopedMissionCheck(m);
        // Before prediction lock, keep check null so UI does not look "already cleared"
        if (needsPred && !predOk) {
          setMissionCheck(null);
          setMissionCheckGate(null);
          return;
        }
        setMissionCheck(result);
        recordFailTrace(result as never, m.id);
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
            completeMissionFoundry(m);
          }
        }
      });
    }
    refresh();

    // throughput window
    const now = performance.now();
    if (!thrWindow.t0) thrWindow.t0 = now;
    thrWindow.cycles += 1;
    if (now - thrWindow.t0 > 500) {
      setThroughput(
        computeThroughput({
          cycles: thrWindow.cycles,
          wallMs: now - thrWindow.t0,
          gateCount: components().length,
          wireCount: wireCount(),
          toggles: thrWindow.toggles}),
      );
      thrWindow = { t0: now, cycles: 0, toggles: 0 };
    }

  }

  
  function freezeSim() {
    if (clockTimer) {
      clearInterval(clockTimer);
      clockTimer = undefined;
    }
    setClockOn(false);
    setSimRunning(false);
    setSimNote(t("status.simFrozenNote", localeId()));
    setStatus(t("status.simFrozen", localeId()));
  }

function toggleClock() {
    if (clockOn()) {
      if (clockTimer) clearInterval(clockTimer);
      clockTimer = undefined;
      setClockOn(false);
      setStatus(t("status.clockStopped", localeId()));
      return;
    }
    setClockOn(true);
    setStatus(t("status.clockRunning", localeId()));
    clockTimer = setInterval(() => {
      setClockPhase((p) => (p === "0" ? "1" : "0"));
      if (simRunning()) runSim();
    }, 380);
  }

  function toggleInputDrive(compId: string) {
    const cur = inputDrives()[compId] ?? "0";
    const next: Logic = cur === "0" ? "1" : "0";
    setInputDrives({ ...inputDrives(), [compId]: next });
    const lab = components().find((c) => c.id === compId);
    const name = lab ? componentDisplayName(lab) : "In";
    setStatus(t("status.arrowNext", localeId()).replace("{name}", name).replace("{next}", next));
    if (!simRunning()) setSimRunning(true);
    queueMicrotask(() => runSim());
  }

  function seedDemo() {
    if (!binding) return;
    // generous spacing — screenshot-friendly
    // centered on default artboard, even rhythm
    placeComponent(binding, "C-INPUT", { x: 200, y: 260 }, { label: "A" });
    placeComponent(binding, "C-NOT", { x: 360, y: 260 });
    placeComponent(binding, "C-OUTPUT", { x: 520, y: 260 }, { label: "Y" });
    addWire(binding, [
      { x: 228, y: 274 },
      { x: 360, y: 274 },
    ]);
    addWire(binding, [
      { x: 400, y: 274 },
      { x: 520, y: 274 },
    ]);
    track({ type: "component_place", typeId: "C-INPUT" });
    track({ type: "component_place", typeId: "C-NOT" });
    track({ type: "component_place", typeId: "C-OUTPUT" });
    track({ type: "wire_add" });
    track({ type: "wire_add" });
    setSeededEmpty(true);
    setStatus(t("status.firstLightHint", localeId()));
    queueMicrotask(() => {
          fitCircuitToView();
          void refreshCircuitLibrary();
          void tryLoadWasm().then((b: { available: boolean }) => setWasmReady(b.available));
        });
    const placed = listComponents(binding);
    const notGate = placed.find((c) => c.typeId === "C-NOT");
    if (notGate) setSelectedIds([notGate.id as string]);
    setTool("select");
    refresh();
    queueMicrotask(() => runSim());
  }

  onMount(() => {
    if (!canvasEl) return;
    setVersions(loadVersions());
    const desk = getDesktopBridge();
    try {
      const raw = (window as unknown as {
        circuitStudioDesktop?: {
          getInfo?: () => Promise<{ version?: string; platform?: string; name?: string; userData?: string }>;
        };
      }).circuitStudioDesktop;
      void raw?.getInfo?.().then((info) => {
        if (info) setDesktopInfo(info);
      });
    } catch {
      /* ignore */
    }
    if (desk?.isDesktop) {
      setDesktopInfo((prev) => prev ?? { name: "signal-foundry-desktop", platform: "desktop" });
    }
    const unmenu = desk?.onMenu?.((msg) => {
      if (msg.action === "open") void desktopOpenCircuit();
      if (msg.action === "save") void desktopSaveCircuit();
    });
    onCleanup(() => unmenu?.());
    const room = `circuit:${props.circuitId}`;
    binding = createCircuitDoc(props.circuitId as CircuitId, props.circuitName);
    awareness = new LocalAwareness();
    const me = defaultAwarenessState();
    awareness.setLocalStateField("user", me.user);
    awareness.setLocalStateField("tool", "select");
    setMeUser(me.user);
    undo = createUndoStack(binding, "local");

    void (async () => {
      const loaded = await loadDocFromIdb(room, binding!.doc);
      rebindCircuitDoc(binding!);
      let seed: string | null = null;
      let missionHint: string | null = null;
      try {
        seed = sessionStorage.getItem(`cs:seed:${props.project.id}`);
        missionHint = sessionStorage.getItem(`cs:mission:${props.project.id}`);
        const openArch = sessionStorage.getItem(`cs:openArch:${props.project.id}`) === "1";
        // Keep session keys until seed/mission applied — Strict-mode double mount
        // was clearing them before applyStarterSeed ran.
        if (openArch) {
          queueMicrotask(() => {
            setInspectorTab("arch");
            setRightPanelOpen(true);
          });
        }
      } catch {
        /* ignore */
      }
      // Always restore mission pull (Factorio: never lose the active goal)
      const prog = loadMissionProgress();
      const camp = loadCampaign();
      const merged = Array.from(
        new Set([
          ...(Array.isArray(prog.completed) ? prog.completed.map(String) : []),
          ...(Array.isArray(camp.completed) ? camp.completed.map(String) : []),
        ]),
      );
      setCompletedMissions(merged);
      setCampaignTick((n) => n + 1);
      if (merged.length > (Array.isArray(prog.completed) ? prog.completed.length : 0)) {
        saveMissionProgress({ ...prog, completed: merged });
      }
      try {
        patchSession({ completedIds: prog.completed ?? [] });
      } catch {
        /* */
      }
      try {
        setResearchProg(syncMissionsToResearch(researchProg(), merged));
      } catch {
        /* */
      }
      try {
        setUnlockProg(syncMissionsToUnlocks(unlockProg(), merged));
      } catch {
        /* */
      }
      const mod = await import("../lib/missions");
      const fromSeed = mod.missionById(missionHint) ?? mod.missionBySeed(seed || undefined);
      const freePlayFlag =
        typeof sessionStorage !== "undefined" &&
        sessionStorage.getItem(`cs:freePlay:${props.project.id}`) === "1";
      const freePlaySeed =
        ((seed === "blank" || seed === "or") && !missionHint) || (freePlayFlag && !missionHint);
      const blank = (seed === "blank" && !missionHint) || (freePlayFlag && !missionHint);
      const active =
        fromSeed ??
        (freePlaySeed ? null : mod.missionById(prog.activeId) ?? mod.MISSIONS[0] ?? null);
      if (freePlaySeed || blank) {
        setActiveMission(null);
        setStatus(blank ? t("status.blankCanvas", localeId()) : t("status.freePlay", localeId()));
        try {
          setActiveMissionId("");
        } catch {
          /* optional */
        }
      } else if (active) {
        setActiveMission(active);
        setInspectorTab("mission");
        setRightPanelOpen(true);
        try {
          syncMissionUi(active);
        } catch (e) {
          console.warn("syncMissionUi", e);
        }
        if (fromSeed) {
          try {
            mod.saveMissionProgress({ completed: prog.completed ?? [], activeId: fromSeed.id });
            sessionStorage.removeItem(`cs:mission:${props.project.id}`);
            sessionStorage.removeItem(`cs:seed:${props.project.id}`);
          } catch {
            /* */
          }
        }
      }
      try {
        setBlueprints(listBlueprints());
      } catch {
        /* */
      }
      const emptyBoard = listComponents(binding!).length === 0;
      if (emptyBoard) {
        if (activeMission()) setInspectorTab("mission");
        setOnboard(markOnboardStep("open_quest"));
        const missionSeed =
          active && active.scaffold !== "blueprint" && active.kind !== "static_cert"
            ? (seedForMissionId(active.id, active.seed) || active.seed || undefined)
            : undefined;
        const seedToApply =
          seed && seed !== "blank" ? seed : missionSeed || undefined;
        if (seedToApply) {
          resetStarterSeedGuard();
          applyStarterSeed(seedToApply as never);
          try {
            sessionStorage.removeItem(`cs:seed:${props.project.id}`);
            sessionStorage.removeItem(`cs:mission:${props.project.id}`);
          } catch { /* */ }
          // Fit twice after geometry settles. Keep place tool if seed armed a part
          // (first-light NOT) — never yank the learner back to select.
          queueMicrotask(() => {
            try {
              const m = activeMission();
              const comps = listComponents(binding!);
              const rec = recommendedPlaceType(m, comps);
              if (rec) {
                choosePlaceType(rec);
              } else if (tool() === "place" && comps.some((c) => c.typeId === "C-CODE")) {
                // Wide CODE boards: select so place ghost doesn't hide pins
                setTool("select");
              }
            } catch {
              /* */
            }
            try {
              const m2 = activeMission();
              if (m2 && (m2.scaffold === "living" || effectiveRequirePrediction())) ensureContractFrame(m2);
            } catch {
              /* */
            }
            refresh();
            fitCircuitToView(72);
            setTimeout(() => {
              try {
                const m3 = activeMission();
                if (m3 && (m3.scaffold === "living" || effectiveRequirePrediction())) ensureContractFrame(m3);
              } catch {
                /* */
              }
              refresh();
              fitCircuitToView(72);
            }, 160);
          });
        } else if (!loaded) {
          setSeededEmpty(false);
        } else {
          setSeededEmpty(true);
          queueMicrotask(() => {
            fitCircuitToView();
            runSim();
          });
        }
      } else {
        setSeededEmpty(true);
        queueMicrotask(() => {
          fitCircuitToView();
          runSim();
        });
      }
      try {
        const raw = localStorage.getItem(`cs.versions.${props.circuitId}`);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) setVersions(parsed as NamedVersion[]);
        }
      } catch {
        /* ignore */
      }
      refresh();
    })();

    const onDocumentUpdate = () => {
      documentRevisionValue += 1;
      setDocumentRevision(documentRevisionValue);
      refresh();
    };
    binding.doc.on("update", onDocumentUpdate);
    unbindPersist = bindIdbPersistence(room, binding.doc, () => {
      setPersistedRevision(documentRevisionValue);
    });
    unbindBroadcast = bindBroadcastSync(room, binding.doc, awareness);
    awareness.on("change", () => setPeers(listRemoteCursors(awareness!).map((p) => ({ ...p, tool: null, selection: [] }))));

    renderer = new CanvasRenderer(canvasEl, createCamera({ x: -20, y: -10, zoom: 0.95 }), {
      components: [],
      wires: [],
      gridSize: showGrid() ? GRID : 0});
    renderer.setTheme(themeResolved());
    renderer.start();
    const onTheme = () => {
      renderer?.setTheme(themeResolved());
      refresh();
    };
    window.addEventListener("cs:theme-changed", onTheme);
    onCleanup(() => window.removeEventListener("cs:theme-changed", onTheme));
    refresh();
    queueMicrotask(() => fitCircuitToView());

    const onResize = () => {
      renderer?.resize();
      refresh();
    };
    window.addEventListener("resize", onResize);
    const ro = new ResizeObserver(onResize);
    ro.observe(canvasEl);

    const onTool = (e: Event) => setTool((e as CustomEvent).detail as EditorTool);
    const onSim = () => runSim();
    const onImp = () => setImportOpen(true);
    const onVhdl = () => exportVhdl();
    const onVerilog = () => exportVerilog();
    const onAgent = () => {
      if (!missionAssist().aiEnabled) {
        setStatus(t("status.aiDisabledHardline", localeId()));
        return;
      }
      setAgentOpen(true);
    };
    const onDebug = () => {
      setDebugOpen(true);
      setInspectorTab("debug");
      if (!simRunning()) runSim();
    };
    const onShare = () => { setRightPanelOpen(true); setInspectorTab("share"); };
    const onOpenSupport = (ev: Event) => {
      const topic =
        ev instanceof CustomEvent && ev.detail && typeof ev.detail.topic === "string"
          ? String(ev.detail.topic)
          : "softlock";
      setSettingsSupportOpen(true);
      setSettingsOpen(true);
      setStatus(t("status.openSupportFaq", localeId()));
      queueMicrotask(() => {
        try {
          document
            .querySelector<HTMLElement>("[data-settings-support]")
            ?.scrollIntoView({ block: "nearest" });
          document
            .querySelector<HTMLElement>(`[data-support-faq="${topic}"]`)
            ?.scrollIntoView({ block: "nearest" });
        } catch {
          /* */
        }
      });
    };
    window.addEventListener("cs:tool", onTool);
    window.addEventListener("cs:run-sim", onSim);
    window.addEventListener("cs:import-logisim", onImp);
    window.addEventListener("cs:export-vhdl", onVhdl);
    window.addEventListener("cs:export-verilog", onVerilog);
    const onOff = () => setOnline(false);
    const onOn = () => setOnline(true);
    const onSettings = () => {
      const r = localStorage.getItem("cs.role");
      if (r === "owner" || r === "editor" || r === "viewer") setRole(r);
    };
    window.addEventListener("offline", onOff);
    window.addEventListener("online", onOn);
    window.addEventListener("cs:settings-changed", onSettings);
    const onAch = () => {
      setLeftPanel("layers");
      setStatus(t("status.achievements", localeId()));
    };
    window.addEventListener("cs:show-achievements", onAch);
    window.addEventListener("cs:agent-panel", onAgent);
    window.addEventListener("cs:open-debug", onDebug);
    window.addEventListener("cs:open-share", onShare);
    window.addEventListener("cs:open-support", onOpenSupport);

    onCleanup(() => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("cs:tool", onTool);
      window.removeEventListener("cs:run-sim", onSim);
      window.removeEventListener("cs:import-logisim", onImp);
      window.removeEventListener("cs:export-vhdl", onVhdl);
      window.removeEventListener("cs:export-verilog", onVerilog);
      window.removeEventListener("offline", onOff);
      window.removeEventListener("online", onOn);
      window.removeEventListener("cs:settings-changed", onSettings);
      window.removeEventListener("cs:show-achievements", onAch);
      window.removeEventListener("cs:agent-panel", onAgent);
      window.removeEventListener("cs:open-debug", onDebug);
      window.removeEventListener("cs:open-share", onShare);
      window.removeEventListener("cs:open-support", onOpenSupport);
      ro.disconnect();
      binding?.doc.off("update", onDocumentUpdate);
      if (placeGestureReadyTimer) clearTimeout(placeGestureReadyTimer);
      renderer?.stop();
      unbindPersist?.();
      unbindBroadcast?.();
      undo?.destroy();
      binding?.doc.destroy();
    });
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

  function onPointerMove(e: PointerEvent) {
    if (!renderer || !binding) return;
    const screen = renderer.clientToScreen(e.clientX, e.clientY);
    const world = screenToWorld(renderer.getCamera(), screen);
    setCursorWorld(world);
    awareness?.setLocalStateField("cursor", snapToGrid(world, GRID));

    const d = drag();
    if (d?.kind === "pan") {
      const next = cameraForPanGesture(d, { x: e.clientX, y: e.clientY });
      if (next) renderer.setCamera(next);
      refresh();
      return;
    }
    if (d?.kind === "marquee") {
      setDrag(updateMarqueeGesture(d, world));
      refresh();
      return;
    }
    if (d?.kind === "move") {
      const comps = components();
      const { dx, dy, guides: g } = snapMoveDelta(d.ids, d.starts, d.origin, world, comps);
      setGuides(g);
      const commands: AtomicEditorCommand[] = [];
      for (const id of d.ids) {
        const s = d.starts[id];
        if (!s) continue;
        if (comps.find((c) => c.id === id)?.locked) continue;
        commands.push({
          type: "component.move",
          id: id as ComponentId,
          position: snapToGrid({ x: s.x + dx, y: s.y + dy }, GRID),
        });
      }
      if (commands.length) {
        dispatchDocumentCommand({ type: "batch", commands });
      }
      refresh();
      return;
    }

    // Idle hover — magnet + rubber-band + hover (refresh paints)
    if (tool() === "wire" || tool() === "place") {
      const snap = magnetEnabled()
        ? nearestPin(world, wireMagnetPx(activeMission()?.id, MAGNET), wireOrigin ? "in" : tool() === "wire" ? "out" : undefined)
        : null;
      if (snap) {
        setMagnet({ x: snap.x, y: snap.y });
        if (tool() === "wire" && wireOrigin) {
          const dst = components().find((c) => c.id === snap.compId);
          const n = dst ? componentDisplayName(dst) : "port";
          setStatus(t("status.snapPin", localeId()).replace("{dst}", `${n}.${snap.pinId.toUpperCase()}`));
          setWirePreviewPts(orthogonalize({ x: wireOrigin.x, y: wireOrigin.y }, { x: snap.x, y: snap.y }));
        }
      } else {
        setMagnet(null);
        if (tool() === "wire" && wireOrigin) {
          setWirePreviewPts(orthogonalize({ x: wireOrigin.x, y: wireOrigin.y }, world));
        }
      }
    } else {
      setMagnet(null);
      setWirePreviewPts(null);
    }
    setHoverId(hitTest(world));
    if (hoverRaf) cancelAnimationFrame(hoverRaf);
    hoverRaf = requestAnimationFrame(() => {
      hoverRaf = 0;
      refresh();
    });
  }

  function doGroup() {
    if (!binding) return;
    const ids = selectedIds();
    if (ids.length < 2) {
      setStatus(t("status.select2Group", localeId()));
      return;
    }
    const grouped = groupComponents(binding, ids, t("status.groupName", localeId()).replace("{n}", String(groups().length + 1)));
    setSelectedGroupId(grouped?.id ?? null);
    setSelectedIds(ids);
    setStatus(t("status.grouped", localeId()));
    track({ type: "group_create", count: ids.length });
    refresh();
  }

  
  async function copySelectionText() {
    const ids = selectedIds();
    if (!ids.length) {
      setStatus(t("status.selectCopyText", localeId()));
      return;
    }
    const lines: string[] = ["# circuit-studio selection"];
    for (const id of ids) {
      const c = components().find((x) => x.id === id);
      if (!c) continue;
      lines.push(
        `${c.typeId} ${c.id} @${c.x},${c.y} r${c.rotation ?? 0}${c.label ? ` "${c.label}"` : ""}`,
      );
    }
    for (const wid of selectedWireIds()) {
      const w = (binding ? listWires(binding) : []).find((x) => x.id === wid);
      if (!w) continue;
      lines.push(`WIRE ${w.id} ${w.points.join(",")}`);
    }
    const text = lines.join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setStatus(t("status.copiedLines", localeId()).replace("{n}", String(lines.length - 1)));
    } catch {
      setStatus(t("status.clipboardUnavailable", localeId()));
    }
  }

function copySelection() {
    setDupCascade(0);
    const ids = selectedIds();
    if (!ids.length) {
      setStatus(t("status.nothingTo", localeId()).replace("{action}", t("status.actionCopy", localeId())));
      return;
    }
    const comps = ids
      .map((id) => components().find((c) => c.id === id))
      .filter((c): c is YComponent => !!c);
    if (!comps.length) return;
    const minX = Math.min(...comps.map((c) => c.x));
    const minY = Math.min(...comps.map((c) => c.y));
    const pinPts: { x: number; y: number }[] = [];
    for (const c of comps) {
      for (const p of pinWorld(c)) pinPts.push({ x: p.x, y: p.y });
    }
    const nearPin = (x: number, y: number) =>
      pinPts.some((p) => Math.hypot(p.x - x, p.y - y) <= GRID * 0.6);
    const wireClips: { points: { dx: number; dy: number }[] }[] = [];
    if (!binding) return;
    for (const w of listWires(binding)) {
      const pts: { x: number; y: number }[] = [];
      for (let i = 0; i + 1 < w.points.length; i += 2) {
        pts.push({ x: w.points[i]!, y: w.points[i + 1]! });
      }
      if (pts.length < 2) continue;
      const a = pts[0]!;
      const b = pts[pts.length - 1]!;
      if (!nearPin(a.x, a.y) || !nearPin(b.x, b.y)) continue;
      wireClips.push({
        points: pts.map((p) => ({ dx: p.x - minX, dy: p.y - minY }))});
    }
    setSelectionClipboard({
      comps: comps.map((c) => ({
        typeId: c.typeId,
        dx: c.x - minX,
        dy: c.y - minY,
        ...(c.label ? { label: c.label } : {}),
        ...(c.variant && c.variant !== "default" ? { variant: c.variant } : {}),
        ...(c.rotation ? { rotation: c.rotation as 0 | 90 | 180 | 270 } : {})})),
      wires: wireClips,
      originX: minX,
      originY: minY});
    setStatus(
      t("status.partsCopied", localeId()).replace("{n}", String(comps.length)) +
        (wireClips.length ? ` + ${wireClips.length} wire${wireClips.length === 1 ? "" : "s"}` : ""),
    );
  }

  
  function snapAllToGrid() {
    if (!binding) return;
    let n = 0;
    for (const c of components()) {
      if (c.locked) continue;
      const x = Math.round(c.x / GRID) * GRID;
      const y = Math.round(c.y / GRID) * GRID;
      if (x !== c.x || y !== c.y) {
        moveComponent(binding, c.id as ComponentId, { x, y });
        n++;
      }
    }
    refresh();
    setStatus(n ? t("status.snappedN", localeId()).replace("{n}", String(n)) : t("status.alreadyOnGrid", localeId()));
  }

function snapSelectionToGrid() {
    if (!binding) return;
    const ids = selectedIds();
    if (!ids.length) {
      setStatus(t("status.selectSnap", localeId()));
      return;
    }
    const b = binding;
    let n = 0;
    for (const id of ids) {
      const c = components().find((x) => x.id === id);
      if (!c || c.locked) continue;
      const x = Math.round(c.x / GRID) * GRID;
      const y = Math.round(c.y / GRID) * GRID;
      if (x !== c.x || y !== c.y) {
        moveComponent(b, id as ComponentId, { x, y });
        n++;
      }
    }
    refresh();
    setStatus(n ? t("status.snappedN", localeId()).replace("{n}", String(n)) : t("status.alreadyOnGrid", localeId()));
  }

  function flipSelection(axis: "h" | "v") {
    if (!binding) return;
    const ids = selectedIds();
    if (!ids.length) {
      setStatus(t("status.selectFlip", localeId()));
      return;
    }
    const b = binding;
    const comps = ids
      .map((id) => components().find((c) => c.id === id))
      .filter((c): c is YComponent => !!c);
    if (!comps.length) return;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const c of comps) {
      const { w, h } = componentSize(c);
      minX = Math.min(minX, c.x);
      minY = Math.min(minY, c.y);
      maxX = Math.max(maxX, c.x + w);
      maxY = Math.max(maxY, c.y + h);
    }
    const commands: AtomicEditorCommand[] = [];
    for (const c of comps) {
      const { w, h } = componentSize(c);
      let x = c.x;
      let y = c.y;
      if (axis === "h") {
        // mirror across vertical midline
        x = minX + maxX - (c.x + w);
      } else {
        y = minY + maxY - (c.y + h);
      }
      // map rotation: H flip swaps 90/270; V flip same with 0/180
      let rot = (c.rotation ?? 0) as number;
      if (axis === "h") {
        if (rot === 90) rot = 270;
        else if (rot === 270) rot = 90;
        else if (rot === 0) rot = 0;
        else if (rot === 180) rot = 180;
      } else {
        if (rot === 0) rot = 180;
        else if (rot === 180) rot = 0;
        else if (rot === 90) rot = 90;
        else if (rot === 270) rot = 270;
      }
      commands.push({ type: "component.move", id: c.id as ComponentId, position: { x, y } });
      if (rot !== (c.rotation ?? 0)) {
        commands.push({
          type: "component.update",
          id: c.id as ComponentId,
          fields: { rotation: rot as 0 | 90 | 180 | 270 },
        });
      }
    }
    dispatchDocumentCommand({ type: "batch", commands });
    refresh();
    setStatus(t("status.flipped", localeId()).replace("{n}", String(comps.length)).replace("{axis}", axis));
  }

  function rotateSelection(delta: 90 | -90 = 90) {
    if (!binding) return;
    const ids = selectedIds();
    if (!ids.length) {
      setStatus(t("status.selectRotate", localeId()));
      return;
    }
    const b = binding;
    const comps = ids
      .map((id) => components().find((x) => x.id === id))
      .filter((c): c is NonNullable<typeof c> => !!c && !c.locked);
    if (!comps.length) {
      setStatus(t("status.selectionLocked", localeId()));
      return;
    }
    // rotate positions about selection center (Figma-like)
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    const commands: AtomicEditorCommand[] = [];
    for (const c of comps) {
      const def = getComponentDef(c.typeId);
      const w = def?.width ?? 40;
      const h = def?.height ?? 28;
      minX = Math.min(minX, c.x);
      minY = Math.min(minY, c.y);
      maxX = Math.max(maxX, c.x + w);
      maxY = Math.max(maxY, c.y + h);
    }
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    const sign = delta > 0 ? 1 : -1;
    for (const c of comps) {
      const def = getComponentDef(c.typeId);
      const w = def?.width ?? 40;
      const h = def?.height ?? 28;
      const px = c.x + w / 2 - cx;
      const py = c.y + h / 2 - cy;
      // 90°: (x,y) -> (-y, x) or (y, -x)
      const nx = sign > 0 ? -py : py;
      const ny = sign > 0 ? px : -px;
      const x = Math.round((cx + nx - w / 2) / GRID) * GRID;
      const y = Math.round((cy + ny - h / 2) / GRID) * GRID;
      const cur = (c.rotation ?? 0) as number;
      const next = (((cur + delta) % 360) + 360) % 360;
      commands.push(
        { type: "component.move", id: c.id as ComponentId, position: { x, y } },
        {
          type: "component.update",
          id: c.id as ComponentId,
          fields: { rotation: next as 0 | 90 | 180 | 270 },
        },
      );
    }
    dispatchDocumentCommand({ type: "batch", commands });
    refresh();
    setStatus(t("status.rotated", localeId()).replace("{n}", String(comps.length)).replace("{deg}", delta > 0 ? "+90" : "-90"));
  }

  
  
  function renameSelectedWire() {
    const wids = selectedWireIds();
    if (!wids.length) {
      setStatus(t("status.selectWireName", localeId()));
      return;
    }
    // Use first selected wire's driven node if available from sim values map
    const wid = wids[0]!;
    const current = signalNames()[wid] ?? "";
    const next = typeof window !== "undefined" ? window.prompt(t("prompt.wireName", localeId()), current) : null;
    if (next === null) return;
    const name = next.trim();
    setSignalNames((prev) => {
      const copy = { ...prev };
      if (name) copy[wid] = name;
      else delete copy[wid];
      return copy;
    });
    setStatus(name ? t("status.namedWire", localeId()).replace("{name}", name) : t("status.wireNameCleared", localeId()));
    refresh();
  }

function groupSelection() {
    if (!binding) return;
    const ids = selectedIds().filter((id) => {
      const c = components().find((x) => x.id === id);
      return c && !c.locked;
    });
    if (ids.length < 2) {
      setStatus(t("status.select2Group", localeId()));
      return;
    }
    const gid = `g_${Date.now().toString(36)}`;
    dispatchDocumentCommand({
      type: "batch",
      commands: ids.map((id) => ({
        type: "component.update" as const,
        id: id as ComponentId,
        fields: { groupId: gid },
      })),
    });
    setSelectedGroupId(gid);
    refresh();
    setStatus(t("status.grouped", localeId()));
  }

  function ungroupSelection() {
    if (!binding) return;
    const gid = selectedGroupId();
    const ids = new Set(selectedIds());
    const comps = components();
    let n = 0;
    const commands: AtomicEditorCommand[] = [];
    for (const c of comps) {
      if (!c.groupId) continue;
      if (gid && c.groupId === gid || ids.has(c.id)) {
        if (c.locked) continue;
        commands.push({ type: "component.update", id: c.id as ComponentId, fields: { groupId: "" } });
        n++;
      }
    }
    if (commands.length) dispatchDocumentCommand({ type: "batch", commands });
    setSelectedGroupId(null);
    refresh();
    setStatus(n ? t("status.ungroupedN", localeId()).replace("{n}", String(n)) : t("status.nothingSelect", localeId()));
  }


  function cycleZOrder(dir: 1 | -1 = 1) {
    if (!binding) return;
    const ids = selectedIds();
    if (!ids.length) {
      setStatus(t("status.selectReorder", localeId()));
      return;
    }
    if (dir > 0) bringToFront(binding, ids);
    else sendToBack(binding, ids);
    refresh();
    setStatus(dir > 0 ? t("status.broughtForward", localeId()) : t("status.sentBackward", localeId()));
  }

function toggleLockSelection() {
    if (!binding) return;
    const ids = selectedIds();
    if (!ids.length) {
      setStatus(t("status.selectLock", localeId()));
      return;
    }
    const b = binding;
    const comps = components();
    const locking = ids.some((id) => !comps.find((c) => c.id === id)?.locked);
    dispatchDocumentCommand({
      type: "batch",
      commands: ids.map((id) => ({
        type: "component.update" as const,
        id: id as ComponentId,
        fields: { locked: locking },
      })),
    });
    refresh();
    setStatus(locking ? t("status.lockedN", localeId()).replace("{n}", String(ids.length)) : t("status.unlockedN", localeId()).replace("{n}", String(ids.length)));
  }

  function invertSelection() {
    const all = components().map((c) => c.id as string);
    if (!all.length) {
      setStatus(t("status.nothingTo", localeId()).replace("{action}", t("status.actionInvert", localeId())));
      return;
    }
    const cur = new Set(selectedIds());
    const next = all.filter((id) => !cur.has(id));
    setSelectedIds(next);
    setSelectedGroupId(null);
    setStatus(next.length ? t("status.invertedN", localeId()).replace("{n}", String(next.length)) : t("status.nothingSelect", localeId()));
  }

  
  function selectAllWires() {
    if (!binding) {
      setStatus(t("status.noCircuit", localeId()));
      return;
    }
    const ids = listWires(binding).map((w) => w.id as string);
    setSelectedWireIds(ids);
    setSelectedIds([]);
    setSelectedGroupId(null);
    setStatus(ids.length ? t("status.selectedWiresN", localeId()).replace("{n}", String(ids.length)) : t("status.nothingSelect", localeId()));
    refresh();
  }

function selectAllComponents() {
    const ids = components().map((c) => c.id as string);
    setSelectedIds(ids);
    setSelectedGroupId(null);
    setStatus(ids.length ? t("status.selectedN", localeId()).replace("{n}", String(ids.length)) : t("status.nothingSelect", localeId()));
  }

  
  function copyComponentStyle() {
    const id = selectedIds()[0];
    if (!id) {
      setStatus(t("status.selectCopyStyle", localeId()));
      return;
    }
    const c = components().find((x) => x.id === id);
    if (!c) return;
    setStyleClipboard({
      ...(c.label ? { label: c.label } : {}),
      ...(c.variant && c.variant !== "default" ? { variant: c.variant } : {})});
    setStatus(t("status.styleCopied", localeId()));
  }

  function pasteComponentStyle() {
    if (!binding) return;
    const style = styleClipboard();
    if (!style || (!style.label && !style.variant)) {
      setStatus(t("status.noStyleClipboard", localeId()));
      return;
    }
    let n = 0;
    const commands: AtomicEditorCommand[] = [];
    for (const id of selectedIds()) {
      const c = components().find((x) => x.id === id);
      if (!c || c.locked) continue;
      const fields: { label?: string; variant?: string } = {};
      if (style.label !== undefined) fields.label = style.label;
      if (style.variant !== undefined) fields.variant = style.variant;
      commands.push({ type: "component.update", id: id as ComponentId, fields });
      n++;
    }
    if (commands.length) dispatchDocumentCommand({ type: "batch", commands });
    refresh();
    setStatus(n ? t("status.styleAppliedN", localeId()).replace("{n}", String(n)) : t("status.nothingUpdated", localeId()));
  }

function replaceSelectionType() {
    if (!binding) return;
    const typeId = lastPlaceType();
    if (!typeId) {
      setStatus(t("status.placeComponentFirst", localeId()));
      return;
    }
    const def = getComponentDef(typeId);
    if (!def) return;
    const b = binding;
    const ids = selectedIds();
    if (!ids.length) {
      setStatus(t("status.selectReplace", localeId()));
      return;
    }
    let n = 0;
    const commands: AtomicEditorCommand[] = [];
    for (const id of ids) {
      const c = components().find((x) => x.id === id);
      if (!c || c.locked) continue;
      if (c.typeId === typeId) continue;
      commands.push({
        type: "component.update",
        id: id as ComponentId,
        fields: { typeId, variant: "default" },
      });
      n++;
    }
    if (commands.length) dispatchDocumentCommand({ type: "batch", commands });
    setStatus(n ? t("status.replacedN", localeId()).replace("{n}", String(n)).replace("{name}", def.name) : t("status.nothingReplaced", localeId()));
    refresh();
  }

  function selectSameType() {
    const cur = selectedIds();
    if (!cur.length) {
      setStatus(t("status.selectPartFirst", localeId()));
      return;
    }
    const types = new Set(
      cur
        .map((id) => components().find((c) => c.id === id)?.typeId)
        .filter((t): t is string => !!t),
    );
    if (!types.size) return;
    const ids = components()
      .filter((c) => types.has(c.typeId))
      .map((c) => c.id as string);
    setSelectedIds(ids);
    setSelectedGroupId(null);
    setStatus(t("status.selectedOfType", localeId()).replace("{n}", String(ids.length)));
  }

  function clearSelection() {
    if (!selectedIds().length && !selectedWireIds().length && !selectedGroupId()) return;
    setSelectedIds([]);
    setSelectedWireIds([]);
    setSelectedGroupId(null);
    setStatus(t("status.selectionCleared", localeId()));
  }

  function duplicateSelection(inPlace = false) {
    if (!binding) return;
    if (!selectedIds().length) {
      setStatus(t("status.nothingTo", localeId()).replace("{action}", t("status.actionDuplicate", localeId())));
      return;
    }
    // snapshot then paste offset from original top-left + GRID*2 (or in place)
    copySelection();
    const clip = selectionClipboard();
    if (!clip || !clip.comps.length) return;
    const b = binding;
    const comps = selectedIds()
      .map((id) => components().find((c) => c.id === id))
      .filter((c): c is YComponent => !!c);
    if (!comps.length) return;
    const minX = Math.min(...comps.map((c) => c.x));
    const minY = Math.min(...comps.map((c) => c.y));
    const n = inPlace ? 0 : dupCascade() + 1;
    if (!inPlace) setDupCascade(n);
    const baseX = inPlace ? minX : minX + GRID * 2 * n;
    const baseY = inPlace ? minY : minY + GRID * 2 * n;
    const created: string[] = [];
    for (const item of clip.comps) {
      const id = placeComponent(
        b,
        item.typeId,
        { x: baseX + item.dx, y: baseY + item.dy },
        {
          ...(item.label ? { label: item.label } : {}),
          ...(item.variant ? { variant: item.variant } : {}),
          origin: "duplicate"},
      ) as string;
      if (item.rotation) setComponentFields(b, id as ComponentId, { rotation: item.rotation });
      created.push(id);
    }
    for (const w of clip.wires) {
      if (w.points.length < 2) continue;
      addWire(
        b,
        w.points.map((p) => ({ x: baseX + p.dx, y: baseY + p.dy })),
        { origin: "duplicate" },
      );
    }
    setSelectedIds(created);
    refresh();
    setStatus(t("status.duplicatedInPlace", localeId()).replace("{n}", String(created.length)));
  }

  function mirrorDuplicate(axis: "h" | "v" = "h") {
    if (!selectedIds().length) {
      setStatus(t("status.nothingTo", localeId()).replace("{action}", t("status.actionDuplicate", localeId())));
      return;
    }
    duplicateSelection();
    // newly selected ids are the duplicates
    flipSelection(axis);
    setStatus(axis === "h" ? t("status.mirroredH", localeId()) : t("status.mirroredH", localeId()));
  }


  function cutSelection() {
    if (!binding) return;
    if (!selectedIds().length) {
      setStatus(t("status.nothingTo", localeId()).replace("{action}", t("status.actionCut", localeId())));
      return;
    }
    copySelection();
    const b = binding;
    const ids = new Set(selectedIds());
    // delete internal wires first (both ends on selected pins)
    const comps = selectedIds()
      .map((id) => components().find((c) => c.id === id))
      .filter((c): c is YComponent => !!c);
    const pinPts: { x: number; y: number }[] = [];
    for (const c of comps) for (const p of pinWorld(c)) pinPts.push({ x: p.x, y: p.y });
    const nearPin = (x: number, y: number) =>
      pinPts.some((p) => Math.hypot(p.x - x, p.y - y) <= GRID * 0.6);
    for (const w of listWires(b)) {
      const pts: { x: number; y: number }[] = [];
      for (let i = 0; i + 1 < w.points.length; i += 2) pts.push({ x: w.points[i]!, y: w.points[i + 1]! });
      if (pts.length < 2) continue;
      const a = pts[0]!;
      const z = pts[pts.length - 1]!;
      if (nearPin(a.x, a.y) && nearPin(z.x, z.y)) deleteWire(b, w.id);
    }
    for (const id of ids) {
      if (components().find((c) => c.id === id)?.locked) continue;
      deleteComponent(b, id as ComponentId);
    }
    setSelectedIds([]);
    refresh();
    setStatus(t("status.cut", localeId()));
  }

  function pasteSelection(inPlace = false) {
    if (!binding) return;
    const clip = selectionClipboard();
    if (!clip || !clip.comps.length) {
      setStatus(t("status.clipboardEmpty", localeId()));
      return;
    }
    const origin = cursorWorld();
    const baseX = inPlace
      ? Math.round((clip.originX ?? 0) / GRID) * GRID
      : Math.round(origin.x / GRID) * GRID;
    const baseY = inPlace
      ? Math.round((clip.originY ?? 0) / GRID) * GRID
      : Math.round(origin.y / GRID) * GRID;
    const created: ComponentId[] = [];
    const commands: AtomicEditorCommand[] = [];
    for (const item of clip.comps) {
      const id = createComponentId();
      commands.push({
        type: "component.place",
        typeId: item.typeId,
        position: { x: baseX + item.dx, y: baseY + item.dy },
        options: {
          id,
          ...(item.label ? { label: item.label } : {}),
          ...(item.variant ? { variant: item.variant } : {}),
          ...(item.rotation ? { rotation: item.rotation } : {}),
        },
      });
      created.push(id);
    }
    for (const w of clip.wires) {
      if (w.points.length < 2) continue;
      commands.push({
        type: "wire.add",
        points: w.points.map((p) => ({ x: baseX + p.dx, y: baseY + p.dy })),
        options: { id: createWireId() },
      });
    }
    dispatchDocumentCommand({ type: "batch", commands });
    setSelectedIds(created);
    refresh();
    setStatus(t("status.pastedInPlace", localeId()).replace("{n}", String(created.length)));
  }

  function alignSelection(mode: "left" | "right" | "top" | "bottom" | "hcenter" | "vcenter") {
    if (!binding) return;
    const b = binding;
    const ids = selectedIds();
    if (ids.length < 2) {
      setStatus(t("status.select2Align", localeId()));
      return;
    }
    const comps = ids
      .map((id) => components().find((c) => c.id === id))
      .filter((c): c is YComponent => !!c);
    if (comps.length < 2) return;
    const xs = comps.map((c) => c.x);
    const ys = comps.map((c) => c.y);
    const rights = comps.map((c) => c.x + (getComponentDef(c.typeId)?.width ?? 40));
    const bottoms = comps.map((c) => c.y + (getComponentDef(c.typeId)?.height ?? 28));
    const left = Math.min(...xs);
    const right = Math.max(...rights);
    const top = Math.min(...ys);
    const bottom = Math.max(...bottoms);
    const cx = (left + right) / 2;
    const cy = (top + bottom) / 2;
    for (const c of comps) {
      const w = getComponentDef(c.typeId)?.width ?? 40;
      const h = getComponentDef(c.typeId)?.height ?? 28;
      let x = c.x;
      let y = c.y;
      if (mode === "left") x = left;
      if (mode === "right") x = right - w;
      if (mode === "top") y = top;
      if (mode === "bottom") y = bottom - h;
      if (mode === "hcenter") x = Math.round(cx - w / 2);
      if (mode === "vcenter") y = Math.round(cy - h / 2);
      moveComponent(b, c.id as ComponentId, { x, y });
    }
    refresh();
    setStatus(t("status.aligned", localeId()).replace("{n}", String(comps.length)).replace("{mode}", mode));
  }

  function distributeSelection(axis: "h" | "v") {
    if (!binding) return;
    const b = binding;
    const ids = selectedIds();
    if (ids.length < 3) {
      setStatus(t("status.select3Dist", localeId()));
      return;
    }
    const comps = ids
      .map((id) => components().find((c) => c.id === id))
      .filter((c): c is YComponent => !!c)
      .sort((a, b) => (axis === "h" ? a.x - b.x : a.y - b.y));
    if (comps.length < 3) return;
    const first = comps[0]!;
    const last = comps[comps.length - 1]!;
    const span = axis === "h" ? last.x - first.x : last.y - first.y;
    const step = span / (comps.length - 1);
    comps.forEach((c, i) => {
      if (i === 0 || i === comps.length - 1) return;
      const x = axis === "h" ? Math.round(first.x + step * i) : c.x;
      const y = axis === "v" ? Math.round(first.y + step * i) : c.y;
      moveComponent(b, c.id as ComponentId, { x, y });
    });
    refresh();
    setStatus(t("status.distributed", localeId()).replace("{n}", String(comps.length)).replace("{axis}", axis));
  }

  function doUngroup() {
    if (!binding) return;
    const gid = selectedGroupId();
    if (gid) {
      ungroup(binding, gid);
      setSelectedGroupId(null);
      setStatus(t("status.ungrouped", localeId()));
      refresh();
      return;
    }
    // ungroup any groups fully covered by selection
    for (const g of groups()) {
      if (g.memberIds.every((id) => selectedIds().includes(id))) {
        ungroup(binding, g.id);
      }
    }
    setStatus(t("status.ungrouped", localeId()));
    refresh();
  }

  function onPointerDown(e: PointerEvent) {
    if (!renderer || !binding) return;
    canvasEl?.focus();
    const screen = renderer.clientToScreen(e.clientX, e.clientY);
    const worldRaw = screenToWorld(renderer.getCamera(), screen);
    const world = snapToGrid(worldRaw, GRID);

    const stamp = blueprintStamp();
    if (stamp && e.button === 0) {
      placeBlueprint(stamp, world);
      e.preventDefault();
      return;
    }

    if (e.button === 1 || spaceDown() || tool() === "pan") {
      const cam = renderer.getCamera();
      setDrag(beginPanGesture({ x: e.clientX, y: e.clientY }, cam));
      return;
    }

    if (tool() === "place") {
      const def = getComponentDef(placeType());
      const label =
        placeType() === "C-INPUT"
          ? nextInputLabel()
          : placeType() === "C-OUTPUT"
            ? nextOutputLabel()
            : placeType() === "C-TUNNEL"
              ? "net"
              : placeType() === "C-ROM4"
                ? "1010"
                : placeType() === "C-BIT_CONST"
                  ? "1"
                  : placeType() === "C-BUS_CONST"
                    ? "1010"
                    : placeType() === "C-PULL"
                      ? "up"
                      : placeType() === "C-NOTE"
                        ? t("common.note", localeId())
                        : placeType() === "C-BUS4"
                          ? "A"
                          : placeType() === "C-DIP8"
                            ? "FF"
                            : undefined;
      const placeOpts: { label?: string; refCircuitId?: string; code?: string; layerId?: string } = label ? { label } : {};
      if (placeType() === "C-CODE") {
        placeOpts.label = placeOpts.label || "block";
        placeOpts.code = defaultCodeBlockSource();
      }
      if (placeType() === "C-SUBCIRCUIT") {
        const armed = armedFoundryMod();
        if (armed?.ref) {
          placeOpts.refCircuitId = armed.ref;
          placeOpts.label = placeOpts.label || armed.name;
        } else {
          const other = projectLive().circuits.find((c) => c.id !== props.circuitId);
          if (other) {
            placeOpts.refCircuitId = other.id;
            placeOpts.label = placeOpts.label || other.name;
          } else {
            setStatus(t("status.createCircuitFirst", localeId()));
            return;
          }
        }
      }
      // Browsers often fire pointerdown + mousedown for one click — one place only
      const now = performance.now();
      if (placeLockUntilUp) return;
      if (!shouldAcceptPlaceGesture(now, lastPlaceGestureAt, 100)) {
        return;
      }
      lastPlaceGestureAt = now;
      placeLockUntilUp = true;
      setPlaceGestureReady(false);
      if (placeGestureReadyTimer) clearTimeout(placeGestureReadyTimer);
      placeGestureReadyTimer = setTimeout(() => setPlaceGestureReady(true), 110);
      const id = dispatchDocumentCommand({
        type: "component.place",
        typeId: placeType(),
        position: world,
        options: { ...placeOpts, layerId: activeLayerId() },
      });
      if (!id) return;
      // sticky place: Shift keeps tool armed without selecting (rapid multi-place)
      if (e.shiftKey) {
        setSelectedIds([]);
        setStatus(t("status.placeArmedShift", localeId()).replace("{name}", componentCopy(placeType(), localeId(), { name: def?.name ?? placeType() }).name || def?.name || placeType()));
      } else {
        setSelectedIds([id]);
        const placedNow = placeType();
        const placedName =
          componentCopy(placedNow || placeType(), localeId(), {
            name: def?.name ?? placedNow,
          }).name ||
          def?.name ||
          placedNow;
        // Defer handoff until Yjs/listComponents reflects this place
        queueMicrotask(() => {
          if (!binding) return;
          const after = listComponents(binding).map((c) => ({ typeId: String(c.typeId) }));
          const m =
            activeMission() ||
            missionById(String(getStudioSession().missionId || getActiveMissionId() || "")) ||
            null;
          const mid = m?.id || "";
          if (mid === "sf.half-add") {
            const hasXor = after.some((c) => c.typeId === "C-XOR");
            const hasAnd =
              after.some((c) => c.typeId === "C-AND") ||
              (after.some((c) => c.typeId === "C-NAND") &&
                after.some((c) => c.typeId === "C-NOT"));
            if (hasXor && hasAnd) {
              setTool("wire");
              setStatus(t("status.placeArmedWire", localeId()).replace("{name}", placedName));
              return;
            }
            const nextPart = !hasXor ? "C-XOR" : "C-AND";
            choosePlaceType(nextPart);
            setTool("place");
            setStatus(t("status.placeArmedNext", localeId()).replace("{name}", placedName).replace("{next}", componentCopy(nextPart, localeId(), { name: nextPart.replace(/^C-/, "") }).name || nextPart.replace(/^C-/, "")));
            return;
          }
          if (mid === "sf.full-add" || mid === "sf.cmp-eq" || mid === "sf.gate1-boss" || mid === "sf.reg-hold" || mid === "sf.shift-reg" || mid === "sf.fsm-toggle" || mid === "sf.timing-delay" || mid === "sf.sr-nor" || mid === "sf.edge-rise" || mid === "sf.counter2" || mid === "sf.jk-ff" || mid === "sf.traffic" || mid === "sf.dec24" || mid === "sf.alu-bit" || mid === "sf.seq-10" || mid === "sf.pri-enc" || mid === "sf.cmp-gt" || mid === "sf.rom-lut" || mid === "sf.rv-decode" || mid === "sf.setup-live" || mid === "sf.mem-bit" || mid === "sf.alu-or" || mid === "sf.ring3" || mid === "sf.uart-shift" || mid === "sf.gray2" || mid === "sf.branch-pc" || mid === "sf.shift2" || mid === "sf.regfile2" || mid === "sf.reg-w4" || mid === "sf.pla-sop" || mid === "sf.mutex-light" || mid === "sf.add2" || mid === "sf.alu-w4" || mid === "sf.add-w4" || mid === "sf.alu-w8" || mid === "sf.not" || mid === "sf.inverter" || mid === "sf.blink" || mid === "sf.first-light") {
            const nextPart = recommendedPlaceType(m, after);
            if (!nextPart) {
              setTool("wire");
              setStatus(t("status.placeArmedWire", localeId()).replace("{name}", placedName));
              return;
            }
            choosePlaceType(nextPart);
            setTool("place");
            setStatus(t("status.placeArmedNext", localeId()).replace("{name}", placedName).replace("{next}", componentCopy(nextPart, localeId(), { name: nextPart.replace(/^C-/, "") }).name || nextPart.replace(/^C-/, "")));
            return;
          }
          if (shouldArmWireAfterPlace(m, placedNow, after)) {
            setTool("wire");
            setStatus(t("status.placeArmedWire", localeId()).replace("{name}", placedName));
            return;
          }
          const nextPart = recommendedPlaceType(m, after);
          if (nextPart) {
            choosePlaceType(nextPart);
            setTool("place");
            setStatus(t("status.placeArmedNext", localeId()).replace("{name}", placedName).replace("{next}", componentCopy(nextPart, localeId(), { name: nextPart.replace(/^C-/, "") }).name || nextPart.replace(/^C-/, "")));
          } else {
            setStatus(t("status.placeArmed", localeId()).replace("{name}", placedName));
          }
        });
      }
      setSeededEmpty(true);
      setLastPlaceType(placeType());
      track({ type: "component_place", typeId: placeType() });
      if (["C-LED","C-PROBE","C-HEXDIG","C-SEVEN_SEG","C-BITBAR","C-SCOPE","C-ASSERT","C-LABEL","C-VIA"].includes(placeType())) {
        grantAchievement("debug_kit");
      }
      if (placeType() === "C-ASSERT") {
        setStatus(t("status.assertPlaced", localeId()));
      }
      if (placeType() === "C-NOT" || placeType() === "C-NAND") {
        /* CMOS open is UI — grant when forge CMOS level chosen below */
      }
      refresh();
      return;
    }

    if (tool() === "wire") {
      const prefer = wireOrigin ? "in" : "out";
      const snap =
        nearestPin(worldRaw, wireMagnetPx(activeMission()?.id, MAGNET), prefer) ??
        nearestPin(world, wireMagnetPx(activeMission()?.id, MAGNET), prefer) ??
        nearestPin(worldRaw, wireMagnetPx(activeMission()?.id, MAGNET)) ??
        nearestPin(world, wireMagnetPx(activeMission()?.id, MAGNET));
      if (!snap) {
        setStatus(wireOrigin ? t("status.hoverPinConnect", localeId()) : t("status.clickPinStart", localeId()));
        setMagnet(null);
        return;
      }
      const pt = { x: snap.x, y: snap.y, compId: snap.compId, pinId: snap.pinId };
      setMagnet({ x: snap.x, y: snap.y });
      if (!wireOrigin) {
        wireOrigin = pt;
        wireGesture = performance.now();
        setWireActive(true);
        setWireDraft([{ x: pt.x, y: pt.y }]);
        setWirePreviewPts([{ x: pt.x, y: pt.y }, { x: pt.x, y: pt.y }]);
        const src = components().find((c) => c.id === snap.compId);
        const srcName = src ? componentDisplayName(src) : "port";
        setStatus(t("status.fromPickTarget", localeId()).replace("{src}", `${srcName}.${snap.pinId.toUpperCase()}`));
      } else {
        if (Math.hypot(wireOrigin.x - pt.x, wireOrigin.y - pt.y) < 1) {
          setStatus(t("status.pickDifferentPort", localeId()));
          return;
        }
        finishWireTo(pt);
      }
      return;
    }

    // comment pin
    if (commentMode() || tool() === "comment") {
      if (!meUser()) return;
      const thread = createThread(
        binding,
        commentDraft().trim() || t("comment.newDefault", localeId()),
        world,
      );
      setActiveThreadId(thread.id);
      setCommentDraft("");
      setCommentMode(false);
      setStatus(t("status.commentAdded", localeId()));
      track({ type: "comment_add" });
      refresh();
      return;
    }

    // group hit
    const ghit = groups().find(
      (g) =>
        worldRaw.x >= g.x &&
        worldRaw.x <= g.x + g.w &&
        worldRaw.y >= g.y &&
        worldRaw.y <= g.y + g.h,
    );
    if (ghit && !hitTest(worldRaw)) {
      setSelectedGroupId(ghit.id);
      setSelectedIds([...ghit.memberIds]);
      const starts: Record<string, Point> = {};
      for (const id of ghit.memberIds) {
        const c = components().find((x) => x.id === id);
        if (c) starts[id] = { x: c.x, y: c.y };
      }
      setDrag(beginMoveGesture(ghit.memberIds, worldRaw, starts));
      setStatus(t("status.groupMove", localeId()).replace("{name}", ghit.name));
      return;
    }

    // select tool
    const hit = hitTest(worldRaw);
    const whit = !hit ? hitTestWire(worldRaw) : null;
    if (hit) {
      if (!e.shiftKey) {
        setSelectedGroupId(null);
        setSelectedWireIds([]);
      }
      const next = e.shiftKey
        ? selectedIds().includes(hit)
          ? selectedIds().filter((id) => id !== hit)
          : [...selectedIds(), hit]
        : [hit];
      setSelectedIds(next);
      if (!e.shiftKey && next.length === 1 && binding) {
        const sel = listComponents(binding).find((c) => c.id === hit);
        if (sel?.typeId === "C-SUBCIRCUIT") {
          setStatus(t("status.chipSelected", localeId()));
        }
      }
      awareness?.setLocalStateField("selection", next);
      awareness?.setLocalStateField("softLock", hit);
      const comp = components().find((c) => c.id === hit);
      if (comp?.typeId === "C-INPUT") {
        if (comp.variant === "button") {
          // Momentary: press = 1
          buttonHeldId = hit;
          setInputDrives({ ...inputDrives(), [hit]: "1" });
          setStatus(t("status.buttonDown", localeId()));
          if (simRunning()) queueMicrotask(() => runSim());
          return;
        }
        if (comp.variant === "switch" || e.detail >= 2) {
          toggleInputDrive(hit);
          return;
        }
      } else if (comp && e.detail >= 2) {
        // Component code view (not hierarchical enter — leaf stub / live nets)
        setInspectorTab("code");
        setRightPanelOpen(true);
        if (typeof window !== "undefined" && window.matchMedia("(max-width: 1100px)").matches) {
          setMobileCodeOpen(true);
        }
        setStatus(t("status.codeComponent", localeId()).replace("{name}", componentDisplayName(comp)));
        return; // do not start a drag on the second click of a double-click
      }
      const starts: Record<string, Point> = {};
      for (const id of next) {
        const c = components().find((x) => x.id === id);
        if (c) starts[id] = { x: c.x, y: c.y };
      }
      setDrag(beginMoveGesture(next, worldRaw, starts));
      setStatus(comp ? componentDisplayName(comp) : t("status.selected", localeId()));
    } else if (whit) {
      if (!e.shiftKey) {
        setSelectedIds([]);
        setSelectedGroupId(null);
      }
      const wnext = e.shiftKey
        ? selectedWireIds().includes(whit)
          ? selectedWireIds().filter((id) => id !== whit)
          : [...selectedWireIds(), whit]
        : [whit];
      setSelectedWireIds(wnext);
      setStatus(wnext.length ? t("status.wiresN", localeId()).replace("{n}", String(wnext.length)) : t("status.wireDeselected", localeId()));
      refresh();
      return;
    } else {
      setSelectedIds([]);
      setDrag(beginMarqueeGesture(worldRaw, e.shiftKey));
      setStatus(e.shiftKey ? t("status.shiftDragAdd", localeId()) : t("status.dragToSelect", localeId()));
    }
  }

  function onPointerUp() {
    placeLockUntilUp = false;
    // While wiring, never fall into marquee/select pointerup paths
    if (tool() === "wire") {
      if (wireOrigin) {
        const cur = cursorWorld();
        const moved = Math.hypot(cur.x - wireOrigin.x, cur.y - wireOrigin.y);
        if (moved > 12) {
          const snap = nearestPin(cur, wireMagnetPx(activeMission()?.id, MAGNET), "in") ?? nearestPin(cur, wireMagnetPx(activeMission()?.id, MAGNET));
          if (snap && Math.hypot(snap.x - wireOrigin.x, snap.y - wireOrigin.y) > 1) {
            finishWireTo(snap);
          }
        }
      }
      setDrag(null);
      return;
    }
    if (buttonHeldId) {
      const id = buttonHeldId;
      buttonHeldId = null;
      setInputDrives({ ...inputDrives(), [id]: "0" });
      setStatus(t("status.buttonUp", localeId()));
      if (simRunning()) queueMicrotask(() => runSim());
    }
    const d = drag();
    if (d?.kind === "marquee") {
      const ids = componentIdsInRect(d.start, d.current, components(), componentSize);
      const wids = wireIdsInRect(d.start, d.current, binding ? listWires(binding) : []);
      const nextSelection = applyMarqueeSelection(
        { componentIds: selectedIds(), wireIds: selectedWireIds() },
        { componentIds: ids, wireIds: wids },
        d.additive === true,
      );
      if (d.additive) {
        const merged = [...nextSelection.componentIds];
        const wmerged = [...nextSelection.wireIds];
        setSelectedIds(merged);
        setSelectedWireIds(wmerged);
        setStatus(
          merged.length || wmerged.length
            ? t("status.partsWiresPlus", localeId())
                .replace("{p}", String(merged.length))
                .replace("{w}", String(wmerged.length))
            : coachToastCopy("Selection cleared", localeId()),
        );
      } else {
        setSelectedIds([...nextSelection.componentIds]);
        setSelectedWireIds([...nextSelection.wireIds]);
        setStatus(
          ids.length || wids.length
            ? t("status.partsWires", localeId())
                .replace("{p}", String(ids.length))
                .replace("{w}", String(wids.length))
            : coachToastCopy("Selection cleared", localeId()),
        );
      }
    }
    setGuides([]);
    setDrag(null);
  }

  function onWheel(e: WheelEvent) {
    if (!renderer) return;
    e.preventDefault();
    const cam = renderer.getCamera();
    const screen = renderer.clientToScreen(e.clientX, e.clientY);
    // smooth-ish exponential zoom (trackpads included)
    const factor = Math.exp(-e.deltaY * 0.0015);
    const next = zoomAt(cam, factor, screen.x, screen.y);
    renderer.setCamera(next);
    setZoomLabel(formatZoom(next.zoom));
    refresh();
  }

  function fitSelection() {
    if (!renderer || !canvasEl) return;
    const ids = selectedIds();
    const comps = components();
    const bounds = ids.length
      ? selectionBoundsOf(ids, comps, componentSize)
      : selectionBoundsOf(comps.map((c) => c.id as string), comps, componentSize);
    if (!bounds) {
      setStatus(t("status.nothingTo", localeId()).replace("{action}", t("status.actionFrame", localeId())));
      return;
    }
    const rect = canvasEl.getBoundingClientRect();
    const next = fitCameraToBounds(bounds, rect, {
      padding: 48,
      minimumSpan: GRID * 4,
      minZoom: 0.25,
      maxZoom: 4,
    });
    renderer.setCamera(next);
    setZoomLabel(formatZoom(next.zoom));
    refresh();
    setStatus(ids.length ? t("status.framedSelection", localeId()) : t("status.framedAll", localeId()));
  }

  function centerOnSelection() {
    if (!renderer || !canvasEl) return;
    const ids = selectedIds();
    const comps = components();
    const bounds = ids.length
      ? selectionBoundsOf(ids, comps, componentSize)
      : selectionBoundsOf(
          comps.map((c) => c.id as string),
          comps,
          componentSize,
        );
    if (!bounds) {
      setStatus(t("status.nothingTo", localeId()).replace("{action}", t("status.actionCenter", localeId())));
      return;
    }
    const cam = renderer.getCamera();
    const rect = canvasEl.getBoundingClientRect();
    const next = centerCameraOnBounds(bounds, rect, cam.zoom);
    renderer.setCamera(next);
    setZoomLabel(formatZoom(next.zoom));
    setStatus(t("status.centered", localeId()));
    refresh();
  }


  function nudgeZoom(dir: 1 | -1) {
    if (!renderer || !canvasEl) return;
    const cam = renderer.getCamera();
    const rect = canvasEl.getBoundingClientRect();
    const screen = { x: rect.width / 2, y: rect.height / 2 };
    const next = zoomAt(cam, dir > 0 ? 1.12 : 1 / 1.12, screen.x, screen.y);
    renderer.setCamera(next);
    setZoomLabel(formatZoom(next.zoom));
    refresh();
  }

  function resetZoom() {
    if (!renderer) return;
    const cam = renderer.getCamera();
    renderer.setCamera(createCamera({ x: cam.x, y: cam.y, zoom: 1 }));
    setZoomLabel(formatZoom(1));
    refresh();
  }

  function nextInputLabel(): string {
    const n = components().filter((c) => c.typeId === "C-INPUT").length;
    return String.fromCharCode(65 + (n % 26));
  }
  function nextOutputLabel(): string {
    const n = components().filter((c) => c.typeId === "C-OUTPUT").length;
    return n === 0 ? "Y" : `Y${n + 1}`;
  }

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === "Escape") {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if ((e.target as HTMLElement | null)?.isContentEditable) return;
      if (pausedStudio()) {
        setPausedStudio(false);
        setQuitConfirm(false);
        e.preventDefault();
        return;
      }
      // let later Escape handler clear drafts/selection/menus first
    }
    if (pausedStudio()) {
      // block studio hotkeys while paused
      if (!(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) {
        if (e.key !== "Escape") e.preventDefault();
        return;
      }
    }
    // ? help → settings keymap (Steam / Deck discoverability)
    if (!e.metaKey && !e.ctrlKey && !e.altKey && (e.key === "?" || (e.shiftKey && e.key === "/"))) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if ((e.target as HTMLElement | null)?.isContentEditable) return;
      e.preventDefault();
      setSettingsSupportOpen(true);
      setSettingsOpen(true);
      setKeyboardTip(false);
      try {
        localStorage.setItem("circuit-studio.keyTip", "1");
      } catch {
        /* */
      }
      setStatus(t("status.keyboardHelp", localeId()));
      return;
    }
    // palette-search-hotkey
    if (!e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === "i") {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if ((e.target as HTMLElement | null)?.isContentEditable) return;
      e.preventDefault();
      invertSelection();
      return;
    }
    if (!e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === "l") {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if ((e.target as HTMLElement | null)?.isContentEditable) return;
      e.preventDefault();
      toggleLockSelection();
      return;
    }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "g") {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      e.preventDefault();
      if (e.shiftKey) ungroupSelection();
      else groupSelection();
      return;
    }
    if (!e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === "n") {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      e.preventDefault();
      renameSelectedWire();
      return;
    }


    if (!e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === "q") {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if ((e.target as HTMLElement | null)?.isContentEditable) return;
      e.preventDefault();
      const tId = lastPlaceType();
      choosePlaceType(tId);
      setCommentMode(false);
      setBlueprintStamp(null);
      setStatus(t("status.placeQ", localeId()).replace("{name}", componentCopy(tId, localeId(), { name: tId.replace(/^C-/, "") }).name || tId.replace(/^C-/, "")));
      setStatus(t("status.place", localeId()).replace("{name}", componentCopy(tId, localeId(), { name: tId.replace(/^C-/, "") }).name || tId.replace(/^C-/, "")));
      return;
    }
    if (
      (e.key === "/" || e.key.toLowerCase() === "p") &&
      !e.metaKey &&
      !e.ctrlKey &&
      !e.altKey
    ) {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag !== "INPUT" && tag !== "TEXTAREA" && !(e.target as HTMLElement | null)?.isContentEditable) {
        e.preventDefault();
        setLeftPanel("assets");
        queueMicrotask(() => {
          const el = document.querySelector<HTMLInputElement>("[data-palette-search]");
          el?.focus();
          el?.select();
        });
        return;
      }
    }
        if (e.key === "F8") {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      e.preventDefault();
      freezeSim();
      return;
    }
    if (e.code === "Space") {
      if (!(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) {
        setSpaceDown(true);
        e.preventDefault();
      }
    }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
      e.preventDefault();
      if (e.shiftKey) undo?.redo();
      else undo?.undo();
      refresh();
      return;
    }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "g") {
      e.preventDefault();
      if (e.shiftKey) doUngroup();
      else doGroup();
      return;
    }
    if ((e.metaKey || e.ctrlKey) && e.key === "]") {
      e.preventDefault();
      if (binding) { bringToFront(binding, selectedIds()); setStatus(t("status.broughtFront", localeId())); }
      setStatus(t("status.broughtFront", localeId()));
      refresh();
      return;
    }
    if ((e.metaKey || e.ctrlKey) && e.key === "[") {
      e.preventDefault();
      if (binding) { sendToBack(binding, selectedIds()); setStatus(t("status.sentBackCmd", localeId())); }
      setStatus(t("status.sentBack", localeId()));
      refresh();
      return;
    }
    // Alt+[ / Alt+] — cycle spatial floors (bare [ ] remains z-order)
    if (e.altKey && !e.metaKey && !e.ctrlKey && (e.key === "[" || e.key === "]")) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      e.preventDefault();
      const layers = circuitLayers();
      if (layers.length) {
        const idx = Math.max(0, layers.findIndex((l) => l.id === activeLayerId()));
        const next =
          e.key === "]"
            ? layers[Math.min(layers.length - 1, idx + 1)]
            : layers[Math.max(0, idx - 1)];
        if (next) selectLayer(next.id);
      }
      return;
    }
    if (!e.metaKey && !e.ctrlKey && !e.altKey && e.key === "]") {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      e.preventDefault();
      if (binding) bringForward(binding, selectedIds());
      setStatus(t("status.broughtForward", localeId()));
      refresh();
      return;
    }
    if (!e.metaKey && !e.ctrlKey && !e.altKey && e.key === "[") {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      e.preventDefault();
      if (binding) sendBackward(binding, selectedIds());
      setStatus(t("status.sentBackward", localeId()));
      refresh();
      return;
    }
    if ((e.metaKey || e.ctrlKey) && e.altKey && e.key.toLowerCase() === "c") {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      e.preventDefault();
      copyComponentStyle();
      return;
    }
    if ((e.metaKey || e.ctrlKey) && e.altKey && e.key.toLowerCase() === "v") {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      e.preventDefault();
      pasteComponentStyle();
      return;
    }
    if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === "c") {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      e.preventDefault();
      void copySelectionText();
      return;
    }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "c" && !e.shiftKey) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      e.preventDefault();
      copySelection();
      return;
    }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "x") {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      e.preventDefault();
      cutSelection();
      return;
    }
    if (!e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === "r") {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      e.preventDefault();
      rotateSelection(e.shiftKey ? -90 : 90);
      return;
    }
    if (e.altKey && !e.metaKey && !e.ctrlKey && e.key.toLowerCase() === "a") {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      e.preventDefault();
      alignSelection(e.shiftKey ? "right" : "left");
      return;
    }
    if (e.altKey && !e.metaKey && !e.ctrlKey && e.key.toLowerCase() === "t") {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      e.preventDefault();
      alignSelection(e.shiftKey ? "bottom" : "top");
      return;
    }

    if ((e.metaKey || e.ctrlKey) && e.altKey && e.key.toLowerCase() === "f") {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      e.preventDefault();
      setFlowAnim((v) => {
        const next = !v;
        setStatus(next ? t("status.flowOn", localeId()) : t("status.flowOff", localeId()));
        return next;
      });
      refresh();
      return;
    }
    if (!e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === "f") {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      e.preventDefault();
      if (e.shiftKey) {
        // frame entire circuit
        const prev = selectedIds();
        setSelectedIds([]);
        fitSelection();
        setSelectedIds(prev);
      } else {
        fitSelection();
      }
      return;
    }
    if (!e.metaKey && !e.ctrlKey && !e.altKey && e.key === "\\") {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      e.preventDefault();
      setGuidesEnabled((v) => {
        const next = !v;
        setStatus(next ? t("status.guidesOn", localeId()) : t("status.guidesOff", localeId()));
        return next;
      });
      refresh();
      return;
    }
    if (!e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === "m") {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      e.preventDefault();
      setMagnetEnabled((v) => {
        const next = !v;
        setStatus(next ? t("status.magnetOn", localeId()) : t("status.magnetOff", localeId()));
        if (!next) setMagnet(null);
        return next;
      });
      refresh();
      return;
    }
    if (!e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === "g") {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      e.preventDefault();
      setShowGrid((v) => {
        const next = !v;
        setStatus(next ? t("status.gridOn", localeId()) : t("status.gridOff", localeId()));
        return next;
      });
      refresh();
      return;
    }
    if (!e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === "n") {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if ((e.target as HTMLElement | null)?.isContentEditable) return;
      e.preventDefault();
      setShowLabels((v) => {
        const next = !v;
        setStatus(next ? t("status.labelsOn", localeId()) : t("status.labelsOff", localeId()));
        return next;
      });
      refresh();
      return;
    }
    if (!e.metaKey && !e.ctrlKey && !e.altKey && e.key === ";" && selectedIds().length) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      e.preventDefault();
      if (e.altKey || selectedIds().length === 0) snapAllToGrid();
      else snapSelectionToGrid();
      return;
    }
    if (!e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === "h" && selectedIds().length) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      e.preventDefault();
      flipSelection("h");
      return;
    }
    if (!e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === "v" && selectedIds().length) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      e.preventDefault();
      flipSelection("v");
      return;
    }
    if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === "v") {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      e.preventDefault();
      pasteSelection(true);
      return;
    }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "v" && !e.shiftKey) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      e.preventDefault();
      pasteSelection(false);
      return;
    }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "d") {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      e.preventDefault();
      if (e.shiftKey) mirrorDuplicate(e.altKey ? "v" : "h");
      else if (e.altKey) duplicateSelection(true);
      else duplicateSelection(false);
      return;
    }
    if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === "a") {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      e.preventDefault();
      selectAllWires();
      return;
    }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "a" && !e.shiftKey) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      e.preventDefault();
      if (e.shiftKey) {
        clearSelection();
        setStatus(t("status.deselectedAll", localeId()));
      } else {
        selectAllComponents();
      }
      return;
    }
    if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === "t") {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      e.preventDefault();
      selectSameType();
      return;
    }
    if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === "r") {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      e.preventDefault();
      replaceSelectionType();
      return;
    }
    if (!e.metaKey && !e.ctrlKey && !e.altKey && e.key === "." && !e.shiftKey) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if ((e.target as HTMLElement | null)?.isContentEditable) return;
      e.preventDefault();
      centerOnSelection();
      return;
    }
    if (!e.metaKey && !e.ctrlKey && !e.altKey && (e.key === "0" || e.key === "1") && !e.shiftKey) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if ((e.target as HTMLElement | null)?.isContentEditable) return;
      e.preventDefault();
      resetZoom();
      setStatus(t("status.zoom100", localeId()));
      return;
    }
    if (e.key === "Tab" && !e.metaKey && !e.ctrlKey && !e.altKey) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if ((e.target as HTMLElement | null)?.isContentEditable) return;
      e.preventDefault();
      cycleSelectionAtCursor(e.shiftKey);
      return;
    }
    if (e.key === "Escape") {
      if (settingsOpen()) {
        setSettingsOpen(false);
        e.preventDefault();
        return;
      }
      if (moreOpen()) {
        setMoreOpen(false);
        e.preventDefault();
        return;
      }
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const hadDraft = !!(wireDraft() || wireActive() || magnet() || blueprintStamp() || drag());
      const hadSel = selectedIds().length > 0 || selectedWireIds().length > 0 || !!selectedGroupId();
      setWireDraft(null);
      setWirePreviewPts(null);
      setMagnet(null);
      setWireActive(false);
      wireGesture = 0;
      wireOrigin = null;
      if (commentMode()) {
        setCommentMode(false);
        setStatus(t("dock.commentOff", localeId()));
        return;
      }
      if (hadDraft || hadSel || tool() !== "select" || armedFoundryMod()) {
        setBlueprintStamp(null);
        setTool("select");
        setDrag(null);
        setSelectedIds([]);
        setSelectedWireIds([]);
        setSelectedGroupId(null);
        if (armedFoundryMod()) {
          setArmedFoundryMod(null);
          setStatus(t("chrome.stampModeCancel", localeId()));
        } else {
          setStatus(t("status.selectionCleared", localeId()));
        }
        e.preventDefault();
        return;
      }
      // Idle Escape → Steam-style pause
      setPausedStudio(true);
      e.preventDefault();
      return;
    }
    if ((e.key === "Delete" || e.key === "Backspace") && !(e.target instanceof HTMLInputElement) && !(e.target instanceof HTMLTextAreaElement)) {
      if (!binding) return;
      e.preventDefault();
      const selectedPartIds = selectedIds();
      const n = selectedPartIds.length;
      const compsNow = components();
      const toDelete = selectedPartIds.filter((id) => !compsNow.find((c) => c.id === id)?.locked);
      const lockedSkipped = n - toDelete.length;
      // remove wires attached to deleted component pins
      const thresh = 3;
      const pinPts: { x: number; y: number }[] = [];
      for (const id of toDelete) {
        const c = compsNow.find((x) => x.id === id);
        if (!c) continue;
        for (const p of pinWorld(c)) pinPts.push({ x: p.x, y: p.y });
      }
      let wn = 0;
      const wireIds = new Set(selectedWireIds());
      if (pinPts.length) {
        for (const w of listWires(binding)) {
          const pts = w.points;
          if (pts.length < 4) continue;
          const ends = [
            { x: pts[0]!, y: pts[1]! },
            { x: pts[pts.length - 2]!, y: pts[pts.length - 1]! },
          ];
          if (ends.some((e) => pinPts.some((p) => Math.hypot(p.x - e.x, p.y - e.y) <= thresh))) {
            wireIds.add(w.id as string);
          }
        }
      }
      const deleteCommands: AtomicEditorCommand[] = [
        ...toDelete.map((id) => ({ type: "component.delete" as const, id: id as ComponentId })),
        ...[...wireIds].map((id) => ({ type: "wire.delete" as const, id: id as WireId })),
      ];
      if (deleteCommands.length) {
        dispatchDocumentCommand({ type: "batch", commands: deleteCommands });
      }
      wn = wireIds.size;
      setSelectedWireIds([]);
      setSelectedIds([]);
      refresh();
      if (toDelete.length || wn || lockedSkipped) {
        const parts = toDelete.length ? `${toDelete.length} part${toDelete.length === 1 ? "" : "s"}` : "";
        const wires = wn ? `${wn} wire${wn === 1 ? "" : "s"}` : "";
        const skipped = lockedSkipped ? `${lockedSkipped} locked skipped` : "";
        setStatus(
          [parts || wires ? t("status.deletedParts", localeId()).replace("{detail}", [parts, wires].filter(Boolean).join(" + ")) : "", skipped]
            .filter(Boolean)
            .join(" · ") || t("status.nothingDeleted", localeId()),
        );
      } else if (n) {
        setStatus(t("status.lockedNotDeleted", localeId()));
      }
      return;
    }
    
    // Arrow-key nudge selected components (a11y canvas editing)
    if (
      !e.metaKey &&
      !e.ctrlKey &&
      !(e.target instanceof HTMLInputElement) &&
      !(e.target instanceof HTMLTextAreaElement) &&
      (e.key === "ArrowLeft" ||
        e.key === "ArrowRight" ||
        e.key === "ArrowUp" ||
        e.key === "ArrowDown")
    ) {
      if (!binding || selectedIds().length === 0) return;
      e.preventDefault();
      const step = e.shiftKey ? GRID * 10 : e.altKey ? GRID * 4 : GRID;
      const dx = e.key === "ArrowLeft" ? -step : e.key === "ArrowRight" ? step : 0;
      const dy = e.key === "ArrowUp" ? -step : e.key === "ArrowDown" ? step : 0;
      for (const id of selectedIds()) {
        const c = components().find((x) => x.id === id);
        if (!c || c.locked) continue;
        const x = Math.round((c.x + dx) / GRID) * GRID;
        const y = Math.round((c.y + dy) / GRID) * GRID;
        moveComponent(binding, id as ComponentId, { x, y });
      }
      refresh();
      setStatus(
        t("status.movedParts", localeId()).replace("{n}", String(selectedIds().length)).replace("{step}", String(step)),
      );
      return;
    }
    if (!e.metaKey && !e.ctrlKey && !e.altKey && !(e.target instanceof HTMLInputElement)) {
      if (e.key === "v" || e.key === "V") setTool("select");
      if (e.key === "w" || e.key === "W") setTool("wire");
      if (e.key === "p" || e.key === "P") setTool("place");
      if (e.key === "h" || e.key === "H") setTool("pan");
      if (e.key === "r" || e.key === "R") runSim();
      if ((e.key === "t" || e.key === "T") && !e.metaKey && !e.ctrlKey && !e.altKey) {
        if (!(e.target instanceof HTMLInputElement) && !(e.target instanceof HTMLTextAreaElement)) {
          e.preventDefault();
          (runMissionCheckRef.current ?? runMissionCheck)();
        }
      }
      if (e.key === "c" || e.key === "C") {
        setCommentMode(true);
        setStatus(t("dock.commentOn", localeId()));
      }
    }
  }

  function onKeyUp(e: KeyboardEvent) {
    if (e.code === "Space") setSpaceDown(false);
  }

  function saveVersion() {
    if (!binding) return;
    const v = captureVersion(binding, `Checkpoint ${versions().length + 1}`);
    const next = [v, ...versions()].slice(0, 24);
    setVersions(next);
    try {
      localStorage.setItem(`cs.versions.${props.circuitId}`, JSON.stringify(next));
    } catch {
      /* ignore */
    }
    setStatus(t("status.savedFile", localeId()).replace("{name}", v.name));
  }

  
  async function importCircFile(file: File): Promise<ImportReport | null> {
    const text = await file.text();
    const report = parseCircXml(text);
    setCircImportReport(report);
    let placed = 0;
    let wires = 0;
    if (report.ok && binding && report.placeables?.length) {
      try {
        for (const it of report.placeables) {
          if (it.kind === "component" && it.typeId && typeof it.x === "number" && typeof it.y === "number") {
            placeComponent(
              binding,
              it.typeId,
              { x: it.x, y: it.y },
              { origin: "logisim-import", ...(it.label ? { label: it.label } : {}) },
            );
            placed++;
          } else if (it.kind === "wire" && it.points && it.points.length >= 4) {
            const pts = it.points;
            addWire(
              binding,
              [
                { x: pts[0]!, y: pts[1]! },
                { x: pts[2]!, y: pts[3]! },
              ],
              { origin: "logisim-import" },
            );
            wires++;
          }
        }
      } catch (e) {
        setStatus(t("status.logisimPlaceFailed", localeId()));
      }
    }
    const counts = report.items.reduce(
      (acc, it) => {
        acc[it.classification] = (acc[it.classification] ?? 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );
    const summary = Object.entries(counts)
      .map(([k, v]) => `${v} ${k}`)
      .join(" · ");
    if (!report.ok) {
      setStatus(t("status.logisimImportFailed", localeId()).replace("{err}", report.errors[0] ?? t("status.seeShareReport", localeId())));
    } else {
      setStatus(
        t("status.logisimCirc", localeId()).replace("{profile}", String(report.profile)) +
          (report.warnings.length
            ? t("status.logisimWarnSuffix", localeId()).replace("{n}", String(report.warnings.length))
            : ""),
      );
    }
    setInspectorTab("share");
    setRightPanelOpen(true);
    return report;
  }

function exportGit() {
    if (!binding) return;
    const comps = listComponents(binding);
    const circuitDoc = {
      id: binding.circuitId,
      name: props.circuitName,
      components: comps.map((c) => ({
        id: c.id,
        typeId: c.typeId,
        position: { x: c.x, y: c.y },
        rotation: c.rotation,
        properties: c.label ? { label: c.label } : {}})),
      wires: listWires(binding).map((w) => {
        const points: Point[] = [];
        for (let i = 0; i + 1 < w.points.length; i += 2) {
          points.push({ x: w.points[i]!, y: w.points[i + 1]! });
        }
        return { id: w.id, points };
      })};
    const files = exportProjectFolder(props.project, {
      [String(binding.circuitId)]: circuitDoc as never});
    const blob = new Blob([files.map((f) => `--- ${f.path}\n${f.content}`).join("\n")], {
      type: "text/plain"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${props.project.name.replace(/\s+/g, "-").toLowerCase()}-git-folder.txt`;
    a.click();
    URL.revokeObjectURL(url);
    setStatus(t("status.exportedFiles", localeId()).replace("{n}", String(files.length)));
    track({ type: "export", kind: "git" });
  }

  function exportVhdl() {
    const nl = buildNetlist();
    if (!nl) return;
    const text = netlistToVhdl(props.circuitName.replace(/\W+/g, "_") || "circuit", nl);
    setVhdlText(text);
    setVhdlOpen(true);
    setStatus(t("status.vhdlReady", localeId()));
    track({ type: "export", kind: "vhdl" });
  }

  function exportVerilog() {
    const nl = buildNetlist();
    if (!nl) return;
    const text = netlistToVerilog(props.circuitName.replace(/\W+/g, "_") || "circuit", nl);
    void navigator.clipboard.writeText(text).then(() => {
      setStatus(t("status.verilogCopied", localeId()));
      track({ type: "export", kind: "verilog" });
    });
  }

  function onImportFile(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      const report = parseCircXml(String(reader.result ?? ""));
      setImportReport(report);
      setImportOpen(true);
      if (report.ok && binding && report.placeables.length) {
        // Scale Logisim coords (often grid-10) into our board with a mild fit
        let minX = Infinity, minY = Infinity;
        for (const p of report.placeables) {
          if (typeof p.x === "number") minX = Math.min(minX, p.x);
          if (typeof p.y === "number") minY = Math.min(minY, p.y);
        }
        const ox = 120 - (Number.isFinite(minX) ? minX : 0);
        const oy = 160 - (Number.isFinite(minY) ? minY : 0);
        let placedN = 0;
        let wireN = 0;
        for (const p of report.placeables) {
          if (p.kind === "component" && p.typeId && typeof p.x === "number" && typeof p.y === "number") {
            placeComponent(
              binding,
              p.typeId,
              { x: Math.round((p.x + ox) / 10) * 10, y: Math.round((p.y + oy) / 10) * 10 },
              p.label ? { label: p.label } : {},
            );
            placedN++;
          } else if (p.kind === "wire" && p.points && p.points.length >= 4) {
            addWire(binding, [
              { x: Math.round((p.points[0]! + ox) / 10) * 10, y: Math.round((p.points[1]! + oy) / 10) * 10 },
              { x: Math.round((p.points[2]! + ox) / 10) * 10, y: Math.round((p.points[3]! + oy) / 10) * 10 },
            ]);
            wireN++;
          }
        }
        setSeededEmpty(true);
        refresh();
        queueMicrotask(() => {
          fitCircuitToView();
          runSim();
        });
        setStatus(t("status.importedParts", localeId()).replace("{parts}", String(placedN)).replace("{wires}", String(wireN)));
      } else {
        setStatus(report.ok ? t("status.importClassified", localeId()) : t("status.importBlocked", localeId()));
      }
      track({ type: "export", kind: "logisim-import" });
    };
    reader.readAsText(file);
  }

  function runAgentBuilder() {
    if (role() === "viewer") { setStatus(t("banner.viewerStatus", localeId())); return; }
    if (!missionAssist().aiEnabled) {
      setStatus(t("status.aiDisabledHardline", localeId()));
      return;
    }
    const agent = new AgentRuntime("builder", "ai-proposal");
    const logs: string[] = [];
    try {
      const baseX = 80 + (components().length % 5) * 24;
      const baseY = 200 + Math.floor(components().length / 5) * 16;
      const a = agent.execute({
        name: "place_component",
        args: { typeId: "C-INPUT", x: baseX, y: baseY, label: "A" }}) as { id: string };
      const b = agent.execute({
        name: "place_component",
        args: { typeId: "C-INPUT", x: baseX, y: baseY + 48, label: "B" }}) as { id: string };
      const g = agent.execute({
        name: "place_component",
        args: { typeId: "C-AND", x: baseX + 120, y: baseY + 20, label: "G1" }}) as { id: string };
      const y = agent.execute({
        name: "place_component",
        args: { typeId: "C-OUTPUT", x: baseX + 220, y: baseY + 24, label: "Y" }}) as { id: string };
      agent.execute({ name: "connect_pins", args: { from: `${a.id}.y`, to: `${g.id}.a` } });
      agent.execute({ name: "connect_pins", args: { from: `${b.id}.y`, to: `${g.id}.b` } });
      agent.execute({ name: "connect_pins", args: { from: `${g.id}.y`, to: `${y.id}.a` } });
      const draft = snapshotCircuit(agent.proposal);
      logs.push(
        t("agent.draftReady", localeId())
          .replace("{parts}", String(draft.components.length))
          .replace("{wires}", String(draft.wires.length)),
      );
      logs.push(coachToastCopy("Review ghosts, then Accept or Reject — nothing hits the live board yet.", localeId()));
      setProposalDraft({
        components: draft.components.map((c) => ({
          id: String(c.id),
          typeId: c.typeId,
          x: c.x,
          y: c.y,
          ...(c.label ? { label: c.label } : {})})),
        wires: draft.wires.map((w) => ({ points: w.points })),
        agent});
      setSelectedGhostIds(draft.components.map((c) => String(c.id)));
      {
        const baseSnap = {
          components: binding ? toYComponents(listComponents(binding).map((c) => ({
            id: String(c.id),
            typeId: c.typeId,
            x: c.x,
            y: c.y,
            label: c.label ?? "",
          }))) : [],
          wires: binding ? toYWires(listWires(binding).map((w) => ({
            id: String(w.id),
            points: [...w.points],
          }))) : [],
        };
        const draftSnap = {
          components: toYComponents(draft.components.map((c) => ({
            id: String(c.id),
            typeId: c.typeId,
            x: c.x,
            y: c.y,
            label: c.label ?? "",
          }))),
          wires: toYWires(draft.wires.map((w, i) => ({
            id: `pw${i}`,
            points: [...w.points],
          }))),
        };
        const d = diffProposalDraft(baseSnap, draftSnap);
        const byId = new Map(draft.components.map((c) => [String(c.id), c]));
        setProposalDiff({
          changed: d.changed,
          wireAdded: d.wireAdded,
          wireRemoved: d.wireRemoved,
          summary: t("versions.diffSummary", localeId())
            .replace("{added}", String(d.added.length))
            .replace("{removed}", String(d.removed.length))
            .replace("{moved}", String(d.moved.length)),
          added: d.added.map((id) => {
            const c = byId.get(String(id));
            return {
              id: String(id),
              typeId: c?.typeId ?? "C-UNKNOWN",
              label: c?.label ?? "",
              x: c?.x ?? 0,
              y: c?.y ?? 0,
            };
          }),
          removed: d.removed.map((id) => ({ id: String(id), typeId: "C-UNKNOWN", label: "" })),
          moved: d.moved.map((id) => {
            const c = byId.get(String(id));
            return {
              id: String(id),
              typeId: c?.typeId ?? "C-UNKNOWN",
              from: { x: 0, y: 0 },
              to: { x: c?.x ?? 0, y: c?.y ?? 0 },
            };
          }),
        });
      }
      setProposalStatus("draft");
    } catch (err) {
      logs.push(err instanceof Error ? err.message : String(err));
      setProposalDraft(null);
      setProposalDiff(null);
      setProposalStatus("idle");
    }
    setAgentLog(logs);
    if (!missionAssist().aiEnabled) {
      setStatus(t("status.aiDisabledHardline", localeId()));
      refresh();
      return;
    }
    setAgentOpen(true);
    setRail("ai");
    refresh();
  }

  function acceptProposal(onlySelected = false) {
    if (role() === "viewer") { setStatus(t("banner.viewerNoAccept", localeId())); return; }
    const draft = proposalDraft();
    if (!binding || !draft?.components.length) return;
    const ids = onlySelected ? selectedGhostIds() : draft.components.map((c) => c.id);
    if (!ids.length) {
      setStatus(t("status.selectGhost", localeId()));
      return;
    }
    let n = 0;
    let nw = 0;
    if (draft.agent && !onlySelected) {
      const snap = snapshotCircuit(draft.agent.proposal);
      for (const p of snap.components) {
        placeComponent(binding, p.typeId, { x: p.x, y: p.y }, {
          origin: "agent:builder:accept",
          ...(p.label ? { label: p.label } : {}),
        });
        n++;
      }
      for (const w of snap.wires) {
        const pts: Point[] = [];
        for (let i = 0; i + 1 < w.points.length; i += 2) {
          pts.push({ x: w.points[i]!, y: w.points[i + 1]! });
        }
        if (pts.length >= 2) {
          addWire(binding, pts, { origin: "agent:builder:accept" });
          nw++;
        }
      }
    } else {
      const allow = new Set(ids);
      for (const p of draft.components) {
        if (!allow.has(p.id)) continue;
        placeComponent(binding, p.typeId, { x: p.x, y: p.y }, {
          ...(p.label ? { label: p.label } : {}),
          origin: "agent:builder:accept"});
        n++;
      }
      if (!onlySelected) {
        for (const w of draft.wires) {
          const pts: Point[] = [];
          for (let i = 0; i + 1 < w.points.length; i += 2) {
            pts.push({ x: w.points[i]!, y: w.points[i + 1]! });
          }
          if (pts.length >= 2) {
            addWire(binding, pts, { origin: "agent:builder:accept" });
            nw++;
          }
        }
      }
    }
    setProposalDraft(null);
    setProposalDiff(null);
    setSelectedGhostIds([]);
    setProposalStatus("accepted");
    setAgentLog((prev) => [...prev, t("agent.logAccepted", localeId()).replace("{n}", String(n)).replace("{w}", String(nw))]);
    setSeededEmpty(true);
    refresh();
    setStatus(t("status.acceptedAi", localeId()).replace("{n}", String(n)));
  }

  function rejectProposal() {
    const n = proposalDraft()?.components.length ?? 0;
    setProposalDraft(null);
    setProposalDiff(null);
    setSelectedGhostIds([]);
    setProposalStatus("rejected");
    setAgentLog((prev) => [...prev, n ? t("agent.logRejectedN", localeId()).replace("{n}", String(n)) : t("agent.logRejected", localeId())]);
    refresh();
    setStatus(t("status.proposalRejected", localeId()));
  }

  const peerScreen = (p: { x: number; y: number }): { left: string; top: string } => {
    if (!renderer) return { left: "0px", top: "0px" };
    const s = worldToScreen(renderer.getCamera(), p);
    return { left: `${s.x}px`, top: `${s.y}px` };
  };

  
  function askWhy() {
    // Prefer selected component output net, else first probe
    const one = selectedOne();
    let node: string | null = null;
    if (one) {
      const pinMap = nodeByCompPin();
      const out = Object.keys(pinMap).find((k) => k.startsWith(one.id + ".") && /\.y$|\.q$|\.out$/i.test(k));
      node = out ? pinMap[out]! : null;
      // fallback any pin of component
      if (!node) {
        const any = Object.keys(pinMap).find((k) => k.startsWith(one.id + "."));
        if (any) node = pinMap[any]!;
      }
    }
    if (!node) {
      const rows = probeRows();
      node = rows[0]?.node ?? null;
    }
    if (!node) {
      setExplanation(null);
      setInspectorTab("debug");
      setRightPanelOpen(true);
      setStatus(t("status.whySelect", localeId()));
      return;
    }
    inspectNode(node);
    setInspectorTab("debug");
    setRightPanelOpen(true);
    setStatus(t("status.whyCausal", localeId()));
  }

  /** Map a mission I/O label to a board component id (inputs or living emitters). */
  function componentIdByLabel(
    label: string,
    kinds: ReadonlySet<string>,
  ): string | null {
    if (!binding) return null;
    const want = label.toUpperCase();
    for (const c of listComponents(binding)) {
      if (!kinds.has(c.typeId)) continue;
      if (String((c as { label?: string }).label ?? "").toUpperCase() === want) {
        return String(c.id);
      }
    }
    return null;
  }

  /** Resolve the net feeding a labeled output/LED so Why can explain the miss. */
  function resolveLabeledEmitterNode(label: string): string | null {
    if (!binding) return null;
    const pinMap = nodeByCompPin();
    const id = componentIdByLabel(
      label,
      new Set(["C-OUTPUT", "C-LED", "C-PIXEL", "C-BITBAR"]),
    );
    if (id) {
      const keys = Object.keys(pinMap).filter((k) => k.startsWith(`${id}.`));
      const prefer =
        keys.find((k) => /\.(a|d|in|y|q)$/i.test(k)) ?? keys[0] ?? null;
      if (prefer) return pinMap[prefer] ?? null;
    }
    const want = label.toUpperCase();
    const row = probeRows().find(
      (r) =>
        String(r.name ?? "").toUpperCase() === want ||
        String(r.node ?? "").toUpperCase() === want,
    );
    return row?.node ?? null;
  }

  /**
   * Fail toast → Why: replay the failing input vector on Living Device inputs,
   * then open causal explain on the first bad output net (MIT-style debug).
   */
  /** Drive Living Device inputs to a failing vector so lamps show the miss. */
  function applyFailVectorDrives(failIn: Record<string, string> | null | undefined): boolean {
    if (!failIn || !binding) return false;
    const inputKinds = new Set(["C-INPUT", "C-BUTTON", "C-CLOCK", "C-CLOCKEN"]);
    const next = { ...inputDrives() };
    let applied = false;
    for (const [lab, bit] of Object.entries(failIn)) {
      if (bit !== "0" && bit !== "1") continue;
      const id = componentIdByLabel(lab, inputKinds);
      if (!id) continue;
      next[id] = bit as Logic;
      applied = true;
    }
    if (applied) setInputDrives(next);
    return applied;
  }

  /** Select failing Living Device lamps/outputs so the bad pin is on-canvas, not only in the toast. */
  function formatPredMismatchStatus(result: {
    failOutputs?: string[];
    failRow?: number;
    rows?: { actual?: Record<string, string>; expected?: Record<string, string> }[];
  }): string | null {
    if (!getPredictionLocked()) return null;
    const draft = getPredictionDraft();
    const row =
      result.failRow != null && result.rows && result.rows[result.failRow]
        ? result.rows[result.failRow]
        : result.rows?.find((r) => r && (r as { ok?: boolean }).ok === false) ?? null;
    const actual = (row?.actual ?? null) as Record<string, string> | null;
    const expected = (row?.expected ?? null) as Record<string, string> | null;
    const lines = predictionMismatchLines(draft, result.failOutputs, actual, expected);
    if (!lines.length) return null;
    const first = lines[0]!;
    const head = t("status.predMismatch", localeId())
      .replace("{out}", first.out)
      .replace("{predicted}", first.predicted)
      .replace("{actual}", first.actual);
    return `${head} · ${t("status.predMismatchHint", localeId())}`;
  }

  function selectFailOutputs(outs: string[] | null | undefined): boolean {
    if (!outs?.length || !binding) return false;
    const kinds = new Set(["C-OUTPUT", "C-LED", "C-PIXEL", "C-BITBAR"]);
    const ids: string[] = [];
    for (const lab of outs) {
      const id = componentIdByLabel(lab, kinds);
      if (id) ids.push(id);
    }
    if (!ids.length) return false;
    setSelectedIds(ids);
    setSelectedWireIds([]);
    return true;
  }

  function askWhyOnFail(outLabel?: string) {
    const ck = missionCheck();
    const trace = lastFailTrace();
    const failIn = ck?.failIn ?? trace?.inn;
    applyFailVectorDrives(failIn);

    if (!simRunning()) setSimRunning(true);
    try {
      runSim();
    } catch {
      /* */
    }

    const outs =
      outLabel != null && outLabel.length > 0
        ? [outLabel]
        : (ck?.failOutputs ?? trace?.outs ?? []);
    let node: string | null = null;
    let hitLabel: string | null = null;
    for (const o of outs) {
      node = resolveLabeledEmitterNode(o);
      if (node) {
        hitLabel = o;
        const id = componentIdByLabel(
          o,
          new Set(["C-OUTPUT", "C-LED", "C-PIXEL", "C-BITBAR"]),
        );
        if (id) setSelectedIds([id]);
        break;
      }
    }

    if (!node) {
      askWhy();
      setStatus(t("status.checkFailingRow", localeId()));
      return;
    }

    inspectNode(node);
    setInspectorTab("debug");
    setRightPanelOpen(true);
    const row = ck?.failRow ?? trace?.row;
    setStatus(
      row != null
        ? t("status.failingVectorRow", localeId()).replace(
            "{n}",
            String(row + 1),
          ) + (hitLabel ? ` · ${hitLabel}` : "")
        : t("status.whyCausal", localeId()),
    );
  }

  function crystallizeUnlock(id: Parameters<typeof crystallize>[1]) {
    const next = crystallize(unlockProg(), id);
    setUnlockProg(next);
    const u = UNLOCKS.find((x) => x.id === id);
    setStatus(u
          ? t("status.crystallizedNamed", localeId()).replace(
              "{title}",
              unlockCopy(u.id, localeId(), u).title,
            )
          : coachToastCopy("Crystallized", localeId()));
  }

function inspectNode(node: string) {
    if (!lastEngine) runSim();
    const ex = lastEngine?.explain(node) ?? null;
    const names = signalNames();
    const pretty = names[node] ?? humanizeNode(node);
    if (ex) {
      setExplanation({
        ...ex,
        summary: explainSummaryCopy(
          humanizeExplainText(ex.summary, { ...names, [node]: pretty }, localeId()),
          localeId(),
        ),
      });
      setStatus(t("status.assignValue", localeId()).replace("{pretty}", pretty).replace("{value}", String(ex.value)));
    } else {
      // Stranger-safe fallback when engine explain is unavailable for this net
      const row = probeRows().find((r) => r.node === node || r.name === node);
      const val = row ? String(row.val) : "?";
      const logicVal: Logic = val === "0" || val === "1" || val === "X" || val === "Z" ? val : "X";
      setExplanation({
        summary: (val === "?"
          ? t("why.fallbackNoProbe", localeId())
          : t("why.fallbackSummary", localeId())
        )
          .replace("{pretty}", pretty)
          .replace("{val}", String(val)),
        value: logicVal,
        node,
        drivers: [],
      });
      setStatus(row ? t("status.explainEq", localeId()).replace("{pretty}", pretty).replace("{val}", String(val)) : t("status.noExplanation", localeId()));
    }
    setDebugOpen(true);
    setInspectorTab("debug");
    track({ type: "debug_inspect", node });
  }


  function circuitToStarlarkSource(): string {
    if (!binding) return "comment(\"empty\")\n";
    const comps = listComponents(binding);
    const wires = listWires(binding);
    const lines: string[] = ['comment("exported from Signal Foundry")'];
    for (const c of comps) {
      const name = c.label ? `, name = ${JSON.stringify(c.label)}` : "";
      lines.push(`place(${JSON.stringify(c.typeId)}, ${c.x}, ${c.y}${name})`);
    }
    for (const w of wires) {
      if (w.points.length >= 4) {
        lines.push(`wire(${JSON.stringify(w.points)})`);
      }
    }
    return lines.join("\n") + "\n";
  }

  async function exportStarlark() {
    const text = circuitToStarlarkSource();
    await navigator.clipboard.writeText(text);
    setStatus(t("status.starlarkCopied", localeId()));
    track({ type: "export", kind: "verilog" }); // starlark generator export
  }

  async function runStarlarkSource(source: string, label = "generator") {
    if (!binding || role() === "viewer") return;
    try {
      setStatus(t("status.runningStarlark", localeId()).replace("{label}", label));
      const result = await evaluateStarlarkSource(source, `${label}.star`);
      const origin = "starlark-generator";
      materializeCircuit(result.circuit, {
        place: (typeId, x, y, opts) => {
          placeComponent(binding!, typeId, { x, y }, {
            origin,
            ...(opts?.label ? { label: opts.label } : {})});
        },
        wire: (points) => {
          addWire(binding!, points, { origin });
        }});
      refresh();
      fitCircuitToView();
      queueMicrotask(() => runSim());
      setStatus(t("status.starlarkResult", localeId()).replace("{label}", label).replace("{parts}", String(result.circuit.components.length)).replace("{wires}", String(result.circuit.wires.length)));
    } catch (e) {
      setStatus(statusToolFailed("starlark", e, localeId()));
    }
  }

  function exportBlif() {
    const nl = buildNetlist();
    if (!nl) return;
    const text = netlistToBlif(props.circuitName.replace(/\W+/g, "_") || "circuit", nl);
    void navigator.clipboard.writeText(text).then(() => {
      setStatus(t("status.blifCopied", localeId()));
      track({ type: "export", kind: "vhdl" });
    });
  }

  function exportSvg() {
    if (!renderer) return;
    try {
      const svg = sceneToSvg(renderer.getScene());
      const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${props.project.name.replace(/\s+/g, "-").toLowerCase() || "circuit"}.svg`;
      a.click();
      URL.revokeObjectURL(url);
      setStatus(t("status.svgDownloaded", localeId()));
      track({ type: "export", kind: "png" });
    } catch (err) {
      setStatus(statusToolFailed("svg", err, localeId()));
    }
  }

  function exportPng() {
    if (!canvasEl) return;
    try {
      const url = canvasEl.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = `${props.project.name.replace(/\s+/g, "-").toLowerCase() || "circuit"}.png`;
      a.click();
      setStatus(t("status.pngDownloaded", localeId()));
      track({ type: "export", kind: "png" });
    } catch {
      setStatus(t("status.pngFailed", localeId()));
    }
  }

  async function copyRemixJson() {
    if (!binding) return;
    const comps = listComponents(binding);
    const payload = {
      name: props.project.name,
      circuit: props.circuitName,
      components: comps.map((c) => ({
        typeId: c.typeId,
        x: c.x,
        y: c.y,
        label: c.label,
        variant: c.variant})),
      wires: listWires(binding).map((w) => ({ points: w.points }))};
    await navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
    setStatus(t("status.remixCopied", localeId()));
    track({ type: "export", kind: "remix" });
  }

  function circuitFilePayload() {
    if (!binding) return null;
    const comps = listComponents(binding);
    return {
      format: "circuit-studio-circuit@1",
      name: props.project.name,
      circuit: props.circuitName,
      components: comps.map((c) => ({
        typeId: c.typeId,
        x: c.x,
        y: c.y,
        label: c.label,
        variant: c.variant})),
      wires: listWires(binding).map((w) => ({ points: [...w.points] }))};
  }

  async function desktopSaveCircuit() {
    const bridge = getDesktopBridge();
    const payload = circuitFilePayload();
    if (!bridge || !payload) {
      await copyRemixJson();
      return;
    }
    const name = `${props.project.name.replace(/\s+/g, "-").toLowerCase() || "circuit"}.json`;
    await bridge.saveFile?.({
      name,
      data: JSON.stringify(payload, null, 2),
      mime: "application/json",
    });
    setStatus(t("status.savedFile", localeId()).replace("{name}", name));
    track({ type: "export", kind: "remix" });
  }

  async function desktopOpenCircuit() {
    const bridge = getDesktopBridge();
    if (!bridge || !binding) return;
    const file = await bridge.openFile?.({ accept: "application/json,.json" });
    if (!file) {
      setStatus(t("status.openCanceled", localeId()));
      return;
    }
    try {
      const data = JSON.parse(file.data) as {
        components?: { typeId: string; x: number; y: number; label?: string; variant?: string }[];
        wires?: { points: number[] }[];
      };
      // Clear and rebuild from file (undoable origin)
      restoreSnapshot(binding, {
        components: (data.components ?? []).map((c, i) => ({
          id: `imp_${i}` as ComponentId,
          typeId: c.typeId,
          x: c.x,
          y: c.y,
          rotation: 0 as const,
          label: c.label ?? "",
          variant: c.variant ?? "default",
          zIndex: i})),
        wires: (data.wires ?? []).map((w, i) => ({
          id: `impw_${i}`,
          points: w.points})),
      });
      refresh();
      setStatus(t("status.openedPath", localeId()).replace("{path}", file.name));
      track({ type: "export", kind: "logisim-import" });
    } catch (err) {
      setStatus(t("status.openFailed", localeId()));
    }
  }

  
  function placeCircuitOps(
    ops: { kind: string; typeId?: string; x?: number; y?: number; label?: string; id?: string; points?: { x: number; y: number }[] }[],
  ) {
    if (!binding) return;
    for (const op of ops) {
      if (op.kind === "component" && op.typeId && op.x != null && op.y != null) {
        const opts: { label?: string } = {};
        if (op.label) opts.label = op.label;
        placeComponent(
          binding,
          op.typeId,
          { x: op.x, y: op.y },
          opts,
        );
      } else if (op.kind === "wire" && op.points && op.points.length >= 2) {
        addWire(binding, op.points);
      }
    }
    refresh();
    if (!simRunning()) setSimRunning(true);
    queueMicrotask(() => runSim());
  }

  function placeFsmExample(kind: "traffic" | "counter" = "traffic") {
    const model = kind === "counter" ? exampleCounterFsm : exampleTrafficFsm;
    try {
      const built = compileFsmToCircuit(model);
      const ops = [
        ...built.components.map((c) => ({
          kind: "component",
          typeId: c.typeId,
          x: c.x,
          y: c.y,
          ...(c.label ? { label: c.label } : {}),
        })),
        ...built.wires.map((w) => {
          const points: { x: number; y: number }[] = [];
          for (let i = 0; i + 1 < w.points.length; i += 2) {
            points.push({ x: w.points[i]!, y: w.points[i + 1]! });
          }
          return { kind: "wire", points };
        }),
      ];
      placeCircuitOps(ops);
      setStatus(t("status.fsmEdit", localeId()).replace("{name}", model.name ?? model.id));
      track({ type: "export", kind: "verilog" });
    } catch (e) {
      setStatus(statusToolFailed("fsm", e, localeId()));
    }
  }

  function exportFsmBluespec(kind: "traffic" | "counter" = "traffic") {
    const model = kind === "counter" ? exampleCounterFsm : exampleTrafficFsm;
    const pack = architecturePackFromFsm(model);
    const bsv = pack.files[`${pack.name}.bsv`] ?? Object.values(pack.files)[0] ?? "";
    void navigator.clipboard?.writeText(bsv);
    setStatus(t("status.bluespecFsm", localeId()));
    track({ type: "export", kind: "verilog" });
  }

  function exportNetlistBluespec() {
    try {
      const nl = buildNetlist();
      if (!nl) { setStatus(t("status.noNetlist", localeId())); return; }
      const src = netlistToBluespec(props.circuitName || "circuit", nl);
      void navigator.clipboard?.writeText(src);
      setStatus(t("status.bluespecNetlist", localeId()));
    } catch (e) {
      setStatus(statusToolFailed("bsv", e, localeId()));
    }
  }

  function placeCpuFactory(id: string) {
    const f = factoryById(id);
    if (!f || !binding) return;
    const prog = researchProg();
    const researched =
      prog.unlocked.includes(f.requiresResearch) ||
      prog.researched.includes(f.requiresResearch) ||
      isNodeResearched({ id: f.requiresResearch, title: "", blurb: "", requires: [], track: "isa", cost: 0 }, prog);
    // Teaching path: still place the sheet, but nudge research if locked.
    if (!researched) {
      const node = RESEARCH_NODES.find((n) => n.id === f.requiresResearch);
      setStatus(
        node
          ? t("research.factoryPreview", localeId()).replace("{title}", researchNodeCopy(node.id, localeId(), node).title)
          : t("research.factoryPreviewRec", localeId()),
      );
    }
    for (const b of f.blocks) {
      placeComponent(binding, b.typeId, { x: b.x, y: b.y }, {
        layerId: activeLayerId(),
        ...(b.label ? { label: b.label } : {}),
        ...(b.typeId === "C-CODE" && (b as { code?: string }).code
          ? { code: (b as { code?: string }).code }
          : {})});
    }
    for (const w of f.wires) {
      if (w.points.length >= 2) {
        addWire(binding, w.points, {
          layerId: activeLayerId(),
          ...((w as { label?: string }).label ? { label: (w as { label?: string }).label } : {})});
      }
    }
    const cpi = scoreCpi(f.id);
    setStatus(
      cpi
        ? t("status.factoryCpi", localeId())
            .replace("{isa}", cpuFactoryCopy(f.id, localeId(), f).title)
            .replace("{cpi}", cpi.label)
            .replace("{ipc}", String(cpi.ipc))
        : t("status.factoryIsa", localeId()).replace("{isa}", cpuFactoryCopy(f.id, localeId(), f).title),
    );
    grantAchievement("factory_floor");
    track({ type: "export", kind: "verilog" });
    refresh();
    fitCircuitToView();
  }

  function doResearch(id: string) {
    const next = researchNode(researchProg(), id);
    setResearchProg(next);
    saveResearchProgress(next);
    const n = RESEARCH_NODES.find((x) => x.id === id);
    setStatus(n ? t("research.researched", localeId()).replace("{title}", researchNodeCopy(n.id, localeId(), n).title) : t("research.researchedPlain", localeId()));
  }

  function applyStarterSeed(kind: string) {
    if (!binding) return;
    applyStarterSeedImpl(
      {
        binding,
        setStatus,
        setSeededEmpty,
        fitCircuitToView,
        refresh,
        runSim,
        armPlaceType: (typeId: string) => choosePlaceType(typeId),
        setInputDrives: setInputDrives as never,
        inputDrives: inputDrives as never,
        track: track as never,
        setInspectorTab: setInspectorTab as never,
        setSelectedIds: setSelectedIds as never,
        setRightPanelOpen,
        seedDemo},
      kind,
    );
  }

  function toggleWatch(node: string) {
    setWatches((w) => (w.includes(node) ? w.filter((x) => x !== node) : [...w, node]));
  }

  const probeRows = createMemo(() => {
    const values = simValues();
    const names = signalNames();
    const rows = Object.entries(values)
      .map(([node, val]) => ({
        node,
        name: (names[node] ?? humanizeNode(node)).trim(),
        val}))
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
    if (!renderer || !canvasEl) return;
    try {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    if (binding) {
      const comps = listComponents(binding);
      for (const c of comps) {
        let w = 40;
        let h = 28;
        try {
          if (c.typeId === "C-CODE") {
            const model = parseCodeBlock(c.code || defaultCodeBlockSource());
            const box = layoutCodeBlock(model);
            w = box.width;
            h = box.height;
          } else {
            const def = getComponentDef(c.typeId);
            w = def?.width ?? 40;
            h = def?.height ?? 28;
          }
        } catch {
          const def = getComponentDef(c.typeId);
          w = def?.width ?? 40;
          h = def?.height ?? 28;
        }
        minX = Math.min(minX, c.x - 24);
        minY = Math.min(minY, c.y - 24);
        maxX = Math.max(maxX, c.x + w + 24);
        maxY = Math.max(maxY, c.y + h + 24);
      }
      for (const w of listWires(binding)) {
        for (let i = 0; i + 1 < w.points.length; i += 2) {
          minX = Math.min(minX, w.points[i]! - 12);
          minY = Math.min(minY, w.points[i + 1]! - 12);
          maxX = Math.max(maxX, w.points[i]! + 12);
          maxY = Math.max(maxY, w.points[i + 1]! + 12);
        }
      }
    }
    if (!Number.isFinite(minX)) {
      minX = 0; minY = 0; maxX = 480; maxY = 320;
    }
    const vw = canvasEl.clientWidth || 800;
    const vh = canvasEl.clientHeight || 600;
    const target = cameraForBounds(
      { x: minX, y: minY, w: Math.max(120, maxX - minX), h: Math.max(80, maxY - minY) },
      { w: vw, h: vh },
      pad,
      0.28,
      1.35,
    );
    const from = renderer.getCamera();
    const reduced = forceReduceMotion() || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      renderer.setCamera(target);
      setZoomLabel(formatZoom(target.zoom));
      refresh();
      return;
    }
    const t0 = performance.now();
    const dur = 280;
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / dur);
      const cam = lerpCamera(from, target, t);
      renderer!.setCamera(cam);
      setZoomLabel(formatZoom(cam.zoom));
      refresh();
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    } catch {
      try {
        renderer.setCamera(createCamera({ x: -20, y: -10, zoom: 0.95 }));
        refresh();
      } catch {
        /* */
      }
    }
  }

  try {
    const w = window as unknown as {
      __csFit?: (pad?: number) => void;
      __csDebugBoard?: () => unknown;
    };
    w.__csFit = (pad?: number) => fitCircuitToView(pad ?? 72);
    w.__csDebugBoard = () => {
      if (!binding) return { err: "no binding" };
      const comps = listComponents(binding);
      const layers = circuitLayers();
      const active = activeLayerId();
      const visible = comps.filter((c) => {
        const lid = c.layerId ?? "L0";
        if (lid !== active && !ghostOtherLayers()) return false;
        const layer = layers.find((l) => l.id === lid);
        if (layer && layer.visible === false) return false;
        return true;
      });
      const wires = listWires(binding);
      const m = activeMission();
      let result = null as ReturnType<typeof checkMission> | null;
      try {
        if (m) result = checkMission(m, comps as never, wires as never);
      } catch {
        result = null;
      }
      return {
        missionId: m?.id,
        n: comps.length,
        nComp: comps.length,
        nWire: wires.length,
        nVisible: visible.length,
        components: comps.map((c) => ({
          id: String(c.id),
          typeId: c.typeId,
          label: c.label || ""})),
        activeLayer: active,
        layers: layers.map((l) => `${l.id}:${l.visible}`),
        labels: comps.map((c) => `${c.typeId}:${c.label || ""}@${c.layerId || "L0"}`),
        cam: renderer?.getCamera?.(),
        tool: tool(),
        hasRenderer: !!renderer,
        sceneComps: (renderer?.getScene?.()?.components ?? []).slice(0, 16).map((c: { typeId?: string; x?: number; y?: number; width?: number; height?: number; label?: string }) => ({
          t: c.typeId,
          x: c.x,
          y: c.y,
          w: c.width,
          h: c.height,
          lab: c.label})),
        wireN: wires.length,
        sceneWireN: renderer?.getScene?.()?.wires?.length ?? 0,
        wireSample: (renderer?.getScene?.()?.wires ?? []).slice(0, 3).map((w) => w.points.flatMap((p) => [p.x, p.y])),
        pred: getPredictionLocked(),
        result};
    };
  } catch {
    /* */
  }

    function runMissionCheck() {
    runMissionCheckRef.current = runMissionCheck;
    try {
      const w = window as unknown as {
        __csRunMissionCheck?: () => unknown;
        __csDebugBoard?: () => unknown;
      };
      w.__csRunMissionCheck = runMissionCheck;
      w.__csDebugBoard = () => {
        if (!binding) return { err: "no binding" };
        const m = activeMission();
        const comps = listComponents(binding);
        const wires = listWires(binding);
        const result = m ? checkMission(m, comps, wires) : null;
        return {
          missionId: m?.id,
          nComp: comps.length,
          nWire: wires.length,
          wire0: wires[0]?.points?.slice?.(0, 8) ?? wires[0],
          pred: getPredictionLocked(),
          ds: typeof document !== "undefined" ? document.documentElement.dataset.predLocked : "",
          result};
      };
    } catch {
      /* ignore */
    }
    if (!binding) return;
    const m = activeMission();
    if (!m) return;
    setOnboard(markOnboardStep("test_structure"));
    setOnboard(markOnboardStep("place_or_seed"));
    // MIT teaching integrity: construct missions require a locked prediction first
    const predIsLocked =
      !!getPredictionLocked() ||
      (typeof document !== "undefined" && document.documentElement.dataset.predLocked === "1") ||
      !!(globalThis as unknown as { __csPredGate?: { locked?: boolean } }).__csPredGate?.locked;
    if (
      effectiveRequirePrediction() &&
      !predIsLocked &&
      !blueprintMode() &&
      m.scaffold !== "blueprint" &&
      m.kind !== "static_cert"
    ) {
      // Deck review-killer: mashing Test without predict — escalate to Stuck help
      const st = noteMissionCheckFail(stuckState(), m.id, "predict-first");
      setStuckState(st);
      if (stuckThreshold(st)) setStuckOpen(true);
      setCelebrate(false);
      playFailPulse();
      setFailKind("predict");
      setCollapse(true);
      setStatus(t("status.predictFirstLock", localeId()));
      setInspectorTab("mission");
      setRightPanelOpen(true);
      window.setTimeout(() => setCollapse(false), 2000);
      return {
        ok: false,
        missingInputs: [],
        missingOutputs: [],
        rows: [],
        passed: 0,
        total: m.rows.length,
        message: coachToastCopy("Prediction required before testing — MIT-style commit then verify", localeId())};
    }
    setSelectedIds([]);
    setCtxPos(null);
    let result = scopedMissionCheck(m);
    // CMOS inspect mission: structure alone is not enough — open device depth
    if (
      m.id === "sf.cmos-inv" &&
      !cmosInvInspectSatisfied({
        structureOk: result.ok,
        forgeOpened: hasCmosForgeOpened(),
        implLevel: implLevel()})
    ) {
      result = {
        ok: false,
        missingInputs: [],
        missingOutputs: [],
        rows: [],
        passed: 0,
        total: m.rows.length,
        message: coachToastCopy("Double-click the NOT gate → open CMOS depth (pMOS up, nMOS down)", localeId())};
    }
    setMissionCheck(result);
    if (activeMission()) recordFailTrace(result as never, activeMission()!.id);
    setMissionCheckGate(result);
    setCheckEpoch((n) => n + 1);
    patchSession({ check: result });
    if (result.ok) {
      setStuckState(emptyStuck());
      setStuckOpen(false);
      setCollapse(false);
      if (m.id === "sf.gate1-boss") {
        if (bossPhase() === "living") {
          enterBossStaticFinale();
          setMissionCheck(null);
          setStatus(t("status.livingHalfCleared", localeId()));
          setCheckEpoch((n) => n + 1);
          return result;
        }
        // Static phase: structure alone never finishes boss — Blueprint submit does
        setStatus(t("status.staticFinaleSubmit", localeId()));
        setInspectorTab("mission");
        setRightPanelOpen(true);
        return result;
      }
      completeMissionFoundry(m);
      // completeMissionFoundry already celebrates
    } else if (result.missingInputs.length || result.missingOutputs.length) {
      const sig = `${listComponents(binding).length}:${listWires(binding).length}:${result.message ?? ""}`;
      const st = noteMissionCheckFail(stuckState(), m.id, sig);
      setStuckState(st);
      if (stuckThreshold(st)) setStuckOpen(true);
      setCelebrate(false);
      playFailPulse();
      setFailKind("test");
      setCollapse(true);
      setStatus(missionCheckMessageCopy(result.message, localeId()) || t("status.labelPinsMatch", localeId()));
      window.setTimeout(() => setCollapse(false), 1800);
    } else {
      const sig = `${listComponents(binding).length}:${listWires(binding).length}:${result.passed}/${result.total}:${result.message ?? ""}`;
      const st = noteMissionCheckFail(stuckState(), m.id, sig);
      setStuckState(st);
      if (stuckThreshold(st)) setStuckOpen(true);
      setCelebrate(false);
      playFailPulse();
      setFailKind(result.budgetFail ? "budget" : "test");
      setCollapse(true);
      let failStatus =
        result.budgetFail
          ? missionCheckMessageCopy(result.message, localeId()) || t("status.overBudget", localeId())
          : missionCheckMessageCopy(result.message, localeId()) ||
              t("coach.genericFail", localeId()) ||
              t("status.truthBridgeCollapse", localeId())
                .replace("{passed}", String(result.passed))
                .replace("{total}", String(result.total));
      if (!result.budgetFail) {
        const predTip = formatPredMismatchStatus(result as never);
        if (predTip) failStatus = `${predTip} · ${failStatus}`;
      }
      setStatus(failStatus);
      // MIT: put the failing stimulus on Living Device lamps immediately (Why still deep-dives).
      if (!result.budgetFail && result.failIn && Object.keys(result.failIn).length > 0) {
        applyFailVectorDrives(result.failIn);
        const lit = selectFailOutputs(result.failOutputs);
        if (!simRunning()) setSimRunning(true);
        if (lit) {
          setStatus((s) => {
            const tip = t("status.failLampsSelected", localeId());
            return s && !s.includes(tip.slice(0, 18)) ? `${s} · ${tip}` : s || tip;
          });
        }
      }
      window.setTimeout(() => setCollapse(false), 1800);
    }
    // always refresh sim so values match last checked row's last settle visually
    runSim();
    return result;
  }

  
  // Always expose latest check for browser QA / Steam smoke
  try {
    const w = window as unknown as {
      __csRunMissionCheck?: () => unknown;
      __csDebugBoard?: () => unknown;
    };
    w.__csRunMissionCheck = runMissionCheck;
  } catch {
    /* ignore */
  }

function seedMissionBoard(m: Mission, opts?: { force?: boolean }) {
    if (!binding) return;
    const seed = seedForMissionId(m.id, m.seed) || m.seed;
    if (!seed || seed === "blank") return;
    const comps = listComponents(binding);
    if (comps.length > 0 && !opts?.force) return;
    if (comps.length > 0 && opts?.force) {
      for (const c of listComponents(binding)) deleteComponent(binding, c.id as never);
      for (const w of listWires(binding)) deleteWire(binding, w.id as never);
    }
    resetStarterSeedGuard();
    applyStarterSeed(seed);
  }

  /** Softlock / stuck rescue: reopen mission and force the taught seed onto the board. */
  function restoreActiveMissionSeed(): boolean {
    const m = activeMission();
    if (!m) return false;
    try {
      openMissionById(m.id, { forceSeed: true });
    } catch {
      /* */
    }
    try {
      seedMissionBoard(m, { force: true });
    } catch {
      try {
        seedMissionBoard(m);
      } catch {
        /* */
      }
    }
    setStatus(t("status.seedRestored", localeId()));
    return true;
  }

  /** Softlock / fail: open Quest predict coach so strangers can lock a forecast. */
  
  /** CMOS inspect lab: select NOT and open props so strangers find pMOS/nMOS depth. */
  function focusCmosForge() {
    if (!binding) return;
    const nots = listComponents(binding).filter((c) => c.typeId === "C-NOT" || c.typeId === "C-NAND");
    const hit = nots[0];
    if (hit) {
      setSelectedIds([String(hit.id)]);
      setSelectedWireIds([]);
    }
    setInspectorTab("props");
    setRightPanelOpen(true);
    setTool("select");
    setStatus(t("status.openCmosFirst", localeId()));
  }

function focusPredictCoach() {
    setInspectorTab("mission");
    setRightPanelOpen(true);
    queueMicrotask(() => {
      try {
        document
          .querySelector<HTMLElement>("[data-pred-coach]")
          ?.scrollIntoView({ block: "nearest" });
      } catch {
        /* */
      }
      try {
        document
          .querySelector<HTMLElement>(
            "[data-pred-outputs] button, [data-pred-out] button, [data-pred-coach] button",
          )
          ?.focus?.();
      } catch {
        /* */
      }
    });
    setStatus(t("fail.openQuestLock", localeId()));
  }


  /** Offline stranger path: Settings → local backup export/import. */
  function focusOfflineBackup() {
    setSettingsOpen(true);
    setSettingsSupportOpen(false);
    queueMicrotask(() => {
      try {
        document
          .querySelector<HTMLElement>("[data-backup-export], [data-settings-backup-tip]")
          ?.scrollIntoView({ block: "nearest" });
      } catch {
        /* */
      }
      try {
        document.querySelector<HTMLElement>("[data-backup-export]")?.focus?.();
      } catch {
        /* */
      }
    });
    setStatus(t("status.offlineBackupHint", localeId()));
  }


  function missionWantsTimedPath(m: Mission | null | undefined): boolean {
    if (!m) return false;
    const id = m.id;
    return (
      id === "sf.timing-delay" ||
      id === "sf.setup-hold" ||
      id === "sf.setup-live" ||
      id === "sf.reg-hold" ||
      id === "sf.edge-rise" ||
      id === "sf.pipe-hazard" ||
      /timing|setup|hold|edge-rise|pipe-hazard/i.test(id)
    );
  }

  function syncMissionUi(m: Mission | null) {
    if (!m) return;
    resetPredGate(effectiveRequirePrediction());
    try {
      setPredictionLocked(!effectiveRequirePrediction() ? true : false);
    } catch {
      /* optional signal */
    }
    setActiveMissionId(m.id);
    // MIT timing spine: gate delay path on for setup/hold/edge labs (stranger-discoverable).
    if (missionWantsTimedPath(m) && !timedSim()) {
      setTimedSim(true);
      setStatus(t("status.timedPathOn", localeId()));
    }
    patchSession({
      missionId: m.id,
      check: null,
      ...(m.id === "sf.cmos-inv" ? { cmosForgeOpened: false } : {}),
      predictionLocked: effectiveRequirePrediction() ? false : true,
      blueprintMode: m.scaffold === "blueprint" || m.kind === "static_cert"});
    if (m.id === "sf.cmos-inv") {
      try {
        delete document.documentElement.dataset.cmosOpen;
      } catch {
        /* */
      }
      setImplLevel("gate");
    }
    setMissionCheckGate(null);
    setBlueprintMode(m.scaffold === "blueprint" || m.kind === "static_cert" || m.kind === "design_review" || missionTrackOf(m) === "explain");
    if (m.scaffold === "blueprint") setSimValues({});
    if (m.id === "sf.gate1-boss") setBossPhase("living");
    queueMicrotask(() => seedMissionBoard(m));
    if (m.id === "sf.rv32i-sum") {
      queueMicrotask(() => {
        setInspectorTab("arch");
        setRightPanelOpen(true);
        setStatus(t("status.coreLabHint", localeId()));
      });
    }
  }

  


  function enterBossStaticFinale() {
    setBossPhase("static");
    setBlueprintMode(true);
    setSimValues({});
    setStatus(t("status.gate1BossStatic", localeId()));
    setInspectorTab("mission");
  }

  function placeElaboratedNet(kind: "not" | "and" | "or" | "nand" | "nor" | "xor" | "xnor") {
    if (!binding) return;
    const net = elaborateExpr(
      kind === "not" ? { kind: "not", a: "A" } : { kind, a: "A", b: "B" },
    );
    const place = placementFromNetwork(net, { x: 220, y: 200 });
    for (const c of place.components) {
      placeComponent(binding, c.typeId, { x: c.x, y: c.y }, c.label ? { label: c.label } : {});
    }
    for (const w of place.wires) {
      const pts = Array.isArray(w) ? w : w.points;
      if (pts && pts.length >= 2) {
        const opt: { label?: string; bitWidth?: number } = {};
        if (!Array.isArray(w) && w.label) opt.label = w.label;
        if (!Array.isArray(w) && w.bitWidth) opt.bitWidth = w.bitWidth;
        addWire(binding, pts, opt);
      }
    }
    refresh();
    queueMicrotask(() => runSim());
    setStatus(t("status.elaborated", localeId()).replace("{expr}", String(net.expr ?? kind)));
    setInspectorTab("props");
  }

  function placeCodeToCircuit(src?: string) {
    if (!binding) return;
    const code =
      src ??
      selectedOne()?.code ??
      "y = a and b";
    const r = codeToCircuit(code, { x: 220, y: 200 });
    if (r.kind === "structure") {
      for (const c of r.place.components) {
        placeComponent(binding, c.typeId, { x: c.x, y: c.y }, {
          layerId: activeLayerId(),
          ...(c.label ? { label: c.label } : {})});
      }
      for (const w of r.place.wires) {
        const pts = w.points;
        if (pts.length >= 2) addWire(binding, pts, {
          layerId: activeLayerId(),
          ...(w.label ? { label: w.label } : {}),
        });
      }
      const ad = estimateAreaDelay(r.net);
      setStatus(t("status.codeToCircuit", localeId()).replace("{expr}", String(r.net.expr ?? r.net.title)).replace("{area}", String(ad.area)).replace("{delay}", String(ad.delay)));
      grantAchievement("code_is_structure");
    } else {
      placeComponent(binding, "C-CODE", { x: r.codeBlock.x, y: r.codeBlock.y }, {
        label: r.codeBlock.label,
        code: r.codeBlock.code,
        layerId: activeLayerId()});
      setStatus(t("status.codeBlackbox", localeId()));
    }
    refresh();
    queueMicrotask(() => runSim());
  }

  function placeAluBitNest() {
    if (!binding) return;
    const place = placeAluBitBlock({ x: 240, y: 200 });
    for (const c of place.components) {
      placeComponent(binding, c.typeId, { x: c.x, y: c.y }, {
        layerId: activeLayerId(),
        ...(c.label ? { label: c.label } : {})});
    }
    for (const w of place.wires) {
      if (w.points.length >= 2) addWire(binding, w.points, {
        layerId: activeLayerId(),
        ...(w.label ? { label: w.label } : {}),
      });
    }
    setOwnershipState(advanceModule(ownershipState(), "alu_bit", "authored"));
    setStatus(t("status.blockNestAlu", localeId()));
    refresh();
    queueMicrotask(() => runSim());
  }

  function placePocketModule(moduleId: string) {
    if (!binding) return;
    const seed = pocketModuleSeed(moduleId);
    if (!seed) {
      setStatus(t("status.noSeedModule", localeId()));
      return;
    }
    const meta = POCKET_MODULES.find((m) => m.id === moduleId);
    const copy = pocketModuleCopy(moduleId, localeId(), {
      title: meta?.title ?? seed.label,
      blurb: meta?.blurb ?? "",
    });
    const label = copy.title || seed.label;
    const n = components().length;
    const x = 180 + (n % 5) * 40;
    const y = 180 + Math.floor(n / 5) * 36;
    placeComponent(binding, seed.typeId, { x, y }, {
      label,
      layerId: activeLayerId(),
      ...(seed.code ? { code: seed.code } : {})});
    setOwnershipState(advanceModule(ownershipState(), moduleId, "observed"));
    setStatus(
      t("status.pocket", localeId()).replace("{label}", label).replace("{id}", moduleId),
    );
    // MIT honesty: CORE note is a black-box pointer, not a finished CPU.
    if (moduleId === "cpu_core") {
      setStatus(
        t("status.pocketCoreNote", localeId()).replace("{label}", label),
      );
    }
    refresh();
  }

  function placeMinispecExample(src: string) {
    if (!binding) return;
    const r = elaborateMinispec(src);
    if (!r) {
      setStatus(t("status.minispecFail", localeId()));
      return;
    }
    const w = Math.max(1, r.fn.width);
    const place =
      w > 1
        ? placementFromVectorNetwork(
            r.slices?.[0] ??
              elaborateExpr(
                r.net.gates[0]?.typeId === "C-NOT"
                  ? { kind: "not", a: "A" }
                  : { kind: "and", a: "A", b: "B" },
              ),
            w,
            { x: 200, y: 160 },
          )
        : placementFromNetwork(r.net, { x: 220, y: 200 });
    // Prefer full multi-bit net placement when slices exist
    const place2 =
      w > 1 && r.slices && r.slices.length
        ? (() => {
            // rebuild via vector helper from scalar pattern of first slice op
            const g0 = r.slices[0]!.gates[0];
            const kind =
              g0?.typeId === "C-NOT"
                ? "not"
                : g0?.typeId === "C-OR"
                  ? "or"
                  : g0?.typeId === "C-XOR"
                    ? "xor"
                    : g0?.typeId === "C-NAND"
                      ? "nand"
                      : g0?.typeId === "C-NOR"
                        ? "nor"
                        : "and";
            const scalar = elaborateExpr(
              kind === "not"
              ? { kind: "not" as const, a: "A" as const }
              : { kind: kind as "and" | "or" | "xor" | "nand" | "nor", a: "A" as const, b: "B" as const },
            );
            return placementFromVectorNetwork(scalar, w, { x: 200, y: 160 });
          })()
        : place;
    for (const c of place2.components) {
      placeComponent(binding, c.typeId, { x: c.x, y: c.y }, c.label ? { label: c.label } : {});
    }
    for (const ww of place2.wires) {
      const pts = ww.points ?? ww;
      if (pts.length >= 2) {
        addWire(binding, pts as { x: number; y: number }[], {
          ...((ww as { label?: string }).label ? { label: (ww as { label?: string }).label } : {}),
          ...((ww as { bitWidth?: number }).bitWidth != null ? { bitWidth: (ww as { bitWidth?: number }).bitWidth } : {}),
        });
      }
    }
    const ad = estimateAreaDelay(r.net);
    refresh();
    queueMicrotask(() => runSim());
    setStatus(
      t("status.minispecPlaced", localeId()).replace("{name}", r.fn.name).replace("{w}", String(w)).replace("{parts}", String(place2.components.length)).replace("{area}", String(ad.area)).replace("{delay}", String(ad.delay)),
    );
    setInspectorTab("props");
  }

function resetAllProgress() {
    if (typeof window !== "undefined") {
      const ok = window.confirm(t("confirm.resetProgressApp", localeId()));
      if (!ok) return;
    }
    try {
      localStorage.removeItem("circuit-studio.campaign.v1");
      localStorage.removeItem("circuit-studio.exam.v1");
      localStorage.removeItem("circuit-studio.achievements.v1");
      localStorage.removeItem("circuit-studio.firstRun.v1");
    } catch {
      /* */
    }
    setCompletedMissions([]);
    setAchievements({ unlocked: [], at: {} });
    try {
      openMissionById(MISSIONS[0]?.id || "sf.blink", { forceSeed: true });
    } catch {
      setActiveMission(MISSIONS[0]!);
      syncMissionUi(MISSIONS[0]!);
    }
    setStatus(t("status.progressResetFirst", localeId()));
    setCheckEpoch((n) => n + 1);
  }

  
  const notTipSnap = createMemo(() => notTipForMission(activeMission()?.id, localeId()));

  const primaryNext = createMemo(() => {
    const m = activeMission();
    return primaryNextAction({
      onboardDone: onboard().done ?? [],
      onboardDismissed: !!onboard().dismissed,
      needsPredict: !!m?.requirePrediction,
      predictionLocked: predLockedUi(),
      hasComponents: components().length > 0,
      ...(m?.id != null ? { missionId: m.id } : {}),
      ...(m
        ? { missionTitle: missionCopy(m.id, localeId(), m).title || m.title }
        : {}),
    });
  });

  
  // --- Foundry floor / width / seq HUD bridge (Steam factory spine) ---
  const [hierarchyBlock, setHierarchyBlock] = createSignal<Extract<HierarchyGateResult, { ok: false }> | null>(null);
  const [edgeWave, setEdgeWave] = createSignal<EdgeWaveSample[]>([]);
  const edgeWaveStrip = createMemo(() => formatEdgeWaveStrip(edgeWave()));
  const timingCoachSnap = createMemo(() => localizeTimingCoach(analyzeEdgeTiming(edgeWave()), localeId()));
  const wallMeterSnap = createMemo(() => {
    try {
      const mid = activeMission()?.id;
      if (!mid) return null;
      const floor = foundryFloor();
      const cost = boardCostSnap();
      const raw = wallBudgetMeter(
        mid,
        {
          gates: cost.gates,
          modules: cost.modules,
          delay: cost.delay,
          area: cost.area,
        },
        floor,
      );
      return raw ? localizeWallMeter(raw, localeId()) : null;
    } catch {
      return null;
    }
  });
    const completedCountChrome = createMemo(
    () => (loadMissionProgress() as { completed?: string[] }).completed?.length ?? 0,
  );
  const labDockOpenChrome = createMemo(() =>
    labCoachDockAllowed(activeMission()?.id, completedCountChrome(), loadCampaign().difficulty),
  );
const seqCoachSnap = createMemo(() => {
    try {
      return sequentialCoach(
        activeMission()?.id,
        components().map((c) => ({ typeId: String(c.typeId) })),
      );
    } catch {
      return null;
    }
  });

  function costSnapDelay(snap: { delay: number }) {
    return { delay: snap.delay };
  }

  function preserveModules(seedOpts?: { wipe?: boolean }) {
    // Keep folded factory modules when re-seeding mission jobs on the floor.
    return seedOpts?.wipe !== true;
  }

  function armFoundryModule(ref: string) {
    try {
      const floor = foundryFloor();
      const mod =
        ref === "latest" || !ref
          ? floor.modules[0]
          : floor.modules.find((m) => m.id === ref || m.ref === ref) ?? floor.modules[0];
      if (!mod?.ref) {
        setStatus(t("status.stampNeedFold", localeId()));
        setArmedFoundryMod(null);
        return;
      }
      try {
        patchFoundry(touchModuleUse(floor, mod.id));
      } catch {
        /* */
      }
      setArmedFoundryMod({ id: mod.id, ref: mod.ref, name: mod.name });
      choosePlaceType("C-SUBCIRCUIT");
      setStatus(
        t("status.armedModule", localeId()).replace("{ref}", mod.name || mod.ref),
      );
    } catch {
      setStatus(t("status.armModule", localeId()).replace("{ref}", ref));
    }
  }

  function stampWidthModules() {
    if (!binding) {
      setStatus(t("status.stampNoBoard", localeId()));
      return [];
    }
    const floor = foundryFloor();
    const mod = floor.modules[0];
    if (!mod?.ref) {
      setStatus(t("status.stampNeedFold", localeId()));
      return [];
    }
    const need = Math.max(1, wallMeterSnap()?.stamp?.need ?? 4);
    const existing = components().filter((c) => String(c.typeId) === "C-SUBCIRCUIT");
    let moduleBounds: { minX: number; minY: number; maxX: number; maxY: number } | null = null;
    if (existing.length) {
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      for (const c of existing) {
        const x = Number(c.x) || 0;
        const y = Number(c.y) || 0;
        minX = Math.min(minX, x);
        minY = Math.min(minY, y);
        maxX = Math.max(maxX, x + 120);
        maxY = Math.max(maxY, y + 80);
      }
      moduleBounds = { minX, minY, maxX, maxY };
    }
    const origins = stampRowOrigins({
      count: need,
      moduleBounds,
      pitch: 140,
      grid: GRID,
    });
    let placed = 0;
    for (const o of origins) {
      const at = snapToGrid(o, GRID);
      placeComponent(binding, "C-SUBCIRCUIT", at, {
        label: mod.name,
        refCircuitId: mod.ref,
      });
      placed += 1;
    }
    if (placed > 0) {
      try {
        let next = floor;
        for (let i = 0; i < placed; i++) next = touchModuleUse(next, mod.id);
        patchFoundry(next);
      } catch {
        /* */
      }
    }
    const msg =
      placed <= 0
        ? t("status.stampNeedFold", localeId())
        : placed >= need
          ? t("status.stampDone", localeId())
              .replace("{n}", String(placed))
              .replace("{name}", mod.name)
          : t("status.stampPartial", localeId())
              .replace("{n}", String(placed))
              .replace("{need}", String(need))
              .replace("{name}", mod.name);
    setStatus(msg);
    // Factory handoff: after a completed stamp burst, arm Wire so ports reach Living Device lamps.
    if (placed > 0 && placed >= need) {
      try {
        setTool("wire");
        setArmedFoundryMod(null);
        // Keep sim warm so the first pin-to-pin path can light fabric immediately.
        if (!simRunning()) setSimRunning(true);
        queueMicrotask(() => {
          try {
            runSim();
          } catch {
            /* */
          }
        });
      } catch {
        /* */
      }
    }
    refresh();
    return origins;
  }

  function chainWidthModules() {
    if (!binding) {
      setStatus(t("status.stampNoBoard", localeId()));
      return [];
    }
    const modules = components()
      .filter((c) => String(c.typeId) === "C-SUBCIRCUIT")
      .map((c) => ({
        id: String(c.id),
        x: Number(c.x) || 0,
        y: Number(c.y) || 0,
      }))
      .sort((a, b) => a.x - b.x || a.y - b.y);
    if (modules.length < 2) {
      setStatus(t("status.chainNeedStamps", localeId()));
      return [];
    }
    const segs = stampChainSegments(modules);
    let links = 0;
    for (const pts of segs) {
      if (!pts || pts.length < 2) continue;
      addWire(binding, pts, { layerId: activeLayerId() });
      links += 1;
    }
    setStatus(
      links <= 0
        ? t("status.chainNeedStamps", localeId())
        : t("status.chainDone", localeId()).replace("{n}", String(links)),
    );
    // Factory loop: after carry chain, arm Wire so bit I/O can light Living Device lamps.
    if (links > 0) {
      try {
        setTool("wire");
        if (!simRunning()) setSimRunning(true);
        queueMicrotask(() => {
          try {
            runSim();
          } catch {
            /* */
          }
        });
      } catch {
        /* */
      }
    }
    refresh();
    return segs;
  }

  function distributeClockTree() {
    if (!binding) {
      setStatus(t("status.clockTreeEmpty", localeId()));
      return [];
    }
    const comps = components().map((c) => ({
      typeId: String(c.typeId),
      x: Number(c.x) || 0,
      y: Number(c.y) || 0,
    }));
    const segs = clockTreeSegments(comps as never);
    let links = 0;
    for (const pts of segs) {
      if (!pts || pts.length < 2) continue;
      addWire(binding, pts, { layerId: activeLayerId() });
      links += 1;
    }
    setStatus(
      links <= 0
        ? t("status.clockTreeEmpty", localeId())
        : t("status.clockTreeDone", localeId()).replace("{n}", String(links)),
    );
    // Sequential fabric: clock tree without an edge leaves Living Device dark — arm Edge step.
    if (links > 0) {
      try {
        setEdgeWave([]);
        if (!simRunning()) setSimRunning(true);
        setStatus(
          t("status.clockTreeDone", localeId()).replace("{n}", String(links))
            + " · "
            + t("status.seqEdgeOpen", localeId()).replace("{title}", t("status.clockTree", localeId())),
        );
        queueMicrotask(() => {
          document.querySelector<HTMLElement>("[data-seq-edge-step]")?.focus();
        });
      } catch {
        /* */
      }
    }
    refresh();
    return segs;
  }

  /** Live D/Q (and friends) for setup/hold edge pedagogy — not a fake Q bit. */
  function sampleSeqLabeledValues(): Record<string, string> {
    const values: Record<string, string> = {};
    const want = (lab: string) => {
      const u = lab.toUpperCase();
      return (
        u === "D" ||
        u === "Q" ||
        u === "CLK" ||
        /^D\d+$/.test(u) ||
        /^Q\d+$/.test(u)
      );
    };
    try {
      for (const row of probeRows()) {
        const name = String(row.name ?? "");
        if (!want(name)) continue;
        values[name.toUpperCase()] = String(row.val ?? "X");
      }
    } catch {
      /* */
    }
    if (!binding) return values;
    try {
      const pinMap = nodeByCompPin();
      const drives = inputDrives();
      for (const c of listComponents(binding)) {
        const lab = String((c as { label?: string }).label ?? "").toUpperCase();
        if (!lab || !want(lab)) continue;
        if (lab in values && values[lab] !== "X" && values[lab] !== "?") continue;
        if (c.typeId === "C-INPUT" || c.typeId === "C-BUTTON") {
          values[lab] = String(drives[c.id] ?? "0");
          continue;
        }
        const keys = Object.keys(pinMap).filter((k) => k.startsWith(`${c.id}.`));
        const prefer =
          keys.find((k) => /\.(q|d|y|a|out)$/i.test(k)) ?? keys[0] ?? null;
        if (prefer && lastEngine) {
          const node = pinMap[prefer];
          if (node) values[lab] = String(lastEngine.get(node) ?? "X");
        }
      }
    } catch {
      /* */
    }
    return values;
  }

  function stepClockEdge() {
    const before = clockPhase();
    const after = before === "0" ? "1" : "0";
    // Sample D (and prior Q) before the edge so setup detector sees late arrivals.
    if (!simRunning()) setSimRunning(true);
    try {
      runSim();
    } catch {
      /* */
    }
    const beforeVals = sampleSeqLabeledValues();
    setClockPhase(after);
    try {
      runSim();
    } catch {
      /* */
    }
    const afterVals = sampleSeqLabeledValues();
    const values: Record<string, string> = {
      ...beforeVals,
      ...afterVals,
      CLK: after,
    };
    // Prefer post-edge Q (capture) and pre-edge D (setup) when both exist.
    if (beforeVals.D != null) values.D = beforeVals.D;
    if (afterVals.Q != null) values.Q = afterVals.Q;
    const sample = {
      t: 0,
      edge: edgeKind(String(before), String(after)),
      values,
    };
    let nextWave = edgeWave();
    setEdgeWave((w) => {
      nextWave = pushEdgeWaveSample(w, {
        t: (w.at(-1)?.t ?? 0) + 1,
        edge: sample.edge,
        values,
      });
      return nextWave;
    });
    const edgeKey =
      before === "0" && after === "1"
        ? "status.edgeRise"
        : before === "1" && after === "0"
          ? "status.edgeFall"
          : "status.edgeHold";
    // MIT timing literacy: promote setup/hold coach into status (not only HUD chips).
    try {
      const coach = localizeTimingCoach(analyzeEdgeTiming(nextWave), localeId());
      if (coach && (coach.code === "setup" || coach.code === "hold" || coach.level === "blocked")) {
        setStatus((t(edgeKey, localeId())) + " \u00b7 " + (coach.blurb));
      } else {
        setStatus(t(edgeKey, localeId()));
      }
    } catch {
      setStatus(t(edgeKey, localeId()));
    }
  }

  const onFoundryFloor = createMemo(() => {
    const p = projectLive();
    return isFoundryFloorCircuit(props.circuitId, {
      circuits: p.circuits.map((c) => ({ id: String(c.id), name: c.name })),
      ...(p.metadata ? { metadata: { ...p.metadata } } : {}),
    });
  });
  void onFoundryFloor;

  function goFoundryFloorNav() {
    try {
      const ens = ensureFoundryFloorCircuit(props.project.id, {
        loadProject: (id) => {
          try {
            // Prefer live project when it matches the open id
            const live = projectLive();
            if (live?.id === id) return live as never;
          } catch {
            /* */
          }
          try {
            return loadProject(id) as never;
          } catch {
            return props.project as never;
          }
        },
        saveProject: (p) => {
          try {
            saveProject(p as never);
          } catch {
            /* */
          }
          try {
            setProjectLive(p as never);
          } catch {
            /* */
          }
        },
        addCircuitToProject: (projectId, name) => {
          const res = addCircuitToProject(projectId, name);
          if (res?.project) {
            try {
              setProjectLive(res.project);
            } catch {
              /* */
            }
          }
          return res as never;
        },
      });
      if (ens?.circuitId) {
        try {
          props.onSelectCircuit(ens.circuitId);
          setStatus(t("status.foundryFloorOpen", localeId()));
        } catch {
          /* optional host */
        }
      } else {
        setStatus(t("status.foundryFloorFail", localeId()));
      }
    } catch {
      setStatus(t("status.foundryFloorFail", localeId()));
    }
  }

  // foreshadow hierarchy on mission open
  createEffect(() => {
    const mid = activeMission()?.id;
    if (!mid) {
      setHierarchyBlock(null);
      return;
    }
    try {
      const cost = boardCostSnap();
      const board = {
        gates: cost.gates,
        modules: cost.modules,
        delay: cost.delay,
        area: cost.area,
      };
      const floor = foundryFloor();
      void foreshadowHierarchyWall(mid, board, floor);
      const gate = checkHierarchyWall(mid, board, floor);
      if (gate.ok === false) setHierarchyBlock(gate);
      else setHierarchyBlock(null);
    } catch {
      setHierarchyBlock(null);
    }
  });

function runPrimaryNext() {
    const a = primaryNext();
    if (!a) return;
    const verb = primaryNextVerb(a.id);
    if (verb === "open_quest" || verb === "focus_predict" || verb === "arm_build") {
      setMissionOpen(true);
      setInspectorTab("mission");
      setRightPanelOpen(true);
      setStatus(a.detail);
      return;
    }
    if (verb === "run_check") {
      try {
        runMissionCheckRef.current?.();
      } catch {
        setStatus(a.detail);
      }
      return;
    }
    if (verb === "advance") {
      try {
        goNextMission();
      } catch {
        /* */
      }
    }
  }


  function coachScrollSelector(tab: string): string {
    const map: Record<string, string> = {
      pipe: "[data-pipe-coach]",
      fsm: "[data-fsm-coach]",
      cache: "[data-cache-coach]",
      bits: "[data-bits-coach]",
      kmap: "[data-kmap-coach]",
      cmos: "[data-cmos-coach]",
      rv: "[data-rv-coach]",
      hs: "[data-hs-coach]",
      gray: "[data-gray-coach]",
      meta: "[data-meta-coach]",
      maj: "[data-maj-coach]",
      delay: "[data-delay-coach]",
      volt: "[data-volt-coach]",
      cla: "[data-cla-coach]",
      mutex: "[data-mutex-coach]",
      pri: "[data-pri-coach]",
      sr: "[data-sr-coach]",
      rom: "[data-rom-coach]",
      ring: "[data-ring-coach]",
      fp: "[data-fp-coach]",
      cpi: "[data-cpi-coach]",
      seq: "[data-seq-coach]",
      nand: "[data-nand-coach]",
      syn: "[data-pathsynth-coach]",
      add: "[data-add-coach]",
      alu: "[data-alu-coach]",
      mux: "[data-mux-coach]",
      dp: "[data-datapath-coach]",
      cnt: "[data-counter-coach]",
      mem: "[data-mem-coach]",
      hdl: "[data-hdl-coach]",
      isa: "[data-isa-coach]",
      run: "[data-corerun-coach]",
      edge: "[data-edge-coach]",
      su: "[data-edge-coach]",
      rip: "[data-add-coach]",
      shl: "[data-alu-coach]",
      rf: "[data-mem-coach]",
      npc: "[data-rv-coach]",
      micro: "[data-micro-coach]",
    };
    const hit = map[tab] ?? "";
    return [hit, `[data-lab-coach-tab="${tab}"]`, "[data-lab-coach-dock]"].filter(Boolean).join(", ");
  }

function openMissionById(id: string, opts?: { forceSeed?: boolean }) {
    clearAdvanceApi.open = openMissionById;
    const m = MISSIONS.find((x) => x.id === id);
    try {
      sessionStorage.removeItem(`cs:freePlay:${props.project.id}`);
    } catch {
      /* private */
    }
    if (!m) {
      setStatus(t("status.unknownMission", localeId()).replace("{id}", id));
      return;
    }
    try {
      const st = currentStage(completedMissions());
      if (st?.labPath?.includes(id)) {
        const hint = { stageId: st.id, stepId: id };
        setLabHint(hint);
        sessionStorage.setItem(
          `cs:labHint:${props.project.id}`,
          JSON.stringify({ ...hint, at: Date.now() }),
        );
      }
    } catch {
      /* ignore */
    }
    const camp = campaignForUnlocks();
    const unlocked = unlockedCapsuleIds(camp);
    if (!unlocked.has(id) && !completedMissions().includes(id)) {
      const why =
        capsuleLockedReason(id, camp.completed, !!camp.certificationComplete, localeId()) || coachToastCopy("Locked by curriculum stage", localeId());

      setStatus(why);
      setInspectorTab("mission");
      setRightPanelOpen(true);
      return;
    }
    setActiveMission(m);
    const isBlue = m.scaffold === "blueprint" || m.kind === "static_cert";
    setBlueprintMode(isBlue);
    if (isBlue) {
      setSimValues({});
      // Calm board: remove prior living seed so Blueprint desk is the focus
      if (binding && listComponents(binding).length > 0) {
        for (const c of listComponents(binding)) deleteComponent(binding, c.id as never);
        for (const w of listWires(binding)) deleteWire(binding, w.id as never);
        refresh();
      }
    }
    syncMissionUi(m);
    const onLabPath = (currentStage(completedMissions())?.labPath ?? []).includes(id);
    const forceSeed =
      !!(seedForMissionId(m.id, m.seed) || m.seed) &&
      m.scaffold !== "blueprint" &&
      m.kind !== "static_cert" &&
      opts?.forceSeed !== false;
    if (forceSeed) {
      queueMicrotask(() => seedMissionBoard(m, { force: true }));
    }
    setMissionCheck(null);
    setInspectorTab("mission");
    setRightPanelOpen(true);
    const title = missionCopy(m.id, localeId(), m).title || m.title;
    const seqLab = !isBlue && missionWantsSeqLabels(m);
    const widthLab =
      !isBlue &&
      !seqLab &&
      /alu-w|add-w|add2|sf\.alu-w|sf\.add-w|sf\.add2|width|ripple|stamp|chain|sf\.reg-w|regfile/i.test(
        `${m.id} ${m.title ?? ""}`,
      );
    const pipeLab = !isBlue && isPipeCoachMission(m.id);
    // Prefer exact MIT path instruments (avoid overlapping is* matchers stealing open status).
    const pathOpenKey =
      !isBlue && !seqLab && !pipeLab && !widthLab
        ? m.id === "sf.cache-hit" || m.id === "sf.cache-sense"
          ? "status.cacheOpen"
          : m.id === "sf.datapath1" || m.id === "sf.rv32i-build"
            ? "status.datapathOpen"
            : m.id === "sf.handshake"
              ? "status.handshakeOpen"
              : m.id === "sf.branch-pc"
                ? "status.branchPcOpen"
                : isFsmCoachMission(m.id)
                  ? "status.fsmOpen"
                  : isRvCoachMission(m.id)
                    ? "status.rvOpen"
                    : isCacheCoachMission(m.id) && /cache|mem-bit/i.test(m.id)
                      ? "status.cacheOpen"
                      : isDatapathCoachMission(m.id)
                        ? "status.datapathOpen"
                        : isHandshakeCoachMission(m.id) && /handshake|ready|valid/i.test(m.id)
                          ? "status.handshakeOpen"
                          : isBranchPcCoachMission(m.id) && /branch|next-pc/i.test(m.id)
                            ? "status.branchPcOpen"
                            : null
        : null;
    if (seqLab) {
      // MIT sequential: edge-step is the instrument — clear prior wave and arm sim.
      setEdgeWave([]);
      if (!simRunning()) setSimRunning(true);
      setStatus(t("status.seqEdgeOpen", localeId()).replace("{title}", title));
    } else if (pipeLab) {
      // MIT pipeline literacy: name hazard → price CPI → defend path (closed-tool desk stays honest).
      setStatus(t("status.pipeOpen", localeId()).replace("{title}", title));
    } else if (widthLab) {
      // MIT bit-slice factory: one sealed slice → stamp → chain, not redraw-by-hand.
      setStatus(t("status.widthOpen", localeId()).replace("{title}", title));
    } else if (pathOpenKey) {
      setStatus(t(pathOpenKey as never, localeId()).replace("{title}", title));
    } else {
      const prefTab = !isBlue ? preferredLabCoachTab(m.id) : null;
      if (prefTab) {
        // MIT instrument: every preferred coach tab gets a Living Device open cue.
        const tabLabel = t(`coach.tab.${prefTab}` as never, localeId());
        setStatus(
          t("status.coachTabOpen", localeId())
            .replace("{title}", title)
            .replace("{tab}", tabLabel || prefTab),
        );
      } else {
        setStatus(
          isBlue
            ? t("status.blueprintColon", localeId()).replace("{title}", title)
            : t("status.labBoardColon", localeId()).replace("{title}", title),
        );
      }
    }
    // First-hour / any living mission: Quest stays the teaching surface
    setInspectorTab("mission");
    setRightPanelOpen(true);
    if (isBlue) {
      queueMicrotask(() => {
        document.querySelector<HTMLTextAreaElement>("[data-blueprint-answer]")?.focus();
      });
    } else if (seqLab) {
      queueMicrotask(() => {
        document.querySelector<HTMLElement>("[data-seq-edge-step]")?.focus();
        document.querySelector<HTMLElement>("[data-timing-coach]")?.scrollIntoView({ block: "nearest" });
      });
    } else if (pipeLab) {
      queueMicrotask(() => {
        document.querySelector<HTMLElement>("[data-pipe-coach], [data-lab-coach-dock]")?.scrollIntoView({ block: "nearest" });
      });
    } else if (pathOpenKey) {
      queueMicrotask(() => {
        const sel =
          pathOpenKey === "status.cacheOpen"
            ? "[data-cache-coach], [data-lab-coach-dock]"
            : pathOpenKey === "status.fsmOpen"
              ? "[data-fsm-coach], [data-lab-coach-dock]"
              : pathOpenKey === "status.handshakeOpen"
                ? "[data-hs-coach], [data-lab-coach-dock]"
                : pathOpenKey === "status.rvOpen" || pathOpenKey === "status.datapathOpen" || pathOpenKey === "status.branchPcOpen"
                  ? "[data-rv-coach], [data-datapath-coach], [data-lab-coach-dock]"
                  : "[data-lab-coach-dock]";
        document.querySelector<HTMLElement>(sel)?.scrollIntoView({ block: "nearest" });
      });
    } else if (!isBlue && preferredLabCoachTab(m.id)) {
      const tab = preferredLabCoachTab(m.id)!;
      queueMicrotask(() => {
        document.querySelector<HTMLElement>(coachScrollSelector(tab))?.scrollIntoView({ block: "nearest" });
      });
    } else if (widthLab) {
      queueMicrotask(() => {
        document.querySelector<HTMLElement>("[data-width-wall-tip], [data-width-tip]")?.scrollIntoView({ block: "nearest" });
        document.querySelector<HTMLElement>("[data-stamp-width], [data-make-chip], [data-fold-module]")?.focus?.();
      });
    } else if (effectiveRequirePrediction()) {
      queueMicrotask(() => {
        document.querySelector<HTMLElement>("[data-pred-coach]")?.scrollIntoView({ block: "nearest" });
      });
    }
    setCheckEpoch((n) => n + 1);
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
    const cur = activeMission();
    if (!cur) return;
    setOnboard(markOnboardStep("next_mission"));
    const camp = campaignForUnlocks();
    const unlocked = unlockedCapsuleIds(camp);
    const completed = camp.completed;
    const nextId = nextMissionAfterClear({
      completed,
      currentId: cur.id,
      unlockedIds: unlocked,
      catalogIds: MISSIONS.map((m) => m.id),
      ...(camp.pathId != null ? { pathId: camp.pathId } : {})});
    let next = nextId ? MISSIONS.find((m) => m.id === nextId) : undefined;
    if (!next) {
      if (needsPathChoice(camp)) {
        setInspectorTab("mission");
        setRightPanelOpen(true);
        markCertFinishedForDelay();
        setStatus(t("status.certCompletePath", localeId()));
        setCheckEpoch((n) => n + 1);
        return;
      }
      // Peek at a locked later mission for a clear reason
      const idx = MISSIONS.findIndex((m) => m.id === cur.id);
      const lockedCand = MISSIONS.slice(Math.max(0, idx) + 1).find((m) => !unlocked.has(m.id));
      if (lockedCand) {
        const why =
          capsuleLockedReason(lockedCand.id, camp.completed, !!camp.certificationComplete, localeId()) ||
          coachToastCopy("Locked by curriculum stage", localeId());
        setStatus(why);
        setInspectorTab("mission");
        setRightPanelOpen(true);
        setCheckEpoch((n) => n + 1);
        return;
      }
      next = MISSIONS.find((m) => unlocked.has(m.id) && m.id !== cur.id) ?? cur;
      if (next.id === cur.id) {
        setStatus(t("status.noFurtherMissions", localeId()));
        return;
      }
    }
    if (stayOnClear()) {
      // Keep current board — only switch mission metadata (no auto seed wipe)
      setActiveMission(next);
      resetPredGate(!!next.requirePrediction);
      setActiveMissionId(next.id);
      patchSession({
        missionId: next.id,
        check: null,
        predictionLocked: !next.requirePrediction,
        blueprintMode: next.scaffold === "blueprint" || next.kind === "static_cert"});
      setMissionCheckGate(null);
      setBlueprintMode(next.scaffold === "blueprint" || next.kind === "static_cert" || next.kind === "design_review" || missionTrackOf(next) === "explain");
      setMissionCheck(null);
      setMissionOpen(true);
      setInspectorTab("mission");
      setRightPanelOpen(true);
      setSelectedIds([]);
      const prog = loadMissionProgress();
      prog.activeId = next.id;
      saveMissionProgress(prog);
      setStatus(t("status.nextMissionKept", localeId()).replace("{title}", missionCopy(next.id, localeId(), next).title || capsuleTitle(next.id, localeId()) || next.title));
      setCheckEpoch((n) => n + 1);
      return;
    }
    // Default: open with lab seed / blueprint desk handling
    openMissionById(next.id, { forceSeed: true });
    setMissionOpen(true);
    setSelectedIds([]);
    const prog = loadMissionProgress();
    prog.activeId = next.id;
    saveMissionProgress(prog);
  }

  function saveBlueprint() {
    if (!binding) return;
    const ids = selectedIds();
    if (ids.length === 0) {
      setStatus(t("status.selectStamp", localeId()));
      return;
    }
    const bp = createBlueprintFromSelection(
      t("status.stampName", localeId()).replace("{n}", String(blueprints().length + 1)),
      listComponents(binding),
      listWires(binding),
      ids,
    );
    if (!bp) return;
    setBlueprints(listBlueprints());
    setStatus(t("status.blueprintSaved", localeId()).replace("{name}", bp.name));
    track({ type: "blueprint_save", count: bp.components.length });
  }


  function maybeNudgeDemandAfterClear() {
    try {
      if (demandNudgeSeen()) return;
      if (demandLevel() > 1) return;
      setDemandNudgeSeen(true);
      // Soft raise one step so Living Device shows new empty sockets — invitation, not a timer.
      const next = raiseDemand(demandLevel());
      setDemandLevel(next.level as DemandLevel);
      setNextUnlockToast(
        `${t("living.clearDemandNudgeGoal", localeId())} · ${t("living.clearDemandNudgeBlurb", localeId())}`,
      );
      window.setTimeout(() => setNextUnlockToast(null), 5200);
    } catch {
      /* optional */
    }
  }

  async function foldModule() {
    if (!binding) return;
    const ids = selectedIds();
    if (ids.length === 0) {
      setStatus(t("status.selectPartsFold", localeId()));
      return;
    }
    // Don't fold an existing subcircuit alone without internals — still allowed.
    const name = t("status.moduleName", localeId()).replace(
      "{n}",
      String(projectLive().circuits.length),
    );
    const result = await foldSelectionToModule(
      props.project.id,
      name,
      listComponents(binding),
      listWires(binding),
      ids,
      props.circuitId,
    );
    if (!result) {
      setStatus(t("status.couldNotFold", localeId()));
      return;
    }
    setProjectLive(result.project);
    // Remove folded parts from parent sheet
    for (const id of result.selectedIds) {
      try {
        deleteComponent(binding, id as ComponentId);
      } catch {
        /* */
      }
    }
    const subId = placeComponent(
      binding,
      "C-SUBCIRCUIT",
      result.origin,
      { label: result.childName, refCircuitId: result.childCircuitId },
    ) as string;
    // refresh library cache for child ports BEFORE promote (pins need lib)
    try {
      const lib: Record<string, CircuitLibEntry> = { ...circuitLibrary() };
      lib[result.childCircuitId] = {
        components: result.childComponents,
        wires: result.childWires};
      for (const c of result.project.circuits) {
        if (c.id === result.childCircuitId) continue;
        const snap = await loadCircuitSnapshot(c.id);
        if (snap) lib[c.id] = snap;
      }
      setCircuitLibrary(lib);
    } catch {
      /* */
    }
    let promoted = 0;
    if (childHasIoPorts(result.childComponents)) {
      try {
        const r = promoteFoldPorts(binding, subId, result.origin, result.childComponents);
        promoted = r.portIds.length;
      } catch {
        /* */
      }
    }
    setSelectedIds([subId]);
    setTool("select");
    refresh();
    try {
      runSimSync();
    } catch {
      /* */
    }
    setStatus(
      promoted > 0
        ? t("status.makeChipSealedPorts", localeId())
            .replace("{name}", result.childName)
            .replace("{n}", String(promoted))
        : t("status.makeChipSealed", localeId()).replace("{name}", result.childName),
    );
    // Seal celebration — first-class Make Chip moment for the factory loop.
    try {
      const sealMsg = `${t("toast.makeChipGoal", localeId())} · ${t("toast.makeChipBlurb", localeId()).replace("{name}", result.childName)}`;
      setNextUnlockToast(sealMsg);
      window.setTimeout(() => setNextUnlockToast(null), 4800);
    } catch {
      /* toast rail optional */
    }

    track({ type: "group_create", count: result.componentCount });
    try {
      patchFoundry(
        registerFoldedModule(foundryFloor(), {
          name: result.childName,
          ref: result.childCircuitId,
          kind: "subcircuit",
          gates: result.componentCount,
          ...(activeMission()?.id ? { fromMissionId: activeMission()!.id } : {}),
        }),
      );
      // Factory loop: seal → immediately arm stamp so the next click places the chip.
      try {
        armFoundryModule(result.childCircuitId);
        setStatus(
          t("status.makeChipArmedStamp", localeId()).replace("{name}", result.childName),
        );
      } catch {
        /* arm is best-effort */
      }
    } catch {
      /* */
    }
  }


  function placeBlueprint(bp: Blueprint, at: { x: number; y: number }) {
    if (!binding) return;
    const origin = snapToGrid(at, GRID);
    const created: string[] = [];
    for (const c of bp.components) {
      const opts: { label?: string; variant?: string } = {};
      if (c.label) opts.label = c.label;
      if (c.variant) opts.variant = c.variant;
      const id = placeComponent(
        binding,
        c.typeId,
        { x: origin.x + c.x, y: origin.y + c.y },
        opts,
      ) as string;
      created.push(id);
    }
    for (const w of bp.wires) {
      const pts: { x: number; y: number }[] = [];
      for (let i = 0; i + 1 < w.points.length; i += 2) {
        pts.push({ x: origin.x + w.points[i]!, y: origin.y + w.points[i + 1]! });
      }
      if (pts.length >= 2) addWire(binding, pts);
    }
    setSelectedIds(created);
    setBlueprintStamp(null);
    setTool("select");
    setStatus(t("status.placeArmed", localeId()).replace("{name}", bp.name));
    refresh();
    queueMicrotask(() => runSim());
  }


  function onCanvasDblClick(e: MouseEvent) {
    if (!renderer || !binding) return;
    if (tool() !== "select" && tool() !== "pan") return;
    const screen = renderer.clientToScreen(e.clientX, e.clientY);
    const world = screenToWorld(renderer.getCamera(), screen);
    const hit = hitTest(world);
    if (hit) {
      // Focus selection + open props; gates open at CMOS depth
      setSelectedIds([hit]);
      setSelectedWireIds([]);
      setInspectorTab("props");
      setRightPanelOpen(true);
      const comp = listComponents(binding).find((c) => c.id === hit);
      if (comp?.typeId === "C-SUBCIRCUIT" && comp.refCircuitId) {
        const stack = pushModuleParent(props.project.id, props.circuitId);
        setModuleStack(stack);
        props.onSelectCircuit(comp.refCircuitId);
        setStatus(t("status.openModule", localeId()).replace("{name}", comp.label || "child"));
        return;
      }
      if (
        comp &&
        (comp.typeId === "C-NOT" ||
          comp.typeId === "C-NAND" ||
          comp.typeId === "C-NOR" ||
          comp.typeId === "C-AND" ||
          comp.typeId === "C-OR")
      ) {
        setImplLevel("cmos");
        markCmosForgeOpened();
        grantAchievement("cmos_opened");
        setStatus(t("status.openedCmos", localeId()));
      } else {
        setStatus(t("status.editProperties", localeId()));
      }
      refresh();
      return;
    }
    // Empty double-click → fit board (Figma: zoom to fit)
    fitCircuitToView();
    setStatus(t("status.fitToView", localeId()));
  }



  function orthogonalize(a: Point, b: Point): Point[] {
  // Obstacle-aware Manhattan: pick HV/VH/dogleg that crosses fewest parts
  if (a.x === b.x || a.y === b.y) return [a, b];

  const obstacles = components().map((c) => {
    const def = getComponentDef(c.typeId);
    const w = def?.width ?? 40;
    const h = def?.height ?? 28;
    const pad = 6;
    return { x0: c.x - pad, y0: c.y - pad, x1: c.x + w + pad, y1: c.y + h + pad };
  });

  const segHits = (p1: Point, p2: Point) => {
    let hits = 0;
    const minX = Math.min(p1.x, p2.x), maxX = Math.max(p1.x, p2.x);
    const minY = Math.min(p1.y, p2.y), maxY = Math.max(p1.y, p2.y);
    for (const o of obstacles) {
      const containsA = a.x >= o.x0 && a.x <= o.x1 && a.y >= o.y0 && a.y <= o.y1;
      const containsB = b.x >= o.x0 && b.x <= o.x1 && b.y >= o.y0 && b.y <= o.y1;
      if (containsA || containsB) continue;
      if (p1.y === p2.y) {
        if (p1.y > o.y0 && p1.y < o.y1 && maxX > o.x0 && minX < o.x1) hits++;
      } else if (p1.x === p2.x) {
        if (p1.x > o.x0 && p1.x < o.x1 && maxY > o.y0 && minY < o.y1) hits++;
      }
    }
    return hits;
  };

  const scorePath = (pts: Point[]) => {
    let s = 0;
    for (let i = 0; i + 1 < pts.length; i++) s += segHits(pts[i]!, pts[i + 1]!);
    s += (pts.length - 2) * 0.15;
    return s;
  };

  const hv: Point[] = [a, { x: b.x, y: a.y }, b];
  const vh: Point[] = [a, { x: a.x, y: b.y }, b];
  const midX = Math.round((a.x + b.x) / 2 / GRID) * GRID;
  const midY = Math.round((a.y + b.y) / 2 / GRID) * GRID;
  const dogH: Point[] = [a, { x: midX, y: a.y }, { x: midX, y: b.y }, b];
  const dogV: Point[] = [a, { x: a.x, y: midY }, { x: b.x, y: midY }, b];

  const candidates = [hv, vh, dogH, dogV];
  candidates.sort((p, q) => scorePath(p) - scorePath(q));
  return candidates[0]!;
}


  return (
    <ErrorBoundary
      fallback={(err, reset) => (
        <div class="grid h-full place-items-center p-6" data-studio-crash role="alert">
          <div class="max-w-md rounded-2xl border border-rose-500/40 bg-rose-500/10 p-5 shadow-xl">
            <div class="text-[10px] font-700 uppercase tracking-[0.08em] text-rose-200/90">{t("studio.crashTitle", localeId())}</div>
            <p class="mt-2 text-[13px] leading-relaxed text-rose-50/90">
              {t("studio.crashBody", localeId()).replace("{msg}", String(err instanceof Error ? err.message : err).slice(0, 180))}
            </p>
            <div class="mt-4 flex flex-wrap gap-2">
              <button type="button" class="cs-btn cs-btn--sm" data-studio-crash-retry onClick={() => reset()}>
                {t("studio.crashRetry", localeId())}
              </button>
            </div>
          </div>
        </div>
      )}
    >
      <h1 class="sr-only">{t("chrome.circuitStudio", localeId())}</h1>
    <div
      class="cs-studio h-full min-h-0"
      data-tool={tool()}
      data-blueprint={blueprintMode() || activeMission()?.scaffold === "blueprint" ? "true" : "false"}
      data-clean-mode={cleanMode() ? "true" : "false"}
      data-perf-mode={perfMode() ? "true" : "false"}
      data-ui-scale={uiScale()}
      data-deck-mode={deckMode() ? "true" : "false"}
      data-reduce-motion={forceReduceMotion() ? "true" : "false"}
      data-scaffold={missionAssist().id}
      aria-label={t("chrome.circuitStudio", localeId())}
      role="application"
      data-panning={drag()?.kind === "pan" ? "true" : "false"}
      data-stamp-mode={armedFoundryMod() ? "1" : "0"}
      data-wire-mode={tool() === "wire" ? "1" : "0"}
      data-component-count={String(components().length)}
      data-wire-count={String(binding ? listWires(binding).length : 0)}
      data-selection-count={String(selectedIds().length)}
      data-sim-running={simRunning() ? "1" : "0"}
      data-place-ready={placeGestureReady() ? "true" : "false"}
      data-document-revision={String(documentRevision())}
      data-persisted-revision={String(persistedRevision())}
      data-document-persisted={persistedRevision() >= documentRevision() ? "true" : "false"}
      onKeyDown={onKeyDown}
      onKeyUp={onKeyUp}
      onPointerDown={(e) => {
        // Keep Escape/pause and hotkeys working after canvas clicks (Deck + browser)
        const root = e.currentTarget as HTMLElement;
        if (document.activeElement !== root) {
          const t = e.target as HTMLElement | null;
          if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
          root.focus({ preventScroll: true });
        }
      }}
      tabindex={0}
    >
      <Show when={missionAssist().id !== "living" || missionAssist().probesOnly || !missionAssist().allowSim || timedSim()}>
        <div
          class="z-[55] border-b px-3 py-1.5 text-center text-[11px]"
          data-scaffold-banner={missionAssist().id}
          classList={{
            "border-violet-500/30 bg-violet-500/10 text-violet-100": missionAssist().id === "blueprint" || missionAssist().id === "timed",
            "border-amber-500/30 bg-amber-500/10 text-amber-50": missionAssist().id === "limited" || missionAssist().probesOnly,
            "border-sky-500/30 bg-sky-500/10 text-sky-50": missionAssist().id === "predict"}}
        >
          <span class="font-700">{t("status.scaffoldLabel", localeId())} · {assistLabelLocalized()}</span>
          <span class="mx-2 opacity-50">·</span>
          <span>
            {missionAssist().allowSim ? (missionAssist().liveValues ? coachToastCopy("Live values on", localeId()) : coachToastCopy("Probes only — full bus values hidden", localeId())) : coachToastCopy("Simulation frozen (static / closed-tool)", localeId())}
            {missionAssist().requirePrediction ? coachToastCopy(" · predict before run", localeId()) : ""}
            {missionAssist().whyEnabled ? "" : coachToastCopy(" · Why? disabled", localeId())}
          </span>
          <Show when={timedSim()}>
            <span class="ml-2 font-mono text-[10px] opacity-80">t={simTimePs()}ps</span>
          </Show>
        </div>
      </Show>

      <Show when={!online()}>
        <div
          class="z-[60] border-b border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-center text-[12px] text-amber-100"
          role="status"
          aria-label={t("banner.offlineAria", localeId())}
         data-offline-studio="true">
          {t("banner.offline", localeId())}
          <span class="mt-0.5 block text-[10px] opacity-90" data-offline-tip>
            {t("banner.offlineTip", localeId())}
          </span>
          <button
            type="button"
            class="cs-btn cs-btn--xs mt-1"
            data-offline-support-faq
            onClick={() => {
              setSettingsSupportOpen(true);
              setSettingsOpen(true);
              setStatus(t("status.openSupportFaq", localeId()));
              queueMicrotask(() => {
                try {
                  document
                    .querySelector<HTMLElement>("[data-settings-support]")
                    ?.scrollIntoView({ block: "nearest" });
                  document
                    .querySelector<HTMLElement>('[data-support-faq="crash"]')
                    ?.scrollIntoView({ block: "nearest" });
                } catch {
                  /* */
                }
              });
            }}
          >
            {t("banner.offlineSupport", localeId())}
          </button>
          <button
            type="button"
            class="cs-btn cs-btn--xs mt-1"
            data-offline-backup
            onClick={() => focusOfflineBackup()}
          >
            {t("cta.offlineBackup", localeId())}
          </button>
        </div>
      </Show>
      <Show when={role() === "viewer"}>
        <div
          class="z-[60] border-b border-sky-500/30 bg-sky-500/10 px-3 py-1.5 text-center text-[12px] text-sky-100"
          role="status"
          aria-label={t("banner.viewerAria", localeId())}
          data-viewer-banner
        >
          {t("banner.viewer", localeId())}
          <span class="mt-0.5 block text-[10px] opacity-90" data-viewer-tip>
            {t("banner.viewerTip", localeId())}
          </span>
          <button
            type="button"
            class="cs-btn cs-btn--xs mt-1"
            data-viewer-tip-support-faq
            onClick={() => {
              setSettingsSupportOpen(true);
              setSettingsOpen(true);
              setStatus(t("status.openSupportFaq", localeId()));
              queueMicrotask(() => {
                try {
                  document
                    .querySelector<HTMLElement>("[data-settings-support]")
                    ?.scrollIntoView({ block: "nearest" });
                  document
                    .querySelector<HTMLElement>('[data-support-faq="softlock"]')
                    ?.scrollIntoView({ block: "nearest" });
                } catch {
                  /* */
                }
              });
            }}
          >
            {t("banner.viewerSupport", localeId())}
          </button>
        </div>
      </Show>

            {/* Tools moved to floating bottom dock */}

{/* Assets / Layers */}
      <Show when={leftPanelOpen()}>
      <aside
        class="cs-panel cs-studio-left max-[900px]:hidden"
        aria-label={t("dock.assets", localeId())}
      >
        <div class="flex h-11 items-center gap-1 px-2 pt-1" role="tablist">
          {(
            [
              ["assets", "rail.shapes"],
              ["layers", "rail.layers"],
              ["versions", "rail.history"],
            ] as const
          ).map(([id, labelKey]) => (
            <button
              type="button"
              class="cs-tab"
              role="tab"
              aria-selected={leftPanel() === id}
              data-left-panel={id}
              onClick={() => setLeftPanel(id)}
            >
              {t(labelKey, localeId())}
            </button>
          ))}
        </div>

        <Show when={leftPanel() === "assets"}>
          <div class="flex min-h-0 flex-1 flex-col">
            <div class="px-2 py-2">
              <input
                class="cs-search"
                placeholder={t("palette.search", localeId())}
                aria-label={t("palette.search", localeId())}
                data-palette-search
                value={assetQuery()}
                onInput={(e) => {
                  setAssetQuery(e.currentTarget.value);
                  setPaletteFocus(0);
                }}
                onKeyDown={(e) => {
                  const items = flatPalette();
                  if (!items.length) return;
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    setPaletteFocus((i) => Math.min(items.length - 1, i + 1));
                  } else if (e.key === "ArrowUp") {
                    e.preventDefault();
                    setPaletteFocus((i) => Math.max(0, i - 1));
                  } else if (e.key === "Enter") {
                    e.preventDefault();
                    const item = items[paletteFocus()] ?? items[0];
                    if (!item) return;
                    setPlaceType(item.typeId);
                    setLastPlaceType(item.typeId);
                    setTool("place");
                    setCommentMode(false);
                    setStatus(t("status.place", localeId()).replace("{name}", componentCopy(item.typeId, localeId(), item).name || item.name));
                  }
                }}
              />
              <p class="mt-1.5 text-[10px] leading-snug text-muted-foreground" data-palette-tip>
                {t("palette.tip", localeId())}
              </p>
              <button
                type="button"
                class="cs-btn cs-btn--xs mt-1 w-full"
                data-palette-support-faq
                onClick={() => {
                  setSettingsSupportOpen(true);
                  setSettingsOpen(true);
                  setStatus(t("status.openSupportFaq", localeId()));
                  queueMicrotask(() => {
                    try {
                      document
                        .querySelector<HTMLElement>("[data-settings-support]")
                        ?.scrollIntoView({ block: "nearest" });
                      document
                        .querySelector<HTMLElement>('[data-support-faq="softlock"]')
                        ?.scrollIntoView({ block: "nearest" });
                    } catch {
                      /* */
                    }
                  });
                }}
              >
                {t("palette.supportFaq", localeId())}
              </button>
              <Show when={!assetQuery().trim()}>
                <p class="mt-1.5 px-0.5 text-[10px] leading-snug text-muted-foreground">
                  {t("palette.basics", localeId())} · / {t("palette.fullCatalog", localeId())}
                </p>
              </Show>
            </div>
            <div class={`cs-scroll min-h-0 flex-1 overflow-auto px-2 pb-3 ${iconOnlyAssets() ? "cs-assets-icons" : ""}`}>
              <Show
                when={(paletteGroups() ?? []).length > 0}
                fallback={
                  <div class="cs-insp-empty py-10">
                    <div class="cs-insp-empty-title">{t("empty.noShapes", localeId())}</div>
                    <p class="cs-insp-empty-body">{t("empty.noShapesBody", localeId())}</p>
                  </div>
                }
              >
                <div class="flex flex-col px-0.5 pb-2">
                  <For each={paletteGroups()}>
                    {(group) => {
                      const open = () => libCollapsed()[group.id] !== true;
                      return (
                      <div class="cs-lib-section">
                        <button
                          type="button"
                          class="cs-lib-head"
                          aria-expanded={open()}
                          onClick={() =>
                            setLibCollapsed((m) => ({ ...m, [group.id]: open() }))
                          }
                        >
                          <span>{group.label}</span>
                          <svg viewBox="0 0 24 24" class={`size-3.5 transition-transform ${open() ? "rotate-0" : "-rotate-90"}`} fill="none" stroke="currentColor" stroke-width="1.7">
                            <path d="m6 9 6 6 6-6" stroke-linecap="round" stroke-linejoin="round" />
                          </svg>
                        </button>
                        <Show when={open()}>
                          <ul class="cs-lib-grid">
                            <For each={group.items}>
                              {(item) => {
                                const flatIndex = () =>
                                  flatPalette().findIndex((x) => x.typeId === item.typeId);
                                return (
                                <li>
                                  <button
                                    type="button"
                                    title={componentCopy(item.typeId, localeId(), item).name}
                                    aria-label={componentCopy(item.typeId, localeId(), item).name}
                                    aria-pressed={placeType() === item.typeId && tool() === "place"}
                                    data-focused={paletteFocus() === flatIndex() ? "true" : undefined}
                                    data-place-id={item.typeId}
                                    data-recommended={recommendedPlaceType(activeMission(), components()) === item.typeId ? "true" : undefined}
                                    class="cs-asset data-[focused=true]:ring-1 data-[focused=true]:ring-primary/40 data-[recommended=true]:ring-2 data-[recommended=true]:ring-sky-400/70 data-[recommended=true]:bg-sky-500/10"
                                    onClick={() => {
                                      choosePlaceType(item.typeId);
                                      setCommentMode(false);
                                      setStatus(t("status.place", localeId()).replace("{name}", componentCopy(item.typeId, localeId(), item).name || item.name));
                                    }}
                                  >
                                    <SymbolIcon typeId={item.typeId} title={componentCopy(item.typeId, localeId(), item).name} />
                                    <span class="cs-asset-label w-full truncate text-[10px] font-medium tracking-tight text-muted-foreground">
                                      {componentCopy(item.typeId, localeId(), item).name}
                                    </span>
                                  </button>
                                </li>
                              );}}
                            </For>
                          </ul>
                        </Show>
                      </div>
                      );
                    }}
                  </For>
                </div>
              </Show>
            </div>
          </div>
        </Show>

        <Show when={leftPanel() === "layers"}>
          <div class="cs-scroll min-h-0 flex-1 overflow-auto p-2" data-layer-stack>
            <div class="mb-1 px-1 text-[10px] font-700 uppercase tracking-wide text-muted-foreground">
              {t("layers.title", localeId())}
            </div>
            <p class="mb-2 px-1 text-[11px] leading-snug text-muted-foreground" data-layer-help>
              {t("layers.help", localeId())}
            </p>
            <p class="mb-2 px-1 text-[10px] leading-snug text-muted-foreground" data-layers-tip>
              {t("layers.tip", localeId())}
            </p>
            <button
              type="button"
              class="cs-btn cs-btn--xs mb-2 w-full"
              data-layers-tip-support-faq
              onClick={() => {
                setSettingsSupportOpen(true);
                setSettingsOpen(true);
                setStatus(t("status.openSupportFaq", localeId()));
                queueMicrotask(() => {
                  try {
                    document
                      .querySelector<HTMLElement>("[data-settings-support]")
                      ?.scrollIntoView({ block: "nearest" });
                    document
                      .querySelector<HTMLElement>('[data-support-faq="hierarchy"]')
                      ?.scrollIntoView({ block: "nearest" });
                  } catch {
                    /* */
                  }
                });
              }}
            >
              {t("layers.tipSupport", localeId())}
            </button>
            <div class="mb-2 flex items-center gap-2 px-1">
              <button
                type="button"
                class="cs-btn cs-btn--ghost h-7 flex-1 text-[11px]"
                aria-pressed={ghostOtherLayers()}
                onClick={() => {
                  setGhostOtherLayers((v) => !v);
                  refresh();
                }}
              >
                {ghostOtherLayers() ? t("layers.ghost", localeId()) : t("layers.solo", localeId())}
              </button>
              <button
                type="button"
                class="cs-btn h-7 shrink-0 px-2 text-[11px]"
                onClick={() => {
                  if (!binding) return;
                  const n = circuitLayers().length;
                  const L = addLayer(
                    binding,
                    t("layers.floorName", localeId()).replace("{n}", String(n)),
                  );
                  selectLayer(L.id);
                }}
              >
                {t("layers.addFloor", localeId())}
              </button>
            </div>
            <ul class="flex flex-col gap-1">
              <For each={[...circuitLayers()].reverse()}>
                {(L) => {
                  const count = () =>
                    components().filter((c) => (c.layerId ?? "L0") === L.id).length;
                  return (
                    <li>
                      <div
                        class="flex items-center gap-1 rounded-xl border border-border/70 bg-black/20 p-1.5"
                        classList={{
                          "ring-1 ring-sky-400/40": activeLayerId() === L.id}}
                        data-layer-id={L.id}
                        data-layer-z={L.z ?? 0}
                      >
                        <button
                          type="button"
                          class="h-7 w-7 shrink-0 rounded-lg border border-border/80"
                          title={L.visible === false ? t("layers.showFloor", localeId()) : t("layers.hideFloor", localeId())}
                          style={{ "background": L.visible === false ? "transparent" : (L.color ?? "#38bdf8") }}
                          onClick={() => {
                            if (!binding) return;
                            const next = circuitLayers().map((x) =>
                              x.id === L.id ? { ...x, visible: x.visible === false } : x,
                            );
                            setLayers(binding, next);
                            syncLayersFromDoc();
                            refresh();
                          }}
                        />
                        <button
                          type="button"
                          class="min-w-0 flex-1 rounded-lg px-2 py-1 text-left"
                          onClick={() => selectLayer(L.id)}
                        >
                          <div class="truncate text-[12px] font-600 text-foreground">
                          {(() => {
                            const raw = String(L.name || L.id);
                            const m = raw.match(/^(?:Floor|Layer)\s*(\d+)$/i);
                            if (m) return t("layers.floorName", localeId()).replace("{n}", m[1]!);
                            if (raw === "Layer" || raw === "Floor") return t("layers.floorName", localeId()).replace("{n}", "0");
                            if (raw === "Logic") return t("layers.logic", localeId());
                            if (raw === "Control") return t("layers.control", localeId());
                            if (raw === "Power") return t("layers.power", localeId());
                            return raw;
                          })()}
                        </div>
                          <div class="font-mono text-[10px] text-muted-foreground">
                            {L.id} · z={L.z ?? 0} · {count()} parts
                          </div>
                        </button>
                        <Show when={activeLayerId() === L.id}>
                          <span class="pr-1 text-[10px] font-700 uppercase tracking-wide text-sky-300">{t("layers.active", localeId())}</span>
                        </Show>
                      </div>
                    </li>
                  );
                }}
              </For>
            </ul>
            <div class="mt-3 border-t border-border/60 px-1 pt-3">
              <div class="mb-1 text-[10px] font-700 uppercase tracking-wide text-muted-foreground">{t("layers.onFloor", localeId())}</div>
              <Show
                when={components().filter((c) => (c.layerId ?? "L0") === activeLayerId()).length > 0}
                fallback={<p class="py-4 text-center text-[12px] text-muted-foreground">{t("layers.emptyFloor", localeId())}</p>}
              >
                <ul class="flex flex-col gap-0.5">
                  <For each={components().filter((c) => (c.layerId ?? "L0") === activeLayerId())}>
                    {(c) => (
                      <li>
                        <button
                          type="button"
                          class="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[12px] text-muted-foreground transition-colors hover:bg-white/[0.04] hover:text-foreground"
                          onClick={() => {
                            setSelectedIds([c.id]);
                            setTool("select");
                            setInspectorTab("props");
                            setRightPanelOpen(true);
                          }}
                        >
                          <SymbolIcon typeId={c.typeId} class="!size-7 !rounded-lg" />
                          <span class="min-w-0 flex-1 truncate">{componentDisplayName(c)}</span>
                        </button>
                      </li>
                    )}
                  </For>
                </ul>
              </Show>
            </div>
            <p class="mt-3 px-1 text-[10px] leading-snug text-muted-foreground" data-layers-via-tip>
              {t("layers.viaTipBefore", localeId())}{" "}
              <span class="text-foreground">{t("layers.viaWord", localeId())}</span>{" "}
              {t("layers.viaTipMid", localeId())}{" "}
              <kbd class="rounded border border-border px-1">Alt</kbd>+
              <kbd class="rounded border border-border px-1">[</kbd>/
              <kbd class="rounded border border-border px-1">]</kbd>{" "}
              {t("layers.viaTipKeys", localeId())}
            </p>
            <button
              type="button"
              class="cs-btn cs-btn--xs mt-1 w-full"
              data-layers-via-tip-support-faq
              onClick={() => {
                setSettingsSupportOpen(true);
                setSettingsOpen(true);
                setStatus(t("status.openSupportFaq", localeId()));
                queueMicrotask(() => {
                  try {
                    document
                      .querySelector<HTMLElement>("[data-settings-support]")
                      ?.scrollIntoView({ block: "nearest" });
                    document
                      .querySelector<HTMLElement>('[data-support-faq="hierarchy"]')
                      ?.scrollIntoView({ block: "nearest" });
                  } catch {
                    /* */
                  }
                });
              }}
            >
              {t("layers.viaTipSupport", localeId())}
            </button>
            <div class="mt-4 border-t border-border/60 px-1 pt-3" data-pocket-compose>
              <div class="mb-1 text-[10px] font-700 uppercase tracking-wide text-muted-foreground" data-pocket-title>
                {t("status.pocketModulesTitle", localeId())}
              </div>
              <div
                class="mb-1 text-[9px] leading-snug text-muted-foreground"
                data-pocket-frontier
                data-pocket-owned={ownershipFrontierSnap().owned}
                data-pocket-borrowed={ownershipFrontierSnap().borrowed}
              >
                {t("status.pocketFrontier", localeId())
                  .replace("{owned}", String(ownershipFrontierSnap().owned))
                  .replace("{total}", String(ownershipFrontierSnap().total))
                  .replace("{borrowed}", String(ownershipFrontierSnap().borrowed))}
              </div>
              <button
                type="button"
                class="cs-btn cs-btn--xs mt-1 w-full"
                data-pocket-support-faq
                onClick={() => {
                  setSettingsSupportOpen(true);
                  setSettingsOpen(true);
                  setStatus(t("status.openSupportFaq", localeId()));
                  queueMicrotask(() => {
                    try {
                      document
                        .querySelector<HTMLElement>("[data-settings-support]")
                        ?.scrollIntoView({ block: "nearest" });
                      document
                        .querySelector<HTMLElement>('[data-support-faq="hierarchy"]')
                        ?.scrollIntoView({ block: "nearest" });
                    } catch {
                      /* */
                    }
                  });
                }}
              >
                {t("status.pocketSupport", localeId())}
              </button>
              <div class="flex flex-col gap-1">
                <For each={POCKET_MODULES}>
                  {(m) => (
                    <button
                      type="button"
                      class="flex w-full items-center justify-between rounded-lg border border-border/50 px-2 py-1.5 text-left text-[11px] hover:bg-muted/30"
                      onClick={() => placePocketModule(m.id)}
                      title={pocketModuleCopy(m.id, localeId(), m).blurb}
                    >
                      <span class="font-600">{pocketModuleCopy(m.id, localeId(), m).title}</span>
                      <span class="font-mono text-[9px] text-muted-foreground">
                        {moduleStateCopy(
                          ownershipState().modules[m.id] ?? "borrowed",
                          localeId(),
                          { title: ownershipState().modules[m.id] ?? "borrowed" },
                        ).title}
                      </span>
                    </button>
                  )}
                </For>
              </div>
              <button
                type="button"
                class="cs-btn cs-btn--sm mt-2 w-full"
                onClick={() => placeCpuFactory("rv32i-single")}
              >
                {t("cta.nestRv32i", localeId())}
              </button>
              <div class="mt-3 border-t border-border/50 pt-2" data-achievement-gallery>
                <div class="mb-1 text-[10px] font-700 uppercase tracking-wide text-muted-foreground">
                  {t("settings.achievements", localeId())} {achievements().unlocked.length}/{ACHIEVEMENTS.length}
                </div>
                <p class="mb-1 text-[9px] leading-snug text-muted-foreground" data-achievements-tip>
                  {t("settings.achievementsTip", localeId())}
                </p>
                <button
                  type="button"
                  class="cs-btn cs-btn--xs mb-1 w-full"
                  data-achievements-support-faq
                  onClick={() => {
                    setSettingsSupportOpen(true);
                    setSettingsOpen(true);
                    setStatus(t("status.openSupportFaq", localeId()));
                    queueMicrotask(() => {
                      try {
                        document
                          .querySelector<HTMLElement>("[data-settings-support]")
                          ?.scrollIntoView({ block: "nearest" });
                        document
                          .querySelector<HTMLElement>('[data-support-faq="achievements"]')
                          ?.scrollIntoView({ block: "nearest" });
                      } catch {
                        /* */
                      }
                    });
                  }}
                >
                  {t("settings.achievementsSupport", localeId())}
                </button>
                <ul class="flex max-h-36 flex-col gap-0.5 overflow-auto">
                  <For each={ACHIEVEMENTS}>
                    {(a) => (
                      <li
                        class="flex items-center gap-1.5 rounded px-1 py-0.5 text-[10px]"
                        classList={{
                          "text-foreground": achievements().unlocked.includes(a.id),
                          "text-muted-foreground/50": !achievements().unlocked.includes(a.id)}}
                      >
                        <span class="w-4 text-center">{a.icon}</span>
                        <span class="min-w-0 flex-1 truncate font-600">{achievementCopy(a.id, localeId(), a).title}</span>
                        <Show when={achievements().unlocked.includes(a.id)}>
                          <span class="text-[9px] text-emerald-400/90">✓</span>
                        </Show>
                      </li>
                    )}
                  </For>
                </ul>
              </div>
            </div>
          </div>
        </Show>
        <Show when={leftPanel() === "versions"}>
          <div class="flex min-h-0 flex-1 flex-col" data-history-panel>
            <div class="space-y-2 border-b border-border p-3">
              <div class="text-[10px] font-700 uppercase tracking-wide text-muted-foreground">
                {t("history.title", localeId())}
              </div>
              <p class="text-[11px] leading-snug text-muted-foreground" data-history-help>
                {t("history.help", localeId())}
              </p>
              <p class="mb-2 text-[10px] leading-snug text-muted-foreground" data-history-tip>
                {t("settings.historyTip", localeId())}
              </p>
              <button
                type="button"
                class="cs-btn cs-btn--xs w-full"
                data-history-support-faq
                onClick={() => {
                  setSettingsSupportOpen(true);
                  setSettingsOpen(true);
                  setStatus(t("status.openSupportFaq", localeId()));
                  queueMicrotask(() => {
                    try {
                      document
                        .querySelector<HTMLElement>("[data-settings-support]")
                        ?.scrollIntoView({ block: "nearest" });
                      document
                        .querySelector<HTMLElement>('[data-support-faq="progress"]')
                        ?.scrollIntoView({ block: "nearest" });
                    } catch {
                      /* */
                    }
                  });
                }}
              >
                {t("history.supportFaq", localeId())}
              </button>
              <div class="flex gap-1.5">
                <input
                  class="h-8 min-w-0 flex-1 rounded-lg border border-border bg-black/20 px-2.5 text-[12px] outline-none placeholder:text-muted-foreground focus-visible:border-white/15"
                  placeholder={t("versions.namePlaceholder", localeId())}
                  value={versionName()}
                  onInput={(e) => setVersionName(e.currentTarget.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") saveNamedVersion();
                  }}
                />
                <Button size="sm" class="h-8 shrink-0" onClick={() => saveNamedVersion()}>
                  {t("common.save", localeId())}
                </Button>
              </div>
            </div>
            <Show when={versionDiff()}>
              {(d) => (
                <div class="border-b border-violet-500/25 bg-violet-500/5 px-3 py-2 text-[12px]">
                  <div class="text-[11px] font-medium uppercase tracking-wide text-violet-200/90">
                    {t("chrome.overlayDiff", localeId())}
                  </div>
                  <div class="mt-0.5 font-medium tracking-tight">{d().summary}</div>
                  <div class="mt-1 max-h-28 space-y-0.5 overflow-auto font-mono text-[10px] text-muted-foreground">
                    <For each={d().added.slice(0, 8)}>
                      {(c) => <div class="text-emerald-400/90">+ {componentCopy(c.typeId, localeId(), { name: c.typeId.replace(/^C-/, "") }).name || c.typeId.replace(/^C-/, "")}{c.label ? ` ${c.label}` : ""}</div>}
                    </For>
                    <For each={d().removed.slice(0, 8)}>
                      {(c) => <div class="text-rose-400/90">− {componentCopy(c.typeId, localeId(), { name: c.typeId.replace(/^C-/, "") }).name || c.typeId.replace(/^C-/, "")}{c.label ? ` ${c.label}` : ""}</div>}
                    </For>
                    <For each={d().moved.slice(0, 8)}>
                      {(c) => (
                        <div>
                          ↔ {componentCopy(c.typeId, localeId(), { name: c.typeId.replace(/^C-/, "") }).name || c.typeId.replace(/^C-/, "")}{" "}
                          ({c.from.x},{c.from.y})→({c.to.x},{c.to.y})
                        </div>
                      )}
                    </For>
                  </div>
                  <Button
                    variant="ghost"
                    size="xs"
                    class="mt-1"
                    onClick={() => {
                      setVersionDiff(null);
                      setCompareVersionId(null);
                    }}
                  >
                    {t("chrome.clearDiff", localeId())}
                  </Button>
                </div>
              )}
            </Show>
            <div class="cs-scroll min-h-0 flex-1 overflow-auto p-2">
              <Show
                when={(versions() ?? []).length > 0}
                fallback={
                  <p class="px-1 py-8 text-center text-[12px] text-muted-foreground">{t("history.empty", localeId())}</p>
                }
              >
                <ul class="flex flex-col gap-1">
                  <For each={versions()}>
                    {(ver) => (
                      <li
                        class="rounded-lg border border-border/80 bg-black/15 px-2.5 py-2 data-[active=true]:border-violet-400/40"
                        data-active={compareVersionId() === ver.id ? "true" : undefined}
                      >
                        <div class="flex items-start justify-between gap-2">
                          <div class="min-w-0">
                            <div class="flex items-center gap-1.5">
                              <div class="truncate text-[12px] font-medium tracking-tight">{ver.name}</div>
                              <span class="shrink-0 rounded bg-white/[0.06] px-1 py-px text-[9px] uppercase tracking-wide text-muted-foreground">
                                {t("versions.kindNamed", localeId())}
                              </span>
                            </div>
                            <div class="text-[10px] text-muted-foreground">
                              {new Date(ver.createdAt).toLocaleString()} ·{" "}
                              {t("versions.partsWires", localeId())
                                .replace("{parts}", String(ver.summary.components))
                                .replace("{wires}", String(ver.summary.wires))}
                            </div>
                          </div>
                          <div class="flex shrink-0 flex-col gap-1">
                            <Button
                              variant="ghost"
                              size="xs"
                              onClick={() => compareNamedVersion(ver)}
                            >
                              {t("rail.compare", localeId())}
                            </Button>
                            <Button
                              variant="soft"
                              size="xs"
                              onClick={() => restoreNamedVersion(ver)}
                            >
                              {t("rail.restore", localeId())}
                            </Button>
                          </div>
                        </div>
                      </li>
                    )}
                  </For>
                </ul>
              </Show>
            </div>
          </div>
        </Show>
      </aside>
      </Show>

      <div class="cs-studio-top pointer-events-none max-[700px]:left-3 max-[700px]:right-3 max-[700px]:translate-x-0 max-[700px]:max-w-none">

        <div class="pointer-events-auto min-w-0 flex-1">
<header class="cs-float flex h-11 w-full min-w-0 items-center gap-1 px-1.5">
          <A
            href="/"
            class="grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            aria-label={t("chrome.home", localeId())}
            title={t("chrome.home", localeId())}
          >
            <svg viewBox="0 0 24 24" class="size-4" fill="none" stroke="currentColor" stroke-width="1.7">
              <rect x="4" y="4" width="16" height="16" rx="4" />
              <path d="M9 15V9h2.2a2 2 0 0 1 0 4H9" stroke-linejoin="round" />
            </svg>
          </A>

          <div class="flex min-w-0 shrink items-center gap-1">
            <select
              class="h-8 min-w-0 max-w-[11rem] truncate rounded-lg border-0 bg-transparent px-2 text-[13px] font-semibold tracking-tight outline-none hover:bg-accent"
              value={props.circuitId}
              onChange={(e) => {
                const id = e.currentTarget.value;
                const root = projectLive().circuits[0]?.id;
                setModuleStack(navigateModuleStack(props.project.id, id, root));
                props.onSelectCircuit(id);
              }}
              title={t("chrome.switchCircuit", localeId())}
              aria-label={t("chrome.switchCircuit", localeId())}
              data-circuit-switch
            >
              <For each={projectLive().circuits}>{(c) => <option value={c.id}>{c.name}</option>}</For>
            </select>
            <Show when={moduleStack().length > 0}>
              <div
                class="ml-1 flex max-w-[14rem] items-center gap-0.5 overflow-hidden text-[11px] text-muted-foreground"
                data-module-breadcrumb
                title={t("module.path", localeId())}
              >
                <span class="sr-only" data-module-tip>
                  {t("module.tip", localeId())}
                </span>
                <button
                  type="button"
                  class="cs-btn cs-btn--ghost cs-btn--xs shrink-0 px-1.5"
                  data-module-tip-support-faq
                  title={t("module.tipSupport", localeId())}
                  aria-label={t("module.tipSupport", localeId())}
                  onClick={() => {
                    setSettingsSupportOpen(true);
                    setSettingsOpen(true);
                    setStatus(t("status.openSupportFaq", localeId()));
                    queueMicrotask(() => {
                      try {
                        document
                          .querySelector<HTMLElement>("[data-settings-support]")
                          ?.scrollIntoView({ block: "nearest" });
                        document
                          .querySelector<HTMLElement>('[data-support-faq="hierarchy"]')
                          ?.scrollIntoView({ block: "nearest" });
                      } catch {
                        /* */
                      }
                    });
                  }}
                >
                  ?
                </button>
                <button
                  type="button"
                  class="cs-btn cs-btn--ghost cs-btn--sm shrink-0 px-1.5"
                  data-module-up
                  aria-label={t("module.up", localeId())}
                  title={t("module.tip", localeId())}
                  onClick={() => leaveParentModule()}
                >
                  ← {t("module.up", localeId())}
                </button>
                <For each={moduleStack()}>
                  {(id) => (
                    <button
                      type="button"
                      class="truncate rounded px-1 hover:bg-accent hover:text-foreground"
                      data-module-crumb={id}
                      onClick={() => {
                        const root = projectLive().circuits[0]?.id;
                        setModuleStack(navigateModuleStack(props.project.id, id, root));
                        props.onSelectCircuit(id);
                        const name =
                          projectLive().circuits.find((c) => c.id === id)?.name ?? id;
                        setStatus(
                          t("status.crumbChip", localeId()).replace("{name}", name),
                        );
                      }}
                    >
                      {projectLive().circuits.find((c) => c.id === id)?.name ?? "···"}
                      <span class="opacity-40"> /</span>
                    </button>
                  )}
                </For>
                <span class="truncate font-600 text-foreground/90">
                  {projectLive().circuits.find((c) => c.id === props.circuitId)?.name ?? props.circuitName}
                </span>
              </div>
            </Show>
            <button
              type="button"
              class="cs-rail-btn size-7"
              data-new-circuit
              title={t("chrome.newCircuit", localeId())}
              aria-label={t("chrome.newCircuit", localeId())}
              onClick={() => {
                const n = projectLive().circuits.length + 1;
                const res = addCircuitToProject(props.project.id, t("status.circuitName", localeId()).replace("{n}", String(n)));
                if (!res) return;
                setProjectLive(res.project);
                props.onSelectCircuit(res.circuitId);
                setStatus(t("status.created", localeId()).replace("{name}", res.project.circuits.find((c) => c.id === res.circuitId)?.name ?? ""));
                void refreshCircuitLibrary();
              }}
            >
              <svg viewBox="0 0 24 24" class="size-3.5" fill="none" stroke="currentColor" stroke-width="1.7">
                <path d="M12 5v14M5 12h14" stroke-linecap="round" />
              </svg>
            </button>
          </div>

          <div class="mx-1 hidden h-5 w-px bg-border sm:block" />

          <div class="hidden items-center gap-0.5 sm:flex">
            <button type="button" class="cs-rail-btn size-8" data-undo title={`${t("chrome.undo", localeId())} (⌘Z)`} aria-label={t("chrome.undo", localeId())} disabled={!canUndo()} onClick={() => { undo?.undo(); refresh(); }}>
              <svg viewBox="0 0 24 24" class="size-4" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M9 14 4 9l5-5" stroke-linejoin="round"/><path d="M4 9h10a6 6 0 0 1 0 12h-2" stroke-linecap="round"/></svg>
            </button>
            <button type="button" class="cs-rail-btn size-8" data-redo title={`${t("chrome.redo", localeId())} (⌘⇧Z)`} aria-label={t("chrome.redo", localeId())} disabled={!canRedo()} onClick={() => { undo?.redo(); refresh(); }}>
              <svg viewBox="0 0 24 24" class="size-4" fill="none" stroke="currentColor" stroke-width="1.7"><path d="m15 14 5-5-5-5" stroke-linejoin="round"/><path d="M20 9H10a6 6 0 0 0 0 12h2" stroke-linecap="round"/></svg>
            </button>
          </div>

          <div class="flex-1" />

          <span class="mr-1 hidden max-w-[14rem] truncate text-[11px] text-muted-foreground md:inline" role="status" aria-live="polite">{status()}</span>

                    <button
            type="button"
            class="cs-rail-btn size-8 shrink-0"
            title={muteSimSound() ? t("settings.unmuteChime", localeId()) : t("settings.muteChime", localeId())}
            aria-label={muteSimSound() ? t("settings.unmuteSounds", localeId()) : t("settings.muteSounds", localeId())}
            aria-pressed={muteSimSound()}
            data-mute
            data-mute-on={muteSimSound() ? "1" : "0"}
            onClick={() => {
              const v = !muteSimSound();
              setMuteSimSound(v);
              try {
                localStorage.setItem("circuit-studio.mute", v ? "1" : "0");
              } catch {
                /* */
              }
              setStatus(v ? t("status.soundMuted", localeId()) : t("status.soundOn", localeId()));
            }}
          >
            <svg viewBox="0 0 24 24" class="size-3.5" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
              <path d="M4 10v4h3l4 3V7L7 10H4z" stroke-linejoin="round" />
              <Show when={muteSimSound()} fallback={<path d="M15 9c1.2 1 1.8 2.2 1.8 3s-.6 2-1.8 3" stroke-linecap="round" />}>
                <path d="M16 9l4 6M20 9l-4 6" stroke-linecap="round" />
              </Show>
            </svg>
          </button>
          <button
            type="button"
            class="cs-rail-btn size-8 shrink-0"
            title={`${t("chrome.pause", localeId())} (Esc)`}
            aria-label={t("chrome.pauseStudio", localeId())}
            data-studio-pause
            onClick={() => setPausedStudio(true)}
          >
            <svg viewBox="0 0 24 24" class="size-3.5" fill="currentColor" aria-hidden="true">
              <rect x="6" y="5" width="4" height="14" rx="1" />
              <rect x="14" y="5" width="4" height="14" rx="1" />
            </svg>
          </button>
          <ThemeToggle compact />

          <div class="relative">
            <button
              type="button"
              class="cs-rail-btn size-8"
              data-more-menu
              title={t("menu.more", localeId())}
              aria-label={t("menu.more", localeId())}
              aria-expanded={moreOpen()}
              onClick={() => setMoreOpen(!moreOpen())}
            >
              <svg viewBox="0 0 24 24" class="size-4" fill="currentColor">
                <circle cx="6" cy="12" r="1.4" />
                <circle cx="12" cy="12" r="1.4" />
                <circle cx="18" cy="12" r="1.4" />
              </svg>
            </button>
            <Show when={moreOpen()}>
              <div class="cs-float absolute right-0 top-[calc(100%+6px)] z-40 min-w-[12.5rem] p-1" role="menu">
                <button type="button" role="menuitem" class="flex w-full rounded-lg px-2.5 py-1.5 text-left text-[12px] hover:bg-accent" onClick={() => { runSim(); setMoreOpen(false); }}>{t("menu.runSim", localeId())}</button>
                <button type="button" role="menuitem" class="flex w-full rounded-lg px-2.5 py-1.5 text-left text-[12px] hover:bg-accent" onClick={() => { setMissionOpen(true); setMoreOpen(false); }}>{t("menu.mission", localeId())}</button>
                <button type="button" role="menuitem" class="flex w-full rounded-lg px-2.5 py-1.5 text-left text-[12px] hover:bg-accent" onClick={() => { setInspectorTab("debug"); setRightPanelOpen(true); setMoreOpen(false); window.dispatchEvent(new CustomEvent("cs:open-debug")); }}>{t("menu.debugger", localeId())}</button>
                <button type="button" role="menuitem" class="flex w-full rounded-lg px-2.5 py-1.5 text-left text-[12px] hover:bg-accent" onClick={() => { exportVhdl(); setMoreOpen(false); }}>{t("menu.exportVhdl", localeId())}</button>
                <button type="button" role="menuitem" class="flex w-full rounded-lg px-2.5 py-1.5 text-left text-[12px] hover:bg-accent" onClick={() => { exportVerilog(); setMoreOpen(false); }}>{t("menu.copyVerilog", localeId())}</button>
                <button type="button" role="menuitem" class="flex w-full rounded-lg px-2.5 py-1.5 text-left text-[12px] hover:bg-accent" onClick={() => { exportBlif(); setMoreOpen(false); }}>{t("menu.copyBlif", localeId())}</button>
                <Show when={missionAssist().aiEnabled}>
                <button type="button" role="menuitem" class="flex w-full rounded-lg px-2.5 py-1.5 text-left text-[12px] hover:bg-accent" data-menu-ai-assist onClick={() => { runAgentBuilder(); setMoreOpen(false); }}>{t("menu.aiAssist", localeId())}</button>
                </Show>
                <button type="button" role="menuitem" class="flex w-full rounded-lg px-2.5 py-1.5 text-left text-[12px] hover:bg-accent" onClick={() => { saveBlueprint(); setMoreOpen(false); }}>{t("menu.saveBlueprint", localeId())}</button>
                <button type="button" role="menuitem" class="flex w-full rounded-lg px-2.5 py-1.5 text-left text-[12px] hover:bg-accent" data-fold-module data-make-chip onClick={() => { void foldModule(); setMoreOpen(false); }}>{t("menu.foldModule", localeId())}</button>
                <button type="button" role="menuitem" class="flex w-full rounded-lg px-2.5 py-1.5 text-left text-[12px] hover:bg-accent" onClick={() => { setLeftPanel("layers"); setMoreOpen(false); setStatus(t("menu.achievementsStatus", localeId())); }}>{t("menu.achievements", localeId())}</button>
                <button type="button" role="menuitem" class="flex w-full rounded-lg px-2.5 py-1.5 text-left text-[12px] hover:bg-accent" onClick={() => { setSettingsOpen(true); setMoreOpen(false); }}>{t("menu.settings", localeId())}</button>
                <button
                  type="button"
                  role="menuitem"
                  class="flex w-full rounded-lg px-2.5 py-1.5 text-left text-[12px] hover:bg-accent"
                  data-menu-support-faq
                  onClick={() => {
                    setSettingsSupportOpen(true);
                    setSettingsOpen(true);
                    setMoreOpen(false);
                    setStatus(t("status.openSupportFaq", localeId()));
                    queueMicrotask(() => {
                      try {
                        document
                          .querySelector<HTMLElement>("[data-settings-support]")
                          ?.scrollIntoView({ block: "nearest" });
                        document
                          .querySelector<HTMLElement>('[data-support-faq="softlock"]')
                          ?.scrollIntoView({ block: "nearest" });
                      } catch {
                        /* */
                      }
                    });
                  }}
                >
                  {t("menu.supportFaq", localeId())}
                </button>
                <button type="button" role="menuitem" class="flex w-full rounded-lg px-2.5 py-1.5 text-left text-[12px] text-rose-200/90 hover:bg-accent" onClick={() => { setSettingsSupportOpen(true); setSettingsOpen(true); setMoreOpen(false); setStatus(t("status.openSupportBeforeReset", localeId())); }} data-menu-reset-via-support>{t("menu.resetProgress", localeId())}</button>
                <button type="button" role="menuitem" class="flex w-full rounded-lg px-2.5 py-1.5 text-left text-[12px] hover:bg-accent" onClick={() => { saveVersion(); setMoreOpen(false); }}>{t("menu.checkpoint", localeId())}</button>
              </div>
            </Show>

      <Show when={settingsOpen()}>
        <div
          class="fixed inset-0 z-[70] grid place-items-center bg-black/70 p-4"
          data-settings-panel
          role="dialog"
          aria-modal="true"
          aria-label={t("settings.aria", localeId())}
          onClick={(e) => {
            if (e.target === e.currentTarget) setSettingsOpen(false);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") setSettingsOpen(false);
          }}
        >
          <div class="max-h-[85vh] w-full max-w-md overflow-auto rounded-2xl border border-border/80 bg-card p-4 shadow-2xl" role="document">
            <div class="flex items-start justify-between gap-2">
              <div>
                <div class="text-[10px] font-700 uppercase tracking-wide text-muted-foreground">{t("settings.studio", localeId())}</div>
                <h2 class="text-lg font-650 tracking-tight">{t("settings.title", localeId())}</h2>
                <div class="mt-0.5 font-mono text-[10px] text-muted-foreground" data-app-version>
                  Signal Foundry v0.1.0
                  {desktopInfo()
                    ? ` · ${desktopInfo()!.name ?? "desktop"} ${desktopInfo()!.version ?? ""} (${desktopInfo()!.platform ?? ""})`
                    : t("settings.web", localeId())}
                </div>
              </div>
              <button type="button" class="cs-btn cs-btn--sm" onClick={() => setSettingsOpen(false)} aria-label={t("settings.closeAria", localeId())}>{t("settings.close", localeId())}</button>
            </div>
            <div class="mt-3 rounded-xl border border-border/60 bg-black/20 p-3" data-keymap-card>
              <div class="text-[10px] font-700 uppercase tracking-wide text-muted-foreground">{t("settings.keyboard", localeId())}</div>
              <ul class="mt-2 space-y-1 font-mono text-[11px] text-foreground/90">
                <li><span class="text-muted-foreground">V</span> {t("settings.keymap.move", localeId())} · <span class="text-muted-foreground">W</span> {t("settings.keymap.wire", localeId())} · <span class="text-muted-foreground">Q</span> {t("settings.keymap.placeLast", localeId())}</li>
                <li><span class="text-muted-foreground">/</span> or <span class="text-muted-foreground">P</span> {t("settings.keymap.palette", localeId())}</li>
                <li><span class="text-muted-foreground">R</span> {t("settings.keymap.run", localeId())} · <span class="text-muted-foreground">F8</span> {t("settings.keymap.freeze", localeId())}</li>
                <li><span class="text-muted-foreground">⌘Z</span> {t("settings.keymap.undo", localeId())} · <span class="text-muted-foreground">⇧⌘Z</span> {t("settings.keymap.redo", localeId())} · <span class="text-muted-foreground">⌘Enter</span> {t("settings.keymap.test", localeId())}</li>
                <li><span class="text-muted-foreground">Space</span> {t("settings.keymap.pan", localeId())} · <span class="text-muted-foreground">Esc</span> {t("settings.keymap.cancel", localeId())} · <span class="text-muted-foreground">?</span> {t("settings.keymap.thisHelp", localeId())}</li>
                <li class="text-muted-foreground">{t("settings.keymap.controller", localeId())}</li>
              </ul>
            </div>
            <div class="mt-3 rounded-xl border border-border/60 bg-black/20 p-3" data-studio-playtime>
              <div class="text-[10px] font-700 uppercase tracking-wide text-muted-foreground">{t("settings.playtime", localeId())}</div>
              <div class="mt-1 text-[12px] text-foreground/90" data-playtime-value>{formatPlaytime(playMs())}</div>
              <p class="mt-1 text-[10px] text-muted-foreground">{t("settings.playtimeHint", localeId())}</p>
            </div>
            
            
            <details
              class="mt-3 rounded-xl border border-border/60 bg-black/20 p-3"
              data-settings-support
              open={settingsSupportOpen() ? true : undefined}
              onToggle={(e) => {
                const el = e.currentTarget as HTMLDetailsElement;
                setSettingsSupportOpen(el.open);
              }}
            >
              <summary class="cursor-pointer list-none">
                <div class="text-[10px] font-700 uppercase tracking-wide text-muted-foreground">{t("settings.support", localeId())}</div>
                <p class="mt-1 text-[11px] leading-snug text-muted-foreground">{t("settings.supportBlurb", localeId())}</p>
                <p class="mt-1 text-[10px] font-600 text-sky-200/90" data-settings-support-open-hint>
                  {t("settings.supportOpen", localeId())}
                </p>
              </summary>
              <ul class="mt-2 space-y-2" data-settings-support-list>
                <For each={supportFaqItems(localeId())}>
                  {(item) => (
                    <li class="rounded-lg border border-border/50 bg-background/40 px-2.5 py-2" data-support-faq={item.id}>
                      <div class="text-[11px] font-650 leading-snug" data-support-q>
                        {item.q}
                      </div>
                      <div class="mt-0.5 text-[10px] leading-snug text-muted-foreground" data-support-a>
                        {item.a}
                      </div>
                      <Show when={item.id === "mit"}>
                        <details class="mt-2 rounded-md border border-sky-500/25 bg-sky-950/20 px-2 py-1.5" data-settings-support-gate2-catalog>
                          <summary class="cursor-pointer list-none text-[10px] font-650 text-sky-200/95" data-settings-support-gate2-open>
                            {t("support.gate2CatalogOpen", localeId())}
                          </summary>
                          <p class="mt-1 text-[10px] leading-snug text-muted-foreground" data-settings-support-gate2-blurb>
                            {t("support.gate2CatalogBlurb", localeId())}
                          </p>
                          <p class="mt-1.5 text-[10px] leading-snug text-sky-100/85 whitespace-pre-wrap" data-settings-support-gate2-body>
                            {gate2TransferCatalog(localeId())}
                          </p>
                        </details>
                      </Show>
                    </li>
                  )}
                </For>
              </ul>
            </details>

            <div class="mt-3 rounded-xl border border-border/60 bg-black/20 p-3">
              <div class="text-[10px] font-700 uppercase tracking-wide text-muted-foreground">
                {t("settings.achievements", localeId())} {achievements().unlocked.length}/{ACHIEVEMENTS.length}
              </div>
              <ul class="mt-2 max-h-40 space-y-1 overflow-auto text-[11px]">
                <For each={ACHIEVEMENTS}>
                  {(a) => (
                    <li class="flex items-center gap-1.5" classList={{ "opacity-40": !achievements().unlocked.includes(a.id) }}>
                      <span class="w-4 text-center">{a.icon}</span>
                      <span class="font-600">{achievementCopy(a.id, localeId(), a).title}</span>
                    </li>
                  )}
                </For>
              </ul>
            </div>
            <label class="mt-3 flex items-center gap-2 text-[12px]">
              <input
                type="checkbox"
                data-settings-clean
                checked={cleanMode()}
                onChange={(e) => setCleanMode(e.currentTarget.checked)}
              />
              {t("settings.cleanMode", localeId())}
            </label>
            <label class="mt-2 flex items-center gap-2 text-[12px]">
              <input
                type="checkbox"
                data-settings-perf
                checked={perfMode()}
                onChange={(e) => {
                  const v = e.currentTarget.checked;
                  setPerfMode(v);
                  try { localStorage.setItem("circuit-studio.perf", v ? "1" : "0"); } catch { /* */ }
                }}
              />
              {t("settings.perfMode", localeId())}
            </label>
            <label class="mt-2 flex items-center gap-2 text-[12px]">
              <input
                type="checkbox"
                data-settings-stay-clear
                checked={stayOnClear()}
                onChange={(e) => {
                  const v = e.currentTarget.checked;
                  setStayOnClear(v);
                  try { localStorage.setItem("circuit-studio.stayOnClear", v ? "1" : "0"); } catch { /* */ }
                }}
              />
              {t("settings.stayOnClear", localeId())}
            </label>
            <div
              class="mt-2 rounded border border-sky-500/20 bg-sky-500/10 px-2 py-1.5 text-[10px] leading-snug"
              data-settings-studio-tip
            >
              <div class="font-650 opacity-90" data-settings-studio-tip-goal>
                {t("settings.studioTipGoal", localeId())}
              </div>
              <div class="opacity-85" data-settings-studio-tip-blurb>
                {t("settings.studioTipBlurb", localeId())}
              </div>
              <button
                type="button"
                class="cs-btn cs-btn--xs mt-1.5 w-full"
                data-settings-studio-tip-support-faq
                onClick={() => {
                  setSettingsSupportOpen(true);
                  setSettingsOpen(true);
                  setStatus(t("status.openSupportFaq", localeId()));
                  queueMicrotask(() => {
                    try {
                      document
                        .querySelector<HTMLElement>("[data-settings-support]")
                        ?.scrollIntoView({ block: "nearest" });
                      document
                        .querySelector<HTMLElement>('[data-support-faq="deck"]')
                        ?.scrollIntoView({ block: "nearest" });
                    } catch {
                      /* */
                    }
                  });
                }}
              >
                {t("settings.studioTipSupport", localeId())}
              </button>
            </div>
            <label class="mt-2 flex items-center gap-2 text-[12px]">
              <input
                type="checkbox"
                data-settings-reduce-motion
                checked={forceReduceMotion()}
                onChange={(e) => {
                  const v = e.currentTarget.checked;
                  setForceReduceMotion(v);
                  persistReduceMotion(v);
                }}
              />
              {t("settings.reduceMotion", localeId())}
            </label>
            <label class="mt-2 flex items-center gap-2 text-[12px]">
              <input
                type="checkbox"
                data-settings-mute
                checked={muteSimSound()}
                onChange={(e) => {
                  const v = e.currentTarget.checked;
                  setMuteSimSound(v);
                  try { localStorage.setItem("circuit-studio.mute", v ? "1" : "0"); } catch { /* */ }
                }}
              />
              {t("settings.mute", localeId())}
            </label>
            <label class="mt-2 flex items-center gap-2 text-[12px]">
              <input
                type="checkbox"
                data-settings-deck
                checked={deckMode()}
                onChange={(e) => {
                  const v = e.currentTarget.checked;
                  setDeckMode(v);
                  persistDeckMode(v);
                }}
              />
              {t("settings.deck", localeId())}
            </label>
            <div
              class="mt-2 rounded border border-sky-500/20 bg-sky-500/10 px-2 py-1.5 text-[10px] leading-snug"
              data-settings-deck-tip
            >
              <div class="font-650 opacity-90" data-settings-deck-tip-goal>
                {t("settings.deckTipGoal", localeId())}
              </div>
              <div class="opacity-85" data-settings-deck-tip-blurb>
                {t("settings.deckTipBlurb", localeId())}
              </div>
              <button
                type="button"
                class="cs-btn cs-btn--xs mt-1.5 w-full"
                data-settings-deck-tip-support-faq
                onClick={() => {
                  setSettingsSupportOpen(true);
                  setSettingsOpen(true);
                  setStatus(t("status.openSupportFaq", localeId()));
                  queueMicrotask(() => {
                    try {
                      document
                        .querySelector<HTMLElement>("[data-settings-support]")
                        ?.scrollIntoView({ block: "nearest" });
                      document
                        .querySelector<HTMLElement>('[data-support-faq="deck"]')
                        ?.scrollIntoView({ block: "nearest" });
                    } catch {
                      /* */
                    }
                  });
                }}
              >
                {t("settings.deckTipSupport", localeId())}
              </button>
            </div>
            <p class="mt-2 text-[10px] leading-snug text-muted-foreground" data-cloud-disclaimer>
              {t("settings.cloud", localeId())}
            </p>
            <div
              class="mt-2 rounded border border-sky-500/20 bg-sky-500/10 px-2 py-1.5 text-[10px] leading-snug"
              data-settings-backup-tip
            >
              <div class="font-650 opacity-90" data-settings-backup-tip-goal>
                {t("settings.backupTipGoal", localeId())}
              </div>
              <div class="opacity-85" data-settings-backup-tip-blurb>
                {t("settings.backupTipBlurb", localeId())}
              </div>
              <button
                type="button"
                class="cs-btn cs-btn--xs mt-1.5 w-full"
                data-settings-backup-tip-support-faq
                onClick={() => {
                  setSettingsSupportOpen(true);
                  setSettingsOpen(true);
                  setStatus(t("status.openSupportFaq", localeId()));
                  queueMicrotask(() => {
                    try {
                      document
                        .querySelector<HTMLElement>("[data-settings-support]")
                        ?.scrollIntoView({ block: "nearest" });
                      document
                        .querySelector<HTMLElement>('[data-support-faq="crash"]')
                        ?.scrollIntoView({ block: "nearest" });
                    } catch {
                      /* */
                    }
                  });
                }}
              >
                {t("settings.backupTipSupport", localeId())}
              </button>
            </div>
            <button
              type="button"
              class="cs-btn cs-btn--sm mt-2 w-full"
              data-backup-export
              onClick={() => {
                try {
                  const payload = collectLocalBackup(props.project);
                  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
                  const a = document.createElement("a");
                  a.href = URL.createObjectURL(blob);
                  a.download = `circuit-studio-backup-${Date.now()}.json`;
                  a.click();
                  URL.revokeObjectURL(a.href);
                  setStatus(t("settings.backupOk", localeId()));
                } catch (err) {
                  setStatus(t("settings.backupFail", localeId()));
                }
              }}
            >
              {t("settings.downloadBackup", localeId())}
            </button>
                  <button
                    type="button"
                    class="cs-btn cs-btn--sm w-full"
                    data-reset-progress
                    onClick={() => {
                      if (!confirm(t("confirm.resetCertShort", localeId()))) return;
                      try {
                        resetLocalProgress("progress");
                      } catch {
                        /* */
                      }
                      try {
                        resetCoreLabPass();
                      } catch {
                        /* */
                      }
                      setCompletedMissions([]);
                      setCampaignTick((n) => n + 1);
                      setStatus(t("status.progressResetHome", localeId()));
                      try {
                        window.location.href = "/";
                      } catch {
                        /* */
                      }
                    }}
                  >{t("status.resetProgressSoft", localeId())}</button>
            <label class="cs-btn cs-btn--sm mt-2 w-full cursor-pointer text-center" data-backup-import>
              {t("studio.restoreLocalBackup", localeId())}
              <input
                type="file"
                accept="application/json,.json"
                class="hidden"
                onChange={async (e) => {
                  const file = e.currentTarget.files?.[0];
                  e.currentTarget.value = "";
                  if (!file) return;
                  try {
                    const text = await file.text();
                    const data = parseBackupJson(text);
                    const r = applyLocalBackup(data);
                    if (!r.ok) throw new Error(r.error || t("status.restoreFailed", localeId()));
                    setStatus(t("status.backupRestored", localeId()));
                    try {
                      location.reload();
                    } catch {
                      /* */
                    }
                  } catch (err) {
                    setStatus(t("status.restoreFailed", localeId()));
                  }
                }}
              />
            </label>
            <div class="mt-3 rounded-xl border border-amber-500/30 bg-amber-500/5 p-3" data-settings-reset-progress data-settings-softlock>
              <div class="text-[10px] font-700 uppercase tracking-wide text-amber-200/90">{t("settings.softlock", localeId())}</div>
              <p class="mt-1 text-[11px] leading-snug text-muted-foreground">
                {t("settings.softlockBlurb", localeId())}
              </p>
              <div
                class="mt-2 rounded border border-amber-500/25 bg-amber-500/10 px-2 py-1.5 text-[10px] leading-snug"
                data-settings-softlock-tip
              >
                <div class="font-650 opacity-90" data-settings-softlock-tip-goal>
                  {t("settings.softlockTipGoal", localeId())}
                </div>
                <div class="opacity-85" data-settings-softlock-tip-blurb>
                  {t("settings.softlockTipBlurb", localeId())}
                </div>
                <div class="opacity-80" data-settings-softlock-stranger-tip data-softlock-stranger-tip>
                  {SOFTLOCK_STRANGER_TIP}
                </div>
                <div class="opacity-75" data-settings-softlock-stranger-law data-softlock-stranger-law>
                  {SOFTLOCK_STRANGER_LAW}
                </div>
                <button
                  type="button"
                  class="cs-btn cs-btn--xs mt-1.5 w-full"
                  data-settings-softlock-tip-support-faq
                  onClick={() => {
                    setSettingsSupportOpen(true);
                    setSettingsOpen(true);
                    setStatus(t("status.openSupportFaq", localeId()));
                    queueMicrotask(() => {
                      try {
                        document
                          .querySelector<HTMLElement>("[data-settings-support]")
                          ?.scrollIntoView({ block: "nearest" });
                        document
                          .querySelector<HTMLElement>('[data-support-faq="softlock"]')
                          ?.scrollIntoView({ block: "nearest" });
                      } catch {
                        /* */
                      }
                    });
                  }}
                >
                  {t("settings.softlockTipSupport", localeId())}
                </button>
              </div>
                            <button
                type="button"
                class="cs-btn cs-btn--sm mt-2 w-full"
                data-settings-reset-btn
                onClick={() => {
                  const ok = window.confirm(t("confirm.resetCertDevice", localeId()));
                  if (!ok) return;
                  resetLocalProgress("progress");
                  setStatus(t("status.progressResetQuest", localeId()));
                  try {
                    location.reload();
                  } catch {
                    /* */
                  }
                }}
              >
                {t("settings.softlockBtn", localeId())}
              </button>
              <button
                type="button"
                class="cs-btn cs-btn--sm mt-2 w-full"
                data-settings-reset-prefs-btn
                onClick={() => {
                  const ok = window.confirm(t("confirm.resetCertAndPrefs", localeId()));
                  if (!ok) return;
                  resetLocalProgress("progress_and_prefs");
                  setStatus(t("status.progressResetQuest", localeId()));
                  try {
                    location.reload();
                  } catch {
                    /* */
                  }
                }}
              >
                {t("settings.softlockPrefsBtn", localeId())}
              </button>
            </div>
<div class="mt-3 rounded-xl border border-border/60 bg-black/20 p-3" data-settings-locale>
              <div class="text-[10px] font-700 uppercase tracking-wide text-muted-foreground">{t("settings.language", localeId())}</div>
              <select
                class="mt-2 w-full rounded-md border border-border bg-background px-2 py-1.5 text-[12px]"
                data-locale-select
                value={localeId()}
                onChange={(e) => {
                  const id = e.currentTarget.value as LocaleId;
                  setLocale(id);
                  setLocaleId(id);
                  setStatus(id === "pt-BR" ? t("status.languagePt", localeId()) : t("status.languageEn", localeId()));
                }}
              >
                {availableLocales().map((l) => (
                  <option value={l.id}>{l.label}</option>
                ))}
              </select>
            </div>
            <label class="mt-3 block text-[12px]">
              <span class="text-muted-foreground">{t("settings.uiScale", localeId())}</span>
              <select
                class="mt-1 w-full rounded-lg border border-border bg-black/30 px-2 py-1.5 text-[12px]"
                data-ui-scale-select
                value={uiScale()}
                onChange={(e) => {
                  const v = e.currentTarget.value;
                  if (v === "100" || v === "115" || v === "130" || v === "150") {
                    setUiScale(v);
                    persistUiScale(v);
                  }
                }}
              >
                <option value="100">100% — default</option>
                <option value="115">115% — comfortable</option>
                <option value="130">130% — Big Picture</option>
                <option value="150">150% — couch / TV / arm length</option>
              </select>
              <p class="mt-1 text-[10px] leading-snug text-muted-foreground" data-ui-scale-tip>
                {t("settings.uiScaleTip", localeId())}
              </p>
              <button
                type="button"
                class="cs-btn cs-btn--xs mt-1 w-full"
                data-ui-scale-tip-support-faq
                onClick={() => {
                  setSettingsSupportOpen(true);
                  setSettingsOpen(true);
                  setStatus(t("status.openSupportFaq", localeId()));
                  queueMicrotask(() => {
                    try {
                      document
                        .querySelector<HTMLElement>("[data-settings-support]")
                        ?.scrollIntoView({ block: "nearest" });
                      document
                        .querySelector<HTMLElement>('[data-support-faq="deck"]')
                        ?.scrollIntoView({ block: "nearest" });
                    } catch {
                      /* */
                    }
                  });
                }}
              >
                {t("settings.uiScaleSupport", localeId())}
              </button>
            </label>
            <p class="mt-3 text-[10px] leading-snug text-muted-foreground" data-privacy-note>
              Crash notes stay on this device (local ring buffer). Desktop may write userData/crashes.jsonl — nothing is uploaded unless you share it.
            </p>
            <p class="mt-2 text-[10px] leading-snug text-muted-foreground" data-privacy-tip>
              {t("settings.privacyTip", localeId())}
            </p>
            <button
              type="button"
              class="cs-btn cs-btn--xs mt-1 w-full"
              data-privacy-tip-support-faq
              onClick={() => {
                setSettingsSupportOpen(true);
                setSettingsOpen(true);
                setStatus(t("status.openSupportFaq", localeId()));
                queueMicrotask(() => {
                  try {
                    document
                      .querySelector<HTMLElement>("[data-settings-support]")
                      ?.scrollIntoView({ block: "nearest" });
                    document
                      .querySelector<HTMLElement>('[data-support-faq="softlock"]')
                      ?.scrollIntoView({ block: "nearest" });
                  } catch {
                    /* */
                  }
                });
              }}
            >
              {t("settings.privacySupport", localeId())}
            </button>
            <button
              type="button"
              class="cs-btn cs-btn--sm mt-3 w-full text-rose-100"
              onClick={() => {
                setSettingsSupportOpen(true);
                queueMicrotask(() => {
                  document
                    .querySelector<HTMLElement>("[data-settings-support]")
                    ?.scrollIntoView({ block: "nearest" });
                });
                resetAllProgress();
                // leave settings open so FAQ remains after cancel; close only if wiped (confirm inside resetAllProgress cannot tell)
              }}
            >
              {t("studio.resetProgress", localeId())}
            </button>
            <p class="mt-2 text-[10px] text-muted-foreground">
              {t("share.localOnlySteam", localeId())}
            </p>
          </div>
        </div>
      </Show>

          </div>

          <button
            type="button"
            class="cs-share-btn ml-0.5"
            onClick={() => {
              setRightPanelOpen(true);
              setInspectorTab("share");
            }}
            data-open-share
          >
            {t("chrome.share", localeId())}
          </button>
        </header>
        </div>
      </div>

      {/* Canvas — full-bleed board; chrome floats above */}
      <div class="cs-studio-canvas">


        <div
          class="absolute inset-0 overflow-hidden bg-canvas"
          data-board-surface
          data-stamp-mode={armedFoundryMod() ? "1" : "0"}
          data-wire-mode={tool() === "wire" ? "1" : "0"}
          onPointerDown={() => moreOpen() && setMoreOpen(false)}
        >
          <Show when={isEmpty() && !clearedToast()}>
            <div class="pointer-events-none absolute inset-0 z-[3] grid place-items-center p-8 text-center" data-board-empty>
              <div class="pointer-events-auto max-w-[280px] text-center">
                <Show
                  when={blueprintMode() || activeMission()?.scaffold === "blueprint"}
                  fallback={
                    <>
                      <h2 class="text-[15px] font-semibold tracking-tight text-foreground" data-empty-board-title>
                        {moduleStack().length > 0
                          ? t("empty.insideChip", localeId())
                          : t("empty.newBoard", localeId())}
                      </h2>
                      <p class="mt-1.5 text-[12.5px] leading-relaxed text-muted-foreground" data-empty-board-body>
                        {moduleStack().length > 0 ? (
                          t("empty.insideChipBlurb", localeId())
                        ) : (
                          <>
                            {t("empty.newBoardBody", localeId())}{" "}
                            <kbd class="rounded border border-border bg-muted px-1 py-0.5 font-mono text-[10px]">W</kbd>{" "}
                            {t("empty.newBoardWire", localeId())}
                          </>
                        )}
                      </p>
                      <Show
                        when={moduleStack().length > 0}
                        fallback={
                          <Button size="sm" variant="soft" class="mt-4" onClick={() => seedDemo()}>
                            {t("cta.placeStarter", localeId())}
                          </Button>
                        }
                      >
                        <Button
                          size="sm"
                          variant="soft"
                          class="mt-4"
                          data-empty-chip-up
                          aria-label={t("module.up", localeId())}
                          title={t("module.tip", localeId())}
                          onClick={() => leaveParentModule()}
                        >
                          ← {t("module.up", localeId())}
                        </Button>
                      </Show>
                      <button
                        type="button"
                        class="cs-btn cs-btn--xs mt-2 w-full"
                        data-board-empty-support-faq
                        onClick={() => {
                          setSettingsSupportOpen(true);
                          setSettingsOpen(true);
                          setStatus(t("status.openSupportFaq", localeId()));
                          queueMicrotask(() => {
                            try {
                              document
                                .querySelector<HTMLElement>("[data-settings-support]")
                                ?.scrollIntoView({ block: "nearest" });
                              document
                                .querySelector<HTMLElement>(
                                  moduleStack().length > 0
                                    ? '[data-support-faq="hierarchy"]'
                                    : '[data-support-faq="softlock"]',
                                )
                                ?.scrollIntoView({ block: "nearest" });
                            } catch {
                              /* */
                            }
                          });
                        }}
                      >
                        {t("empty.boardSupport", localeId())}
                      </button>
                    </>
                  }
                >
                  <h2 class="text-[15px] font-semibold tracking-tight text-foreground" data-blueprint-empty-title>
                    {t("empty.thinkingDesk", localeId())}
                  </h2>
                  <p class="mt-1.5 text-[12.5px] leading-relaxed text-muted-foreground" data-blueprint-empty-body>
                    {t("empty.thinkingBody", localeId())}
                  </p>
                  <p class="mt-2 text-[10px] leading-snug text-muted-foreground" data-blueprint-empty-tip>
                    {t("blueprint.emptyTip", localeId())}
                  </p>
                  <button
                    type="button"
                    class="cs-btn cs-btn--xs mt-1 w-full"
                    data-blueprint-empty-tip-support-faq
                    onClick={() => {
                      setSettingsSupportOpen(true);
                      setSettingsOpen(true);
                      setStatus(t("status.openSupportFaq", localeId()));
                      queueMicrotask(() => {
                        try {
                          document
                            .querySelector<HTMLElement>("[data-settings-support]")
                            ?.scrollIntoView({ block: "nearest" });
                          document
                            .querySelector<HTMLElement>('[data-support-faq="testStructure"]')
                            ?.scrollIntoView({ block: "nearest" });
                        } catch {
                          /* */
                        }
                      });
                    }}
                  >
                    {t("blueprint.emptySupport", localeId())}
                  </button>
                  <Button
                    size="sm"
                    variant="soft"
                    class="mt-4"
                    data-blueprint-focus-quest
                    onClick={() => {
                      setInspectorTab("mission");
                      setRightPanelOpen(true);
                      queueMicrotask(() => {
                        document.querySelector<HTMLTextAreaElement>("[data-blueprint-answer]")?.focus();
                      });
                    }}
                  >
                    {t("cta.writeInQuest", localeId())}
                  </Button>
                </Show>
              </div>
            </div>
          </Show>


          <Show when={achToast()}>
            {(a) => (
              <div
                class="cs-toast-wrap pointer-events-none absolute inset-x-0 top-24 z-40 flex justify-center"
                data-achievement-toast={a().id}
              >
                <div class="cs-toast" style="border-color: color-mix(in oklab, #fbbf24 45%, var(--border))">
                  <span class="cs-toast-kicker" style="color:#fcd34d">{t("rail.achievement", localeId())}</span>
                  <span class="cs-toast-title">{a().title}</span>
                  <Show when={a().blurb}>
                    <span class="cs-toast-next opacity-90" data-ach-toast-blurb>{a().blurb}</span>
                  </Show>
                  <span class="cs-toast-next">{t("ach.savedLocal", localeId())}</span>
                  <button
                    type="button"
                    class="cs-btn cs-btn--xs mt-1 w-full pointer-events-auto"
                    data-achievement-toast-support-faq
                    onClick={() => {
                      setSettingsSupportOpen(true);
                      setSettingsOpen(true);
                      setStatus(t("status.openSupportFaq", localeId()));
                      queueMicrotask(() => {
                        try {
                          document
                            .querySelector<HTMLElement>("[data-settings-support]")
                            ?.scrollIntoView({ block: "nearest" });
                          document
                            .querySelector<HTMLElement>('[data-support-faq="achievements"]')
                            ?.scrollIntoView({ block: "nearest" });
                        } catch {
                          /* */
                        }
                      });
                    }}
                  >
                    {t("ach.toastSupport", localeId())}
                  </button>
                </div>
              </div>
            )}
          </Show>
          <Show when={!!ghostToast() && !celebrate()}>
            <div class="cs-toast-wrap pointer-events-none absolute inset-x-0 top-14 z-30 flex justify-center" data-ghost-cost="true">
              <div class="cs-toast flex max-w-[min(360px,92vw)] flex-col gap-1" role="status">
                <span class="cs-toast-kicker">{t("status.ghostKicker", localeId())}</span>
                <span class="cs-toast-title">{ghostToast()}</span>
                <Show when={notTipSnap()}>
                  <div
                    class="rounded border border-violet-500/25 bg-violet-500/10 px-2 py-1 text-[9px] leading-snug"
                    data-ghost-tip
                    data-ghost-tip-mission={notTipSnap()!.missionId}
                  >
                    <div class="font-650 opacity-90" data-ghost-tip-goal>
                      {t("ghost.tipGoal", localeId())} — {notTipSnap()!.place}
                    </div>
                    <div class="opacity-85" data-ghost-tip-blurb>
                      {t("ghost.tipBlurb", localeId())}
                    </div>
                    <button
                      type="button"
                      class="cs-btn cs-btn--xs mt-1 w-full"
                      data-ghost-tip-support-faq
                      onClick={() => {
                        setSettingsSupportOpen(true);
                        setSettingsOpen(true);
                        setStatus(t("status.openSupportFaq", localeId()));
                        queueMicrotask(() => {
                          try {
                            document
                              .querySelector<HTMLElement>("[data-settings-support]")
                              ?.scrollIntoView({ block: "nearest" });
                            document
                              .querySelector<HTMLElement>('[data-support-faq="factory"]')
                              ?.scrollIntoView({ block: "nearest" });
                          } catch {
                            /* */
                          }
                        });
                      }}
                    >
                      {t("ghost.tipSupport", localeId())}
                    </button>
                  </div>
                </Show>
              </div>
            </div>
          </Show>
          <Show when={celebrate()}>
            <div class="cs-toast-wrap pointer-events-none absolute inset-x-0 top-14 z-30 flex justify-center" data-bridge-clear="true">
              <div class="cs-toast pointer-events-auto flex max-w-[min(400px,92vw)] flex-col gap-2" role="status" aria-live="polite">
                <div>
                  <span
                    class="cs-toast-kicker"
                    data-clear-perfect={clearFanfareKind() === "perfect" ? "true" : "false"}
                    data-clear-streak={clearFanfareKind() === "streak" ? "true" : "false"}
                  >
                    {clearFanfareKind() === "clear"
                      ? t("toast.bridgeHolds", localeId())
                      : clearFanfareLabel(clearFanfareKind(), localeId() === "pt-BR" ? "pt-BR" : "en")}
                  </span>
                  <span class="cs-toast-title">{(activeMission() ? missionCopy(activeMission()!.id, localeId(), activeMission()!).title : t("toast.levelCleared", localeId()))}</span>
                  <span class="cs-toast-next">{t("toast.truthGreen", localeId())}</span>
                  <span class="cs-toast-budget" data-budget-coach>
                    {budgetCoachCopy(boardBudget(), activeMission()?.budget, localeId()) ??
                      t("budget.freeCost", localeId())
                        .replace("{g}", String(boardBudget().gates))
                        .replace("{w}", String(boardBudget().wires))
                        .replace("{d}", String(boardBudget().delay))}
                  </span>
                  <Show when={notTipSnap()}>
                    <div
                      class="mt-1 rounded border border-emerald-500/20 bg-emerald-500/10 px-2 py-1 text-[9px] leading-snug"
                      data-celebrate-tip
                      data-celebrate-tip-mission={notTipSnap()!.missionId}
                    >
                      <div class="font-mono opacity-90" data-celebrate-tip-truth>
                        {notTipSnap()!.truth}
                      </div>
                      <div class="opacity-85" data-celebrate-tip-blurb>
                        {notTipSnap()!.blurb}
                      </div>
                      <button
                        type="button"
                        class="cs-btn cs-btn--xs mt-1 w-full"
                        data-celebrate-tip-support-faq
                        onClick={() => {
                          setSettingsSupportOpen(true);
                          setSettingsOpen(true);
                          setStatus(t("status.openSupportFaq", localeId()));
                          queueMicrotask(() => {
                            try {
                              document
                                .querySelector<HTMLElement>("[data-settings-support]")
                                ?.scrollIntoView({ block: "nearest" });
                              document
                                .querySelector<HTMLElement>('[data-support-faq="progress"]')
                                ?.scrollIntoView({ block: "nearest" });
                            } catch {
                              /* */
                            }
                          });
                        }}
                      >
                        {t("celebrate.tipSupport", localeId())}
                      </button>
                    </div>
                  </Show>
                  <Show when={!!activeMission() && !!foundryFloor().ghosts[activeMission()!.id]}>
                    <span class="cs-toast-next" data-ghost-best>
                      {t("ghost.bestLine", localeId())
                        .replace("{gates}", String(foundryFloor().ghosts[activeMission()!.id]!.gates))
                        .replace("{wires}", String(foundryFloor().ghosts[activeMission()!.id]!.wires))
                        .replace("{delay}", String(foundryFloor().ghosts[activeMission()!.id]!.delay))}
                    </span>
                  </Show>
                </div>
                <Show when={clearNextLabId()}>
                  <button
                    type="button"
                    class="cs-btn cs-btn--sm w-full"
                    data-clear-next-lab
                    onClick={() => {
                      const id = clearNextLabId();
                      if (id) openMissionById(id, { forceSeed: true });
                      setClearNextLabId(null);
                      setCelebrate(false);
                    }}
                  >
                    {(() => {
                      const id = clearNextLabId()!;
                      const b = labBeatForCapsule(
                        currentStage(completedMissions()),
                        id,
                        localeId(),
                      );
                      const title = capsuleTitle(id, localeId());
                      if (!b) return `${t("clear.nextLabStep", localeId())} · ${title}`;
                      return `${t("clear.nextLabBeat", localeId())
                        .replace("{beat}", String(b.beat))
                        .replace("{beats}", String(b.beats))
                        .replace("{theme}", b.theme ? ` · ${b.theme}` : "")} · ${title}`;
                    })()}
                  </button>
                </Show>
                <button
                  type="button"
                  class="cs-btn cs-btn--sm w-full"
                  data-celebrate-support-faq
                  onClick={() => {
                    setSettingsSupportOpen(true);
                    setSettingsOpen(true);
                    setStatus(t("status.openSupportFaq", localeId()));
                    queueMicrotask(() => {
                      try {
                        document
                          .querySelector<HTMLElement>("[data-settings-support]")
                          ?.scrollIntoView({ block: "nearest" });
                        document
                          .querySelector<HTMLElement>('[data-support-faq="progress"]')
                          ?.scrollIntoView({ block: "nearest" });
                      } catch {
                        /* */
                      }
                    });
                  }}
                >
                  {t("toast.celebrateSupport", localeId())}
                </button>
              </div>
            </div>
            <div
              class={`cs-stress-flash${clearFanfareKind() === "perfect" ? " cs-stress-flash--perfect" : clearFanfareKind() === "streak" ? " cs-stress-flash--streak" : ""}`}
              data-fanfare={clearFanfareKind()}
              aria-hidden="true"
            />
          </Show>

          <Show when={nextUnlockToast() && !clearedToast()}>
            <div class="cs-toast-wrap pointer-events-none absolute inset-x-0 top-28 z-40 flex justify-center" data-next-unlock>
              <div class="cs-toast pointer-events-auto flex max-w-[min(360px,92vw)] flex-col gap-1" role="status">
                <span class="cs-toast-kicker">{t("toast.unlockedPath", localeId())}</span>
                <span class="cs-toast-title">{nextUnlockToast()}</span>
                <Show when={notTipSnap()}>
                  <div
                    class="rounded border border-sky-500/20 bg-sky-500/10 px-2 py-1 text-[9px] leading-snug"
                    data-next-unlock-tip
                    data-next-unlock-tip-mission={notTipSnap()!.missionId}
                  >
                    <div class="font-650 opacity-90" data-next-unlock-tip-goal>
                      {notTipSnap()!.goal}
                    </div>
                    <div class="opacity-85" data-next-unlock-tip-place>
                      {notTipSnap()!.place}
                    </div>
                  </div>
                </Show>
                <button
                  type="button"
                  class="cs-btn cs-btn--sm w-full"
                  data-next-unlock-support-faq
                  onClick={() => {
                    setSettingsSupportOpen(true);
                    setSettingsOpen(true);
                    setStatus(t("status.openSupportFaq", localeId()));
                    queueMicrotask(() => {
                      try {
                        document
                          .querySelector<HTMLElement>("[data-settings-support]")
                          ?.scrollIntoView({ block: "nearest" });
                        document
                          .querySelector<HTMLElement>('[data-support-faq="pathChoice"]')
                          ?.scrollIntoView({ block: "nearest" });
                      } catch {
                        /* */
                      }
                    });
                  }}
                >
                  {t("toast.nextUnlockSupport", localeId())}
                </button>
              </div>
            </div>
          </Show>
          <Show
            when={
              !stuckOpen() &&
              !hasPrimaryAssembleCoach(activeMission()?.id) &&
              needsSeedRescue({
              mission: activeMission(),
              componentCount: components().length,
              gateCount: components().filter(
                (c) => c.typeId !== "C-INPUT" && c.typeId !== "C-OUTPUT" && c.typeId !== "C-CLOCK",
              ).length,
              predictionLocked: getPredictionLocked()})}
          >
            <div class="cs-toast-wrap pointer-events-none absolute inset-x-0 top-24 z-40 flex justify-center" data-seed-rescue>
              <div class="cs-toast pointer-events-auto flex max-w-[min(400px,92vw)] flex-col gap-2" role="status">
                <div>
                  <span class="cs-toast-kicker">{t("coach.firstHourRescue", localeId())}</span>
                  <span class="cs-toast-title">{t("coach.boardEmpty", localeId())}</span>
                  <span class="cs-toast-next">{t("coach.placeSeed", localeId())}</span>
                </div>
                <div
                  class="rounded border border-amber-500/20 bg-amber-500/10 px-2 py-1 text-[9px] leading-snug"
                  data-seed-rescue-softlock-tip
                  data-first-hour-softlock-tip
                >
                  {FIRST_HOUR_SOFTLOCK_TIP}
                </div>
                <Show when={notTipSnap()}>
                  <div
                    class="rounded border border-sky-500/20 bg-sky-500/10 px-2 py-1 text-[9px] leading-snug"
                    data-seed-rescue-tip
                    data-seed-rescue-tip-mission={notTipSnap()!.missionId}
                  >
                    <div class="font-650 opacity-90" data-seed-rescue-tip-goal>
                      {notTipSnap()!.goal}
                    </div>
                    <div class="opacity-85" data-seed-rescue-tip-place>
                      {notTipSnap()!.place}
                    </div>
                  </div>
                </Show>
                <button
                  type="button"
                  class="cs-btn cs-btn--sm w-full"
                  data-seed-rescue-go
                  onClick={() => {
                    const m = activeMission();
                    if (m) openMissionById(m.id, { forceSeed: true });
                  }}
                >
                  {t("coach.placeStarter", localeId())}{" "}{activeMission() ? missionCopy(activeMission()!.id, localeId(), activeMission()!).title : t("coach.missionFallback", localeId())}
                </button>
                <button
                  type="button"
                  class="cs-btn cs-btn--sm w-full"
                  data-seed-rescue-support-faq
                  onClick={() => {
                    setSettingsSupportOpen(true);
                    setSettingsOpen(true);
                    setStatus(t("status.openSupportFaq", localeId()));
                    queueMicrotask(() => {
                      try {
                        document
                          .querySelector<HTMLElement>("[data-settings-support]")
                          ?.scrollIntoView({ block: "nearest" });
                        document
                          .querySelector<HTMLElement>('[data-support-faq="softlock"]')
                          ?.scrollIntoView({ block: "nearest" });
                      } catch {
                        /* */
                      }
                    });
                  }}
                >
                  {t("coach.seedRescueSupport", localeId())}
                </button>
              </div>
            </div>
          </Show>
          
            <Show
              when={
              !hasPrimaryAssembleCoach(activeMission()?.id) &&
              needsBuildRescue({
                mission: activeMission(),
                components: components(),
                predictionLocked: !!predLockedUi(),
                failCount: stuckState().fails,
                wireCount: wireCount(),
                forgeOpened: hasCmosForgeOpened(),
                implLevel: implLevel(),
                blueprintComplete:
                  typeof document !== "undefined" &&
                  document.documentElement.dataset.blueprintComplete === activeMission()?.id,
                completedIds: loadMissionProgress().completed.map(String),
                coreLabOk: coreLabPassed("sum3")})
            }
            >
              <div class="cs-toast-wrap pointer-events-none absolute inset-x-0 top-24 z-40 flex justify-center" data-build-rescue>
                <div class="cs-toast pointer-events-auto flex max-w-[min(400px,92vw)] flex-col gap-2" role="status">
                  <div
                    class="rounded border border-amber-500/20 bg-amber-500/10 px-2 py-1 text-[9px] leading-snug"
                    data-build-rescue-softlock-tip
                    data-first-hour-softlock-tip
                  >
                    {FIRST_HOUR_SOFTLOCK_TIP}
                  </div>
                  <div>
                    <span class="cs-toast-kicker">{t("toast.buildNext", localeId())}</span>
                    <Show
                      when={
                        activeMission()?.id === "sf.code-and" ||
                        (!!components().some((c) => c.typeId === "C-CODE") &&
                          !recommendedPlaceType(activeMission(), components()))
                      }
                      fallback={
                        <Show
                          when={(() => {
                            const comps = components().map((c) => ({
                              id: String(c.id),
                              typeId: c.typeId,
                              x: c.x,
                              y: c.y,
                              label: c.label}));
                            const ws = Array.from({ length: wireCount() }, () => ({ points: [0, 0, 1, 1] }));
                            return (
                              needsFirstLightWireBridge(activeMission()?.id, comps, ws) ||
                              needsAndWireBridge(activeMission()?.id, comps, ws) ||
                        needsOrCoverWireBridge(activeMission()?.id, comps, ws) ||
                              needsBinarySpineWireBridge(activeMission()?.id, comps, ws) ||
                              needsMuxSpineWireBridge(activeMission()?.id, comps, ws)
                            );
                          })()}
                          fallback={
                            <>
                              <span class="cs-toast-title">{t("toast.ioReady", localeId())}</span>
                              <span class="cs-toast-next">
                                {t("toast.gateArmed", localeId()).replace(
                                  "{gate}",
                                  recommendedPlaceType(activeMission(), components())?.replace(/^C-/, "") ?? t("toast.gateFallback", localeId()),
                                )}
                              </span>
                            </>
                          }
                        >
                          <span class="cs-toast-title">
                            {activeMission()?.id === "sf.and"
                              ? coachToastCopy("AND is ready — wire the bridge", localeId())
                              : activeMission()?.id === "sf.mux21"
                                ? coachToastCopy("MUX is ready — wire the lanes", localeId())
                                : activeMission()?.id === "sf.half-add"
                                  ? coachToastCopy("XOR+AND ready — wire sum & carry", localeId())
                                  : activeMission()?.id === "sf.full-add"
                                    ? coachToastCopy("Full adder — assemble the netlist", localeId())
                                    : activeMission()?.id === "sf.cmp-eq"
                                      ? coachToastCopy("XNOR ready — wire equality", localeId())
                                      : activeMission()?.id === "sf.code-and"
                                        ? coachToastCopy("Code block stub — write the AND", localeId())
                                        : activeMission()?.id === "sf.cmos-inv"
                                          ? coachToastCopy("Open the silicon under NOT", localeId())
                                          : activeMission()?.id === "sf.fsm-toggle"
                                            ? coachToastCopy("T-FF — XOR feedback into the register", localeId())
                                            : activeMission()?.id === "sf.shift-reg"
                                              ? coachToastCopy("Shift register — walk the bit", localeId())
                                              : activeMission()?.id === "sf.gate1-boss"
                                                ? typeof bossPhase === "function" && bossPhase() === "static"
                                                  ? coachToastCopy("Boss static finale", localeId())
                                                  : coachToastCopy("Boss living — NAND policy", localeId())
                                                : activeMission()?.id === "sf.reg-hold"
                                                  ? coachToastCopy("Register — capture and hold", localeId())
                                                  : activeMission()?.id === "sf.timing-delay"
                                                    ? coachToastCopy("Transport delay is real", localeId())
                                                    : activeMission()?.id === "sf.rv32i-sum"
                                                      ? coachToastCopy("Core lab — run the sum", localeId())
                                                      : activeMission()?.scaffold === "blueprint" ||
                                                          activeMission()?.kind === "static_cert"
                                                        ? coachToastCopy("Static design review", localeId())
                                                        : coachToastCopy("NOT is ready — wire the bridge", localeId())}
                          </span>
                          <span class="cs-toast-next">
                            {activeMission()?.id === "sf.and"
                              ? coachToastCopy("Connect A and B into AND, AND out to Y — or one click below.", localeId())
                              : activeMission()?.id === "sf.mux21"
                                ? coachToastCopy("Wire A, B, S into the mux and Y out — or one click below.", localeId())
                                : activeMission()?.id === "sf.half-add"
                                  ? coachToastCopy("Fan A/B into XOR→Sum and AND→Carry — or one click below.", localeId())
                                  : activeMission()?.id === "sf.full-add"
                                    ? coachToastCopy("Two half-adders + OR. Predict first, then assemble the textbook circuit.", localeId())
                                    : activeMission()?.id === "sf.cmp-eq"
                                      ? coachToastCopy("A,B → XOR → NOT → Y. Equal bits light Y.", localeId())
                                      : activeMission()?.id === "sf.code-and"
                                        ? coachToastCopy("Properties or one click: set body to y = a and b (I/O already wired).", localeId())
                                        : activeMission()?.id === "sf.cmos-inv"
                                          ? coachToastCopy("Place/wire NOT, then open CMOS depth (pMOS pull-up, nMOS pull-down).", localeId())
                                          : activeMission()?.id === "sf.fsm-toggle"
                                            ? coachToastCopy("D = T⊕Q into REGISTER, CLK on edge, Q out — or one click below.", localeId())
                                            : activeMission()?.id === "sf.shift-reg"
                                              ? coachToastCopy("Two registers: D→r0→r1, shared CLK, probe Q0/Q1 — or one click below.", localeId())
                                              : activeMission()?.id === "sf.gate1-boss"
                                                ? typeof bossPhase === "function" && bossPhase() === "static"
                                                  ? coachToastCopy("Sim frozen — multi-domain static review in Mission.", localeId())
                                                  : coachToastCopy("Y=NOT(A∧B): place/wire NAND, then static finale unlocks.", localeId())
                                                : activeMission()?.id === "sf.reg-hold"
                                                  ? coachToastCopy("D and CLK into REGISTER, Q out — holds between edges.", localeId())
                                                  : activeMission()?.id === "sf.timing-delay"
                                                    ? coachToastCopy("Wire NOT A→Y; Test measures delay before Y flips.", localeId())
                                                    : activeMission()?.id === "sf.rv32i-sum"
                                                      ? coachToastCopy("Arch → Core lab: Run Sum 1..3 until x5=6 (one click runs it).", localeId())
                                                      : activeMission()?.scaffold === "blueprint" ||
                                                          activeMission()?.kind === "static_cert"
                                                        ? coachToastCopy("No live board — write the transfer answer in Mission (teaching notes available).", localeId())
                                                        : coachToastCopy("Connect A→NOT→Y (pin to pin), or use Wire A→NOT→Y below.", localeId())}
                          </span>
                        </Show>
                      }
                    >
                      <span class="cs-toast-title">{t("toast.editCodeStub", localeId())}</span>
                      <span class="cs-toast-next">
                        Select the Code block → Properties. Replace the stub body with the mission equation (e.g. majority AB+AC+BC or y = a and b), then lock prediction and Test.
                      </span>
                    </Show>
                  </div>
                  <Show
                    when={
                      !!activeMission()?.requirePrediction &&
                      !predLockedUi() &&
                      !getPredictionLocked() &&
                      !hasPrimaryAssembleCoach(activeMission()?.id)
                    }
                  >
                    <button
                      type="button"
                      class="cs-btn cs-btn--sm w-full"
                      data-toast-lock-pred
                      onClick={() => {
                        setRightOpen(true);
                        setInspectorTab("mission");
                        queueMicrotask(() => {
                          document.querySelector<HTMLElement>("[data-pred-coach]")?.scrollIntoView({
                            block: "nearest",
                            behavior: "smooth"});
                          // Prefer locking focus on Y=0/1 controls
                          document.querySelector<HTMLElement>("[data-pred-outputs] button, [data-pred-out] button")?.focus?.();
                        });
                        setStatus(t("status.questPickY", localeId()));
                      }}
                    >
                      {t("cta.openQuestLock", localeId())}
                    </button>
                  </Show>
                  <button
                    type="button"
                    class="cs-btn cs-btn--sm w-full"
                    data-build-rescue-arm
                    onClick={() => {
                      const m = activeMission();
                      const rec = recommendedPlaceType(m, components());
                      if (rec) {
                        choosePlaceType(rec);
                        setStatus(t("status.clickPlace", localeId()).replace("{name}", rec.replace(/^C-/, "")));
                        return;
                      }
                      // CODE-edit missions: select the code block and open inspector
                      if (!binding) return;
                      const code = listComponents(binding).find((c) => c.typeId === "C-CODE");
                      if (code) {
                        setSelectedIds([code.id as string]);
                        setInspectorTab("props");
                        setRightPanelOpen(true);
                        setTool("select");
                        setStatus(t("status.editCodeBody", localeId()));
                        refresh();
                      }
                    }}
                  >
                    {recommendedPlaceType(activeMission(), components())
                      ? t("status.armPlacement", localeId()).replace(
                          "{name}",
                          recommendedPlaceType(activeMission(), components())!.replace(/^C-/, ""),
                        )
                      : coachToastCopy("Focus Code block", localeId())}
                  </button>
                  <button
                    type="button"
                    class="cs-btn cs-btn--sm w-full"
                    data-build-rescue-support-faq
                    onClick={() => {
                      setSettingsSupportOpen(true);
                      setSettingsOpen(true);
                      setStatus(t("status.openSupportFaq", localeId()));
                      queueMicrotask(() => {
                        try {
                          document
                            .querySelector<HTMLElement>("[data-settings-support]")
                            ?.scrollIntoView({ block: "nearest" });
                          document
                            .querySelector<HTMLElement>('[data-support-faq="softlock"]')
                            ?.scrollIntoView({ block: "nearest" });
                        } catch {
                          /* */
                        }
                      });
                    }}
                  >
                    {t("coach.buildRescueSupport", localeId())}
                  </button>
                  <Show when={notTipSnap()}>
                    <div
                      class="rounded border border-sky-500/20 bg-sky-500/10 px-2 py-1 text-[9px] leading-snug"
                      data-build-rescue-tip
                      data-build-rescue-tip-mission={notTipSnap()!.missionId}
                    >
                      <div class="font-650 opacity-90" data-build-rescue-tip-goal>
                        {notTipSnap()!.goal}
                      </div>
                      <div class="opacity-85" data-build-rescue-tip-place>
                        {notTipSnap()!.place}
                      </div>
                    </div>
                  </Show>

                </div>
              </div>
            </Show>

                  <Show
                    when={(() => {
                      const mid0 = activeMission()?.id;
                      if (mid0 && loadMissionProgress().completed.map(String).includes(mid0)) return false;
                      const comps = components().map((c) => ({
                        id: String(c.id),
                        typeId: c.typeId,
                        x: c.x,
                        y: c.y,
                        label: c.label}));
                      const ws = Array.from({ length: wireCount() }, () => ({ points: [0, 0, 1, 1] }));
                      return (
                        needsFirstLightWireBridge(activeMission()?.id, comps, ws) ||
                        needsAndWireBridge(activeMission()?.id, comps, ws) ||
                        needsOrCoverWireBridge(activeMission()?.id, comps, ws) ||
                        needsBinarySpineWireBridge(activeMission()?.id, comps, ws) ||
                        needsMuxSpineWireBridge(activeMission()?.id, comps, ws) ||
                        needsMuxWireBridge(activeMission()?.id, comps, ws) ||
                        needsHalfAddWireBridge(activeMission()?.id, comps, ws) ||
                        needsFullAddAssemble(activeMission()?.id, comps, ws) ||
                        needsCmpEqWireBridge(activeMission()?.id, comps, ws) ||
                        (activeMission()?.id === "sf.code-and" &&
                          needsCodeAndFix(
                            components().map((c) => ({
                              id: String(c.id),
                              typeId: c.typeId,
                              x: c.x,
                              y: c.y,
                              ...(c.label ? { label: c.label } : {}),
                              ...((c as { code?: string }).code !== undefined
                                ? { code: (c as { code?: string }).code }
                                : {})})),
                          )) ||
                        needsCmosOpen({
                          missionId: activeMission()?.id,
                          components: comps,
                          wires: ws,
                          forgeOpened: hasCmosForgeOpened(),
                          implLevel: implLevel()}) ||
                        needsFsmToggleWireBridge(activeMission()?.id, comps, ws) ||
                        needsShiftRegWireBridge(activeMission()?.id, comps, ws) ||
                        needsGate1BossWireBridge(activeMission()?.id, comps, ws) ||
                        needsRegHoldWireBridge(activeMission()?.id, comps, ws) ||
                        needsFirstLightWireBridge(activeMission()?.id, comps, ws) ||
                        needsCoreLabSum(activeMission()?.id, coreLabPassed("sum3")) ||
                                                ((activeMission()?.scaffold === "blueprint" ||
                          activeMission()?.kind === "static_cert" ||
                          (activeMission()?.id === "sf.gate1-boss" &&
                            typeof bossPhase === "function" &&
                            bossPhase() === "static")) &&
                          !(
                            typeof document !== "undefined" &&
                            document.documentElement.dataset.blueprintComplete ===
                              activeMission()?.id
                          ))
                      );
                    })()}
                  >
                    <button
                      type="button"
                      class="cs-btn cs-btn--sm w-full"
                      data-wire-bridge
                      onClick={() => {
                        if (!binding) return;
                        const comps = listComponents(binding).map((c) => ({
                          id: String(c.id),
                          typeId: c.typeId,
                          x: c.x,
                          y: c.y,
                          label: c.label}));
                        const mid = activeMission()?.id;
                        const m0 = activeMission();
                        if (
                          m0 &&
                          (m0.scaffold === "blueprint" || m0.kind === "static_cert") &&
                          m0.blueprint
                        ) {
                          setRightOpen(true);
                          setInspectorTab("mission");
                          queueMicrotask(() => {
                            const ta = document.querySelector<HTMLTextAreaElement>(
                              "[data-blueprint-answer]",
                            );
                            const fill = document.querySelector<HTMLElement>(
                              "[data-blueprint-model]",
                            );
                            fill?.click();
                            ta?.focus();
                          });
                          setStatus(t("status.questReviewSubmit", localeId()));
                          return;
                        }
                        if (mid === "sf.and") {
                          const segs = andBridgeSegments(comps);
                          if (!segs) {
                            setStatus(t("status.placeBetween", localeId()).replace("{what}", placeWhatCopy("AND", localeId())).replace("{a}", "A/B").replace("{b}", "Y"));
                            return;
                          }
                          addWire(binding, segs.aToAnd);
                          addWire(binding, segs.bToAnd);
                          addWire(binding, segs.andToY);
                          setTool("select");
                          setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy('Bridge wired A·B→AND→Y', localeId())));
                        } else if (mid === "sf.or-cover") {
                          const segs = orCoverBridgeSegments(comps);
                          if (!segs) {
                            setStatus(t("status.placeBetween", localeId()).replace("{what}", placeWhatCopy("OR", localeId())).replace("{a}", "A/B").replace("{b}", "Y"));
                            return;
                          }
                          addWire(binding, segs.aToOr);
                          addWire(binding, segs.bToOr);
                          addWire(binding, segs.orToY);
                          setTool("select");
                          setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy('Bridge wired A·B→OR→Y', localeId())));
                        } else if (binarySpineSpec(mid)) {
                          const segs = binarySpineBridgeSegments(mid, comps);
                          const spec = binarySpineSpec(mid)!;
                          if (!segs) {
                            setStatus(t("status.placeBetween", localeId()).replace("{what}", placeWhatCopy(spec.gateType === "C-OR" ? "OR" : "AND", localeId())).replace("{a}", `${spec.aLabel}/${spec.bLabel}`).replace("{b}", spec.yLabel));
                            return;
                          }
                          addWire(binding, segs.aToG);
                          addWire(binding, segs.bToG);
                          addWire(binding, segs.gToY);
                          setTool("select");
                          setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy(spec.gateType === "C-OR" ? "OR gate wired" : "AND gate wired", localeId())));
                        } else if (mid === "sf.mux21") {
                          const segs = muxBridgeSegments(comps);
                          if (!segs) {
                            setStatus(t("status.placeFirst", localeId()).replace("{what}", placeWhatCopy("2:1 MUX and I/O", localeId())));
                            return;
                          }
                          addWire(binding, segs.aToM);
                          addWire(binding, segs.bToM);
                          addWire(binding, segs.sToM);
                          addWire(binding, segs.mToY);
                          setTool("select");
                          setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy('Bridge wired A/B/S→MUX→Y', localeId())));
                        } else if (mid === "sf.half-add") {
                          const segs = halfAddBridgeSegments(comps);
                          if (!segs) {
                            setStatus(t("status.placeFirst", localeId()).replace("{what}", placeWhatCopy("XOR and AND", localeId())));
                            return;
                          }
                          addWire(binding, segs.aToXor);
                          addWire(binding, segs.bToXor);
                          addWire(binding, segs.aToAnd);
                          addWire(binding, segs.bToAnd);
                          addWire(binding, segs.xorToSum);
                          addWire(binding, segs.andToCarry);
                          setTool("select");
                          setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy('Bridge wired half-adder', localeId())));
                        } else if (mid === "sf.full-add") {
                          const plan = fullAdderTextbookPlan(comps);
                          if (!plan) {
                            setStatus(t("status.needLabels", localeId()).replace("{labels}", placeLabelsCopy('A/B/Cin and Sum/Cout', localeId())));
                            return;
                          }
                          for (const p of plan.places) {
                            placeComponent(binding, p.typeId, { x: p.x, y: p.y });
                          }
                          // re-read after places for wire attach to real coords
                          const comps2 = listComponents(binding).map((c) => ({
                            id: String(c.id),
                            typeId: c.typeId,
                            x: c.x,
                            y: c.y,
                            label: c.label}));
                          const plan2 = fullAdderTextbookPlan(comps2);
                          if (!plan2) return;
                          for (const w of plan2.wires) addWire(binding, w);
                          setTool("select");
                          setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy('Textbook full-adder assembled', localeId())));
                        } else if (mid === "sf.cmp-eq") {
                          const segs = cmpEqBridgeSegments(comps);
                          if (!segs) {
                            setStatus(t("status.placeFirst", localeId()).replace("{what}", placeWhatCopy("XNOR (or XOR+NOT)", localeId())));
                            return;
                          }
                          addWire(binding, segs.aToXor);
                          addWire(binding, segs.bToXor);
                          if (segs.xorToNot.length) addWire(binding, segs.xorToNot);
                          addWire(binding, segs.notToY);
                          setTool("select");
                          setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy(segs.xorToNot.length ? 'XNOR wired A⊕B→NOT→Y' : 'XNOR gate wired A·B→Y', localeId())));
                        } else if (mid === "sf.code-and") {
                          const code = listComponents(binding).find((c) => c.typeId === "C-CODE");
                          if (!code) {
                            setStatus(t("status.placeCodeFirst", localeId()));
                            return;
                          }
                          setComponentFields(binding, code.id as string, { code: CODE_AND_SOLUTION });
                          setTool("select");
                          setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy('Code body set to y = a and b', localeId())));
                          try {
                            setOnboard(markOnboardStep("place_or_seed"));
                          } catch {
                            /* */
                          }
                        } else if (mid === "sf.fsm-toggle") {
                          const segs = fsmToggleBridgeSegments(comps);
                          if (!segs) {
                            setStatus(t("status.placeFirst", localeId()).replace("{what}", placeWhatCopy("XOR and REGISTER", localeId())));
                            return;
                          }
                          addWire(binding, segs.tToXor);
                          addWire(binding, segs.qToXor);
                          addWire(binding, segs.xorToD);
                          addWire(binding, segs.clkToReg);
                          addWire(binding, segs.qToOut);
                          setTool("select");
                          setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy('T-FF wired D=T⊕Q', localeId())));
                        } else if (mid === "sf.shift-reg") {
                          const segs = shiftRegBridgeSegments(comps);
                          if (!segs) {
                            setStatus(t("status.placeFirst", localeId()).replace("{what}", placeWhatCopy("two REGISTERs", localeId())));
                            return;
                          }
                          try {
                            setComponentFields(binding, segs.r0Id, { label: "r0" });
                            setComponentFields(binding, segs.r1Id, { label: "r1" });
                          } catch {
                            /* */
                          }
                          addWire(binding, segs.dToR0);
                          addWire(binding, segs.clkToR0);
                          addWire(binding, segs.clkToR1);
                          addWire(binding, segs.r0ToR1);
                          addWire(binding, segs.r0ToQ0);
                          addWire(binding, segs.r1ToQ1);
                          setTool("select");
                          setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy('Shift chain D→r0→r1 wired', localeId())));
                        } else if (mid === "sf.reg-hold") {
                          let comps2 = comps;
                          if (!comps2.some((c) => c.typeId === "C-REGISTER")) {
                            const dIn =
                              comps2.find((c) => (c.label || "").toUpperCase() === "D") ||
                              comps2.find((c) => c.typeId === "C-INPUT");
                            const qOut =
                              comps2.find((c) => (c.label || "").toUpperCase() === "Q") ||
                              comps2.find((c) => c.typeId === "C-OUTPUT");
                            if (dIn && qOut) {
                              placeComponent(
                                binding,
                                "C-REGISTER",
                                {
                                  x: Math.round((dIn.x + qOut.x) / 2),
                                  y: Math.round((dIn.y + qOut.y) / 2)},
                                { label: "REG" },
                              );
                              comps2 = listComponents(binding).map((c) => ({
                                id: String(c.id), typeId: c.typeId, x: c.x, y: c.y, label: c.label}));
                            }
                          }
                          const segs = regHoldBridgeSegments(comps2);
                          if (!segs) {
                            setStatus(t("status.needLabels", localeId()).replace("{labels}", placeLabelsCopy('D, CLK, REGISTER, Q', localeId())));
                            return;
                          }
                          addWire(binding, segs.dToReg);
                          addWire(binding, segs.clkToReg);
                          addWire(binding, segs.qToOut);
                          setTool("select");
                          setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy('Register hold wired', localeId())));
                        } else if (mid === "sf.timing-delay") {
                          let comps2 = comps;
                          if (!comps2.some((c) => c.typeId === "C-NOT")) {
                            const plan = firstLightTextbookPlan(comps2);
                            if (plan) {
                              for (const p of plan.places) {
                                placeComponent(binding, p.typeId, { x: p.x, y: p.y });
                              }
                              comps2 = listComponents(binding).map((c) => ({
                                id: String(c.id), typeId: c.typeId, x: c.x, y: c.y, label: c.label}));
                            }
                          }
                          const segs = firstLightBridgeSegments(comps2);
                          if (!segs) {
                            setStatus(t("status.needLabels", localeId()).replace("{labels}", placeLabelsCopy('A, NOT, Y', localeId())));
                            return;
                          }
                          addWire(binding, segs.aToNot);
                          addWire(binding, segs.notToY);
                          setTool("select");
                          setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy('Timed inverter wired', localeId())));
                        } else if (mid === "sf.rv32i-sum") {
                          setInspectorTab("arch");
                          setRightOpen(true);
                          try {
                            const demo = DEMO_PROGRAMS.find((d) => d.id === "sum3") ?? DEMO_PROGRAMS[0]!;
                            const r = runProgram(demo.source, "single");
                            const ck = demo.expect ? checkExpect(r, demo.expect) : { ok: true as const };
                            if (ck.ok) {
                              markCoreLabPass("sum3");
                              try {
                                grantAchievement("core_runner");
                              } catch {
                                /* */
                              }
                              setStatus(t("status.coreLabPassCpi", localeId()).replace("{x5}", String(r.regs[5])).replace("{cpi}", String(r.cpi)));
                              {
                                const m = activeMission();
                                if (m && m.id === "sf.rv32i-sum" && !loadMissionProgress().completed.map(String).includes(m.id)) {
                                  completeMissionFoundry(m);
                                }
                              }
                            } else {
                              setStatus(t("status.coreLabRunFailed", localeId()));
                              return;
                            }
                          } catch (e) {
                            setStatus(t("status.coreLabRunFailed", localeId()));
                            return;
                          }
                        } else if (mid === "sf.gate1-boss") {
                          if (typeof bossPhase === "function" && bossPhase() === "static") {
                            setRightOpen(true);
                            setInspectorTab("mission");
                            setBlueprintMode(true);
                            queueMicrotask(() => {
                              document
                                .querySelector<HTMLElement>("[data-blueprint-model]")
                                ?.click();
                              document
                                .querySelector<HTMLTextAreaElement>("[data-blueprint-answer]")
                                ?.focus();
                            });
                            setStatus(t("status.bossStaticNotes", localeId()));
                            return;
                          }
                          const segs = gate1BossNandBridgeSegments(comps);
                          if (!segs) {
                            setStatus(t("status.placeFirst", localeId()).replace("{what}", placeWhatCopy("NAND (Y=NOT(A∧B))", localeId())));
                            return;
                          }
                          addWire(binding, segs.aToN);
                          addWire(binding, segs.bToN);
                          addWire(binding, segs.nToY);
                          setTool("select");
                          setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy('Boss living NAND wired', localeId())));
                        } else if (mid === "sf.cmos-inv") {
                          const compsNow = listComponents(binding).map((c) => ({
                            id: String(c.id),
                            typeId: c.typeId,
                            x: c.x,
                            y: c.y,
                            label: c.label}));
                          const wsNow = listWires(binding).map((w) => ({ points: w.points as number[] }));
                          if (needsFirstLightWireBridge("sf.cmos-inv", compsNow, wsNow)) {
                            const segs = firstLightBridgeSegments(compsNow);
                            if (!segs) {
                              setStatus(t("status.placeBetween", localeId()).replace("{what}", placeWhatCopy("NOT", localeId())).replace("{a}", "A").replace("{b}", "Y"));
                              return;
                            }
                            addWire(binding, segs.aToNot);
                            addWire(binding, segs.notToY);
                            setStatus(t("status.inverterOpenCmos", localeId()));
                          }
                          const not = listComponents(binding).find((c) => c.typeId === "C-NOT");
                          if (not) {
                            setSelectedIds([not.id as string]);
                            setInspectorTab("props");
                            setRightPanelOpen(true);
                            setImplLevel("cmos");
                            markCmosForgeOpened();
                            try {
                              grantAchievement("cmos_opened");
                            } catch {
                              /* */
                            }
                            setTool("select");
                            setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy('CMOS depth open — pMOS up, nMOS down', localeId())));
                          } else {
                            setStatus(t("status.placeFirst", localeId()).replace("{what}", placeWhatCopy("NOT", localeId())));
                            return;
                          }
                        } else {
                          const segs = firstLightBridgeSegments(comps);
                          if (!segs) {
                            setStatus(t("status.placeBetween", localeId()).replace("{what}", placeWhatCopy("NOT", localeId())).replace("{a}", "A").replace("{b}", "Y"));
                            return;
                          }
                          addWire(binding, segs.aToNot);
                          addWire(binding, segs.notToY);
                          setTool("select");
                          setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy('Bridge wired A→NOT→Y', localeId())));
                        }
                        try {
                          setOnboard(markOnboardStep("place_or_seed"));
                        } catch {
                          /* */
                        }
                        queueMicrotask(() => {
                          try {
                            if (
                              getPredictionLocked() ||
                              predLockedUi() ||
                              activeMission()?.id === "sf.rv32i-sum"
                            ) {
                              (runMissionCheckRef.current ?? runMissionCheck)();
                            }
                          } catch {
                            /* */
                          }
                        });
                      }}
                    >
                      {activeMission()?.id === "sf.and"
                        ? coachToastCopy("Wire A·B→AND→Y", localeId())
                        : activeMission()?.id === "sf.mux21"
                          ? coachToastCopy("Wire A/B/S→MUX→Y", localeId())
                          : activeMission()?.id === "sf.half-add"
                            ? coachToastCopy("Wire half-adder (XOR+AND)", localeId())
                            : activeMission()?.id === "sf.full-add"
                              ? coachToastCopy("Build full-adder · lock Sum=0 Cout=0", localeId())
                              : activeMission()?.id === "sf.cmp-eq"
                                ? coachToastCopy("Wire XNOR (XOR→NOT→Y)", localeId())
                                : activeMission()?.id === "sf.code-and"
                                  ? coachToastCopy("Write y = a and b", localeId())
                                  : activeMission()?.id === "sf.cmos-inv"
                                    ? hasCmosForgeOpened() || implLevel() === "cmos"
                                      ? coachToastCopy("Wire A→NOT→Y", localeId())
                                      : coachToastCopy("Wire NOT + open CMOS depth", localeId())
                                    : activeMission()?.id === "sf.fsm-toggle"
                                      ? coachToastCopy("Wire T-FF (XOR+REG)", localeId())
                                      : activeMission()?.id === "sf.shift-reg"
                                        ? coachToastCopy("Wire shift chain (2×REG)", localeId())
                                        : activeMission()?.id === "sf.gate1-boss"
                                          ? typeof bossPhase === "function" && bossPhase() === "static"
                                            ? coachToastCopy("Open Mission · boss static finale", localeId())
                                            : coachToastCopy("Wire boss NAND", localeId())
                                          : activeMission()?.id === "sf.reg-hold"
                                            ? coachToastCopy("Build register hold · lock Q=0", localeId())
                                            : activeMission()?.id === "sf.timing-delay"
                                              ? coachToastCopy("Build timed NOT · lock Y=1", localeId())
                                              : activeMission()?.id === "sf.rv32i-sum"
                                                ? coachToastCopy("Run Core lab Sum 1..3", localeId())
                                                : activeMission()?.id === "sf.alu-or"
                                                  ? coachToastCopy("Lock Y=0 · assemble ALU", localeId())
                                                  : activeMission()?.id === "sf.kmap2"
                                                    ? coachToastCopy("Fill K-map notes · submit", localeId())
                                                    : activeMission()?.scaffold === "blueprint" ||
                                                        activeMission()?.kind === "static_cert"
                                                      ? coachToastCopy("Open Mission · static answer", localeId())
                                                      : coachToastCopy("Wire A→NOT→Y", localeId())}
                    </button>
                    <button
                      type="button"
                      class="cs-btn cs-btn--sm w-full"
                      data-wire-bridge-support-faq
                      onClick={() => {
                        setSettingsSupportOpen(true);
                        setSettingsOpen(true);
                        setStatus(t("status.openSupportFaq", localeId()));
                        queueMicrotask(() => {
                          try {
                            document
                              .querySelector<HTMLElement>("[data-settings-support]")
                              ?.scrollIntoView({ block: "nearest" });
                            document
                              .querySelector<HTMLElement>('[data-support-faq="softlock"]')
                              ?.scrollIntoView({ block: "nearest" });
                          } catch {
                            /* */
                          }
                        });
                      }}
                    >
                      {t("coach.wireBridgeSupport", localeId())}
                    </button>
                    <Show when={notTipSnap()}>
                      <div
                        class="mt-1 rounded border border-sky-500/20 bg-sky-500/10 px-2 py-1 text-[9px] leading-snug"
                        data-wire-bridge-tip
                        data-wire-bridge-tip-mission={notTipSnap()!.missionId}
                      >
                        <div class="font-650 opacity-90" data-wire-bridge-tip-goal>
                          {notTipSnap()!.goal}
                        </div>
                        <div class="opacity-85" data-wire-bridge-tip-place>
                          {notTipSnap()!.place}
                        </div>
                      </div>
                    </Show>

                  </Show>

          
          
          
          <Show when={primaryNext()}>
            <div class="pointer-events-auto absolute bottom-3 left-1/2 z-30 flex -translate-x-1/2 flex-col items-center gap-0.5">
              <button
                type="button"
                class="cs-btn cs-btn--sm"
                data-primary-next
                data-primary-next-verb={primaryNext()!.verb}
                onClick={() => runPrimaryNext()}
              >
                {localizePrimaryNextLabel(primaryNext()!.label, localeId())}
              </button>
              <div
                class="max-w-[min(280px,90vw)] text-center text-[9px] leading-snug text-muted-foreground opacity-90"
                data-primary-next-detail
              >
                {localizePrimaryNextDetail(primaryNext()!.detail, localeId())}
              </div>
              <button
                type="button"
                class="cs-btn cs-btn--xs mt-0.5"
                data-primary-next-support-faq
                onClick={() => {
                  setSettingsSupportOpen(true);
                  setSettingsOpen(true);
                  setStatus(t("status.openSupportFaq", localeId()));
                  queueMicrotask(() => {
                    try {
                      document
                        .querySelector<HTMLElement>("[data-settings-support]")
                        ?.scrollIntoView({ block: "nearest" });
                      document
                        .querySelector<HTMLElement>('[data-support-faq="progress"]')
                        ?.scrollIntoView({ block: "nearest" });
                    } catch {
                      /* */
                    }
                  });
                }}
              >
                {t("dock.primaryNextSupport", localeId())}
              </button>
            </div>
          </Show>
          <Show when={primaryNext() && notTipSnap()}>
            <div
              class="pointer-events-none absolute bottom-14 left-1/2 z-30 max-w-[min(300px,92vw)] -translate-x-1/2 text-center text-[9px] leading-snug text-muted-foreground"
              data-not-tip-primary
              data-not-tip-primary-mission={notTipSnap()!.missionId}
            >
              <div class="font-650 opacity-90" data-not-tip-primary-goal>
                {notTipSnap()!.goal}
              </div>
              <div class="font-mono opacity-80" data-not-tip-primary-truth>
                {notTipSnap()!.truth}
              </div>
              <div class="pointer-events-auto mt-1">
                <button
                  type="button"
                  class="cs-btn cs-btn--xs mt-1 w-full"
                  data-not-tip-primary-support-faq
                  onClick={() => {
                    setSettingsSupportOpen(true);
                    setSettingsOpen(true);
                    setStatus(t("status.openSupportFaq", localeId()));
                    queueMicrotask(() => {
                      try {
                        document
                          .querySelector<HTMLElement>("[data-settings-support]")
                          ?.scrollIntoView({ block: "nearest" });
                        document
                          .querySelector<HTMLElement>('[data-support-faq="testStructure"]')
                          ?.scrollIntoView({ block: "nearest" });
                      } catch {
                        /* */
                      }
                    });
                  }}
                >
                  {t("chrome.notTipPrimarySupport", localeId())}
                </button>
              </div>
            </div>
          </Show>

          
          <Show when={hierarchyBlock()}>
            <div
              class="pointer-events-auto absolute left-3 top-14 z-30 max-w-xs rounded border border-amber-500/40 bg-background/95 p-2 text-[10px]"
              data-hierarchy-wall
            >
              <div class="font-650">
                {localizeHierarchyReliefLabel(hierarchyReliefLabel(hierarchyBlock()!), localeId())}
              </div>
              <div class="mt-0.5 opacity-90" data-hierarchy-wall-msg>
                {localizeHierarchyMessage(hierarchyBlock()!, localeId())}
              </div>
              <div class="mt-0.5 text-[9px] opacity-80" data-hierarchy-wall-hint>
                {localizeHierarchyReliefHint(hierarchyReliefHint(hierarchyBlock()!), localeId())}
              </div>
              <button
                type="button"
                class="cs-btn cs-btn--xs mt-1"
                data-hierarchy-fold
                data-stuck-fold
                onClick={() => {
                  const ids = selectedIds();
                  if (!ids.length) {
                    setStatus(t("status.hierarchyFoldHint", localeId()));
                    return;
                  }
                  void foldModule();
                }}
              >
                {t("status.foldRelief", localeId())}
              </button>
              <button
                type="button"
                class="cs-btn cs-btn--ghost cs-btn--xs mt-1 ml-1"
                data-hierarchy-support-faq
                onClick={() => {
                  setSettingsSupportOpen(true);
                  setSettingsOpen(true);
                  setStatus(t("status.openSupportFaq", localeId()));
                  queueMicrotask(() => {
                    try {
                      document
                        .querySelector<HTMLElement>("[data-settings-support]")
                        ?.scrollIntoView({ block: "nearest" });
                      document
                        .querySelector<HTMLElement>('[data-support-faq="hierarchy"]')
                        ?.scrollIntoView({ block: "nearest" });
                    } catch {
                      /* */
                    }
                  });
                }}
              >
                {t("status.hierarchySupportFaq", localeId())}
              </button>
              <Show when={notTipSnap()}>
                <div
                  class="mt-1 max-w-[220px] rounded border border-amber-500/25 bg-amber-500/10 px-2 py-1 text-[9px] leading-snug"
                  data-hierarchy-tip
                  data-hierarchy-tip-mission={notTipSnap()!.missionId}
                >
                  <div class="font-650 opacity-90" data-hierarchy-tip-goal>
                    {notTipSnap()!.goal}
                  </div>
                  <div class="opacity-85" data-hierarchy-tip-blurb>
                    {t("hierarchy.tipBlurb", localeId())}
                  </div>
                  <button
                    type="button"
                    class="cs-btn cs-btn--xs mt-1 w-full"
                    data-hierarchy-tip-support-faq
                    onClick={() => {
                      setSettingsSupportOpen(true);
                      setSettingsOpen(true);
                      setStatus(t("status.openSupportFaq", localeId()));
                      queueMicrotask(() => {
                        try {
                          document
                            .querySelector<HTMLElement>("[data-settings-support]")
                            ?.scrollIntoView({ block: "nearest" });
                          document
                            .querySelector<HTMLElement>('[data-support-faq="hierarchy"]')
                            ?.scrollIntoView({ block: "nearest" });
                        } catch {
                          /* */
                        }
                      });
                    }}
                  >
                    {t("hierarchy.tipSupport", localeId())}
                  </button>
                </div>
              </Show>
            </div>
          </Show>
          
          <Show when={armedFoundryMod()}>
            {(mod) => (
              <div
                class="pointer-events-none absolute left-1/2 top-3 z-30 max-w-[min(22rem,calc(100%-2rem))] -translate-x-1/2"
                data-stamp-mode-banner
                role="status"
              >
                <div class="rounded-xl border border-emerald-400/40 bg-emerald-950/90 px-3 py-2 text-center shadow-lg backdrop-blur-sm">
                  <div class="text-[11px] font-700 tracking-wide text-emerald-100" data-stamp-mode-goal>
                    {t("chrome.stampModeGoal", localeId()).replace("{name}", mod().name)}
                  </div>
                  <div class="mt-0.5 text-[10px] leading-snug text-emerald-50/90" data-stamp-mode-blurb>
                    {t("chrome.stampModeBlurb", localeId())}
                  </div>
                  <div class="pointer-events-auto mt-1.5">
                    <button
                      type="button"
                      class="cs-btn cs-btn--sm w-full"
                      data-stamp-mode-support-faq
                      onClick={() => {
                        setSettingsSupportOpen(true);
                        setSettingsOpen(true);
                        setStatus(t("status.openSupportFaq", localeId()));
                        queueMicrotask(() => {
                          try {
                            document
                              .querySelector<HTMLElement>("[data-settings-support]")
                              ?.scrollIntoView({ block: "nearest" });
                            document
                              .querySelector<HTMLElement>('[data-support-faq="factory"]')
                              ?.scrollIntoView({ block: "nearest" });
                          } catch {
                            /* */
                          }
                        });
                      }}
                    >
                      {t("chrome.stampModeSupport", localeId())}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </Show>
          <Show when={tool() === "wire" && !armedFoundryMod() && !pausedStudio()}>
            <div
              class="pointer-events-none absolute left-1/2 top-3 z-30 max-w-[min(22rem,calc(100%-2rem))] -translate-x-1/2"
              data-wire-mode-banner
              role="status"
            >
              <div class="rounded-xl border border-sky-400/40 bg-sky-950/90 px-3 py-2 text-center shadow-lg backdrop-blur-sm">
                <div class="text-[11px] font-700 tracking-wide text-sky-100" data-wire-mode-goal>
                  {t("chrome.wireModeGoal", localeId())}
                </div>
                <div class="mt-0.5 text-[10px] leading-snug text-sky-50/90" data-wire-mode-blurb>
                  {t("chrome.wireModeBlurb", localeId())}
                </div>
                <div class="pointer-events-auto mt-1.5">
                  <button
                    type="button"
                    class="cs-btn cs-btn--sm w-full"
                    data-wire-mode-support-faq
                    onClick={() => {
                      setSettingsSupportOpen(true);
                      setSettingsOpen(true);
                      setStatus(t("status.openSupportFaq", localeId()));
                      queueMicrotask(() => {
                        try {
                          document
                            .querySelector<HTMLElement>("[data-settings-support]")
                            ?.scrollIntoView({ block: "nearest" });
                          document
                            .querySelector<HTMLElement>('[data-support-faq="softlock"]')
                            ?.scrollIntoView({ block: "nearest" });
                        } catch {
                          /* */
                        }
                      });
                    }}
                  >
                    {t("chrome.wireModeSupport", localeId())}
                  </button>
                </div>
              </div>
            </div>
          </Show>
          <Show when={tool() === "place" && !armedFoundryMod() && !pausedStudio()}>
            <div
              class="pointer-events-none absolute left-1/2 top-3 z-30 max-w-[min(22rem,calc(100%-2rem))] -translate-x-1/2"
              data-place-mode-banner
              role="status"
            >
              <div class="rounded-xl border border-violet-400/40 bg-violet-950/90 px-3 py-2 text-center shadow-lg backdrop-blur-sm">
                <div class="text-[11px] font-700 tracking-wide text-violet-100" data-place-mode-goal>
                  {t("chrome.placeModeGoal", localeId())}
                </div>
                <div class="mt-0.5 text-[10px] leading-snug text-violet-50/90" data-place-mode-blurb>
                  {t("chrome.placeModeBlurb", localeId())}
                </div>
                <div class="pointer-events-auto mt-1.5">
                  <button
                    type="button"
                    class="cs-btn cs-btn--sm w-full"
                    data-place-mode-support-faq
                    onClick={() => {
                      setSettingsSupportOpen(true);
                      setSettingsOpen(true);
                      setStatus(t("status.openSupportFaq", localeId()));
                      queueMicrotask(() => {
                        try {
                          document
                            .querySelector<HTMLElement>("[data-settings-support]")
                            ?.scrollIntoView({ block: "nearest" });
                          document
                            .querySelector<HTMLElement>('[data-support-faq="softlock"]')
                            ?.scrollIntoView({ block: "nearest" });
                        } catch {
                          /* */
                        }
                      });
                    }}
                  >
                    {t("chrome.placeModeSupport", localeId())}
                  </button>
                </div>
              </div>
            </div>
          </Show>

          <Show when={foundryFloor().modules.length > 0}>
            <div
              class="pointer-events-auto absolute bottom-28 right-3 z-30 max-w-[min(16.5rem,calc(100%-1.5rem))]"
              data-foundry-inventory-panel
              data-foundry-inventory
            >
              <div class="mb-0.5 text-[10px] font-650 opacity-95" data-foundry-inv-title>
                {t("status.foundryInvTitle", localeId())}
              </div>
              <div class="mb-1 text-[10px] leading-snug opacity-75" data-foundry-inv-hint>
                {t("status.foundryInvHint", localeId())}
              </div>
              <button
                type="button"
                class="cs-btn cs-btn--xs mb-1 w-full"
                data-foundry-inv-support-faq
                onClick={() => {
                  setSettingsSupportOpen(true);
                  setSettingsOpen(true);
                  setStatus(t("status.openSupportFaq", localeId()));
                  queueMicrotask(() => {
                    try {
                      document
                        .querySelector<HTMLElement>("[data-settings-support]")
                        ?.scrollIntoView({ block: "nearest" });
                      document
                        .querySelector<HTMLElement>('[data-support-faq="factory"]')
                        ?.scrollIntoView({ block: "nearest" });
                    } catch {
                      /* */
                    }
                  });
                }}
              >
                {t("status.foundryInvSupport", localeId())}
              </button>
              <div class="flex flex-wrap gap-1">
                <For each={foundryFloor().modules.slice(0, 8)}>
                  {(mod) => (
                    <button
                      type="button"
                      class={`cs-chip cs-chip--xs${armedFoundryMod()?.id === mod.id || armedFoundryMod()?.ref === mod.ref ? " is-armed" : ""}`}
                      data-foundry-module={mod.id}
                      data-foundry-module-ref={mod.ref}
                      data-foundry-stamp-chip
                      data-stamp-armed={armedFoundryMod()?.id === mod.id || armedFoundryMod()?.ref === mod.ref ? "1" : "0"}
                      title={t("status.foundryStampTitle", localeId()).replace("{name}", mod.name || mod.ref)}
                      onClick={() => armFoundryModule(mod.id)}
                    >
                      {mod.name || mod.ref}
                    </button>
                  )}
                </For>
              </div>
            </div>
          </Show>

<Show when={wallMeterSnap()}>
            <div class="pointer-events-auto absolute bottom-14 right-3 z-30" data-wall-meter>
              <div class="mb-0.5 text-[9px] font-650 opacity-90" data-wall-job>
                {wallMeterSnap()!.jobTitle}
              </div>
              <div class="flex flex-wrap gap-1">
                <For each={wallMeterSnap()!.chips}>
                  {(ch) => <span class="cs-chip cs-chip--xs">{ch.label}</span>}
                </For>
              </div>
              <Show when={wallMeterSnap()!.stamp}>
                <div class="mt-0.5 max-w-[220px] text-[9px] leading-snug opacity-85" data-wall-stamp-blurb>
                  {wallMeterSnap()!.stamp!.blurb}
                </div>
              </Show>
              <Show when={wallMeterSnap()!.stamp}>
                <button
                  type="button"
                  class="cs-btn cs-btn--xs mt-1"
                  data-width-stamp
                  onClick={() => stampWidthModules()}
                >
                  {t("status.stampWidth", localeId())}
                </button>
                <button
                  type="button"
                  class="cs-btn cs-btn--xs mt-1 ml-1"
                  data-width-chain
                  onClick={() => chainWidthModules()}
                >
                  {t("status.chainWidth", localeId())}
                </button>
              </Show>
              <button
                type="button"
                class="cs-btn cs-btn--xs mt-1 w-full"
                data-wall-meter-support-faq
                onClick={() => {
                  setSettingsSupportOpen(true);
                  setSettingsOpen(true);
                  setStatus(t("status.openSupportFaq", localeId()));
                  queueMicrotask(() => {
                    try {
                      document
                        .querySelector<HTMLElement>("[data-settings-support]")
                        ?.scrollIntoView({ block: "nearest" });
                      document
                        .querySelector<HTMLElement>('[data-support-faq="factory"]')
                        ?.scrollIntoView({ block: "nearest" });
                    } catch {
                      /* */
                    }
                  });
                }}
              >
                {t("status.wallMeterSupport", localeId())}
              </button>
              <Show when={notTipSnap()}>
                <div
                  class="mt-1 max-w-[200px] rounded border border-sky-500/20 bg-sky-500/10 px-2 py-1 text-[9px] leading-snug"
                  data-width-wall-tip
                  data-width-wall-tip-mission={notTipSnap()!.missionId}
                >
                  <div class="font-650 opacity-90" data-width-wall-tip-goal>
                    {notTipSnap()!.goal}
                  </div>
                  <div class="opacity-85" data-width-wall-tip-blurb>
                    {t("width.tipBlurb", localeId())}
                  </div>
                  <button
                    type="button"
                    class="cs-btn cs-btn--xs mt-1 w-full"
                    data-width-wall-tip-support-faq
                    onClick={() => {
                      setSettingsSupportOpen(true);
                      setSettingsOpen(true);
                      setStatus(t("status.openSupportFaq", localeId()));
                      queueMicrotask(() => {
                        try {
                          document
                            .querySelector<HTMLElement>("[data-settings-support]")
                            ?.scrollIntoView({ block: "nearest" });
                          document
                            .querySelector<HTMLElement>('[data-support-faq="hierarchy"]')
                            ?.scrollIntoView({ block: "nearest" });
                        } catch {
                          /* */
                        }
                      });
                    }}
                  >
                    {t("width.tipSupport", localeId())}
                  </button>
                </div>
              </Show>
            </div>
          </Show>
          <Show when={seqCoachSnap() && !labDockOpenChrome()}>
            <div class="pointer-events-auto absolute bottom-14 left-3 z-30 rounded border border-border/50 bg-background/90 p-1.5 text-[9px]" data-seq-coach>
              <div class="font-650 mb-0.5" data-seq-coach-title>
                {t("status.seqCoachTitle", localeId()).replace("{level}", String(seqCoachSnap()!.level))}
              </div>
              <button
                type="button"
                class="cs-btn cs-btn--xs w-full mb-0.5"
                data-seq-coach-support-faq
                onClick={() => {
                  setSettingsSupportOpen(true);
                  setSettingsOpen(true);
                  setStatus(t("status.openSupportFaq", localeId()));
                  queueMicrotask(() => {
                    try {
                      document
                        .querySelector<HTMLElement>("[data-settings-support]")
                        ?.scrollIntoView({ block: "nearest" });
                      document
                        .querySelector<HTMLElement>('[data-support-faq="softlock"]')
                        ?.scrollIntoView({ block: "nearest" });
                    } catch {
                      /* */
                    }
                  });
                }}
              >
                {t("status.seqCoachSupport", localeId())}
              </button>
              <button
                type="button"
                class="cs-btn cs-btn--xs"
                data-seq-add-clock
                onClick={() => setStatus(t("status.placeClockRegister", localeId()))}
              >
                {t("status.addClock", localeId())}
              </button>
              <button
                type="button"
                class="cs-btn cs-btn--xs ml-1"
                data-seq-clock-tree
                onClick={() => distributeClockTree()}
              >{t("status.clockTree", localeId())}</button>
              <button
                type="button"
                class="cs-btn cs-btn--xs ml-1"
                data-seq-edge-step
                data-seq-labels-edge={missionWantsSeqLabels(activeMission()) ? "1" : "0"}
                title={t("status.edgeStepTip", localeId())}
                aria-label={t("status.edgeStepAria", localeId())}
                onClick={() => stepClockEdge()}
              >
                {t("status.edgeStepBtn", localeId())}
              </button>
              <Show when={missionWantsSeqLabels(activeMission())}>
                <p class="mt-0.5 max-w-[16rem] text-[8px] leading-snug opacity-80" data-seq-edge-tip>
                  {t("status.edgeStepTip", localeId())}
                </p>
                <button
                  type="button"
                  class="cs-btn cs-btn--xs mt-1 w-full"
                  data-seq-edge-tip-support-faq
                  onClick={() => {
                    setSettingsSupportOpen(true);
                    setSettingsOpen(true);
                    setStatus(t("status.openSupportFaq", localeId()));
                    queueMicrotask(() => {
                      try {
                        document
                          .querySelector<HTMLElement>("[data-settings-support]")
                          ?.scrollIntoView({ block: "nearest" });
                        document
                          .querySelector<HTMLElement>('[data-support-faq="testStructure"]')
                          ?.scrollIntoView({ block: "nearest" });
                      } catch {
                        /* */
                      }
                    });
                  }}
                >
                  {t("status.edgeStepSupport", localeId())}
                </button>
              </Show>
              <div class="mt-1" data-edge-wave data-timing-coach>
                <span class="opacity-80">{edgeWaveStrip().edges.join("") || t("status.waveIdle", localeId())}</span>
                <button
                  type="button"
                  class="cs-btn cs-btn--xs ml-1"
                  data-edge-wave-data-tick
                  onClick={() => {
                    if (!simRunning()) setSimRunning(true);
                    try {
                      runSim();
                    } catch {
                      /* */
                    }
                    const vals = sampleSeqLabeledValues();
                    setEdgeWave([]);
                    setEdgeWave((w) =>
                      pushEdgeWaveSample(w, {
                        t: 1,
                        edge: "tick",
                        values: {
                          ...vals,
                          CLK: String(clockPhase()),
                          D: vals.D ?? vals.d ?? "0",
                        },
                      }),
                    );
                  }}
                >
                  {t("status.edgeTickBtn", localeId())}
                </button>
                <Show when={timingCoachSnap()}>
                  <div class="mt-0.5 max-w-[240px] text-[9px] leading-snug opacity-90" data-timing-blurb>
                    {timingCoachSnap()!.blurb}
                  </div>
                  <div class="mt-0.5 flex flex-wrap gap-1" data-timing-chips>
                    <For each={timingCoachSnap()!.chips}>
                      {(ch) => (
                        <span
                          class={`cs-chip cs-chip--xs ${ch.ok ? "" : "opacity-90"}`}
                          data-timing-chip={ch.id}
                          data-timing-chip-ok={ch.ok ? "1" : "0"}
                        >
                          {ch.label}
                        </span>
                      )}
                    </For>
                  </div>
                </Show>
              </div>
            </div>
          </Show>
          <Show when={completedCountChrome() >= 5}>
            <button
              type="button"
              class="pointer-events-auto absolute left-3 top-3 z-30 cs-btn cs-btn--xs"
              data-foundry-floor-nav
              data-foundry-palette
              data-foundry-bay
              onClick={() => {
                armFoundryModule("latest");
                goFoundryFloorNav();
              }}
            >{t("status.foundryFloorBtn", localeId())}</button>
          </Show>
          <Show when={shouldShowStatusInFocus(status())}>
            <div
              class="pointer-events-none absolute left-1/2 top-2 z-20 -translate-x-1/2 text-[10px] opacity-70"
              data-status-bar
            >
              {status()}
            </div>
          </Show>

          <LabCoachDock
            missionId={activeMission()?.id ?? null}
            completedCount={(loadMissionProgress() as { completed?: string[] }).completed?.length ?? 0}
            {...(loadCampaign().difficulty
              ? { pathDifficulty: loadCampaign().difficulty }
              : {})}
            onStatus={(msg) => setStatus(msg)}
            onApplyBoard={() => {
              const m = activeMission();
              if (!m) return;
              try {
                seedMissionBoard(m, { force: true });
                setStatus(t("status.seedApplied", localeId()));
              } catch {
                try {
                  seedMissionBoard(m);
                } catch {
                  setStatus(t("status.seedApplyFailed", localeId()));
                }
              }
            }}
          />
<Show when={clearedToast()}>
            <div
              class="cs-toast-wrap pointer-events-none absolute inset-x-0 top-16 z-50 flex justify-center"
              data-mission-cleared-toast
            >
              <div class="cs-toast pointer-events-auto flex max-w-[min(400px,92vw)] flex-col gap-2" role="status">
                <div>
                  <span class="cs-toast-kicker">{t("clear.kicker", localeId())}</span>
                  <span class="cs-toast-title">{clearedToast()!.title}</span>
                  <span class="cs-toast-next">
                    {clearedToast()!.nextTitle
                      ? `${t("clear.nextUp", localeId())} ${clearedToast()!.nextTitle}`
                      : pathChoiceNeeded()
                        ? t("clear.certPickPath", localeId())
                        : t("clear.reviewBoard", localeId())}
                  </span>
                  <Show when={!!clearedToast()!.takeaway}>
                    <span class="mt-1 block text-[11px] leading-snug text-sky-100/90" data-clear-takeaway>
                      <span class="font-700 text-sky-200/95">{t("clear.whyHolds", localeId())}</span>
                      {clearedToast()!.takeaway}
                    </span>
                  </Show>
                  <Show when={notTipSnap()}>
                    <div
                      class="mt-1 rounded border border-emerald-500/20 bg-emerald-500/10 px-2 py-1 text-[9px] leading-snug"
                      data-clear-tip
                      data-clear-tip-mission={notTipSnap()!.missionId}
                    >
                      <div class="font-mono opacity-90" data-clear-tip-truth>
                        {notTipSnap()!.truth}
                      </div>
                      <div class="opacity-80" data-clear-tip-blurb>
                        {notTipSnap()!.blurb}
                      </div>
                      <button
                        type="button"
                        class="cs-btn cs-btn--xs mt-1 w-full"
                        data-clear-tip-support-faq
                        onClick={() => {
                          setSettingsSupportOpen(true);
                          setSettingsOpen(true);
                          setStatus(t("status.openSupportFaq", localeId()));
                          queueMicrotask(() => {
                            try {
                              document
                                .querySelector<HTMLElement>("[data-settings-support]")
                                ?.scrollIntoView({ block: "nearest" });
                              document
                                .querySelector<HTMLElement>('[data-support-faq="progress"]')
                                ?.scrollIntoView({ block: "nearest" });
                            } catch {
                              /* */
                            }
                          });
                        }}
                      >
                        {t("clear.tipSupport", localeId())}
                      </button>
                    </div>
                  </Show>
                </div>
                <Show when={!!clearedToast()!.offerFold}>
                  <button
                    type="button"
                    class="cs-btn cs-btn--sm w-full"
                    data-clear-fold-module
                    data-make-chip
                    data-fold-module-clear
                    onClick={() => {
                      // Select all foldable parts then fold
                      if (!binding) return;
                      const ids = listComponents(binding)
                        .filter((c) => c.typeId !== CONTRACT_TYPE)
                        .map((c) => c.id as string);
                      setSelectedIds(ids);
                      void foldModule().then(() => {
                        setClearedToast((t) => (t ? { ...t, offerFold: false } : t));
                      });
                    }}
                  >
                    {t("clear.foldModule", localeId())}
                    <span class="mt-0.5 block text-[10px] font-400 opacity-80">
                      {t("clear.foldHint", localeId())}
                    </span>
                  </button>
                </Show>
                <Show when={!clearedToast()!.offerFold}>
                  <div
                    class="mt-1 rounded border border-emerald-500/20 bg-emerald-500/10 px-2 py-1 text-[9px] leading-snug"
                    data-clear-factory-tip
                  >
                    <div class="font-650 opacity-90" data-clear-factory-tip-goal>
                      {t("living.makeChipTip", localeId())}
                    </div>
                    <div class="opacity-80" data-clear-factory-tip-blurb>
                      {t("clear.foldHint", localeId())}
                    </div>
                    <button
                      type="button"
                      class="cs-btn cs-btn--xs mt-1 w-full"
                      data-clear-factory-tip-support-faq
                      onClick={() => {
                        setSettingsSupportOpen(true);
                        setSettingsOpen(true);
                        setStatus(t("status.openSupportFaq", localeId()));
                        queueMicrotask(() => {
                          try {
                            document
                              .querySelector<HTMLElement>("[data-settings-support]")
                              ?.scrollIntoView({ block: "nearest" });
                            document
                              .querySelector<HTMLElement>('[data-support-faq="factory"]')
                              ?.scrollIntoView({ block: "nearest" });
                          } catch {
                            /* */
                          }
                        });
                      }}
                    >
                      {t("clear.factoryTipSupport", localeId())}
                    </button>
                  </div>
                </Show>
                <Show
                  when={
                    !!clearedToast()!.nextId &&
                    missionTrackOf(
                      MISSIONS.find((x) => x.id === clearedToast()!.nextId) || {
                        id: clearedToast()!.nextId!,
                      },
                    ) === "explain"
                  }
                >
                  <div
                    class="mt-1 rounded border border-sky-500/25 bg-sky-500/10 px-2 py-1 text-[9px] leading-snug"
                    data-clear-explain-tip
                  >
                    <div class="font-650 opacity-90" data-clear-explain-tip-goal>
                      {t("spine.nextExplainTip", localeId())}
                    </div>
                    <div class="opacity-80" data-clear-explain-tip-blurb>
                      {t("clear.explainDeskBlurb", localeId())}
                    </div>
                    <button
                      type="button"
                      class="cs-btn cs-btn--xs mt-1 w-full"
                      data-clear-explain-tip-support-faq
                      onClick={() => {
                        setSettingsSupportOpen(true);
                        setSettingsOpen(true);
                        setStatus(t("status.openSupportFaq", localeId()));
                        queueMicrotask(() => {
                          try {
                            document
                              .querySelector<HTMLElement>("[data-settings-support]")
                              ?.scrollIntoView({ block: "nearest" });
                            document
                              .querySelector<HTMLElement>('[data-support-faq="progress"]')
                              ?.scrollIntoView({ block: "nearest" });
                          } catch {
                            /* */
                          }
                        });
                      }}
                    >
                      {t("clear.explainTipSupport", localeId())}
                    </button>
                  </div>
                </Show>
                <Show when={!!clearedToast()!.nextId}>
                  <button
                    type="button"
                    class="cs-btn cs-btn--sm w-full"
                    data-next-mission
                    data-next-mission-track={
                      missionTrackOf(
                        MISSIONS.find((x) => x.id === clearedToast()!.nextId) || {
                          id: clearedToast()!.nextId!,
                        },
                      ) ?? "lab"
                    }
                    onClick={() => {
                      const id = clearedToast()!.nextId;
                      setClearedToast(null);
                      if (id) {
                        try {
                          goNextMission();
                        } catch {
                          openMissionById(id, { forceSeed: true });
                        }
                      }
                    }}
                  >
                    {clearAdvanceLabel(
                      clearAdvanceLeft(),
                      `${t("clear.nextMissionBtn", localeId())}${
                        clearedToast()!.nextTitle ? ` · ${clearedToast()!.nextTitle}` : ""
                      }`,
                    )}
                  </button>
                </Show>
                <Show when={!clearedToast()!.nextId && !!clearedToast()!.spineDone}>
                  <button
                    type="button"
                    class="cs-btn cs-btn--sm w-full"
                    data-spine-complete
                    onClick={() => {
                      setClearedToast(null);
                      setActiveMission(null);
                      try {
                        setActiveMissionId("");
                      } catch {
                        /* optional */
                      }
                      try {
                        sessionStorage.removeItem(`cs:mission:${props.project.id}`);
                        sessionStorage.setItem(`cs:seed:${props.project.id}`, "blank");
                        sessionStorage.setItem(`cs:freePlay:${props.project.id}`, "1");
                      } catch {
                        /* private */
                      }
                      try {
                        const prog = loadMissionProgress();
                        saveMissionProgress({ ...prog, activeId: "" });
                      } catch {
                        /* ignore */
                      }
                      setBlueprintMode(false);
                      setMissionCheck(null);
                      setInspectorTab("mission");
                      setRightPanelOpen(true);
                      setStatus(
                        t("status.spineComplete", localeId())
                          + " · "
                          + t("status.freePlay", localeId()),
                      );
                    }}
                  >
                    {t("rail.spineFree", localeId())}
                  </button>
                </Show>
                <button
                  type="button"
                  class="w-full py-1 text-center text-[11px] text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
                  data-keep-reviewing
                  data-review-circuit
                  onClick={() => setClearedToast(null)}
                >
                  {t("clear.keepReviewing", localeId())}
                </button>
              </div>
            </div>
          </Show>

<Show when={pathChoiceNeeded()}>
            <div
              class="cs-toast-wrap pointer-events-none absolute inset-x-0 top-20 z-50 flex justify-center"
              data-path-choice-toast
            >
              <div class="cs-toast pointer-events-auto flex max-w-[min(400px,92vw)] flex-col gap-2" role="status">
                <div>
                  <span class="cs-toast-kicker">{t("clear.certComplete", localeId())}</span>
                  <span class="cs-toast-title">{t("path.chooseToast", localeId())}</span>
                  <span class="cs-toast-next">
                    {t("rail.unlockStage1Mit", localeId())}
                  </span>
                  <div
                    class="mt-1 rounded border border-emerald-500/20 bg-emerald-500/10 px-2 py-1 text-[9px] leading-snug"
                    data-path-choice-tip
                  >
                    <div class="font-650 opacity-90" data-path-choice-tip-goal>
                      {t("toast.pathChoiceGoal", localeId())}
                    </div>
                    <div class="opacity-85" data-path-choice-tip-blurb>
                      {t("toast.pathChoiceBlurb", localeId())}
                    </div>
                    <button
                      type="button"
                      class="cs-btn cs-btn--xs mt-1 w-full"
                      data-path-choice-tip-support-faq
                      onClick={() => {
                        setSettingsSupportOpen(true);
                        setSettingsOpen(true);
                        setStatus(t("status.openSupportFaq", localeId()));
                        queueMicrotask(() => {
                          try {
                            document
                              .querySelector<HTMLElement>("[data-settings-support]")
                              ?.scrollIntoView({ block: "nearest" });
                            document
                              .querySelector<HTMLElement>('[data-support-faq="pathChoice"]')
                              ?.scrollIntoView({ block: "nearest" });
                          } catch {
                            /* */
                          }
                        });
                      }}
                    >
                      {t("toast.pathChoiceSupport", localeId())}
                    </button>
                  </div>
                </div>
                <button
                  type="button"
                  class="cs-btn cs-btn--sm w-full"
                  data-path-continue
                  data-path-pick="logic_only"
                  onClick={() => {
                    setClearedToast(null);
                    chooseArchitecturePath("logic_only", "standard");
                    setCampaignTick((n) => n + 1);
                    try {
                      grantAchievement("path_walker");
                    } catch {
                      /* */
                    }
                    try {
                      const camp = loadCampaign();
                      const st = currentStage(camp.completed || completedMissions());
                      const first = st?.labPath?.[0] ?? "sf.alu-or";
                      openMissionById(String(first), { forceSeed: true });
                      setStatus(t("status.pathLogicCraft", localeId()));
                    } catch {
                      setStatus(t("status.pathChosen", localeId()));
                    }
                    setInspectorTab("mission");
                    setRightOpen(true);
                  }}
                >
                  {t("cta.continueBoolean", localeId())}
                </button>
                <button
                  type="button"
                  class="cs-btn cs-btn--sm w-full"
                  data-path-open-quest
                  onClick={() => {
                    setClearedToast(null);
                    setInspectorTab("mission");
                    setRightOpen(true);
                    setStatus(t("status.questArchCards", localeId()));
                  }}
                  data-path-see-all
                >
                  {t("cta.seeAllPaths", localeId())}
                </button>
                <button
                  type="button"
                  class="cs-btn cs-btn--sm w-full"
                  data-path-choice-support-faq
                  onClick={() => {
                    setSettingsSupportOpen(true);
                    setSettingsOpen(true);
                    setStatus(t("status.openSupportFaq", localeId()));
                    queueMicrotask(() => {
                      try {
                        document
                          .querySelector<HTMLElement>("[data-settings-support]")
                          ?.scrollIntoView({ block: "nearest" });
                        document
                          .querySelector<HTMLElement>('[data-support-faq="pathChoice"]')
                          ?.scrollIntoView({ block: "nearest" });
                      } catch {
                        /* */
                      }
                    });
                  }}
                >
                  {t("path.choiceSupport", localeId())}
                </button>
              </div>
            </div>
          </Show>

<Show
            when={(() => {
              const m = activeMission();
              if (!m) return false;
              // Stuck rescue owns the center — don't cover Restore seed
              if (stuckOpen()) return false;
              // Cleared toast owns the center — don't stack a second primary CTA
              if (clearedToast()) return false;
              // Use mission store only — campaign merge can mark future certs done and hide coaches
              const done = new Set(
                loadMissionProgress().completed.map(String).concat(completedMissions()),
              );
              if (done.has(m.id)) return false;
              if (m.id === "sf.blink" || m.id === "sf.first-light" || m.id === "sf.inverter") return true;
              if (m.id === "sf.and" || m.id === "sf.mux21" || m.id === "sf.half-add") return true;
              if (m.id === "sf.full-add" || m.id === "sf.cmp-eq") return true;
              if (m.id === "sf.code-and" || m.id === "sf.cmos-inv") return true;
              if (m.id === "sf.or-static" || m.id === "sf.voltage" || m.id === "sf.fsm-door") return true;
              if (m.id === "sf.fsm-toggle" || m.id === "sf.shift-reg" || m.id === "sf.gate1-boss") return true;
              if (m.id === "sf.rv32i-sum") return !coreLabPassed("sum3");
              if (m.id === "sf.reg-hold" || m.id === "sf.timing-delay") return true;
              if (m.id === "sf.alu-or") return true;
              if (m.id === "sf.kmap2") return true;
              if (m.id === "sf.pla-sop") return true;
              if (m.id === "sf.shift2") return true;
              if (m.id === "sf.counter4") return true;
              if (m.id === "sf.ring3") return true;
              if (m.id === "sf.gray2") return true;
              if (m.id === "sf.setup-hold") return true;
              if (m.id === "sf.uart-shift") return true;
              if (m.id === "sf.alu-w4" || m.id === "sf.add-w4" || m.id === "sf.alu-w8") return true;
              if (m.id === "sf.reg-w4") return true;
              if (m.id === "sf.datapath1" || m.id === "sf.handshake") return true;
              if (m.id === "sf.branch-pc" || m.id === "sf.regfile2") return true;
              if (
                m.id === "sf.rv-decode" ||
                m.id === "sf.rv32i-build" ||
                m.id === "sf.rv-explain" ||
                m.id === "sf.pipe-hazard" ||
                m.id === "sf.cpi-reflect" ||
                m.id === "sf.path-synth"
              )
                return true;
              // sf.rv32i-sum already covered by needsCoreLabSum / postboss earlier
              if (m.id === "sf.rv32i-sum") return !coreLabPassed("sum3");
              return false;
            })()}
          >
            <div
              class="cs-toast-wrap pointer-events-none absolute inset-x-0 top-24 z-40 flex justify-center"
              data-postboss-coach
            >
              <div class="cs-toast pointer-events-auto flex max-w-[min(400px,92vw)] flex-col gap-2" role="status">
                <div>
                  <span class="cs-toast-kicker">
                    {activeMission()!.id === "sf.rv32i-sum"
                      ? "Core lab"
                      : activeMission()!.id === "sf.blink" ||
                          activeMission()!.id === "sf.first-light" ||
                          activeMission()!.id === "sf.inverter"
                        ? t("coach.firstHour", localeId())
                        : activeMission()!.id === "sf.pipe-hazard" ||
                          activeMission()!.id === "sf.cpi-reflect" ||
                          activeMission()!.id === "sf.path-synth"
                        ? t("coach.stageN", localeId()).replace("{n}", "6")
                        : activeMission()!.id === "sf.rv-decode" ||
                            activeMission()!.id === "sf.rv32i-build" ||
                            activeMission()!.id === "sf.rv-explain" ||
                            activeMission()!.id === "sf.rv32i-sum"
                          ? t("coach.stageN", localeId()).replace("{n}", "5")
                          : activeMission()!.id === "sf.datapath1" ||
                              activeMission()!.id === "sf.branch-pc" ||
                              activeMission()!.id === "sf.regfile2" ||
                              activeMission()!.id === "sf.handshake"
                            ? t("coach.stageN", localeId()).replace("{n}", "4")
                        : activeMission()!.id === "sf.alu-w4" ||
                            activeMission()!.id === "sf.add-w4" ||
                            activeMission()!.id === "sf.reg-w4" ||
                            activeMission()!.id === "sf.alu-w8"
                          ? t("coach.stageN", localeId()).replace("{n}", "3")
                        : activeMission()!.id === "sf.counter4" ||
                            activeMission()!.id === "sf.gray2" ||
                            activeMission()!.id === "sf.setup-hold" ||
                            activeMission()!.id === "sf.uart-shift"
                          ? t("coach.stageN", localeId()).replace("{n}", "2")
                        : activeMission()!.id === "sf.shift2" ||
                            activeMission()!.id === "sf.pla-sop" ||
                            activeMission()!.id === "sf.kmap2" ||
                            activeMission()!.id === "sf.alu-or"
                          ? t("coach.stageN", localeId()).replace("{n}", "1")
                          : activeMission()!.id === "sf.timing-delay"
                            ? "Timing"
                            : "Register"}
                  </span>
                  <span class="cs-toast-title">
                    {coachTitleLabel(activeMission()!.id, localeId())}
                  </span>
                </div>
                <button
                  type="button"
                  class="cs-btn cs-btn--sm w-full"
                  data-wire-bridge
                  data-postboss-cta
                  onClick={() => {
                    if (!binding) return;
                    const mid = activeMission()?.id;
                    const missionNow = activeMission();
                    // MIT commit-then-verify: lock first-row expected bits for every requirePrediction coach.
                    if (
                      missionNow?.requirePrediction &&
                      !getPredictionLocked() &&
                      (missionNow.outputs?.length ?? 0) > 0
                    ) {
                      const row = missionNow.rows?.[0];
                      const draft: Record<string, "0" | "1"> = {};
                      if (row?.out) {
                        for (const k of missionNow.outputs) {
                          const v = row.out[k];
                          if (v === "0" || v === "1") draft[k] = v;
                        }
                      }
                      if (Object.keys(draft).length === missionNow.outputs.length) {
                        setPredDraft(draft);
                        setPredictionLocked(true);
                        try {
                          patchSession({ predictionLocked: true });
                        } catch {
                          /* */
                        }
                      }
                    }
                    const comps = listComponents(binding).map((c) => ({
                      id: String(c.id),
                      typeId: c.typeId,
                      x: c.x,
                      y: c.y,
                      label: c.label}));
                    if (mid === "sf.blink" || mid === "sf.first-light" || mid === "sf.inverter") {
                      if (!getPredictionLocked()) {
                        setPredDraft({ Y: "1" });
                        setPredictionLocked(true);
                        try { patchSession({ predictionLocked: true }); } catch { /* */ }
                      }
                      let plan = firstLightTextbookPlan(comps);
                      if (!plan) { setStatus(t("status.needLabels", localeId()).replace("{labels}", placeLabelsCopy('A and Y', localeId()))); return; }
                      for (const p of plan.places) placeComponent(binding, p.typeId, { x: p.x, y: p.y });
                      const comps2 = listComponents(binding).map((c) => ({
                        id: String(c.id), typeId: c.typeId, x: c.x, y: c.y, label: c.label}));
                      plan = firstLightTextbookPlan(comps2);
                      if (!plan) return;
                      for (const w of plan.wires) addWire(binding, w);
                      setTool("select");
                      setStatus(t("status.firstLightWired", localeId()));
                    } else if (mid === "sf.and") {
                      if (!getPredictionLocked()) {
                        setPredDraft({ Y: "0" });
                        setPredictionLocked(true);
                        try { patchSession({ predictionLocked: true }); } catch { /* */ }
                      }
                      let plan = andTextbookPlan(comps);
                      if (!plan) { setStatus(t("status.needLabels", localeId()).replace("{labels}", placeLabelsCopy('A/B and Y', localeId()))); return; }
                      for (const p of plan.places) {
                        placeComponent(binding, p.typeId, { x: p.x, y: p.y });
                      }
                      // Yjs/place can lag one tick — re-list and force AND if missing
                      let comps2 = listComponents(binding).map((c) => ({
                        id: String(c.id),
                        typeId: c.typeId,
                        x: c.x,
                        y: c.y,
                        label: c.label}));
                      if (!comps2.some((c) => c.typeId === "C-AND") && plan.places[0]) {
                        const p0 = plan.places[0]!;
                        placeComponent(binding, "C-AND", { x: p0.x, y: p0.y });
                        comps2 = listComponents(binding).map((c) => ({
                          id: String(c.id),
                          typeId: c.typeId,
                          x: c.x,
                          y: c.y,
                          label: c.label}));
                      }
                      if (!comps2.some((c) => c.typeId === "C-AND")) {
                        setStatus(t("status.couldNotPlaceAnd", localeId()));
                        return;
                      }
                      plan = andTextbookPlan(comps2);
                      if (!plan) return;
                      for (const w of plan.wires) addWire(binding, w);
                      setTool("select");
                      setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy('AND gate wired', localeId())));
                    } else if (mid === "sf.or-cover") {
                      if (!getPredictionLocked()) {
                        setPredDraft({ Y: "0" });
                        setPredictionLocked(true);
                        try { patchSession({ predictionLocked: true }); } catch { /* */ }
                      }
                      let plan = orCoverTextbookPlan(comps);
                      if (!plan) { setStatus(t("status.needLabels", localeId()).replace("{labels}", placeLabelsCopy('A/B and Y', localeId()))); return; }
                      for (const p of plan.places) {
                        placeComponent(binding, p.typeId, { x: p.x, y: p.y });
                      }
                      // Yjs/place can lag one tick — re-list and force OR if missing
                      let comps2 = listComponents(binding).map((c) => ({
                        id: String(c.id),
                        typeId: c.typeId,
                        x: c.x,
                        y: c.y,
                        label: c.label}));
                      if (!comps2.some((c) => c.typeId === "C-OR") && plan.places[0]) {
                        const p0 = plan.places[0]!;
                        placeComponent(binding, "C-OR", { x: p0.x, y: p0.y });
                        comps2 = listComponents(binding).map((c) => ({
                          id: String(c.id),
                          typeId: c.typeId,
                          x: c.x,
                          y: c.y,
                          label: c.label}));
                      }
                      if (!comps2.some((c) => c.typeId === "C-OR")) {
                        setStatus(t("status.couldNotPlaceAnd", localeId()));
                        return;
                      }
                      plan = orCoverTextbookPlan(comps2);
                      if (!plan) return;
                      for (const w of plan.wires) addWire(binding, w);
                      setTool("select");
                      setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy('OR gate wired', localeId())));
                    
                    } else if (binarySpineSpec(mid)) {
                      if (!getPredictionLocked()) {
                        setPredDraft({ Y: "0" });
                        setPredictionLocked(true);
                        try { patchSession({ predictionLocked: true }); } catch { /* */ }
                      }
                      const spec0 = binarySpineSpec(mid)!;
                      let plan = binarySpineTextbookPlan(mid, comps);
                      if (!plan) { setStatus(t("status.needLabels", localeId()).replace("{labels}", placeLabelsCopy(`${spec0.aLabel}/${spec0.bLabel} and ${spec0.yLabel}`, localeId()))); return; }
                      for (const p of plan.places) {
                        placeComponent(binding, p.typeId, { x: p.x, y: p.y });
                      }
                      let comps2 = listComponents(binding).map((c) => ({
                        id: String(c.id),
                        typeId: c.typeId,
                        x: c.x,
                        y: c.y,
                        label: c.label}));
                      if (!comps2.some((c) => c.typeId === spec0.gateType) && plan.places[0]) {
                        const p0 = plan.places[0]!;
                        placeComponent(binding, spec0.gateType, { x: p0.x, y: p0.y });
                        comps2 = listComponents(binding).map((c) => ({
                          id: String(c.id),
                          typeId: c.typeId,
                          x: c.x,
                          y: c.y,
                          label: c.label}));
                      }
                      if (!comps2.some((c) => c.typeId === spec0.gateType)) {
                        setStatus(t("status.couldNotPlaceAnd", localeId()));
                        return;
                      }
                      plan = binarySpineTextbookPlan(mid, comps2);
                      if (!plan) return;
                      for (const w of plan.wires) addWire(binding, w);
                      setTool("select");
                      setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy(spec0.gateType === "C-OR" ? "OR gate wired" : "AND gate wired", localeId())));
                    } else if (muxSpineSpec(mid)) {
                      if (!getPredictionLocked()) {
                        setPredDraft({ Y: "0" });
                        setPredictionLocked(true);
                        try { patchSession({ predictionLocked: true }); } catch { /* */ }
                      }
                      const ms = muxSpineSpec(mid)!;
                      let plan = muxSpineTextbookPlan(mid, comps);
                      if (!plan) { setStatus(t("status.needLabels", localeId()).replace("{labels}", placeLabelsCopy(`${ms.d0}/${ms.d1}/${ms.sel} and ${ms.y}`, localeId()))); return; }
                      for (const p of plan.places) placeComponent(binding, p.typeId, { x: p.x, y: p.y });
                      let comps2 = listComponents(binding).map((c) => ({
                        id: String(c.id), typeId: c.typeId, x: c.x, y: c.y, label: c.label}));
                      if (!comps2.some((c) => c.typeId === "C-MUX2") && plan.places[0]) {
                        const p0 = plan.places[0]!;
                        placeComponent(binding, "C-MUX2", { x: p0.x, y: p0.y });
                        comps2 = listComponents(binding).map((c) => ({
                          id: String(c.id), typeId: c.typeId, x: c.x, y: c.y, label: c.label}));
                      }
                      plan = muxSpineTextbookPlan(mid, comps2);
                      if (!plan) return;
                      for (const w of plan.wires) addWire(binding, w);
                      setTool("select");
                      setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy("MUX wired", localeId())));
                    } else if (mid === "sf.two-ff") {
                      if (!getPredictionLocked()) {
                        setPredDraft({ Y: "0" });
                        setPredictionLocked(true);
                        try { patchSession({ predictionLocked: true }); } catch { /* */ }
                      }
                      let plan = twoFfTextbookPlan(comps);
                      if (!plan) { setStatus(t("status.needLabels", localeId()).replace("{labels}", placeLabelsCopy("ASYNC/CLK and S1/SYNC", localeId()))); return; }
                      for (const p of plan.places) placeComponent(binding, p.typeId, { x: p.x, y: p.y });
                      let comps2 = listComponents(binding).map((c) => ({
                        id: String(c.id), typeId: c.typeId, x: c.x, y: c.y, label: c.label}));
                      while (comps2.filter((c) => c.typeId === "C-REGISTER").length < 2) {
                        placeComponent(binding, "C-REGISTER", { x: 320 + comps2.filter((c) => c.typeId === "C-REGISTER").length * 140, y: 160 });
                        comps2 = listComponents(binding).map((c) => ({
                          id: String(c.id), typeId: c.typeId, x: c.x, y: c.y, label: c.label}));
                      }
                      plan = twoFfTextbookPlan(comps2);
                      if (!plan) return;
                      for (const w of plan.wires) addWire(binding, w);
                      setTool("select");
                      setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy("Two-flop sync assembled", localeId())));

                    } else if (mid === "sf.edge-rise") {
                      if (!getPredictionLocked()) {
                        setPredDraft({ Y: "0" });
                        setPredictionLocked(true);
                        try { patchSession({ predictionLocked: true }); } catch { /* */ }
                      }
                      let plan = edgeRiseTextbookPlan(comps);
                      if (!plan) { setStatus(t("status.needLabels", localeId()).replace("{labels}", placeLabelsCopy("A/CLK and Y", localeId()))); return; }
                      for (const p of plan.places) placeComponent(binding, p.typeId, { x: p.x, y: p.y });
                      let comps2 = listComponents(binding).map((c) => ({
                        id: String(c.id), typeId: c.typeId, x: c.x, y: c.y, label: c.label}));
                      plan = edgeRiseTextbookPlan(comps2);
                      if (!plan) return;
                      for (const w of plan.wires) addWire(binding, w);
                      setTool("select");
                      setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy("Rising edge detector assembled", localeId())));
                    } else if (mid === "sf.sr-nor") {
                      if (!getPredictionLocked()) {
                        setPredDraft({ Y: "0" });
                        setPredictionLocked(true);
                        try { patchSession({ predictionLocked: true }); } catch { /* */ }
                      }
                      let plan = srNorTextbookPlan(comps);
                      if (!plan) { setStatus(t("status.needLabels", localeId()).replace("{labels}", placeLabelsCopy("S/R and Q", localeId()))); return; }
                      for (const p of plan.places) placeComponent(binding, p.typeId, { x: p.x, y: p.y });
                      let comps2 = listComponents(binding).map((c) => ({
                        id: String(c.id), typeId: c.typeId, x: c.x, y: c.y, label: c.label}));
                      plan = srNorTextbookPlan(comps2);
                      if (!plan) return;
                      for (const w of plan.wires) addWire(binding, w);
                      setTool("select");
                      setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy("NOR SR latch assembled", localeId())));
                    } else if (mid === "sf.counter2") {
                      if (!getPredictionLocked()) {
                        setPredDraft({ Y: "0" });
                        setPredictionLocked(true);
                        try { patchSession({ predictionLocked: true }); } catch { /* */ }
                      }
                      let plan = counter2TextbookPlan(comps);
                      if (!plan) { setStatus(t("status.needLabels", localeId()).replace("{labels}", placeLabelsCopy("CLK and Q0/Q1", localeId()))); return; }
                      for (const p of plan.places) placeComponent(binding, p.typeId, { x: p.x, y: p.y });
                      let comps2 = listComponents(binding).map((c) => ({
                        id: String(c.id), typeId: c.typeId, x: c.x, y: c.y, label: c.label}));
                      plan = counter2TextbookPlan(comps2);
                      if (!plan) return;
                      for (const w of plan.wires) addWire(binding, w);
                      setTool("select");
                      setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy("2-bit counter assembled", localeId())));

                    } else if (mid === "sf.cmp-gt") {
                      if (!getPredictionLocked()) {
                        setPredDraft({ Y: "0" });
                        setPredictionLocked(true);
                        try { patchSession({ predictionLocked: true }); } catch { /* */ }
                      }
                      let plan = cmpGtTextbookPlan(comps);
                      if (!plan) { setStatus(t("status.needLabels", localeId()).replace("{labels}", placeLabelsCopy("A/B and Y", localeId()))); return; }
                      for (const p of plan.places) placeComponent(binding, p.typeId, { x: p.x, y: p.y });
                      let comps2 = listComponents(binding).map((c) => ({
                        id: String(c.id), typeId: c.typeId, x: c.x, y: c.y, label: c.label}));
                      plan = cmpGtTextbookPlan(comps2);
                      if (!plan) return;
                      for (const w of plan.wires) addWire(binding, w);
                      setTool("select");
                      setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy("GT comparator assembled", localeId())));
                    } else if (mid === "sf.setup-live" || mid === "sf.reg-hold") {
                      if (!getPredictionLocked()) {
                        setPredDraft({ Y: "0" });
                        setPredictionLocked(true);
                        try { patchSession({ predictionLocked: true }); } catch { /* */ }
                      }
                      let plan = setupLiveTextbookPlan(comps);
                      if (!plan) { setStatus(t("status.needLabels", localeId()).replace("{labels}", placeLabelsCopy("D/CLK and Q", localeId()))); return; }
                      for (const p of plan.places) placeComponent(binding, p.typeId, { x: p.x, y: p.y });
                      let comps2 = listComponents(binding).map((c) => ({
                        id: String(c.id), typeId: c.typeId, x: c.x, y: c.y, label: c.label}));
                      plan = setupLiveTextbookPlan(comps2);
                      if (!plan) return;
                      for (const w of plan.wires) addWire(binding, w);
                      setTool("select");
                      setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy("Register hold assembled", localeId())));
                    } else if (mid === "sf.seq-10") {
                      if (!getPredictionLocked()) {
                        setPredDraft({ Y: "0" });
                        setPredictionLocked(true);
                        try { patchSession({ predictionLocked: true }); } catch { /* */ }
                      }
                      let plan = seq10TextbookPlan(comps);
                      if (!plan) { setStatus(t("status.needLabels", localeId()).replace("{labels}", placeLabelsCopy("A/CLK and Y", localeId()))); return; }
                      for (const p of plan.places) placeComponent(binding, p.typeId, { x: p.x, y: p.y });
                      let comps2 = listComponents(binding).map((c) => ({
                        id: String(c.id), typeId: c.typeId, x: c.x, y: c.y, label: c.label}));
                      plan = seq10TextbookPlan(comps2);
                      if (!plan) return;
                      for (const w of plan.wires) addWire(binding, w);
                      setTool("select");
                      setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy("Seq-10 detector assembled", localeId())));
                    } else if (mid === "sf.rom-lut") {
                      if (!getPredictionLocked()) {
                        setPredDraft({ Y: "0" });
                        setPredictionLocked(true);
                        try { patchSession({ predictionLocked: true }); } catch { /* */ }
                      }
                      let plan = romLutTextbookPlan(comps);
                      if (!plan) { setStatus(t("status.needLabels", localeId()).replace("{labels}", placeLabelsCopy("A/B and Y", localeId()))); return; }
                      for (const p of plan.places) placeComponent(binding, p.typeId, { x: p.x, y: p.y });
                      let comps2 = listComponents(binding).map((c) => ({
                        id: String(c.id), typeId: c.typeId, x: c.x, y: c.y, label: c.label}));
                      plan = romLutTextbookPlan(comps2);
                      if (!plan) return;
                      for (const w of plan.wires) addWire(binding, w);
                      setTool("select");
                      setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy("XOR LUT assembled", localeId())));

                    } else if (mid === "sf.pri-enc") {
                      if (!getPredictionLocked()) {
                        setPredDraft({ Y: "0" });
                        setPredictionLocked(true);
                        try { patchSession({ predictionLocked: true }); } catch { /* */ }
                      }
                      let plan = priEncTextbookPlan(comps);
                      if (!plan) { setStatus(t("status.needLabels", localeId()).replace("{labels}", placeLabelsCopy("A/B and Y1/Y0/V", localeId()))); return; }
                      for (const p of plan.places) placeComponent(binding, p.typeId, { x: p.x, y: p.y });
                      let comps2 = listComponents(binding).map((c) => ({
                        id: String(c.id), typeId: c.typeId, x: c.x, y: c.y, label: c.label}));
                      plan = priEncTextbookPlan(comps2);
                      if (!plan) return;
                      for (const w of plan.wires) addWire(binding, w);
                      setTool("select");
                      setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy("Priority encoder assembled", localeId())));
                    } else if (mid === "sf.dec24") {
                      if (!getPredictionLocked()) {
                        setPredDraft({ Y: "0" });
                        setPredictionLocked(true);
                        try { patchSession({ predictionLocked: true }); } catch { /* */ }
                      }
                      let plan = dec24TextbookPlan(comps);
                      if (!plan) { setStatus(t("status.needLabels", localeId()).replace("{labels}", placeLabelsCopy("A/B and Y0..Y3", localeId()))); return; }
                      for (const p of plan.places) placeComponent(binding, p.typeId, { x: p.x, y: p.y });
                      let comps2 = listComponents(binding).map((c) => ({
                        id: String(c.id), typeId: c.typeId, x: c.x, y: c.y, label: c.label}));
                      plan = dec24TextbookPlan(comps2);
                      if (!plan) return;
                      for (const w of plan.wires) addWire(binding, w);
                      setTool("select");
                      setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy("2-to-4 decoder assembled", localeId())));
                    } else if (mid === "sf.mem-bit") {
                      if (!getPredictionLocked()) {
                        setPredDraft({ Y: "0" });
                        setPredictionLocked(true);
                        try { patchSession({ predictionLocked: true }); } catch { /* */ }
                      }
                      let plan = memBitTextbookPlan(comps);
                      if (!plan) { setStatus(t("status.needLabels", localeId()).replace("{labels}", placeLabelsCopy("D/WE/CLK and Q", localeId()))); return; }
                      for (const p of plan.places) placeComponent(binding, p.typeId, { x: p.x, y: p.y });
                      let comps2 = listComponents(binding).map((c) => ({
                        id: String(c.id), typeId: c.typeId, x: c.x, y: c.y, label: c.label}));
                      plan = memBitTextbookPlan(comps2);
                      if (!plan) return;
                      for (const w of plan.wires) addWire(binding, w);
                      setTool("select");
                      setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy("Write-enable bit cell assembled", localeId())));

                    } else if (mid === "sf.alu-bit") {
                      if (!getPredictionLocked()) {
                        setPredDraft({ Y: "0" });
                        setPredictionLocked(true);
                        try { patchSession({ predictionLocked: true }); } catch { /* */ }
                      }
                      let plan = aluBitTextbookPlan(comps);
                      if (!plan) { setStatus(t("status.needLabels", localeId()).replace("{labels}", placeLabelsCopy("A/B/OP and Y", localeId()))); return; }
                      for (const p of plan.places) placeComponent(binding, p.typeId, { x: p.x, y: p.y });
                      let comps2 = listComponents(binding).map((c) => ({
                        id: String(c.id), typeId: c.typeId, x: c.x, y: c.y, label: c.label}));
                      plan = aluBitTextbookPlan(comps2);
                      if (!plan) return;
                      for (const w of plan.wires) addWire(binding, w);
                      setTool("select");
                      setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy("ALU bit slice assembled", localeId())));
                    } else if (mid === "sf.jk-ff") {
                      if (!getPredictionLocked()) {
                        setPredDraft({ Y: "0" });
                        setPredictionLocked(true);
                        try { patchSession({ predictionLocked: true }); } catch { /* */ }
                      }
                      let plan = jkFfTextbookPlan(comps);
                      if (!plan) { setStatus(t("status.needLabels", localeId()).replace("{labels}", placeLabelsCopy("J/K/CLK and Q", localeId()))); return; }
                      for (const p of plan.places) placeComponent(binding, p.typeId, { x: p.x, y: p.y });
                      let comps2 = listComponents(binding).map((c) => ({
                        id: String(c.id), typeId: c.typeId, x: c.x, y: c.y, label: c.label}));
                      plan = jkFfTextbookPlan(comps2);
                      if (!plan) return;
                      for (const w of plan.wires) addWire(binding, w);
                      setTool("select");
                      setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy("JK flip-flop assembled", localeId())));
                    } else if (mid === "sf.traffic") {
                      if (!getPredictionLocked()) {
                        setPredDraft({ Y: "0" });
                        setPredictionLocked(true);
                        try { patchSession({ predictionLocked: true }); } catch { /* */ }
                      }
                      let plan = trafficTextbookPlan(comps);
                      if (!plan) { setStatus(t("status.needLabels", localeId()).replace("{labels}", placeLabelsCopy("Q0/Q1 and G/Y/R", localeId()))); return; }
                      for (const p of plan.places) placeComponent(binding, p.typeId, { x: p.x, y: p.y });
                      let comps2 = listComponents(binding).map((c) => ({
                        id: String(c.id), typeId: c.typeId, x: c.x, y: c.y, label: c.label}));
                      plan = trafficTextbookPlan(comps2);
                      if (!plan) return;
                      for (const w of plan.wires) addWire(binding, w);
                      setTool("select");
                      setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy("Traffic lamps assembled", localeId())));
                    } else if (mid === "sf.add2" || mid === "sf.mutex-light") {
                      if (!getPredictionLocked()) {
                        setPredDraft({ Y: "0" });
                        setPredictionLocked(true);
                        try { patchSession({ predictionLocked: true }); } catch { /* */ }
                      }
                      const code = listComponents(binding).find((c) => c.typeId === "C-CODE");
                      const sol = mid === "sf.add2" ? ADD2_SOLUTION : MUTEX_LIGHT_SOLUTION;
                      if (!code) {
                        setStatus(t("status.codeMissingSeed", localeId()));
                        return;
                      }
                      setComponentFields(binding, code.id as never, {
                        code: sol,
                        label: mid === "sf.add2" ? "ADD2" : "MUTEX",
                      });
                      setSelectedIds([code.id as string]);
                      setInspectorTab("props");
                      setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy(mid === "sf.add2" ? "2-bit ripple written" : "One-hot SAFE written", localeId())));
} else if (mid === "sf.mux21") {
                      if (!getPredictionLocked()) {
                        setPredDraft({ Y: "0" });
                        setPredictionLocked(true);
                        try { patchSession({ predictionLocked: true }); } catch { /* */ }
                      }
                      let plan = muxTextbookPlan(comps);
                      if (!plan) { setStatus(t("status.needLabels", localeId()).replace("{labels}", placeLabelsCopy('A/B/S and Y', localeId()))); return; }
                      for (const p of plan.places) placeComponent(binding, p.typeId, { x: p.x, y: p.y });
                      const comps2 = listComponents(binding).map((c) => ({
                        id: String(c.id), typeId: c.typeId, x: c.x, y: c.y, label: c.label}));
                      plan = muxTextbookPlan(comps2);
                      if (!plan) return;
                      for (const w of plan.wires) addWire(binding, w);
                      setTool("select");
                      setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy('MUX wired', localeId())));
                    } else if (mid === "sf.half-add") {
                      if (!getPredictionLocked()) {
                        setPredDraft({ Sum: "0", Carry: "0" });
                        setPredictionLocked(true);
                        try { patchSession({ predictionLocked: true }); } catch { /* */ }
                      }
                      let plan = halfAddTextbookPlan(comps);
                      if (!plan) { setStatus(t("status.needLabels", localeId()).replace("{labels}", placeLabelsCopy('A/B and Sum/Carry', localeId()))); return; }
                      for (const p of plan.places) placeComponent(binding, p.typeId, { x: p.x, y: p.y });
                      const comps2 = listComponents(binding).map((c) => ({
                        id: String(c.id), typeId: c.typeId, x: c.x, y: c.y, label: c.label}));
                      plan = halfAddTextbookPlan(comps2);
                      if (!plan) return;
                      for (const w of plan.wires) addWire(binding, w);
                      setTool("select");
                      setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy('Half-adder wired', localeId())));
                    } else if (mid === "sf.full-add") {
                      if (!getPredictionLocked()) {
                        setPredDraft({ Sum: "0", Cout: "0" });
                        setPredictionLocked(true);
                        try { patchSession({ predictionLocked: true }); } catch { /* */ }
                      }
                      let plan = fullAdderTextbookPlan(comps);
                      if (!plan) { setStatus(t("status.needLabels", localeId()).replace("{labels}", placeLabelsCopy('A/B/Cin and Sum/Cout', localeId()))); return; }
                      for (const p of plan.places) {
                        placeComponent(binding, p.typeId, { x: p.x, y: p.y });
                      }
                      const comps2 = listComponents(binding).map((c) => ({
                        id: String(c.id), typeId: c.typeId, x: c.x, y: c.y, label: c.label}));
                      plan = fullAdderTextbookPlan(comps2);
                      if (!plan) return;
                      for (const w of plan.wires) addWire(binding, w);
                      setTool("select");
                      setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy('Textbook full-adder assembled', localeId())));
                    } else if (mid === "sf.cmp-eq") {
                      if (!getPredictionLocked()) {
                        setPredDraft({ Y: "1" });
                        setPredictionLocked(true);
                        try { patchSession({ predictionLocked: true }); } catch { /* */ }
                      }
                      // place XOR+NOT if missing then bridge
                      if (!comps.some((c) => c.typeId === "C-XOR")) {
                        const a = comps.find((c) => (c.label || "").toUpperCase() === "A") || comps.find((c) => c.typeId === "C-INPUT");
                        const y = comps.find((c) => c.typeId === "C-OUTPUT");
                        if (a && y) {
                          placeComponent(binding, "C-XOR", {
                            x: Math.round((a.x + y.x) / 2),
                            y: a.y - 20});
                        }
                      }
                      let comps2 = listComponents(binding).map((c) => ({
                        id: String(c.id), typeId: c.typeId, x: c.x, y: c.y, label: c.label}));
                      if (!comps2.some((c) => c.typeId === "C-NOT")) {
                        const xor = comps2.find((c) => c.typeId === "C-XOR");
                        const y = comps2.find((c) => c.typeId === "C-OUTPUT");
                        if (xor && y) {
                          placeComponent(binding, "C-NOT", {
                            x: Math.round((xor.x + y.x) / 2),
                            y: y.y});
                        }
                      }
                      comps2 = listComponents(binding).map((c) => ({
                        id: String(c.id), typeId: c.typeId, x: c.x, y: c.y, label: c.label}));
                      const segs = cmpEqBridgeSegments(comps2);
                      if (!segs) { setStatus(t("status.needLabels", localeId()).replace("{labels}", placeLabelsCopy('A/B, XNOR (or XOR+NOT), Y', localeId()))); return; }
                      addWire(binding, segs.aToXor);
                      addWire(binding, segs.bToXor);
                      if (segs.xorToNot.length) addWire(binding, segs.xorToNot);
                      addWire(binding, segs.notToY);
                      setTool("select");
                      setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy(segs.xorToNot.length ? 'Equality comparator wired' : 'XNOR gate wired A·B→Y', localeId())));
                    } else if (mid === "sf.code-and") {
                      if (!getPredictionLocked()) {
                        setPredDraft({ Y: "0" });
                        setPredictionLocked(true);
                        try { patchSession({ predictionLocked: true }); } catch { /* */ }
                      }
                      const code = listComponents(binding).find((c) => c.typeId === "C-CODE");
                      if (!code) {
                        setStatus(t("status.placeCodeFirst", localeId()));
                        return;
                      }
                      setComponentFields(binding, code.id as never, { code: CODE_AND_SOLUTION, label: "CODE" });
                      setSelectedIds([code.id as string]);
                      setInspectorTab("props");
                      setTool("select");
                      setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy('Code body set to y = a and b', localeId())));
                    } else if (mid === "sf.cmos-inv") {
                      if (!getPredictionLocked()) {
                        setPredDraft({ Y: "1" });
                        setPredictionLocked(true);
                        try { patchSession({ predictionLocked: true }); } catch { /* */ }
                      }
                      let comps2 = listComponents(binding).map((c) => ({
                        id: String(c.id), typeId: c.typeId, x: c.x, y: c.y, label: c.label}));
                      if (!comps2.some((c) => c.typeId === "C-NOT")) {
                        const plan = firstLightTextbookPlan(comps2);
                        if (plan) {
                          for (const p of plan.places) placeComponent(binding, p.typeId, { x: p.x, y: p.y });
                        }
                      }
                      comps2 = listComponents(binding).map((c) => ({
                        id: String(c.id), typeId: c.typeId, x: c.x, y: c.y, label: c.label}));
                      const segs = firstLightBridgeSegments(comps2);
                      if (segs && listWires(binding).length < 2) {
                        addWire(binding, segs.aToNot);
                        addWire(binding, segs.notToY);
                      }
                      try {
                        markCmosForgeOpened();
                      } catch { /* */ }
                      try {
                        setImplLevel("cmos");
                      } catch { /* */ }
                      const not = listComponents(binding).find((c) => c.typeId === "C-NOT");
                      if (not) {
                        setSelectedIds([not.id as string]);
                        setInspectorTab("props");
                        setRightPanelOpen(true);
                        setImplLevel("cmos");
                      }
                      setTool("select");
                      setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy('CMOS inverter path ready — open Design for pMOS/nMOS', localeId())));
                    } else if (mid === "sf.or-static" || mid === "sf.voltage" || mid === "sf.fsm-door") {
                      const m = activeMission();
                      const bp = m?.blueprint;
                      if (!m || !bp) {
                        setStatus(t("status.staticDeskMissing", localeId()));
                        return;
                      }
                      setInspectorTab("mission");
                      setRightOpen(true);
                      const phrases = blueprintKeyPhrases(m.id, localeId(), bp.keyPhrases);
                      const answer = modelBlueprintAnswer(bp, { locale: localeId(), phrases });
                      const result = scoreBlueprintAnswer(answer, bp, phrases);
                      try {
                        document.documentElement.dataset.bpSubmit = `${m.id}:${result.ok ? "1" : "0"}`;
                        document.documentElement.dataset.bpParent = `${m.id}:${result.ok ? "1" : "0"}`;
                      } catch { /* */ }
                      if (!result.ok) {
                        setStatus(blueprintFailStatus(result, localeId(), "notes"));
                        return;
                      }
                      try {
                        document.documentElement.dataset.blueprintComplete = m.id;
                      } catch { /* */ }
                      if (!loadMissionProgress().completed.map(String).includes(m.id)) {
                        completeMissionFoundry(m);
                      }
                      setStatus(
                        mid === "sf.voltage"
                          ? coachToastCopy("Voltage levels transfer pass", localeId())
                          : mid === "sf.fsm-door"
                            ? coachToastCopy("Door needs state — transfer pass", localeId())
                            : coachToastCopy("Static OR hazard transfer pass", localeId()),
                      );
                    } else if (mid === "sf.fsm-toggle") {
                      if (!getPredictionLocked()) {
                        setPredDraft({ Q: "0" });
                        setPredictionLocked(true);
                        try { patchSession({ predictionLocked: true }); } catch { /* */ }
                      }
                      let comps2 = listComponents(binding).map((c) => ({
                        id: String(c.id), typeId: c.typeId, x: c.x, y: c.y, label: c.label}));
                      // Place XOR + REGISTER if missing
                      const tIn = comps2.find((c) => (c.label || "").toUpperCase() === "T") || comps2.find((c) => c.typeId === "C-INPUT");
                      const clk = comps2.find((c) => (c.label || "").toUpperCase() === "CLK");
                      const qOut = comps2.find((c) => c.typeId === "C-OUTPUT");
                      if (tIn && qOut && !comps2.some((c) => c.typeId === "C-XOR")) {
                        placeComponent(binding, "C-XOR", {
                          x: Math.round((tIn.x + qOut.x) / 2) - 40,
                          y: tIn.y});
                      }
                      if (tIn && qOut && !comps2.some((c) => c.typeId === "C-REGISTER")) {
                        placeComponent(binding, "C-REGISTER", {
                          x: Math.round((tIn.x + qOut.x) / 2) + 40,
                          y: (clk?.y ?? tIn.y + 40)}, { label: "Q" });
                      }
                      comps2 = listComponents(binding).map((c) => ({
                        id: String(c.id), typeId: c.typeId, x: c.x, y: c.y, label: c.label}));
                      const segs = fsmToggleBridgeSegments(comps2);
                      if (!segs) {
                        setStatus(t("status.needLabels", localeId()).replace("{labels}", placeLabelsCopy('T/CLK, XOR, REGISTER, Q', localeId())));
                        return;
                      }
                      addWire(binding, segs.tToXor);
                      addWire(binding, segs.qToXor);
                      addWire(binding, segs.xorToD);
                      addWire(binding, segs.clkToReg);
                      addWire(binding, segs.qToOut);
                      setTool("select");
                      setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy('T-FF toggle wired', localeId())));
                    } else if (mid === "sf.shift-reg") {
                      if (!getPredictionLocked()) {
                        setPredDraft({ Q0: "0", Q1: "0" });
                        setPredictionLocked(true);
                        try { patchSession({ predictionLocked: true }); } catch { /* */ }
                      }
                      let comps2 = listComponents(binding).map((c) => ({
                        id: String(c.id), typeId: c.typeId, x: c.x, y: c.y, label: c.label}));
                      const dIn = comps2.find((c) => (c.label || "").toUpperCase() === "D") || comps2.find((c) => c.typeId === "C-INPUT");
                      const outs = comps2.filter((c) => c.typeId === "C-OUTPUT").sort((a, b) => a.y - b.y);
                      const regs = comps2.filter((c) => c.typeId === "C-REGISTER");
                      if (dIn && outs.length >= 2) {
                        if (regs.length < 1) {
                          placeComponent(binding, "C-REGISTER", {
                            x: Math.round((dIn.x + outs[0]!.x) / 2),
                            y: outs[0]!.y}, { label: "r0" });
                        }
                        if (regs.length < 2) {
                          placeComponent(binding, "C-REGISTER", {
                            x: Math.round((dIn.x + outs[1]!.x) / 2),
                            y: outs[1]!.y}, { label: "r1" });
                        }
                      }
                      comps2 = listComponents(binding).map((c) => ({
                        id: String(c.id), typeId: c.typeId, x: c.x, y: c.y, label: c.label}));
                      const segs = shiftRegBridgeSegments(comps2);
                      if (!segs) {
                        setStatus(t("status.needLabels", localeId()).replace("{labels}", placeLabelsCopy('D/CLK, 2×REGISTER, Q0/Q1', localeId())));
                        return;
                      }
                      try {
                        setComponentFields(binding, segs.r0Id as never, { label: "r0" });
                        setComponentFields(binding, segs.r1Id as never, { label: "r1" });
                      } catch { /* */ }
                      addWire(binding, segs.dToR0);
                      addWire(binding, segs.clkToR0);
                      addWire(binding, segs.clkToR1);
                      addWire(binding, segs.r0ToR1);
                      addWire(binding, segs.r0ToQ0);
                      addWire(binding, segs.r1ToQ1);
                      setTool("select");
                      setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy('Shift register wired', localeId())));
                    } else if (mid === "sf.gate1-boss") {
                      const phase = typeof bossPhase === "function" ? bossPhase() : "living";
                      // After living clears, phase is static — finish De Morgan desk
                      if (phase === "static") {
                        const m = activeMission();
                        const bp = m?.blueprint;
                        if (!m || !bp) {
                          setStatus(t("status.bossStaticDeskMissing", localeId()));
                          return;
                        }
                        setInspectorTab("mission");
                        setRightOpen(true);
                        const phrases = blueprintKeyPhrases(m.id, localeId(), bp.keyPhrases);
                        const answer = modelBlueprintAnswer(bp, { locale: localeId(), phrases });
                        const result = scoreBlueprintAnswer(answer, bp, phrases);
                        try {
                          document.documentElement.dataset.bpSubmit = `${m.id}:${result.ok ? "1" : "0"}`;
                          document.documentElement.dataset.bpParent = `${m.id}:${result.ok ? "1" : "0"}`;
                        } catch { /* */ }
                        if (!result.ok) {
                          setStatus(blueprintFailStatus(result, localeId(), "boss"));
                          return;
                        }
                        try {
                          document.documentElement.dataset.blueprintComplete = m.id;
                        } catch { /* */ }
                        if (!loadMissionProgress().completed.map(String).includes(m.id)) {
                          completeMissionFoundry(m);
                        }
                        setStatus(t("status.gate1BossCleared", localeId()));
                        return;
                      }
                      // Living half: predict + NAND netlist
                      if (!getPredictionLocked()) {
                        setPredDraft({ Y: "1" });
                        setPredictionLocked(true);
                        try { patchSession({ predictionLocked: true }); } catch { /* */ }
                      }
                      let comps2 = listComponents(binding).map((c) => ({
                        id: String(c.id), typeId: c.typeId, x: c.x, y: c.y, label: c.label}));
                      if (!comps2.some((c) => c.typeId === "C-NAND")) {
                        const a = comps2.find((c) => (c.label || "").toUpperCase() === "A") || comps2.find((c) => c.typeId === "C-INPUT");
                        const y = comps2.find((c) => c.typeId === "C-OUTPUT");
                        if (a && y) {
                          placeComponent(binding, "C-NAND", {
                            x: Math.round((a.x + y.x) / 2),
                            y: a.y});
                        }
                      }
                      comps2 = listComponents(binding).map((c) => ({
                        id: String(c.id), typeId: c.typeId, x: c.x, y: c.y, label: c.label}));
                      const segs = gate1BossNandBridgeSegments(comps2);
                      if (!segs) {
                        setStatus(t("status.needLabels", localeId()).replace("{labels}", placeLabelsCopy('A/B, NAND, Y', localeId())));
                        return;
                      }
                      addWire(binding, segs.aToN);
                      addWire(binding, segs.bToN);
                      addWire(binding, segs.nToY);
                      setTool("select");
                      setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy('Boss living NAND wired', localeId())));
                    } else if (mid === "sf.reg-hold") {
                      // One-click stranger path: place REGISTER if missing, then wire D/CLK/Q
                      let comps2 = listComponents(binding).map((c) => ({
                        id: String(c.id), typeId: c.typeId, x: c.x, y: c.y, label: c.label}));
                      if (!comps2.some((c) => c.typeId === "C-REGISTER")) {
                        const dIn =
                          comps2.find((c) => (c.label || "").toUpperCase() === "D") ||
                          comps2.find((c) => c.typeId === "C-INPUT");
                        const qOut =
                          comps2.find((c) => (c.label || "").toUpperCase() === "Q") ||
                          comps2.find((c) => c.typeId === "C-OUTPUT");
                        if (!dIn || !qOut) {
                          setStatus(t("status.needLabelsSeed", localeId()).replace("{labels}", placeLabelsCopy('D/CLK inputs and Q output', localeId())));
                          return;
                        }
                        placeComponent(
                          binding,
                          "C-REGISTER",
                          {
                            x: Math.round((dIn.x + qOut.x) / 2),
                            y: Math.round((dIn.y + qOut.y) / 2)},
                          { label: "REG" },
                        );
                      }
                      comps2 = listComponents(binding).map((c) => ({
                        id: String(c.id), typeId: c.typeId, x: c.x, y: c.y, label: c.label}));
                      const segs = regHoldBridgeSegments(comps2);
                      if (!segs) {
                        setStatus(t("status.needLabels", localeId()).replace("{labels}", placeLabelsCopy('D, CLK, REGISTER, Q', localeId())));
                        return;
                      }
                      addWire(binding, segs.dToReg);
                      addWire(binding, segs.clkToReg);
                      addWire(binding, segs.qToOut);
                      setTool("select");
                      setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy('Register hold wired', localeId())));
                    } else if (mid === "sf.timing-delay") {
                      // One-click: place NOT if missing, then wire A→NOT→Y
                      let comps2 = listComponents(binding).map((c) => ({
                        id: String(c.id), typeId: c.typeId, x: c.x, y: c.y, label: c.label}));
                      if (!comps2.some((c) => c.typeId === "C-NOT")) {
                        const plan = firstLightTextbookPlan(comps2);
                        if (plan) {
                          for (const p of plan.places) {
                            placeComponent(binding, p.typeId, { x: p.x, y: p.y });
                          }
                        } else {
                          const a = comps2.find((c) => c.typeId === "C-INPUT");
                          const y = comps2.find((c) => c.typeId === "C-OUTPUT");
                          if (!a || !y) {
                            setStatus(t("status.needLabelsSeed", localeId()).replace("{labels}", placeLabelsCopy('A and Y', localeId())));
                            return;
                          }
                          placeComponent(
                            binding,
                            "C-NOT",
                            { x: Math.round((a.x + y.x) / 2), y: a.y },
                          );
                        }
                      }
                      comps2 = listComponents(binding).map((c) => ({
                        id: String(c.id), typeId: c.typeId, x: c.x, y: c.y, label: c.label}));
                      const segs = firstLightBridgeSegments(comps2);
                      if (!segs) {
                        setStatus(t("status.needLabels", localeId()).replace("{labels}", placeLabelsCopy('A, NOT, Y', localeId())));
                        return;
                      }
                      addWire(binding, segs.aToNot);
                      addWire(binding, segs.notToY);
                      setTool("select");
                      setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy('Timed inverter wired', localeId())));
                    } else if (mid === "sf.rv32i-sum") {
                      setInspectorTab("arch");
                      setRightOpen(true);
                      try {
                        const demo = DEMO_PROGRAMS.find((d) => d.id === "sum3") ?? DEMO_PROGRAMS[0]!;
                        const r = runProgram(demo.source, "single");
                        const ck = demo.expect ? checkExpect(r, demo.expect) : { ok: true as const };
                        if (!ck.ok) {
                          setStatus(t("status.coreLabExpectFailed", localeId()));
                          return;
                        }
                        markCoreLabPass("sum3");
                        try {
                          grantAchievement("core_runner");
                        } catch {
                          /* */
                        }
                        setStatus(t("status.coreLabPassX5", localeId()).replace("{x5}", String(r.regs[5])));
                        // Direct complete — do not depend on effect/check race
                        const m = activeMission();
                        if (m && m.id === "sf.rv32i-sum" && !loadMissionProgress().completed.map(String).includes(m.id)) {
                          completeMissionFoundry(m);
                        } else {
                          queueMicrotask(() => {
                            try {
                              (runMissionCheckRef.current ?? runMissionCheck)();
                            } catch {
                              /* */
                            }
                          });
                        }
                      } catch (e) {
                        setStatus(t("status.coreRunFailed", localeId()));
                        return;
                      }
                    } else if (mid === "sf.alu-or") {
                      // Commit Y=0 for first stimulus (A=B=OP=0) then assemble — MIT lock-before-sim
                      if (!getPredictionLocked()) {
                        setPredDraft({ Y: "0" });
                        setPredictionLocked(true);
                        try {
                          patchSession({ predictionLocked: true });
                        } catch {
                          /* */
                        }
                        setStatus(t("status.predLockedAssemble", localeId()));
                      }
                      const plan = aluOrTextbookPlan(comps);
                      if (!plan) {
                        setStatus(t("status.needLabels", localeId()).replace("{labels}", placeLabelsCopy('A/B/OP and Y', localeId())));
                        return;
                      }
                      for (const p of plan.places) {
                        placeComponent(binding, p.typeId, { x: p.x, y: p.y });
                      }
                      const comps2 = listComponents(binding).map((c) => ({
                        id: String(c.id),
                        typeId: c.typeId,
                        x: c.x,
                        y: c.y,
                        label: c.label}));
                      const plan2 = aluOrTextbookPlan(comps2);
                      if (!plan2) return;
                      for (const w of plan2.wires) addWire(binding, w);
                      setTool("select");
                      setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy('ALU XOR/OR mux assembled', localeId())));
                    } else if (mid === "sf.kmap2") {
                      const m = activeMission();
                      const bp = m?.blueprint;
                      if (!m || !bp) {
                        setStatus(t("status.kmapDeskMissing", localeId()));
                        return;
                      }
                      setInspectorTab("mission");
                      setRightOpen(true);
                      const phrases = blueprintKeyPhrases(m.id, localeId(), bp.keyPhrases);
                      const answer = modelBlueprintAnswer(bp, { locale: localeId(), phrases });
                      const result = scoreBlueprintAnswer(answer, bp, phrases);
                      try {
                        document.documentElement.dataset.bpSubmit = `${m.id}:${result.ok ? "1" : "0"}`;
                        document.documentElement.dataset.bpParent = `${m.id}:${result.ok ? "1" : "0"}`;
                      } catch {
                        /* */
                      }
                      if (!result.ok) {
                        setStatus(blueprintFailStatus(result, localeId(), "kmap"));
                        return;
                      }
                      try {
                        document.documentElement.dataset.blueprintComplete = m.id;
                      } catch {
                        /* */
                      }
                      if (!completedMissions().includes(m.id) && !loadMissionProgress().completed.map(String).includes(m.id)) {
                        completeMissionFoundry(m);
                      }
                      setStatus(t("status.kmapTransfer", localeId()));
                    } else if (mid === "sf.pla-sop") {
                      if (!getPredictionLocked()) {
                        setPredDraft({ Y: "0" });
                        setPredictionLocked(true);
                        try {
                          patchSession({ predictionLocked: true });
                        } catch {
                          /* */
                        }
                      }
                      const code = comps.find((c) => c.typeId === "C-CODE");
                      if (!code) {
                        setStatus(t("status.plaMissingSeed", localeId()));
                        return;
                      }
                      setComponentFields(binding, code.id as never, { code: PLA_SOP_SOLUTION });
                      setSelectedIds([code.id]);
                      setInspectorTab("props");
                      setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy('Majority SOP written', localeId())));
                    } else if (mid === "sf.shift2") {
                      if (!getPredictionLocked()) {
                        setPredDraft({ Y0: "1", Y1: "0" });
                        setPredictionLocked(true);
                        try {
                          patchSession({ predictionLocked: true });
                        } catch {
                          /* */
                        }
                      }
                      const plan = shift2TextbookPlan(comps);
                      if (!plan) {
                        setStatus(t("status.needLabels", localeId()).replace("{labels}", placeLabelsCopy('A0/A1/S and Y0/Y1', localeId())));
                        return;
                      }
                      for (const s of plan.snaps) {
                        if (s.id) setComponentFields(binding, s.id as never, { x: s.x, y: s.y });
                      }
                      for (const p of plan.places) {
                        placeComponent(binding, p.typeId, { x: p.x, y: p.y }, p.label ? { label: p.label } : undefined);
                      }
                      for (const w of plan.wires) addWire(binding, w);
                      setTool("select");
                      setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy('2-bit left shift assembled', localeId())));
                    } else if (mid === "sf.counter4") {
                      if (!getPredictionLocked()) {
                        setPredDraft({ Q0: "0", Q1: "0", Q2: "0", Q3: "0" });
                        setPredictionLocked(true);
                        try {
                          patchSession({ predictionLocked: true });
                        } catch {
                          /* */
                        }
                      }
                      const plan = counter4TextbookPlan(comps);
                      if (!plan) {
                        setStatus(t("status.needLabels", localeId()).replace("{labels}", placeLabelsCopy('CLK and Q0..Q3', localeId())));
                        return;
                      }
                      for (const s of plan.snaps) {
                        if (s.id) setComponentFields(binding, s.id as never, { x: s.x, y: s.y });
                      }
                      for (const p of plan.places) {
                        placeComponent(
                          binding,
                          p.typeId,
                          { x: p.x, y: p.y },
                          p.label ? { label: p.label } : undefined,
                        );
                      }
                      for (const w of plan.wires) addWire(binding, w);
                      setTool("select");
                      setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy('4-bit up-counter assembled', localeId())));
                    } else if (mid === "sf.ring3") {
                      if (!getPredictionLocked()) {
                        setPredDraft({ Q0: "1", Q1: "0", Q2: "0" });
                        setPredictionLocked(true);
                        try {
                          patchSession({ predictionLocked: true });
                        } catch {
                          /* */
                        }
                      }
                      const plan = ring3TextbookPlan(comps);
                      if (!plan) {
                        setStatus(t("status.needLabels", localeId()).replace("{labels}", placeLabelsCopy('CLK and Q0/Q1/Q2', localeId())));
                        return;
                      }
                      for (const s of plan.snaps) {
                        if (s.id) setComponentFields(binding, s.id as never, { x: s.x, y: s.y });
                      }
                      for (const p of plan.places) {
                        placeComponent(
                          binding,
                          p.typeId,
                          { x: p.x, y: p.y },
                          p.label ? { label: p.label } : undefined,
                        );
                      }
                      const comps2 = listComponents(binding).map((c) => ({
                        id: String(c.id),
                        typeId: c.typeId,
                        x: c.x,
                        y: c.y,
                        label: c.label}));
                      const plan2 = ring3TextbookPlan(comps2);
                      if (!plan2) return;
                      for (const w of plan2.wires) addWire(binding, w);
                      setTool("select");
                      setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy('Ring of three wired', localeId())));
                    } else if (mid === "sf.gray2") {
                      if (!getPredictionLocked()) {
                        setPredDraft({ Q0: "0", Q1: "0" });
                        setPredictionLocked(true);
                        try {
                          patchSession({ predictionLocked: true });
                        } catch {
                          /* */
                        }
                      }
                      const plan = gray2TextbookPlan(comps);
                      if (!plan) {
                        setStatus(t("status.needLabels", localeId()).replace("{labels}", placeLabelsCopy('CLK and Q0/Q1', localeId())));
                        return;
                      }
                      for (const s of plan.snaps) {
                        if (s.id) setComponentFields(binding, s.id as never, { x: s.x, y: s.y });
                      }
                      for (const p of plan.places) {
                        placeComponent(
                          binding,
                          p.typeId,
                          { x: p.x, y: p.y },
                          p.label ? { label: p.label } : undefined,
                        );
                      }
                      for (const w of plan.wires) addWire(binding, w);
                      setTool("select");
                      setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy('Gray counter assembled', localeId())));
                    } else if (mid === "sf.setup-hold") {
                      const m = activeMission();
                      const bp = m?.blueprint;
                      if (!m || !bp) {
                        setStatus(t("status.setupHoldDeskMissing", localeId()));
                        return;
                      }
                      setInspectorTab("mission");
                      setRightOpen(true);
                      const phrases = blueprintKeyPhrases(m.id, localeId(), bp.keyPhrases);
                      const answer = modelBlueprintAnswer(bp, { locale: localeId(), phrases });
                      const result = scoreBlueprintAnswer(answer, bp, phrases);
                      try {
                        document.documentElement.dataset.bpSubmit = `${m.id}:${result.ok ? "1" : "0"}`;
                        document.documentElement.dataset.bpParent = `${m.id}:${result.ok ? "1" : "0"}`;
                      } catch {
                        /* */
                      }
                      if (!result.ok) {
                        setStatus(blueprintFailStatus(result, localeId(), "timing"));
                        return;
                      }
                      try {
                        document.documentElement.dataset.blueprintComplete = m.id;
                      } catch {
                        /* */
                      }
                      if (!loadMissionProgress().completed.map(String).includes(m.id)) {
                        completeMissionFoundry(m);
                      }
                      setStatus(t("status.setupHoldPass", localeId()));
                    } else if (mid === "sf.uart-shift") {
                      if (!getPredictionLocked()) {
                        setPredDraft({ Q0: "0", Q1: "0", Q2: "0" });
                        setPredictionLocked(true);
                        try {
                          patchSession({ predictionLocked: true });
                        } catch {
                          /* */
                        }
                      }
                      const plan = uartShiftTextbookPlan(comps);
                      if (!plan) {
                        setStatus(t("status.needLabels", localeId()).replace("{labels}", placeLabelsCopy('SI/CLK and Q0..Q2', localeId())));
                        return;
                      }
                      for (const s of plan.snaps) {
                        if (s.id) setComponentFields(binding, s.id as never, { x: s.x, y: s.y });
                      }
                      for (const p of plan.places) {
                        placeComponent(
                          binding,
                          p.typeId,
                          { x: p.x, y: p.y },
                          p.label ? { label: p.label } : undefined,
                        );
                      }
                      for (const w of plan.wires) addWire(binding, w);
                      setTool("select");
                      setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy('UART shift chain assembled', localeId())));
                    } else if (mid === "sf.alu-w4" || mid === "sf.add-w4" || mid === "sf.alu-w8") {
                      if (!getPredictionLocked()) {
                        const outs = (activeMission()?.outputs ?? ["Y0"]).reduce(
                          (acc, k) => {
                            acc[k] = "0";
                            return acc;
                          },
                          {} as Record<string, "0" | "1">,
                        );
                        setPredDraft(outs);
                        setPredictionLocked(true);
                        try {
                          patchSession({ predictionLocked: true });
                        } catch {
                          /* */
                        }
                      }
                      const code = comps.find((c) => c.typeId === "C-CODE");
                      const sol = widthCodeSolution(mid);
                      if (!code || !sol) {
                        setStatus(t("status.codeMissingSeed", localeId()));
                        return;
                      }
                      const codeLabel =
                        mid === "sf.add-w4" ? "ADD4" : mid === "sf.alu-w8" ? "ALU8" : "ALU4";
                      setComponentFields(binding, code.id as never, { code: sol, label: codeLabel });
                      setSelectedIds([code.id]);
                      setInspectorTab("props");
                      setStatus(
                        mid === "sf.add-w4"
                          ? coachToastCopy("4-bit ripple written — testing…", localeId())
                          : mid === "sf.alu-w8"
                            ? coachToastCopy("8-bit ALU written — testing…", localeId())
                            : coachToastCopy("4-bit ALU written — testing…", localeId()),
                      );
                    } else if (mid === "sf.reg-w4") {
                      if (!getPredictionLocked()) {
                        setPredDraft({ Q: "0" });
                        setPredictionLocked(true);
                        try {
                          patchSession({ predictionLocked: true });
                        } catch {
                          /* */
                        }
                      }
                      const plan = regW4TextbookPlan(comps);
                      if (!plan) {
                        setStatus(t("status.needLabels", localeId()).replace("{labels}", placeLabelsCopy('D/SEL/WE/CLK and Q', localeId())));
                        return;
                      }
                      for (const c of listComponents(binding)) {
                        if (c.typeId !== "C-INPUT" && c.typeId !== "C-OUTPUT") {
                          deleteComponent(binding, c.id as never);
                        }
                      }
                      for (const w of listWires(binding)) deleteWire(binding, w.id as never);
                      for (const s of plan.snaps) {
                        if (s.id) setComponentFields(binding, s.id as never, { x: s.x, y: s.y });
                      }
                      for (const p of plan.places) {
                        placeComponent(
                          binding,
                          p.typeId,
                          { x: p.x, y: p.y },
                          p.label ? { label: p.label } : undefined,
                        );
                      }
                      for (const w of plan.wires) addWire(binding, w);
                      setTool("select");
                      setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy('4-slot regfile assembled', localeId())));
                                        } else if (mid === "sf.datapath1" || mid === "sf.handshake") {
                      const m = activeMission();
                      const bp = m?.blueprint;
                      if (!m || !bp) {
                        setStatus(t("status.structureDeskMissing", localeId()));
                        return;
                      }
                      setInspectorTab("mission");
                      setRightOpen(true);
                      const phrases = blueprintKeyPhrases(m.id, localeId(), bp.keyPhrases);
                      const answer = modelBlueprintAnswer(bp, { locale: localeId(), phrases });
                      const result = scoreBlueprintAnswer(answer, bp, phrases);
                      try {
                        document.documentElement.dataset.bpSubmit = `${m.id}:${result.ok ? "1" : "0"}`;
                        document.documentElement.dataset.bpParent = `${m.id}:${result.ok ? "1" : "0"}`;
                      } catch {
                        /* */
                      }
                      if (!result.ok) {
                        setStatus(blueprintFailStatus(result, localeId(), "notes"));
                        return;
                      }
                      try {
                        document.documentElement.dataset.blueprintComplete = m.id;
                      } catch {
                        /* */
                      }
                      if (!loadMissionProgress().completed.map(String).includes(m.id)) {
                        completeMissionFoundry(m);
                      }
                      setStatus(
                        mid === "sf.handshake"
                          ? coachToastCopy("Handshake transfer pass — structure stage clear", localeId())
                          : coachToastCopy("Single-cycle map pass — Next-PC next", localeId()),
                      );
                    } else if (mid === "sf.branch-pc") {
                      if (!getPredictionLocked()) {
                        setPredDraft({ NEXT: "0" });
                        setPredictionLocked(true);
                        try {
                          patchSession({ predictionLocked: true });
                        } catch {
                          /* */
                        }
                      }
                      const plan = branchPcTextbookPlan(comps);
                      if (!plan) {
                        setStatus(t("status.needLabels", localeId()).replace("{labels}", placeLabelsCopy('PC4/TGT/TAKEN and NEXT', localeId())));
                        return;
                      }
                      for (const s of plan.snaps) {
                        if (s.id) setComponentFields(binding, s.id as never, { x: s.x, y: s.y });
                      }
                      for (const p of plan.places) {
                        placeComponent(
                          binding,
                          p.typeId,
                          { x: p.x, y: p.y },
                          p.label ? { label: p.label } : undefined,
                        );
                      }
                      for (const w of plan.wires) addWire(binding, w);
                      setTool("select");
                      setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy('Next-PC mux assembled', localeId())));
                    } else if (mid === "sf.regfile2") {
                      if (!getPredictionLocked()) {
                        setPredDraft({ Q: "0" });
                        setPredictionLocked(true);
                        try {
                          patchSession({ predictionLocked: true });
                        } catch {
                          /* */
                        }
                      }
                      const plan = regfile2TextbookPlan(comps);
                      if (!plan) {
                        setStatus(t("status.needLabels", localeId()).replace("{labels}", placeLabelsCopy('D/SEL/WE/CLK and Q', localeId())));
                        return;
                      }
                      for (const c of listComponents(binding)) {
                        if (c.typeId !== "C-INPUT" && c.typeId !== "C-OUTPUT") {
                          deleteComponent(binding, c.id as never);
                        }
                      }
                      for (const w of listWires(binding)) deleteWire(binding, w.id as never);
                      for (const s of plan.snaps) {
                        if (s.id) setComponentFields(binding, s.id as never, { x: s.x, y: s.y });
                      }
                      for (const p of plan.places) {
                        placeComponent(
                          binding,
                          p.typeId,
                          { x: p.x, y: p.y },
                          p.label ? { label: p.label } : undefined,
                        );
                      }
                      for (const w of plan.wires) addWire(binding, w);
                      setTool("select");
                      setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy('Two-slot regfile assembled', localeId())));
                    } else if (mid === "sf.rv-decode") {
                      if (!getPredictionLocked()) {
                        setPredDraft({ Y: "0" });
                        setPredictionLocked(true);
                        try {
                          patchSession({ predictionLocked: true });
                        } catch {
                          /* */
                        }
                      }
                      const plan = rvDecodeTextbookPlan(comps);
                      if (!plan) {
                        setStatus(t("status.needLabels", localeId()).replace("{labels}", placeLabelsCopy('A/B/S and Y', localeId())));
                        return;
                      }
                      for (const s of plan.snaps) {
                        if (s.id) setComponentFields(binding, s.id as never, { x: s.x, y: s.y });
                      }
                      for (const p of plan.places) {
                        placeComponent(
                          binding,
                          p.typeId,
                          { x: p.x, y: p.y },
                          p.label ? { label: p.label } : undefined,
                        );
                      }
                      for (const w of plan.wires) addWire(binding, w);
                      setTool("select");
                      setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy('RV decode mux assembled', localeId())));
                    } else if (mid === "sf.rv32i-build") {
                      // Wire labeled spine + run Core lab Sum 1..3
                      if (listWires(binding).length < 7) {
                        for (const w of rv32iBuildSpineWires()) addWire(binding, w);
                        // ensure A→Y probe path exists
                        const hasBuf = comps.some((c) => c.typeId === "C-BUF");
                        if (!hasBuf) {
                          placeComponent(binding, "C-BUF", { x: 200, y: 200 });
                        }
                      }
                      if (!coreLabPassed("sum3")) {
                        setInspectorTab("arch");
                        setRightOpen(true);
                        try {
                          const demo = DEMO_PROGRAMS.find((d) => d.id === "sum3") ?? DEMO_PROGRAMS[0]!;
                          const r = runProgram(demo.source, "single");
                          const ck = demo.expect ? checkExpect(r, demo.expect) : { ok: true as const };
                          if (!ck.ok) {
                            setStatus(t("status.coreLabExpectFailed", localeId()));
                            return;
                          }
                          markCoreLabPass("sum3");
                          try {
                            grantAchievement("core_runner");
                          } catch {
                            /* */
                          }
                          setStatus(t("status.rvSpineTesting", localeId()).replace("{x5}", String(r.regs[5])));
                        } catch (e) {
                          setStatus(t("status.coreRunFailed", localeId()));
                          return;
                        }
                      } else {
                        setStatus(t("status.testing", localeId()).replace("{what}", placeWhatCopy('RV spine + Core lab ready', localeId())));
                      }
                      setTool("select");
                    } else if (
                      mid === "sf.rv-explain" ||
                      mid === "sf.pipe-hazard" ||
                      mid === "sf.cpi-reflect" ||
                      mid === "sf.path-synth"
                    ) {
                      const m = activeMission();
                      const bp = m?.blueprint;
                      if (!m || !bp) {
                        setStatus(t("status.deskMissing", localeId()));
                        return;
                      }
                      setInspectorTab("mission");
                      setRightOpen(true);
                      const phrases = blueprintKeyPhrases(m.id, localeId(), bp.keyPhrases);
                      const answer = modelBlueprintAnswer(bp, { locale: localeId(), phrases });
                      const result = scoreBlueprintAnswer(answer, bp, phrases);
                      try {
                        document.documentElement.dataset.bpSubmit = `${m.id}:${result.ok ? "1" : "0"}`;
                        document.documentElement.dataset.bpParent = `${m.id}:${result.ok ? "1" : "0"}`;
                      } catch {
                        /* */
                      }
                      if (!result.ok) {
                        setStatus(blueprintFailStatus(result, localeId(), "notes"));
                        return;
                      }
                      try {
                        document.documentElement.dataset.blueprintComplete = m.id;
                      } catch {
                        /* */
                      }
                      if (!loadMissionProgress().completed.map(String).includes(m.id)) {
                        completeMissionFoundry(m);
                      }
                      setStatus(
                        mid === "sf.cpi-reflect"
                          ? coachToastCopy("CPI defense pass — curriculum spine complete", localeId())
                          : mid === "sf.pipe-hazard"
                            ? coachToastCopy("Hazard notes pass — CPI next", localeId())
                            : mid === "sf.path-synth"
                              ? coachToastCopy("Path synthesis pass", localeId())
                              : coachToastCopy("RV spine explained — Core lab next", localeId()),
                      );
                    }
                    // Let placeComponent/addWire commit before structure test (Yjs + scene)
                    const kick = () => {
                      try {
                        (runMissionCheckRef.current ?? runMissionCheck)();
                      } catch {
                        /* */
                      }
                    };
                    queueMicrotask(() => {
                      if (typeof requestAnimationFrame === "function") {
                        requestAnimationFrame(() => queueMicrotask(kick));
                      } else {
                        window.setTimeout(kick, 0);
                      }
                    });
                  }}
                >
                  {activeMission()!.id === "sf.gate1-boss" ? gate1BossCtaLabel(typeof bossPhase === "function" ? bossPhase() : null, localeId()) : coachCtaLabel(activeMission()!.id, localeId())}</button>
              </div>
            </div>
          </Show>
<Show when={stuckOpen() && activeMission()}>
            <div class="cs-toast-wrap pointer-events-none absolute inset-x-0 top-28 z-40 flex justify-center" data-stuck-help>
              <div class="cs-toast pointer-events-auto flex max-w-[min(400px,92vw)] flex-col gap-2" role="status">
                <div>
                  <span class="cs-toast-kicker">{t("stuck.kicker", localeId())}</span>
                  <span class="cs-toast-title">
                    {stuckState().lastSig === "predict-first"
                      ? t("stuck.predictTitle", localeId()).replace("{n}", String(stuckState().fails))
                      : stuckState().lastSig === "oscillation"
                        ? t("stuck.oscTitle", localeId()).replace("{n}", String(stuckState().fails))
                        : t("stuck.failTitle", localeId()).replace("{n}", String(stuckState().fails))}
                  </span>
                  <span class="cs-toast-next">
                    {stuckState().lastSig === "predict-first"
                      ? t("stuck.predictNext", localeId())
                      : stuckState().lastSig === "oscillation"
                        ? t("stuck.oscNext", localeId())
                        : t("stuck.failNext", localeId())}
                  </span>
                </div>
                
                  <Show when={notTipSnap()}>
                    <div
                      class="mt-1 rounded border border-sky-500/25 bg-sky-500/10 px-2 py-1 text-[10px] leading-snug"
                      data-not-tip
                      data-not-tip-mission={notTipSnap()!.missionId}
                    >
                      <div class="font-650 text-sky-50/95" data-not-tip-goal>
                        {notTipSnap()!.goal}
                      </div>
                      <div class="opacity-90" data-not-tip-place>
                        {notTipSnap()!.place}
                      </div>
                      <div class="font-mono text-[9px] opacity-80" data-not-tip-truth>
                        {notTipSnap()!.truth}
                      </div>
                      <div class="mt-0.5 opacity-75" data-not-tip-blurb>
                        {notTipSnap()!.blurb}
                      </div>
                      <button
                        type="button"
                        class="cs-btn cs-btn--xs mt-1 w-full"
                        data-not-tip-support-faq
                        onClick={() => {
                          setSettingsSupportOpen(true);
                          setSettingsOpen(true);
                          setStatus(t("status.openSupportFaq", localeId()));
                          queueMicrotask(() => {
                            try {
                              document
                                .querySelector<HTMLElement>("[data-settings-support]")
                                ?.scrollIntoView({ block: "nearest" });
                              document
                                .querySelector<HTMLElement>('[data-support-faq="testStructure"]')
                                ?.scrollIntoView({ block: "nearest" });
                            } catch {
                              /* */
                            }
                          });
                        }}
                      >
                        {t("stuck.notTipSupport", localeId())}
                      </button>
                    </div>
                  </Show>
<div class="flex flex-wrap gap-2">
                  <button
                    type="button"
                    class="cs-btn cs-btn--sm"
                    data-stuck-reseed
                    onClick={() => {
                      restoreActiveMissionSeed();
                      setStuckState(emptyStuck());
                      setStuckOpen(false);
                    }}
                  >
                    {t("stuck.restoreSeed", localeId())}
                  </button>
                  <button
                    type="button"
                    class="cs-btn cs-btn--sm"
                    data-stuck-quest
                    onClick={() => {
                      setInspectorTab("mission");
                      setRightPanelOpen(true);
                      setStuckOpen(false);
                    }}
                  >
                    {t("stuck.openQuest", localeId())}
                  </button>
                  <Show when={stuckState().lastSig === "predict-first"}>
                    <button
                      type="button"
                      class="cs-btn cs-btn--sm cs-btn--primary"
                      data-stuck-predict-lock
                      onClick={() => {
                        focusPredictCoach();
                        setStuckOpen(false);
                      }}
                    >
                      {t("fail.openQuestLock", localeId())}
                    </button>
                  </Show>
                  <Show
                    when={
                      stuckState().lastSig !== "predict-first" &&
                      (stuckState().lastSig === "oscillation" ||
                        !!(
                          missionCheck()?.failOutputs?.length ||
                          lastFailTrace()?.outs?.length
                        ))
                    }
                  >
                    <button
                      type="button"
                      class="cs-btn cs-btn--sm"
                      data-stuck-why
                      data-stuck-osc-why={stuckState().lastSig === "oscillation" ? "1" : undefined}
                      onClick={() => {
                        if (stuckState().lastSig === "oscillation") {
                          setInspectorTab("debug");
                          setRightPanelOpen(true);
                        } else {
                          askWhyOnFail();
                        }
                        setStuckOpen(false);
                      }}
                    >
                      {t("chrome.whyPanel", localeId())}
                    </button>
                  </Show>
                  <Show when={clearNextLabId() || labHint()?.stepId}>
                    <button
                      type="button"
                      class="cs-btn cs-btn--sm"
                      data-stuck-next
                      onClick={() => {
                        const id = clearNextLabId() || labHint()?.stepId;
                        if (id) openMissionById(id, { forceSeed: true });
                        setStuckOpen(false);
                      }}
                    >
                      {(() => {
                        const id = clearNextLabId() || labHint()?.stepId;
                        const b = labBeatForCapsule(
                          currentStage(completedMissions()),
                          id,
                          localeId(),
                        );
                        if (!b) return t("stuck.labPath", localeId());
                        return t("stuck.labPathBeat", localeId())
                          .replace("{beat}", String(b.beat))
                          .replace("{beats}", String(b.beats))
                          .replace("{theme}", b.theme ? ` · ${b.theme}` : "");
                      })()}
                    </button>
                  </Show>
                  <button
                    type="button"
                    class="cs-btn cs-btn--sm"
                    data-stuck-reset-progress
                    onClick={() => {
                      const ok = window.confirm(t("confirm.resetCertDevice", localeId()));
                      if (!ok) return;
                      resetLocalProgress("progress");
                      setStuckState(emptyStuck());
                      setStuckOpen(false);
                      setStatus(t("status.progressResetQuest", localeId()));
                      try {
                        location.reload();
                      } catch {
                        /* */
                      }
                    }}
                  >
                    {t("stuck.resetProgress", localeId())}
                  </button>
                  <button
                    type="button"
                    class="cs-btn cs-btn--sm"
                    data-stuck-support-faq
                    onClick={() => {
                      setStuckOpen(false);
                      setSettingsSupportOpen(true);
                      setSettingsOpen(true);
                      setStatus(t("status.openSupportFaq", localeId()));
                      const topic = hierarchyBlock() ? "hierarchy" : "softlock";
                      queueMicrotask(() => {
                        try {
                          document
                            .querySelector<HTMLElement>("[data-settings-support]")
                            ?.scrollIntoView({ block: "nearest" });
                          document
                            .querySelector<HTMLElement>(`[data-support-faq="${topic}"]`)
                            ?.scrollIntoView({ block: "nearest" });
                        } catch {
                          /* */
                        }
                      });
                    }}
                  >
                    {t("stuck.supportFaq", localeId())}
                  </button>
                  <button
                    type="button"
                    class="cs-btn cs-btn--sm"
                    onClick={() => setStuckOpen(false)}
                  >
                    {t("stuck.dismiss", localeId())}
                  </button>
                </div>
              </div>
            </div>
          </Show>
          <Show when={stageToast() && !clearedToast()}>
            <div class="cs-toast-wrap pointer-events-auto absolute inset-x-0 top-40 z-40 flex justify-center" data-stage-toast>
              <div class="cs-toast pointer-events-auto flex max-w-[min(440px,92vw)] flex-col gap-2" role="status" style="border-color: color-mix(in oklab, var(--primary) 45%, var(--border))">
                <div>
                  <span class="cs-toast-kicker">{t("toast.stageKicker", localeId())}</span>
                  <span class="cs-toast-title">{stageToast()}</span>
                  <div
                    class="mt-1 rounded border border-primary/20 bg-primary/5 px-2 py-1 text-[9px] leading-snug"
                    data-stage-toast-tip
                  >
                    <div class="font-650 opacity-90" data-stage-toast-tip-goal>
                      {t("toast.stageGateGoal", localeId())}
                    </div>
                    <div class="opacity-85" data-stage-toast-tip-blurb>
                      {t("toast.stageGateBlurb", localeId())}
                    </div>
                    <button
                      type="button"
                      class="cs-btn cs-btn--xs mt-1 w-full"
                      data-stage-toast-tip-support-faq
                      onClick={() => {
                        setSettingsSupportOpen(true);
                        setSettingsOpen(true);
                        setStatus(t("status.openSupportFaq", localeId()));
                        queueMicrotask(() => {
                          try {
                            document
                              .querySelector<HTMLElement>("[data-settings-support]")
                              ?.scrollIntoView({ block: "nearest" });
                            document
                              .querySelector<HTMLElement>('[data-support-faq="progress"]')
                              ?.scrollIntoView({ block: "nearest" });
                          } catch {
                            /* */
                          }
                        });
                      }}
                    >
                      {t("toast.stageGateSupport", localeId())}
                    </button>
                  </div>
                  <Show when={stageToastUnlocks().length > 0}>
                    <div class="mt-1 flex flex-wrap gap-1" data-stage-toast-unlocks>
                      <span class="basis-full text-[9px] font-700 uppercase tracking-wide opacity-80">
                        {t("toast.stageUnlocksLabel", localeId())}
                      </span>
                      <For each={stageToastUnlocks()}>
                        {(title) => (
                          <span class="cs-chip cs-chip--xs" data-stage-toast-unlock>
                            {title}
                          </span>
                        )}
                      </For>
                    </div>
                  </Show>
                </div>
                <Show when={stageToastNextId()}>
                  <div class="flex w-full flex-col gap-1" data-stage-toast-go-wrap>
                    <Show
                      when={labBeatForCapsule(
                        currentStage(completedMissions()),
                        stageToastNextId(),
                        localeId(),
                      )}
                    >
                      {(b) => (
                        <span
                          class="text-center text-[9px] font-700 uppercase tracking-wide text-primary/90"
                          data-stage-toast-beat
                          data-stage-toast-beat-n={String(b().beat)}
                        >
                          {t("toast.stageStartBeat", localeId())
                            .replace("{beat}", String(b().beat))
                            .replace("{beats}", String(b().beats))
                            .replace("{theme}", b().theme ? ` · ${b().theme}` : "")}
                        </span>
                      )}
                    </Show>
                    <button
                      type="button"
                      class="cs-btn cs-btn--sm w-full"
                      data-stage-toast-go
                      onClick={() => {
                        const id = stageToastNextId();
                        if (id) openMissionById(id, { forceSeed: true });
                        setStageToast(null);
                        setStageToastNextId(null);
                        setStageToastUnlocks([]);
                      }}
                    >
                      {t("toast.stageStart", localeId())} {capsuleTitle(stageToastNextId()!, localeId())}
                    </button>
                  </div>
                </Show>
              </div>
            </div>
          </Show>
          
          <Show when={desktopInfo()}>
            <div
              class="pointer-events-none absolute bottom-3 left-3 z-[20] rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-600 text-emerald-100/95 backdrop-blur"
              data-desktop-badge
              title={desktopInfo()!.userData ? `Crashes → ${desktopInfo()!.userData}/crashes` : coachToastCopy("Offline desktop", localeId())}
            >
              {t("chrome.offlineDesktop", localeId())} · v{desktopInfo()!.version ?? "dev"} · {desktopInfo()!.platform ?? "app"}
            </div>
          </Show>
          <Show
            when={
              keyboardTip() &&
              !gamepadConnected() &&
              !pausedStudio() &&
              !celebrate() &&
              !clearedToast() &&
              !hasPrimaryAssembleCoach(activeMission()?.id)
            }
          >
            <div
              class="absolute bottom-16 left-1/2 z-[45] w-[min(360px,92vw)] -translate-x-1/2 rounded-2xl border border-border/70 bg-card/95 p-3 shadow-xl backdrop-blur"
              data-keyboard-tip
              data-keyboard-tip-once="1"
              role="status"
            >
              <div class="text-[10px] font-700 uppercase tracking-wide text-primary">{t("chrome.keyboardDeck", localeId())}</div>
              <p class="mt-1 text-[12px] leading-snug text-foreground/90">
                <span class="font-mono text-[11px]" data-key-glyphs>
                  {t("chrome.keyboardKeys", localeId())}
                </span>
                {" "}
                {t("chrome.keyboardDeckLoop", localeId())}
              </p>
              <p class="mt-1 text-[10px] leading-snug text-muted-foreground" data-keyboard-tip-blurb>
                {t("chrome.keyboardTipBlurb", localeId())}
              </p>
              <button
                type="button"
                class="cs-btn cs-btn--xs mt-1 w-full"
                data-keyboard-tip-support-faq
                onClick={() => {
                  setSettingsSupportOpen(true);
                  setSettingsOpen(true);
                  setStatus(t("status.openSupportFaq", localeId()));
                  queueMicrotask(() => {
                    try {
                      document
                        .querySelector<HTMLElement>("[data-settings-support]")
                        ?.scrollIntoView({ block: "nearest" });
                      document
                        .querySelector<HTMLElement>('[data-support-faq="deck"]')
                        ?.scrollIntoView({ block: "nearest" });
                    } catch {
                      /* */
                    }
                  });
                }}
              >
                {t("chrome.keyboardTipSupport", localeId())}
              </button>
              <button
                type="button"
                class="cs-btn cs-btn--sm mt-2 w-full"
                data-keyboard-tip-dismiss
                onClick={() => {
                  setKeyboardTip(false);
                  try {
                    localStorage.setItem("circuit-studio.keyTip", "1");
                  } catch {
                    /* ignore */
                  }
                }}
              >{t("onboard.dismiss", localeId())}</button>
            </div>
          </Show>
          <Show when={gamepadConnected() && controllerTip() && !pausedStudio()}>
            <div
              class="absolute bottom-14 left-1/2 z-40 w-[min(360px,92vw)] -translate-x-1/2 rounded-2xl border border-primary/30 bg-card/95 p-3 shadow-xl backdrop-blur"
              data-controller-tip
              data-controller-tip-once="1"
              role="status"
            >
              <div class="text-[10px] font-700 uppercase tracking-wide text-primary">{t("chrome.controller", localeId())}</div>
              <p class="mt-1 text-[12px] text-foreground/90">
                {t("chrome.controllerTipBody", localeId())}{" "}
                <span class="font-mono text-[11px]" data-deck-glyphs>
                  {t("chrome.deckGlyphs", localeId())}
                </span>
                . {t("chrome.steamInputMap", localeId())}
              </p>
              <p class="mt-1 text-[10px] leading-snug text-muted-foreground" data-controller-tip-blurb>
                {t("chrome.controllerTipBlurb", localeId())}
              </p>
              <button
                type="button"
                class="cs-btn cs-btn--xs mt-1 w-full"
                data-controller-tip-support-faq
                onClick={() => {
                  setSettingsSupportOpen(true);
                  setSettingsOpen(true);
                  setStatus(t("status.openSupportFaq", localeId()));
                  queueMicrotask(() => {
                    try {
                      document
                        .querySelector<HTMLElement>("[data-settings-support]")
                        ?.scrollIntoView({ block: "nearest" });
                      document
                        .querySelector<HTMLElement>('[data-support-faq="deck"]')
                        ?.scrollIntoView({ block: "nearest" });
                    } catch {
                      /* */
                    }
                  });
                }}
              >
                {t("chrome.controllerTipSupport", localeId())}
              </button>
              <button
                type="button"
                class="cs-btn cs-btn--sm mt-2 w-full"
                data-controller-tip-dismiss
                onClick={() => {
                  setControllerTip(false);
                  try { localStorage.setItem("circuit-studio.padTip", "1"); } catch { /* */ }
                }}
              >{t("onboard.dismiss", localeId())}</button>
            </div>
          </Show>

          <Show when={(gamepadConnected() || deckMode() || controllerTip()) && !pausedStudio()}>
            <div
              class="pointer-events-none absolute bottom-3 left-1/2 z-30 -translate-x-1/2 rounded-full border border-border/70 bg-black/70 px-3 py-1 text-[11px] text-muted-foreground backdrop-blur"
              data-gamepad-hint
              role="status"
            >
              {deckMode() && !gamepadConnected()
                ? t("banner.deckHint", localeId())
                : t("banner.controllerHint", localeId())}
              <button
                type="button"
                class="pointer-events-auto ml-2 underline"
                data-gamepad-hint-support-faq
                onClick={() => {
                  setSettingsSupportOpen(true);
                  setSettingsOpen(true);
                  setStatus(t("status.openSupportFaq", localeId()));
                  queueMicrotask(() => {
                    try {
                      document
                        .querySelector<HTMLElement>("[data-settings-support]")
                        ?.scrollIntoView({ block: "nearest" });
                      document
                        .querySelector<HTMLElement>('[data-support-faq="deck"]')
                        ?.scrollIntoView({ block: "nearest" });
                    } catch {
                      /* */
                    }
                  });
                }}
              >
                {t("banner.gamepadSupport", localeId())}
              </button>
              <Show when={controllerTip()}>
                <button
                  type="button"
                  class="pointer-events-auto ml-2 underline"
                  data-gamepad-hint-dismiss
                  onClick={() => {
                    setControllerTip(false);
                    try {
                      localStorage.setItem("circuit-studio.padTip", "1");
                    } catch {
                      /* */
                    }
                  }}
                >{t("onboard.dismiss", localeId())}</button>
              </Show>
            </div>
          </Show>
          <Show when={pausedStudio()}>
            <div
              class="absolute inset-0 z-[80] flex items-center justify-center bg-black/70 backdrop-blur-sm"
              data-pause-overlay
              role="dialog"
              aria-modal="true"
              aria-label={t("pause.aria", localeId())}
            >
              <div class="w-[min(360px,92vw)] rounded-2xl border border-border bg-card p-5 shadow-2xl">
                <div class="text-[11px] font-700 uppercase tracking-wide text-primary">{t("pause.kicker", localeId())}</div>
                <h2 class="mt-1 text-lg font-700">{t("pause.title", localeId())}</h2>
                <p class="mt-1 text-[12px] text-muted-foreground">
                  {t("pause.body", localeId())}
                  {deckMode() ? t("pause.deck", localeId()) : ""}
                </p>
                <div
                  class="mt-2 rounded border border-sky-500/20 bg-sky-500/10 px-2 py-1.5 text-[10px] leading-snug"
                  data-pause-tip
                >
                  <div class="font-650 opacity-90" data-pause-tip-goal>
                    {t("pause.tipGoal", localeId())}
                  </div>
                  <div class="opacity-85" data-pause-tip-blurb>
                    {t("pause.tipBlurb", localeId())}
                  </div>
                  <button
                    type="button"
                    class="cs-btn cs-btn--xs mt-1.5 w-full"
                    data-pause-tip-support-faq
                    onClick={() => {
                      setPausedStudio(false);
                      setSettingsSupportOpen(true);
                      setSettingsOpen(true);
                      setStatus(t("status.openSupportFaq", localeId()));
                      queueMicrotask(() => {
                        try {
                          document
                            .querySelector<HTMLElement>("[data-settings-support]")
                            ?.scrollIntoView({ block: "nearest" });
                          document
                            .querySelector<HTMLElement>('[data-support-faq="softlock"]')
                            ?.scrollIntoView({ block: "nearest" });
                        } catch {
                          /* */
                        }
                      });
                    }}
                  >
                    {t("pause.tipSupport", localeId())}
                  </button>
                </div>
                <div class="mt-4 flex flex-col gap-2">
                  <button
                    type="button"
                    class="cs-btn w-full"
                    data-pause-resume
                    onClick={() => setPausedStudio(false)}
                  >
                    {t("pause.resume", localeId())}
                  </button>
                  <button
                    type="button"
                    class="cs-btn cs-btn--sm w-full"
                    data-pause-keymap
                    onClick={() => {
                      setPausedStudio(false);
                      setSettingsOpen(true);
                      queueMicrotask(() => {
                        document
                          .querySelector("[data-keymap-card]")
                          ?.scrollIntoView({ block: "nearest", behavior: "smooth" });
                      });
                    }}
                  >
                    {t("pause.keymapTitle", localeId())}
                  </button>
                  <button
                    type="button"
                    class="cs-btn cs-btn--sm w-full"
                    data-pause-settings
                    onClick={() => {
                      setPausedStudio(false);
                      setSettingsSupportOpen(false);
                      setSettingsOpen(true);
                    }}
                  >
                    {t("rail.settings", localeId())}
                  </button>
                  <button
                    type="button"
                    class="cs-btn cs-btn--sm w-full"
                    data-pause-support
                    onClick={() => {
                      setPausedStudio(false);
                      setSettingsSupportOpen(true);
                      setSettingsOpen(true);
                      setStatus(t("status.openSupportFaq", localeId()));
                      queueMicrotask(() => {
                        try {
                          document
                            .querySelector<HTMLElement>("[data-settings-support]")
                            ?.scrollIntoView({ block: "nearest" });
                        } catch {
                          /* */
                        }
                      });
                    }}
                  >
                    {t("pause.supportFaq", localeId())}
                  </button>
                  <a
                    class="cs-btn cs-btn--ghost cs-btn--sm w-full text-center"
                    href="/"
                    data-pause-home
                  >
                    {t("cta.backHome", localeId())}
                  </a>
                  <button
                    type="button"
                    class="cs-btn cs-btn--sm w-full"
                    data-pause-dismiss
                    onClick={() => setPausedStudio(false)}
                  >
                    {t("cta.escStart", localeId())}
                  </button>
                  <Show
                    when={!quitConfirm()}
                    fallback={
                      <div class="mt-1 flex flex-col gap-1" data-quit-home>
                        <p class="text-[11px] text-muted-foreground">{t("cta.quitHomeConfirm", localeId())}</p>
                        <div
                          class="rounded border border-amber-500/25 bg-amber-500/10 px-2 py-1 text-[9px] leading-snug"
                          data-quit-tip
                        >
                          <div class="font-650 opacity-90" data-quit-tip-goal>
                            {t("quit.tipGoal", localeId())}
                          </div>
                          <div class="opacity-85" data-quit-tip-blurb>
                            {t("quit.tipBlurb", localeId())}
                          </div>
                          <button
                            type="button"
                            class="cs-btn cs-btn--xs mt-1 w-full"
                            data-quit-tip-support-faq
                            onClick={() => {
                              setSettingsSupportOpen(true);
                              setSettingsOpen(true);
                              setStatus(t("status.openSupportFaq", localeId()));
                              queueMicrotask(() => {
                                try {
                                  document
                                    .querySelector<HTMLElement>("[data-settings-support]")
                                    ?.scrollIntoView({ block: "nearest" });
                                  document
                                    .querySelector<HTMLElement>('[data-support-faq="softlock"]')
                                    ?.scrollIntoView({ block: "nearest" });
                                } catch {
                                  /* */
                                }
                              });
                            }}
                          >
                            {t("quit.tipSupport", localeId())}
                          </button>
                        </div>
                        <a class="cs-btn cs-btn--sm w-full text-center" href="/">
                          {t("cta.quitHome", localeId())}
                        </a>
                        <button type="button" class="cs-btn cs-btn--sm w-full" onClick={() => setQuitConfirm(false)}>
                          {t("cta.cancel", localeId())}
                        </button>
                      </div>
                    }
                  >
                    <button
                      type="button"
                      class="cs-btn cs-btn--sm w-full text-rose-100"
                      data-quit-home
                      onClick={() => setQuitConfirm(true)}
                    >
                      {t("cta.quitHomeEllipsis", localeId())}
                    </button>
                  </Show>
                </div>
              </div>
            </div>
          </Show>

          <Show when={collapse()}>
            <div class="cs-toast-wrap pointer-events-none absolute inset-x-0 top-14 z-30 flex justify-center" data-bridge-collapse="true">
              <div class="cs-toast cs-toast--fail" role="status" aria-live="assertive">
                <span class="cs-toast-kicker">
                  {failKind() === "predict"
                    ? t("fail.predictFirst", localeId())
                    : missionCheck()?.budgetFail || failKind() === "budget"
                      ? t("fail.overBudget", localeId())
                      : t("fail.bridgeCollapses", localeId())}
                </span>
                <span class="cs-toast-title">{(activeMission() ? missionCopy(activeMission()!.id, localeId(), activeMission()!).title : t("fail.structureFailed", localeId()))}</span>
                <span class="cs-toast-next">
                  {failKind() === "predict"
                    ? t("fail.predictNext", localeId())
                    : missionCheckMessageCopy(missionCheck()?.message, localeId()) || t("fail.rebuild", localeId())}
                </span>
                <Show when={failKind() === "predict"}>
                  <button
                    type="button"
                    class="cs-btn cs-btn--sm mt-2 w-full pointer-events-auto"
                    data-fail-lock-pred
                    onClick={() => {
                      setRightOpen(true);
                      setInspectorTab("mission");
                      queueMicrotask(() => {
                        document.querySelector<HTMLElement>("[data-pred-coach]")?.scrollIntoView({
                          block: "nearest",
                          behavior: "smooth"});
                      });
                    }}
                  >
                    {t("fail.openQuestLock", localeId())}
                  </button>
                  <Show when={notTipSnap()}>
                    <div
                      class="mt-1 rounded border border-amber-500/25 bg-amber-500/10 px-2 py-1 text-[9px] leading-snug"
                      data-fail-predict-tip
                      data-fail-predict-tip-mission={notTipSnap()!.missionId}
                    >
                      <div class="font-650 opacity-90" data-fail-predict-tip-goal>
                        {notTipSnap()!.goal}
                      </div>
                      <div class="opacity-85" data-fail-predict-tip-blurb>
                        {t("fail.predictTipBlurb", localeId()).replace("{blurb}", notTipSnap()!.blurb)}
                      </div>
                      <button
                        type="button"
                        class="cs-btn cs-btn--xs mt-1 w-full"
                        data-fail-predict-tip-support-faq
                        onClick={() => {
                          setSettingsSupportOpen(true);
                          setSettingsOpen(true);
                          setStatus(t("status.openSupportFaq", localeId()));
                          queueMicrotask(() => {
                            try {
                              document
                                .querySelector<HTMLElement>("[data-settings-support]")
                                ?.scrollIntoView({ block: "nearest" });
                              document
                                .querySelector<HTMLElement>('[data-support-faq="testStructure"]')
                                ?.scrollIntoView({ block: "nearest" });
                            } catch {
                              /* */
                            }
                          });
                        }}
                      >
                        {t("fail.predictTipSupport", localeId())}
                      </button>
                    </div>
                  </Show>
                </Show>
                <Show when={missionCheck() && failKind() !== "predict"}>
                  <span class="cs-toast-budget" data-fail-coach>
                    {coachFirstFail(missionCheck()!, activeMission(), localeId()) ||
                      missionCheckMessageCopy(missionCheck()!.message, localeId()) ||
                      t("coach.genericFail", localeId())}
                  </span>
                </Show>
                <Show when={missionCheck() && failKind() !== "predict" && notTipSnap()}>
                  <div
                    class="mt-1 rounded border border-sky-500/20 bg-sky-500/10 px-2 py-1 text-[9px] leading-snug"
                    data-fail-not-tip
                    data-fail-not-tip-mission={notTipSnap()!.missionId}
                  >
                    <div class="font-650 opacity-90" data-fail-not-tip-goal>
                      {notTipSnap()!.goal}
                    </div>
                    <div class="font-mono opacity-80" data-fail-not-tip-truth>
                      {notTipSnap()!.truth}
                    </div>
                    <button
                      type="button"
                      class="cs-btn cs-btn--xs mt-1 w-full"
                      data-fail-not-tip-support-faq
                      onClick={() => {
                        setSettingsSupportOpen(true);
                        setSettingsOpen(true);
                        setStatus(t("status.openSupportFaq", localeId()));
                        queueMicrotask(() => {
                          try {
                            document
                              .querySelector<HTMLElement>("[data-settings-support]")
                              ?.scrollIntoView({ block: "nearest" });
                            document
                              .querySelector<HTMLElement>('[data-support-faq="testStructure"]')
                              ?.scrollIntoView({ block: "nearest" });
                          } catch {
                            /* */
                          }
                        });
                      }}
                    >
                      {t("fail.notTipSupport", localeId())}
                    </button>
                  </div>
                </Show>
                <Show when={(missionCheck()?.budgetFail || failKind() === "budget") && notTipSnap()}>
                  <div
                    class="mt-1 rounded border border-rose-500/25 bg-rose-500/10 px-2 py-1 text-[9px] leading-snug"
                    data-fail-budget-tip
                    data-fail-budget-tip-mission={notTipSnap()!.missionId}
                  >
                    <div class="font-650 opacity-90" data-fail-budget-tip-goal>
                      {t("budget.failTipGoal", localeId())} — {notTipSnap()!.place}
                    </div>
                    <div class="opacity-85" data-fail-budget-tip-blurb>
                      {t("budget.failTipBlurb", localeId())}
                    </div>
                    <button
                      type="button"
                      class="cs-btn cs-btn--xs mt-1 w-full"
                      data-fail-budget-tip-support-faq
                      onClick={() => {
                        setSettingsSupportOpen(true);
                        setSettingsOpen(true);
                        setStatus(t("status.openSupportFaq", localeId()));
                        queueMicrotask(() => {
                          try {
                            document
                              .querySelector<HTMLElement>("[data-settings-support]")
                              ?.scrollIntoView({ block: "nearest" });
                            document
                              .querySelector<HTMLElement>('[data-support-faq="testStructure"]')
                              ?.scrollIntoView({ block: "nearest" });
                          } catch {
                            /* */
                          }
                        });
                      }}
                    >
                      {t("budget.failTipSupport", localeId())}
                    </button>
                  </div>
                </Show>
                <Show when={missionCheck() && failKind() === "predict"}>
                  <div class="pointer-events-auto mt-2 flex flex-wrap gap-2" data-fail-recovery data-fail-predict-recovery>
                    <button
                      type="button"
                      class="cs-btn cs-btn--sm cs-btn--primary"
                      data-fail-predict-lock
                      onClick={() => focusPredictCoach()}
                    >
                      {t("fail.openQuestLock", localeId())}
                    </button>
                    <button
                      type="button"
                      class="cs-btn cs-btn--sm"
                      onClick={() => {
                        setInspectorTab("mission");
                        setRightPanelOpen(true);
                        setStatus(t("stuck.predictNext", localeId()));
                      }}
                    >
                      {t("stuck.openQuest", localeId())}
                    </button>
                  </div>
                </Show>
                <Show when={missionCheck() && failKind() !== "predict" && missionCheck()?.failRow == null}>
                  <div class="pointer-events-auto mt-2 flex flex-wrap gap-2" data-fail-recovery>
                    <button
                      type="button"
                      class="cs-btn cs-btn--sm"
                      onClick={() => {
                        setInspectorTab("mission"); setRightPanelOpen(true);
                        setStatus((activeMission() ? scaffoldHintCopy(activeMission()!.id, localeId(), buildScaffoldHint(activeMission()) || activeMission()!.hint || "") : "") || t("status.readCoachTip", localeId()));
                      }}
                    >
                      {t("cta.openQuestHint", localeId())}
                    </button>
                    <button
                      type="button"
                      class="cs-btn cs-btn--sm"
                      data-fail-open-why
                      onClick={() => askWhyOnFail()}
                    >
                      {t("chrome.whyPanel", localeId())}
                    </button>
                  </div>
                </Show>
                <Show when={missionCheck()?.failRow != null && !missionCheck()?.budgetFail}>
                  <span class="cs-toast-budget" data-fail-diag>
                    {t("fail.row", localeId()).replace("{n}", String((missionCheck()!.failRow ?? 0) + 1))}
                    {missionCheck()!.failIn
                      ? t("fail.inPrefix", localeId()).replace(
                          "{bits}",
                          Object.entries(missionCheck()!.failIn!)
                            .map(([k, v]) => `${k}=${v}`)
                            .join(" "),
                        )
                      : ""}
                    {missionCheck()?.failOutputs?.length
                      ? t("fail.badPrefix", localeId()).replace(
                          "{outs}",
                          (missionCheck()?.failOutputs ?? []).join(", "),
                        )
                      : ""}
                  </span>
                </Show>
                <Show when={missionCheck()?.failOutputs?.length && failKind() !== "predict"}>
                  <div class="mt-1 flex flex-wrap gap-1" data-fail-vectors>
                    <For each={missionCheck()!.failOutputs!}>
                      {(out) => (
                        <button
                          type="button"
                          class="cs-chip cs-chip--xs"
                          data-fail-vector={out}
                          title={t("chrome.whyPanel", localeId())}
                          onClick={() => askWhyOnFail(out)}
                        >
                          {t("fail.vectorBad", localeId()).replace("{out}", out)}
                        </button>
                      )}
                    </For>
                    <Show when={missionCheck()?.failIn}>
                      <button
                        type="button"
                        class="cs-chip cs-chip--xs"
                        data-fail-vector-in
                        title={t("chrome.whyPanel", localeId())}
                        onClick={() => askWhyOnFail()}
                      >
                        {t("fail.vectorIn", localeId()).replace(
                          "{bits}",
                          Object.entries(missionCheck()!.failIn!)
                            .map(([k, v]) => `${k}=${v}`)
                            .join(" "),
                        )}
                      </button>
                    </Show>
                  </div>
                </Show>
                <div class="pointer-events-auto mt-2 flex flex-wrap gap-2" data-fail-recovery>
                  <button
                    type="button"
                    class="cs-btn cs-btn--sm"
                    onClick={() => {
                      setInspectorTab("mission"); setRightPanelOpen(true);
                      setStatus((activeMission() ? scaffoldHintCopy(activeMission()!.id, localeId(), buildScaffoldHint(activeMission()) || activeMission()!.hint || "") : "") || t("status.checkFailingRow", localeId()));
                    }}
                  >
                    {t("cta.openQuestHint", localeId())}
                  </button>
                  <Show when={failKind() === "predict"}>
                    <button
                      type="button"
                      class="cs-btn cs-btn--sm cs-btn--primary"
                      data-fail-predict-lock
                      onClick={() => {
                        focusPredictCoach();
                      }}
                    >
                      {t("fail.openQuestLock", localeId())}
                    </button>
                  </Show>
                  <Show
                    when={
                      activeMission()?.id === "sf.cmos-inv" &&
                      !hasCmosForgeOpened()
                    }
                  >
                    <button
                      type="button"
                      class="cs-btn cs-btn--sm cs-btn--primary"
                      data-fail-cmos-forge
                      onClick={() => focusCmosForge()}
                    >
                      {t("cta.openCmosForge", localeId())}
                    </button>
                  </Show>
                  <Show when={failKind() !== "predict"}>
                    <button
                      type="button"
                      class="cs-btn cs-btn--sm"
                      data-fail-open-why
                      onClick={() => askWhyOnFail()}
                    >
                      {t("chrome.whyPanel", localeId())}
                    </button>
                  </Show>
                  <button
                    type="button"
                    class="cs-btn cs-btn--sm"
                    data-fail-support-faq
                    onClick={() => {
                      setSettingsSupportOpen(true);
                      setSettingsOpen(true);
                      setStatus(t("status.openSupportFaq", localeId()));
                      queueMicrotask(() => {
                        try {
                          document
                            .querySelector<HTMLElement>("[data-settings-support]")
                            ?.scrollIntoView({ block: "nearest" });
                          const topic =
                            failKind() === "budget"
                              ? "testStructure"
                              : failKind() === "predict"
                                ? "testStructure"
                                : "softlock";
                          document
                            .querySelector<HTMLElement>(`[data-support-faq="${topic}"]`)
                            ?.scrollIntoView({ block: "nearest" });
                        } catch {
                          /* */
                        }
                      });
                    }}
                  >
                    {t("fail.supportFaq", localeId())}
                  </button>
                </div>

                <span class="cs-toast-budget">
                  {boardBudget().gates}g · {boardBudget().wires}n · τ≈{boardBudget().delay}
                  <span
                    class="opacity-70"
                    data-foundry-score
                    data-foundry-capacity={String(factoryScore().capacity)}
                    title={`${factoryScore().blurb} · capacity ${factoryScore().capacity}`}
                  >
                    · {factoryScore().label} {factoryScore().total}
                    <span class="opacity-80"> · cap {factoryScore().capacity}</span>
                  </span>
                  <button
                    type="button"
                    class="cs-btn cs-btn--xs ml-1"
                    data-focus-toggle
                    onClick={() => {
                      const cur = focusPref();
                      const next = cur === "auto" ? "on" : cur === "on" ? "off" : "auto";
                      setFocusPref(next);
                      saveFocusPref(next);
                    }}
                  >
                    {focusPref() === "on"
                      ? t("status.focusOn", localeId())
                      : focusPref() === "off"
                        ? t("status.focusFull", localeId())
                        : t("status.focusAuto", localeId())}
                  </button>
                  <Show when={activeMission()?.budget}>
                    {(b) => (
                      <>
                        {" "}
                        {t("budget.limitGatesArea", localeId())
                          .replace("{g}", String(b().maxGates ?? "∞"))
                          .replace("{a}", String(b().maxArea ?? "∞"))}
                      </>
                    )}
                  </Show>
                </span>
              </div>
            </div>
            <div class="cs-collapse-flash" aria-hidden="true" />
          </Show>

          <Show when={blueprintStamp()}>
            <div
              class="cs-pill pointer-events-none absolute bottom-14 left-1/2 z-10 -translate-x-1/2 px-3 py-1.5 text-[11px] font-medium text-primary"
              data-blueprint-stamp-banner
            >
              {t("chrome.blueprintStampArm", localeId()).replace("{name}", blueprintStamp()!.name)}
            </div>
          </Show>

          <DebugPanel
            open={debugOpen()}
            stats={simStats()}
            probes={probeRows()}
            watches={watches()}
            breakpoints={breakpoints()}
            breakArmed={breakArmed()}
            explanation={explanation()}
            wave={waveHistory()}
            onToggleWatch={toggleWatch}
            onToggleBreakpoint={(node: string) => {
              setBreakpoints((prev) =>
                prev.includes(node) ? prev.filter((x) => x !== node) : [...prev, node],
              );
              setBreakArmed(false);
            }}
            onInspect={inspectNode}
            onClose={() => setDebugOpen(false)}
            onClearWave={() => {
              waveT = 0;
              setWaveHistory([]);
            }}
            onRestoreWave={(index: number) => {
              const samples = waveHistory();
              const s = samples[index];
              if (!s) return;
              setSimValues({ ...s.values });
              setStatus(t("status.restoredSample", localeId()).replace("{t}", String(s.t)));
              // trim future samples after restore (time-travel branch)
              setWaveHistory(samples.slice(0, index + 1));
              waveT = s.t;
            }}
          />

          <For each={peers()}>
            {(p) => (
              <div
                class="cs-peer-cursor pointer-events-none absolute z-[6]"
                style={{ ...peerScreen(p), "--peer": p.color }}
              >
                <svg class="cs-peer-arrow" width="14" height="18" viewBox="0 0 14 18" aria-hidden="true">
                  <path
                    d="M1 1l11 7.2-5.2 1.3L5.5 16 1 1z"
                    fill="var(--peer)"
                    stroke="white"
                    stroke-width="1.2"
                    stroke-linejoin="round"
                  />
                </svg>
                <div class="cs-peer-label">
                  <span class="cs-peer-name">{p.name}</span>
                  <Show when={p.tool}>
                    <span class="cs-peer-tool">{p.tool}</span>
                  </Show>
                </div>
              </div>
            )}
          </For>

          <For each={threads().filter((th) => !th.resolved)}>
            {(th) => {
              const scr = () => peerScreen({ x: th.x, y: th.y });
              return (
                <button
                  type="button"
                  class="absolute z-[7] grid size-[22px] -translate-x-1/2 -translate-y-full place-items-center rounded-[999px_999px_999px_4px] border-2 bg-popover font-mono text-[11px] font-bold shadow-lg"
                  style={{ left: scr().left, top: scr().top, "border-color": "#6c8cff" }}
                  aria-label={t("comment.byAuthor", localeId()).replace("{name}", th.body.slice(0, 24))}
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveThreadId(th.id);
                  }}
                >
                  {th.replies.length}
                </button>
              );
            }}
          </For>

          <Show when={(ctxPos() && selectedIds().length > 0 && !isEmpty()) && tool() === "select"}>
            <div
              class="cs-sel-toolbar absolute z-20 -translate-x-1/2"
              style={{ left: ctxPos()!.left, top: ctxPos()!.top, transform: "translate(-50%, calc(-100% - 10px))" }}
              role="toolbar"
              aria-label={t("sel.actions", localeId())}
            >
              <button
                type="button"
                class="cs-sel-ico"
                title={`${t("sel.duplicate", localeId())} (⌘D)`}
                aria-label={t("sel.duplicate", localeId())}
                onClick={() => {
                  if (!binding) return;
                  const comps = components().filter((c) => selectedIds().includes(c.id));
                  const created: string[] = [];
                  for (const c of comps) {
                    const id = placeComponent(
                      binding,
                      c.typeId,
                      { x: c.x + 20, y: c.y + 20 },
                      c.label ? { label: c.label } : {},
                    ) as string;
                    created.push(id);
                  }
                  setSelectedIds(created);
                  setStatus(t("sel.duplicated", localeId()));
                  refresh();
                }}
              >
                <svg viewBox="0 0 24 24" class="size-3.5" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="8" y="8" width="11" height="11" rx="2"/><path d="M5 16V5h11" stroke-linecap="round"/></svg>
              </button>
              <Show when={selectedOne()?.typeId === "C-INPUT" || selectedOne()?.typeId === "C-BUTTON" || selectedOne()?.typeId === "C-SWITCH"}>
                <button type="button" class="cs-sel-ico" title={t("sel.flipBit", localeId())} aria-label={t("sel.flipBit", localeId())} onClick={() => toggleInputDrive(selectedOne()!.id)}>
                  <svg viewBox="0 0 24 24" class="size-3.5" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M7 7h10v4H7zM7 13h10v4H7z" stroke-linejoin="round"/></svg>
                </button>
              </Show>
              <button
                type="button"
                class="cs-sel-ico cs-sel-danger"
                title={`${t("dock.delete", localeId())} (⌫)`}
                aria-label={t("dock.delete", localeId())}
                onClick={() => {
                  if (!binding) return;
                  const compsNow = components();
                  for (const id of selectedIds()) {
                    if (compsNow.find((c) => c.id === id)?.locked) continue;
                    deleteComponent(binding, id as ComponentId);
                  }
                  setSelectedIds([]);
                  setSelectedGroupId(null);
                  setStatus(t("status.deleted", localeId()));
                  refresh();
                }}
              >
                <svg viewBox="0 0 24 24" class="size-3.5" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M5 7h14M10 7V5h4v2M8 7l1 12h6l1-12" stroke-linejoin="round"/></svg>
              </button>
              <div class="cs-sel-sep" aria-hidden="true" />
              <button type="button" class="cs-sel-ico" title={t("chrome.rotate90", localeId())} aria-label={t("chrome.rotate", localeId())} onClick={() => rotateSelection(90)}>
                <svg viewBox="0 0 24 24" class="size-3.5" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M20 9V5h-4" stroke-linecap="round"/><path d="M4 12a8 8 0 0 1 14-5.3L20 5" stroke-linecap="round"/></svg>
              </button>
              <Show when={selectedIds().length > 1}>
                <button type="button" class="cs-sel-ico" title={t("sel.group", localeId())} aria-label={t("sel.group", localeId())} onClick={() => doGroup()}>
                  <svg viewBox="0 0 24 24" class="size-3.5" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg>
                </button>
                <button type="button" class="cs-sel-ico" title={t("chrome.alignLeft", localeId())} aria-label={t("chrome.alignLeft", localeId())} onClick={() => alignSelection("left")}>
                  <svg viewBox="0 0 24 24" class="size-3.5" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 4v16M8 8h10M8 12h7M8 16h10" stroke-linecap="round"/></svg>
                </button>
              </Show>
              <button type="button" class="cs-sel-ico" title={t("sel.bringFront", localeId())} aria-label={t("chrome.bringFront", localeId())} onClick={() => { if (binding) { bringToFront(binding, selectedIds()); refresh(); } }}>
                <svg viewBox="0 0 24 24" class="size-3.5" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 19V5M6 11l6-6 6 6" stroke-linecap="round" stroke-linejoin="round"/></svg>
              </button>
            </div>
          </Show>

          {/* Figma-style floating tool dock */}
          <div
            class="cs-dock absolute bottom-5 left-1/2 z-20 -translate-x-1/2 max-[520px]:bottom-4 max-[520px]:scale-[0.92]"
            role="toolbar"
            aria-label={t("dock.tools", localeId())}
          >
            {(
              [
                ["select", "V", "dock.move", "M 7 7 H 17 V 17 H 7 Z M 12 5 V 9 M 12 15 V 19 M 5 12 H 9 M 15 12 H 19"],
                ["place", "P", "dock.place", "M 8 6 H 16 V 8 H 18 V 16 H 16 V 18 H 8 V 16 H 6 V 8 H 8 Z"],
                ["wire", "W", "dock.wire", "M 5 12 H 19 M 7 9 V 15 M 17 9 V 15"],
                ["pan", "H", "dock.hand", "M 8 11 V 8 H 10 V 11 M 10 11 V 7 H 12 V 11 M 12 11 V 7.5 H 14 V 12 M 14 12 V 9 H 16 V 14 C 16 16 14.5 17.5 12.5 17.5 H 10 C 8 17.5 7 16 7 14 V 11 H 8"],
              ] as const
            ).map(([id, kbd, titleKey, d]) => (
              <button
                type="button"
                data-dock-tool={id}
                title={
                  id === "wire"
                    ? t("dock.wireAria", localeId())
                    : id === "place"
                      ? t("dock.placeAria", localeId())
                      : `${t(titleKey, localeId())} (${kbd})`
                }
                aria-label={
                  id === "wire"
                    ? t("dock.wireAria", localeId())
                    : id === "place"
                      ? t("dock.placeAria", localeId())
                      : t(titleKey, localeId())
                }
                aria-pressed={tool() === id && !commentMode()}
                class="cs-rail-btn"
                onClick={() => {
                  setCommentMode(false);
                  setTool(id);
                }}
              >
                <svg viewBox="0 0 24 24" class="size-[16px]" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
                  <path d={d} />
                </svg>
              </button>
            ))}
            <button
              type="button"
              title={`${t("dock.comment", localeId())} (C)`}
              aria-label={t("dock.comment", localeId())}
              aria-pressed={commentMode()}
              class="cs-rail-btn"
              onClick={() => {
                const next = !commentMode();
                setCommentMode(next);
                setStatus(next ? t("dock.commentOn", localeId()) : t("dock.commentOff", localeId()));
              }}
            >
              <svg viewBox="0 0 24 24" class="size-[16px]" fill="none" stroke="currentColor" stroke-width="1.7">
                <path d="M6 7h12v8H9l-3 3V7z" stroke-linejoin="round" />
              </svg>
            </button>
            <div class="cs-dock-sep" aria-hidden="true" />
            <button
              type="button"
              data-dock-run
              title={t("dock.runAria", localeId())}
              aria-label={t("dock.runAria", localeId())}
              data-dock-run-label={t("dock.run", localeId())}
              class="cs-rail-btn text-primary"
              onClick={() => runSim()}
            >
              <svg viewBox="0 0 24 24" class="size-[16px]" fill="currentColor">
                <path d="M9 7.5v9l8-4.5-8-4.5z" />
              </svg>
            </button>
            <button
              type="button"
              title={t("chrome.timedPath", localeId())}
              aria-label={t("chrome.timedPath", localeId())}
              aria-pressed={timedSim()}
              class="cs-rail-btn"
              classList={{ "text-sky-300": timedSim() }}
              onClick={() => {
                setTimedSim((v) => {
                  const next = !v;
                  setStatus(next ? t("status.timedPathOn", localeId()) : t("status.timedPathOff", localeId()));
                  return next;
                });
                queueMicrotask(() => runSim());
              }}
            >
              <span class="font-mono text-[9px] font-700">{timedSim() ? "τ·" : "τ"}</span>
            </button>
            <button
              type="button"
              title={t("chrome.showValues", localeId())}
              aria-label={t("chrome.showValues", localeId())}
              aria-pressed={showValues()}
              class="cs-rail-btn"
              classList={{ "text-sky-300": showValues() }}
              data-show-values-toggle
              onClick={() => {
                setShowValues((v) => {
                  const next = !v;
                  setStatus(next ? t("status.pinValuesOn", localeId()) : t("status.pinValuesHidden", localeId()));
                  return next;
                });
                queueMicrotask(() => refresh());
              }}
            >
              <span class="font-mono text-[9px] font-700">01</span>
            </button>
            <button
              type="button"
              title={t("chrome.debugger", localeId())}
              aria-label={t("chrome.debugger", localeId())}
              class="cs-rail-btn"
              onClick={() => {
                setInspectorTab("debug");
                setRightPanelOpen(true);
                setRightPanelOpen(true);
                window.dispatchEvent(new CustomEvent("cs:open-debug"));
              }}
            >
              <svg viewBox="0 0 24 24" class="size-[16px]" fill="none" stroke="currentColor" stroke-width="1.7">
                <path d="M12 7v10M8 9h8M8 15h8M7 12h10" stroke-linecap="round" />
                <circle cx="12" cy="12" r="8" />
              </svg>
            </button>
            <div class="relative">
              <button
                type="button"
                title={t("chrome.moreTools", localeId())}
                aria-label={t("chrome.moreTools", localeId())}
                aria-expanded={dockMoreOpen()}
                class="cs-rail-btn"
                onClick={() => setDockMoreOpen((v) => !v)}
              >
                <svg viewBox="0 0 24 24" class="size-[16px]" fill="none" stroke="currentColor" stroke-width="1.7">
                  <path d="M12 5v14M5 12h14" stroke-linecap="round" />
                </svg>
              </button>
              <Show when={dockMoreOpen()}>
                <div
                  class="cs-float absolute bottom-[calc(100%+8px)] left-1/2 z-30 min-w-[11rem] -translate-x-1/2 p-1"
                  role="menu"
                >
                  <button
                    type="button"
                    role="menuitem"
                    class="flex w-full rounded-lg px-2.5 py-1.5 text-left text-[12px] hover:bg-accent"
                    onClick={() => {
                      setLeftPanelOpen(true);
                      setDockMoreOpen(false);
                    }}
                  >
                    {t("chrome.partsLibrary", localeId())}
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    class="flex w-full rounded-lg px-2.5 py-1.5 text-left text-[12px] hover:bg-accent"
                    onClick={() => {
                      setRightPanelOpen(true);
                      setInspectorTab("props");
                      setDockMoreOpen(false);
                    }}
                  >
                    {t("rail.inspector", localeId())}
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    class="flex w-full rounded-lg px-2.5 py-1.5 text-left text-[12px] hover:bg-accent"
                    onClick={() => {
                      setIconOnlyAssets((v) => !v);
                      setDockMoreOpen(false);
                    }}
                  >
                    {t("rail.toggleIconParts", localeId())}
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    class="flex w-full rounded-lg px-2.5 py-1.5 text-left text-[12px] hover:bg-accent"
                    onClick={() => {
                      setShowGrid((v) => !v);
                      refresh();
                      setDockMoreOpen(false);
                    }}
                  >
                    {t("rail.toggleGrid", localeId())}
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    class="flex w-full rounded-lg px-2.5 py-1.5 text-left text-[12px] hover:bg-accent"
                    onClick={() => {
                      fitSelection();
                      setDockMoreOpen(false);
                    }}
                  >
                    {t("rail.frameSelection", localeId())}
                  </button>
                </div>
              </Show>
            </div>
          </div>

          <div class="cs-pill absolute bottom-4 right-4 z-20 flex items-center gap-0 p-1" aria-label={t("chrome.canvasControls", localeId())}>
            <Button variant="ghost" size="icon-sm" aria-label={t("chrome.zoomOut", localeId())} onClick={() => nudgeZoom(-1)}>−</Button>
            <button type="button" class="min-w-12 px-1 text-center font-mono text-[11px] tabular-nums text-muted-foreground hover:text-foreground" onClick={() => resetZoom()} title={`${t("chrome.resetZoom", localeId())} (0)`}>
              {zoomLabel()}
            </button>
            <Button variant="ghost" size="icon-sm" aria-label={t("chrome.zoomIn", localeId())} onClick={() => nudgeZoom(1)}>+</Button>
          </div>

          <canvas
            ref={(el) => {
              canvasEl = el;
            }}
            class="circuit-canvas absolute inset-0 size-full"
            data-cursor={commentMode() ? "comment" : spaceDown() || tool() === "pan" ? "pan" : tool()}
            tabindex={0}
            role="img"
            aria-label={t("status.circuitAria", localeId()).replace("{name}", props.circuitName)}
            onPointerMove={onPointerMove}
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
            onPointerLeave={onPointerUp}
            onWheel={onWheel}
            onDblClick={onCanvasDblClick}
          />

          <Show when={activeMission()}>
            <div class="cs-mission-pin" style={{ top: "4.5rem", left: "50%", transform: "translateX(-50%)", position: "absolute", "z-index": "50" }}>
              <span class="size-1.5 shrink-0 rounded-full bg-primary" />
              <button
                type="button"
                class="min-w-0 text-left text-[12px] font-medium text-foreground hover:text-primary"
                onClick={() => {
                  setInspectorTab("mission");
                  setRightPanelOpen(true);
                }}
                title={missionCopy(activeMission()!.id, localeId(), activeMission()!).goal}
              >
                <span class="block truncate">{missionCopy(activeMission()!.id, localeId(), activeMission()!).title}</span>
                <span class="cs-mission-goal">{missionCopy(activeMission()!.id, localeId(), activeMission()!).goal}</span>
              </button>
              <Show when={completedMissions().includes(activeMission()!.id)}>
                <span class="shrink-0 text-[11px] text-primary">{t("rail.cleared", localeId())}</span>
                <button
                  type="button"
                  class="cs-btn cs-btn--sm h-6 shrink-0 px-2 text-[11px]"
                  onClick={() => goNextMission()}
                >
                  {t("common.next", localeId())}
                </button>
              </Show>
              <Show when={!completedMissions().includes(activeMission()!.id)}>
                <Button
                  variant="ghost"
                  size="xs"
                  class="h-6 shrink-0 px-1.5 text-[11px]"
                  data-test-structure
                  data-pred-gate={getPredictionLocked() ? "1" : "0"}
                  aria-keyshortcuts="t"
                  onClick={() => {
                    setInspectorTab("mission");
                    setRightPanelOpen(true);
                    (runMissionCheckRef.current ?? runMissionCheck)();
                  }}
                >
                  {t("toolbar.testStructure", localeId())}
                </Button>
              </Show>
            </div>
            <Show
              when={
                activeMission()?.requirePrediction &&
                !getPredictionLocked() &&
                !missionCheck()?.ok &&
                !completedMissions().includes(activeMission()!.id)
              }
            >
              <div
                class="cs-pill pointer-events-auto absolute left-1/2 z-[51] -translate-x-1/2 px-3 py-1.5 text-[11px] font-medium shadow-sm"
                style={{ top: "7.25rem" }}
                data-mission-coach
              >
                <span class="text-amber-100">{t("coach.stepPredict", localeId())}</span>
                <span class="mx-1.5 opacity-40">→</span>
                <span class="text-sky-100">{t("coach.stepToggle", localeId())}</span>
                <span class="mx-1.5 opacity-40">→</span>
                <span class="text-emerald-100">{t("coach.stepTest", localeId())}</span>
              </div>
            </Show>
          </Show>


          
          
          <div class="cs-lens-bar" role="toolbar" aria-label={t("lens.vizAria", localeId())}>
            <span class="cs-lens-label">{t("lens.label", localeId())}</span>
            <For each={VIZ_LENSES.filter((l) => l.stage === 1 || l.stage === 2)}>
              {(L) => (
                <button
                  type="button"
                  class="cs-lens-btn"
                  title={lensLegend(L.id, localeId())}
                  aria-pressed={vizLens() === L.id}
                  onClick={() => {
                    setVizLens(L.id);
                    setStatus(t("status.lensLine", localeId()).replace("{title}", lensTitle(L.id, localeId())).replace("{legend}", lensLegend(L.id, localeId())));
                  }}
                >
                  {lensTitle(L.id, localeId())}
                </button>
              )}
            </For>
            <button type="button" class="cs-lens-btn cs-why-btn" title={t("lens.whyTitle", localeId())} onClick={() => askWhy()}
              data-ask-why
            >
              {t("lens.why", localeId())}
            </button>
          </div>

          <div
            class="cs-floor-chip pointer-events-auto absolute left-3 top-3 z-[19] flex items-center gap-1.5 rounded-full border border-border/80 bg-card/90 px-2.5 py-1 text-[11px] shadow-sm backdrop-blur"
            data-active-floor={activeLayerId()}
            data-active-floor-z={circuitLayers().find((l) => l.id === activeLayerId())?.z ?? 0}
            title={t("chrome.activeFloor", localeId())}
          >
            <span
              class="inline-block size-2.5 rounded-full"
              style={{ background: circuitLayers().find((l) => l.id === activeLayerId())?.color ?? "#38bdf8" }}
            />
            <span class="font-600">{circuitLayers().find((l) => l.id === activeLayerId())?.name ?? "Logic"}</span>
            <span class="font-mono text-[10px] text-muted-foreground">z={circuitLayers().find((l) => l.id === activeLayerId())?.z ?? 0}</span>
          </div>

          <Show
            when={
              coreCpiLive() ??
              (() => {
                const id = detectFactoryOnBoard(components().map((c) => String(c.label ?? "")));
                const s = id ? scoreCpi(id) : null;
                return s
                  ? { cpi: s.cpi, ipc: s.ipc, stalls: s.hazards, title: s.title, stages: s.stages }
                  : null;
              })()
            }
          >
            {(cpi) => (
              <div
                class="pointer-events-none absolute right-3 top-3 z-[19] rounded-xl border border-violet-500/30 bg-violet-500/10 px-3 py-1.5 text-[11px] shadow-sm backdrop-blur"
                data-cpi-hud
              >
                <div class="text-[9px] font-700 uppercase tracking-wide text-violet-200/90">{t("rail.coreEfficiency", localeId())}</div>
                <div class="font-mono text-[12px] font-700 text-foreground">
                  CPI {cpi().cpi} · IPC {cpi().ipc}
                </div>
                <div class="text-[10px] text-muted-foreground">
                  {"title" in cpi() && (cpi() as { title?: string }).title
                    ? `${(cpi() as { title?: string }).title} · `
                    : coachToastCopy("RV32I mini · ", localeId())}
                  {coreCpiLive()
                    ? `${coreCpiLive()!.stalls} stalls`
                    : `${(cpi() as { stages?: number }).stages ?? "?"} stage`}
                </div>
              </div>
            )}
          </Show>

          <Show when={!isEmpty()}>
            <div
              class="cs-budget-strip"
              data-budget-strip
              data-pass={
                missionCheck() == null ? undefined : missionCheck()!.ok ? "true" : "false"
              }
              data-over={
                (() => {
                  const b = activeMission()?.budget;
                  const c = boardBudget();
                  if (!b) return "false";
                  if (b.maxGates != null && c.gates > b.maxGates) return "true";
                  if (b.maxArea != null && c.area > b.maxArea) return "true";
                  if (b.maxDelay != null && c.delay > b.maxDelay) return "true";
                  return "false";
                })()
              }
              aria-label={t("chrome.budget", localeId())}
            >
              <span data-k><span>{t("hud.parts", localeId())}</span><strong>{boardBudget().parts}</strong></span>
              <span class="cs-budget-sep" />
              <span
                data-k
                data-over-val={
                  activeMission()?.budget?.maxGates != null &&
                  boardBudget().gates > (activeMission()!.budget!.maxGates as number)
                    ? "true"
                    : "false"
                }
              >
                <span>{t("hud.gates", localeId())}</span>
                <strong>
                  {boardBudget().gates}
                  <Show when={activeMission()?.budget?.maxGates != null}>
                    <span class="opacity-60">/{activeMission()!.budget!.maxGates}</span>
                  </Show>
                </strong>
              </span>
              <span class="cs-budget-sep" />
              <span data-k><span>{t("hud.nets", localeId())}</span><strong>{boardBudget().wires}</strong></span>
              <span class="cs-budget-sep" />
              <span
                data-k
                data-over-val={
                  activeMission()?.budget?.maxArea != null &&
                  boardBudget().area > (activeMission()!.budget!.maxArea as number)
                    ? "true"
                    : "false"
                }
              >
                <span>{t("hud.area", localeId())}</span>
                <strong>
                  {boardBudget().area}
                  <Show when={activeMission()?.budget?.maxArea != null}>
                    <span class="opacity-60">/{activeMission()!.budget!.maxArea}</span>
                  </Show>
                </strong>
              </span>
              <span class="cs-budget-sep" />
              <span
                data-k
                data-over-val={
                  activeMission()?.budget?.maxDelay != null &&
                  boardBudget().delay > (activeMission()!.budget!.maxDelay as number)
                    ? "true"
                    : "false"
                }
              >
                <span>τ</span>
                <strong>
                  {timedSim() ? `${simTimePs()}ps` : `≈${boardBudget().delay}`}
                  <Show when={!timedSim() && activeMission()?.budget?.maxDelay != null}>
                    <span class="opacity-60">/{activeMission()!.budget!.maxDelay}</span>
                  </Show>
                </strong>
              </span>
              <Show when={missionCheck()}>
                {(ck) => (
                  <>
                    <span class="cs-budget-sep" />
                    <span data-k>
                      <span>{t("mission.testLabel", localeId())}</span>
                      <strong>
                        {ck().ok
                          ? t("mission.testPass", localeId())
                          : ck().budgetFail
                            ? t("mission.testBudget", localeId())
                            : `${ck().passed}/${ck().total}`}
                      </strong>
                    </span>
                  </>
                )}
              </Show>
            </div>
          </Show>


          <div
            class="cs-living-device"
            data-living-device
            data-demand-dial
            data-demand-level={String(demandLevel())}
            data-demand-max={demandLevel() >= 5 ? "1" : "0"}
            data-sim-running={simRunning() ? "1" : "0"}
            data-living-flowing={demandSatisfied() ? "1" : "0"}
          >
            <div class="cs-living-device__head">
              <div class="cs-metrics-title">{t("living.deviceTitle", localeId())}</div>
              <span class="cs-badge" data-demand-status>
                {demandSatisfied()
                  ? t("living.demandMet", localeId())
                  : t("living.demandStarved", localeId())}
              </span>
            </div>
            <p class="cs-living-device__blurb">{t("living.deviceBlurb", localeId())}</p>
            <button
              type="button"
              class="cs-btn cs-btn--xs mt-1 w-full"
              data-living-device-support-faq
              onClick={() => {
                setSettingsSupportOpen(true);
                setSettingsOpen(true);
                setStatus(t("status.openSupportFaq", localeId()));
                queueMicrotask(() => {
                  try {
                    document
                      .querySelector<HTMLElement>("[data-settings-support]")
                      ?.scrollIntoView({ block: "nearest" });
                    document
                      .querySelector<HTMLElement>('[data-support-faq="factory"]')
                      ?.scrollIntoView({ block: "nearest" });
                  } catch {
                    /* */
                  }
                });
              }}
            >
              {t("living.headerSupport", localeId())}
            </button>
            <Show when={!simRunning()}>
              <button
                type="button"
                class="cs-living-device__tip cs-living-device__tip-run"
                data-living-sim-off
                data-living-run
                aria-label={t("dock.runAria", localeId())}
                title={t("dock.runAria", localeId())}
                onClick={() => runSim()}
              >
                {t("living.simOffHint", localeId())}
              </button>
            </Show>
            <div
              class="cs-living-matrix"
              data-living-matrix
              role="img"
              aria-label={t("living.matrixAria", localeId())}
              style={{
                "--living-grid": String(livingDevice().grid),
              }}
            >
              <For each={livingDevice().cells}>
                {(cell) => (
                  <i
                    class={`cs-living-cell${cell.lit ? " is-lit" : ""}${cell.emitterId ? "" : " is-empty"}`}
                    data-living-cell
                    data-lit={cell.lit ? "1" : "0"}
                    data-empty={cell.emitterId ? "0" : "1"}
                    title={
                      cell.emitterId
                        ? `${cell.emitterId}: ${cell.lit ? t("living.lit", localeId()) : t("living.dark", localeId())}`
                        : t("living.emptySocket", localeId())
                    }
                  />
                )}
              </For>
            </div>
            <div class="cs-metrics-row">
              <span>{t("living.coverage", localeId())}</span>
              <span data-living-coverage>
                {t("living.coverageDetail", localeId())
                  .replace("{have}", String(livingDevice().emitterCount))
                  .replace("{need}", String(livingDevice().socketsNeeded))}
              </span>
            </div>
            <div class="cs-metrics-row" data-living-capacity-row>
              <span>{t("living.capacityLabel", localeId())}</span>
              <span
                data-living-capacity
                data-capacity-ok={livingDevice().capacityOk ? "1" : "0"}
                data-bottleneck={livingDevice().bottleneck}
              >
                {t("living.capacityDetail", localeId())
                  .replace("{have}", String(livingDevice().capacity))
                  .replace("{need}", String(livingDevice().capacityNeed))}
              </span>
            </div>
            <Show when={!livingDevice().flowing && livingDevice().bottleneck !== "none"}>
              <p class="cs-living-device__blurb" data-living-bottleneck={livingDevice().bottleneck}>
                {livingDevice().bottleneck === "chips"
                  ? t("living.bottleneckChips", localeId())
                  : livingDevice().bottleneck === "depth"
                    ? t("living.bottleneckDepth", localeId())
                    : livingDevice().bottleneck === "throughput"
                      ? t("living.bottleneckThroughput", localeId())
                      : t("living.bottleneckEmitters", localeId())}
              </p>
            </Show>
            <div class="cs-metrics-row">
              <span>{t("living.demandLabel", localeId())}</span>
              <span
                data-demand-level
                data-demand-tier={demand().tier}
                aria-label={t("living.demandLevelAria", localeId())
                  .replace("{n}", String(demand().level))
                  .replace(
                    "{tier}",
                    t(
                      (
                        {
                          lamp: "living.tier.lamp",
                          matrix: "living.tier.matrix",
                          color: "living.tier.color",
                          panel: "living.tier.panel",
                          console: "living.tier.console",
                          computer: "living.tier.computer",
                        } as const
                      )[demand().tier],
                      localeId(),
                    ),
                  )}
              >
                {demand().level} ·{" "}
                {t(
                  (
                    {
                      lamp: "living.tier.lamp",
                      matrix: "living.tier.matrix",
                      color: "living.tier.color",
                      panel: "living.tier.panel",
                      console: "living.tier.console",
                      computer: "living.tier.computer",
                    } as const
                  )[demand().tier],
                  localeId(),
                )}
              </span>
            </div>
            <div class="cs-metrics-row">
              <span>
                {t("living.resolution", localeId())
                  .replace("{n}", String(demand().resolution))
                  .replace("{n}", String(demand().resolution))}
              </span>
              <span>{t("living.refresh", localeId()).replace("{n}", String(demand().refreshHz))}</span>
            </div>
            <div class="cs-metrics-row">
              <span>{t("living.colorDepth", localeId()).replace("{n}", String(demand().colorBits))}</span>
              <span data-living-pxhz>{Math.round(livingDevice().measuredPixelHz).toLocaleString()} px·Hz</span>
            </div>
            <div class="cs-living-device__actions">
              <button
                type="button"
                class="cs-btn cs-btn--sm"
                data-demand-ease
                aria-label={t("living.demandEaseAria", localeId())}
                title={
                  demandLevel() <= 0
                    ? t("living.demandMinHint", localeId())
                    : t("living.demandEaseAria", localeId())
                }
                disabled={demandLevel() <= 0}
                onClick={() => setDemandLevel(easeDemand(demandLevel()).level as DemandLevel)}
              >
                {t("living.demandEase", localeId())}
              </button>
              <button
                type="button"
                class="cs-btn cs-btn--sm cs-btn--primary"
                data-demand-raise
                data-demand-raise-maxed={demandLevel() >= 5 ? "1" : "0"}
                aria-label={t("living.demandRaiseAria", localeId())}
                title={
                  demandLevel() >= 5
                    ? t("living.demandMaxHint", localeId())
                    : t("living.demandRaiseAria", localeId())
                }
                disabled={demandLevel() >= 5}
                onClick={() => setDemandLevel(raiseDemand(demandLevel()).level as DemandLevel)}
              >
                {t("living.demandRaise", localeId())}
              </button>
              <button
                type="button"
                class="cs-btn cs-btn--sm"
                data-demand-support-faq
                onClick={() => {
                  setSettingsSupportOpen(true);
                  setSettingsOpen(true);
                  setStatus(t("status.openSupportFaq", localeId()));
                  queueMicrotask(() => {
                    try {
                      document
                        .querySelector<HTMLElement>("[data-settings-support]")
                        ?.scrollIntoView({ block: "nearest" });
                      document
                        .querySelector<HTMLElement>('[data-support-faq="progress"]')
                        ?.scrollIntoView({ block: "nearest" });
                    } catch {
                      /* */
                    }
                  });
                }}
              >
                {t("living.demandSupport", localeId())}
              </button>
            </div>
            <Show when={demandLevel() >= 5}>
              <div
                class="mt-1 rounded border border-emerald-500/25 bg-emerald-500/10 px-2 py-1 text-[9px] leading-snug"
                data-demand-max-tip
              >
                <div class="font-650 opacity-90" data-demand-max-tip-goal>
                  {t("living.demandMaxHint", localeId())}
                </div>
                <div class="opacity-85" data-demand-max-tip-blurb>
                  {t("living.demandMaxMakeChip", localeId())}
                </div>
              </div>
            </Show>
            <Show when={livingGuideTip()}>
              {(tip) => (
                <div class="cs-living-guide" data-living-guide data-living-guide-kind={tip().kind}>
                  <strong>{tip().goal}</strong>
                  <span>{tip().blurb}</span>
                  <button
                    type="button"
                    class="cs-btn cs-btn--xs mt-1 w-full"
                    data-living-guide-support-faq
                    onClick={() => {
                      setSettingsSupportOpen(true);
                      setSettingsOpen(true);
                      setStatus(t("status.openSupportFaq", localeId()));
                      queueMicrotask(() => {
                        try {
                          document
                            .querySelector<HTMLElement>("[data-settings-support]")
                            ?.scrollIntoView({ block: "nearest" });
                          document
                            .querySelector<HTMLElement>('[data-support-faq="progress"]')
                            ?.scrollIntoView({ block: "nearest" });
                        } catch {
                          /* */
                        }
                      });
                    }}
                  >
                    {t("living.guideSupport", localeId())}
                  </button>
                </div>
              )}
            </Show>
            <p class="cs-living-device__tip">{t("living.makeChipTip", localeId())}</p>
          </div>

          <Show when={simRunning() && throughput()}>
            {(th) => (
              <div class="cs-metrics-hud">
                <div class="cs-metrics-title">{t("rail.throughput", localeId())}</div>
                <div class="cs-metrics-row"><span>{t("metrics.cps", localeId())}</span><span>{formatRate(th().cps)}</span></div>
                <div class="cs-metrics-row"><span>{t("rail.activity", localeId())}</span><span>{formatRate(th().activity)}</span></div>
                <div class="cs-metrics-row"><span>{t("metrics.parts", localeId())}</span><span>{th().gateCount}</span></div>
              </div>
            )}
          </Show>

<Show when={tool() === "place" && !isEmpty()}>
            <div class="cs-pill pointer-events-none absolute bottom-3 left-1/2 z-10 -translate-x-1/2 px-3 py-1.5 text-[11px] font-medium text-muted-foreground">
              {t("coach.clickToPlace", localeId())}
            </div>
          </Show>
          <Show when={tool() === "wire"}>
            <div class="cs-pill pointer-events-none absolute bottom-[4.75rem] left-1/2 z-10 -translate-x-1/2 px-3 py-1.5 text-[11px] font-medium text-foreground/85 shadow-sm">
              {wireActive() ? coachToastCopy("Select end pin", localeId()) : coachToastCopy("Wire: pin → pin", localeId())}
            </div>
          </Show>
        </div>
      
      </div>


      {/* Design panel */}
      <Show when={rightPanelOpen()}>
      <aside
        class="cs-panel cs-studio-right max-[900px]:hidden"
        aria-label={t("aria.designPanel", localeId())}
      >
        <div class="flex h-11 items-center gap-1 px-2 pt-1">
          <div class="contents" role="tablist">
          {(
            (
              [
                ["mission", "tab.quest"],
                ["props", "tab.design"],
                ["code", "tab.code"],
                ["debug", "tab.why"],
                ["arch", "tab.arch"],
                ["research", "tab.tree"],
                ["share", "tab.share"],
              ] as const
            ).filter(([id]) => id !== "debug" || missionAssist().whyEnabled)
          ).map(([id, labelKey]) => (
            <button
              type="button"
              class="cs-tab"
              role="tab"
              aria-selected={inspectorTab() === id}
              data-inspector data-focus-clamp-tabs={isFocusInspectorTab("mission") ? "1" : "0"} focus-clamp-tabs-tab={id}
              onClick={() => setInspectorTab(id)}
            >
              {t(labelKey, localeId())}
            </button>
          ))}
          </div>
          <button
            type="button"
            class="cs-rail-btn size-8 shrink-0"
            title={t("chrome.collapseInspector", localeId())}
            aria-label={t("chrome.collapseInsp", localeId())}
            onClick={() => setRightPanelOpen(false)}
          >
            <svg viewBox="0 0 24 24" class="size-3.5" fill="none" stroke="currentColor" stroke-width="1.7">
              <path d="M9 6l6 6-6 6" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
        </div>


        <Show when={inspectorTab() === "mission"}>
          <div class="cs-scroll min-h-0 flex-1 overflow-auto p-3">
            <Show
              when={activeMission()}
              fallback={
                <div class="flex h-full min-h-0 flex-col" data-free-play-rail="1">
                  <div class="mb-1 text-[10px] font-700 uppercase tracking-[0.08em] text-muted-foreground">
                    {t("rail.freePlay", localeId())}
                  </div>
                  <div class="text-[15px] font-650 tracking-tight" data-free-play-title>
                    {teachingSpineComplete(completedMissions()) ||
                    highestClearedStageIndex(completedMissions()) >= 6
                      ? coachToastCopy("Spine cleared — sandbox open", localeId())
                      : coachToastCopy("Blank board", localeId())}
                  </div>
                  <p class="mt-2 text-[12px] leading-relaxed text-muted-foreground" data-free-play-blurb>
                    {teachingSpineComplete(completedMissions()) ||
                    highestClearedStageIndex(completedMissions()) >= 6
                      ? coachToastCopy("Build machines freely, open electives, or re-run any lab. Mission rail is optional now.", localeId())
                      : coachToastCopy("Build anything. When you want the MIT-style loop, start Gate-1 with First light.", localeId())}
                  </p>
                  <div
                    class="mt-2 rounded border border-sky-500/20 bg-sky-500/10 px-2 py-1.5 text-[10px] leading-snug"
                    data-free-play-tip
                  >
                    <div class="font-650 opacity-90" data-free-play-tip-goal>
                      {t("rail.freePlayTip", localeId())}</div>
                    <div class="opacity-85" data-free-play-tip-blurb>
                      {t("freePlay.tipBlurb", localeId())}
                    </div>
                    <Show
                      when={
                        teachingSpineComplete(completedMissions()) ||
                        highestClearedStageIndex(completedMissions()) >= 6
                      }
                    >
                      <div class="mt-1 font-650 opacity-90" data-free-play-gate2-tip>
                        {t("rail.gate2Tip", localeId())}
                      </div>
                      <div class="opacity-85" data-free-play-gate2-blurb>
                        {t("rail.freePlayGate2", localeId())}
                      </div>
                      <div class="mt-0.5 opacity-85" data-free-play-gate2-elective>
                        {t("living.gate2Elective", localeId())}
                      </div>
                    </Show>
                    <button
                      type="button"
                      class="cs-btn cs-btn--xs mt-1 w-full"
                      data-free-play-tip-support-faq
                      onClick={() => {
                        setSettingsSupportOpen(true);
                        setSettingsOpen(true);
                        setStatus(t("status.openSupportFaq", localeId()));
                        queueMicrotask(() => {
                          try {
                            document
                              .querySelector<HTMLElement>("[data-settings-support]")
                              ?.scrollIntoView({ block: "nearest" });
                            document
                              .querySelector<HTMLElement>('[data-support-faq="emptyEndgame"]')
                              ?.scrollIntoView({ block: "nearest" });
                          } catch {
                            /* */
                          }
                        });
                      }}
                    >
                      {t("freePlay.tipSupport", localeId())}
                    </button>
                  </div>
                  <Show
                    when={
                      teachingSpineComplete(completedMissions()) ||
                      highestClearedStageIndex(completedMissions()) >= 6
                    }
                    fallback={
                      <>
                        <button
                          type="button"
                          class="cs-btn mt-4 w-full"
                          data-free-play-start-cert
                          onClick={() => {
                            const m = MISSIONS.find((x) => x.id === "sf.blink");
                            if (m) openMissionById(m.id, { forceSeed: true });
                          }}
                        >
                          {t("rail.startFirstLight", localeId())}
                        </button>
                        <Show when={completedMissions().includes("sf.blink")}>
                          <button
                            type="button"
                            class="cs-btn cs-btn--sm mt-2 w-full"
                            data-free-play-browse
                            onClick={() => {
                              const m = MISSIONS.find((x) => x.id === "sf.and") || MISSIONS[0];
                              if (m) openMissionById(m.id, { forceSeed: true });
                            }}
                          >
                            {t("rail.continueBothAgree", localeId())}
                          </button>
                        </Show>
                        <Show when={!completedMissions().includes("sf.blink")}>
                          <p
                            class="mt-3 text-[11px] leading-snug text-muted-foreground"
                            data-free-play-hint
                          >
                            {t("studio.sandboxFirstLightHint", localeId())}
                            before free-building machines.
                          </p>
                        </Show>
                      </>
                    }
                  >
                    <div
                      class="mt-3 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-2.5"
                      data-free-play-sandbox
                    >
                      <div class="text-[10px] font-700 uppercase tracking-[0.08em] text-emerald-200/90">
                        {t("rail.spineComplete", localeId())}
                      </div>
                      <p class="mt-1 text-[11px] leading-snug text-muted-foreground">
                        {t("share.sandboxMode", localeId())}
                      </p>
                    </div>
                    <button
                      type="button"
                      class="cs-btn mt-3 w-full"
                      data-free-play-elective
                      onClick={() => {
                        const m =
                          MISSIONS.find((x) => x.id === "sf.ring3") ||
                          MISSIONS.find((x) => x.id === "sf.meta-sync") ||
                          MISSIONS.find((x) => !completedMissions().includes(x.id));
                        if (m) openMissionById(m.id, { forceSeed: true });
                      }}
                    >
                      {t("rail.openElectiveRing", localeId())}
                    </button>
                    <button
                      type="button"
                      class="cs-btn cs-btn--sm mt-2 w-full"
                      data-free-play-arch
                      onClick={() => {
                        setInspectorTab("arch");
                        setRightPanelOpen(true);
                        setStatus(t("arch.status", localeId()));
                      }}
                    >
                      {t("arch.title", localeId())}
                    </button>
                    <button
                      type="button"
                      class="cs-btn cs-btn--sm mt-2 w-full"
                      data-free-play-tree
                      onClick={() => {
                        setInspectorTab("research");
                        setRightPanelOpen(true);
                        setStatus(t("research.status", localeId()));
                      }}
                    >
                      {t("research.title", localeId())}
                    </button>
                    <button
                      type="button"
                      class="cs-btn cs-btn--sm mt-2 w-full"
                      data-free-play-replay
                      onClick={() => {
                        const m = MISSIONS.find((x) => x.id === "sf.blink");
                        if (m) openMissionById(m.id, { forceSeed: true });
                      }}
                    >
                      {t("rail.replayFirstLight", localeId())}
                    </button>
                    <p class="mt-3 text-[11px] leading-snug text-muted-foreground" data-free-play-hint>
                      {t("studio.freePlayHint", localeId())}
                    </p>
                  </Show>
                </div>
              }
            >
              
              <Show
                when={
                  tourStep() >= 0 &&
                  tourStep() < 4 &&
                  !onboardComplete(onboard()) &&
                  !hasPrimaryAssembleCoach(activeMission()?.id)
                }
              >
                <div class="mb-2 rounded-lg border border-sky-500/35 bg-sky-500/10 px-2.5 py-2" data-guided-tour>
                  <div class="flex items-start justify-between gap-2">
                    <div>
                      <div class="text-[10px] font-700 uppercase tracking-wide text-sky-200">{t("rail.firstSession", localeId())}</div>
                      <p class="mt-0.5 text-[12px] text-sky-50/95">
                        {tourStep() === 0 && coachToastCopy("Mission rail holds your brief — predict Y before you test.", localeId())}
                        {tourStep() === 1 && coachToastCopy("Place parts or use the seed skeleton on the Living Device board.", localeId())}
                        {tourStep() === 2 && coachToastCopy("Hit Test structure — green rows mean the bridge holds.", localeId())}
                        {tourStep() === 3 && coachToastCopy("Clear a Living Device beat, then Advance to the next capsule.", localeId())}
                      </p>
                    </div>
                    <div class="flex shrink-0 flex-col gap-1">
                      <button
                        type="button"
                        class="cs-btn cs-btn--sm"
                        onClick={() => {
                          const n = Math.min(4, tourStep() + 1);
                          setTourStep(n);
                          try { localStorage.setItem("circuit-studio.tour.v1", String(n)); } catch { /* */ }
                        }}
                      >
                        {tourStep() >= 3 ? t("tour.done", localeId()) : t("tour.next", localeId())}
                      </button>
                      <button
                        type="button"
                        class="text-[10px] text-muted-foreground underline"
                        onClick={() => {
                          setTourStep(4);
                          try { localStorage.setItem("circuit-studio.tour.v1", "4"); } catch { /* */ }
                        }}
                      >
                        {t("tour.skip", localeId())}
                      </button>
                    </div>
                  </div>
                </div>
              </Show>

              <Show when={!onboardComplete(onboard()) && !hasPrimaryAssembleCoach(activeMission()?.id)}>
                <div class="mb-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-2" data-onboard-checklist>
                  <div class="flex items-center justify-between gap-2">
                    <div class="text-[10px] font-700 uppercase tracking-wide text-emerald-200/90">{t("coach.firstHour", localeId())}</div>
                    <button type="button" class="text-[10px] text-muted-foreground underline" onClick={() => setOnboard(dismissOnboard())}>{t("onboard.hide", localeId())}</button>
                  </div>
                  <ul class="mt-1.5 space-y-1">
                    <For each={ONBOARD_STEPS}>
                      {(st) => (
                        <li class="flex items-start gap-1.5 text-[11px]" classList={{ "opacity-45": onboard().done.includes(st.id) }}>
                          <span class="mt-0.5 w-3 shrink-0 text-center text-[10px]">{onboard().done.includes(st.id) ? "✓" : "·"}</span>
                          <span>
                            <span class="font-600">{onboardStepCopy(st.id, localeId(), st).title}</span>
                            <span class="block text-[10px] text-muted-foreground">{onboardStepCopy(st.id, localeId(), st).blurb}</span>
                          </span>
                        </li>
                      )}
                    </For>
                  </ul>
                  <div
                    class="mt-2 rounded border border-emerald-500/20 bg-emerald-500/10 px-2 py-1 text-[10px] leading-snug"
                    data-onboard-tip
                  >
                    <div class="font-650 opacity-90" data-onboard-tip-goal>
                      {t("home.welcomeTipGoal", localeId())}
                    </div>
                    <div class="opacity-85" data-onboard-tip-blurb>
                      {t("home.welcomeTipBlurb", localeId())}
                    </div>
                    <button
                      type="button"
                      class="cs-btn cs-btn--xs mt-1 w-full"
                      data-onboard-tip-support-faq
                      onClick={() => {
                        setSettingsSupportOpen(true);
                        setSettingsOpen(true);
                        setStatus(t("status.openSupportFaq", localeId()));
                        queueMicrotask(() => {
                          try {
                            document
                              .querySelector<HTMLElement>("[data-settings-support]")
                              ?.scrollIntoView({ block: "nearest" });
                            document
                              .querySelector<HTMLElement>('[data-support-faq="softlock"]')
                              ?.scrollIntoView({ block: "nearest" });
                          } catch {
                            /* */
                          }
                        });
                      }}
                    >
                      {t("onboard.tipSupport", localeId())}
                    </button>
                  </div>
                </div>
              </Show>
              <div class="mb-2 rounded-lg border border-primary/25 bg-primary/5 px-2.5 py-2" data-stage-spine>
                <div class="flex items-center justify-between gap-2">
                  <div class="text-[10px] font-700 uppercase tracking-wide text-primary">
                    {showFullRailChrome() ? t("rail.curriculumSpine", localeId()) : t("rail.certPath", localeId())}
                  </div>
                  <div class="flex items-center gap-2">
                    <div class="text-[10px] font-600 text-muted-foreground" data-spine-progress>
                      {spineProgressLine(
                        completedMissions(),
                        syllabusSummary(completedMissions(), undefined, localeId()).certDone,
                        syllabusSummary(completedMissions(), undefined, localeId()).certTotal,
                        {
                          certificationComplete: certificationComplete(completedMissions()),
                          locale: localeId()},
                      )}
                    </div>
                    <button
                      type="button"
                      class="text-[10px] text-muted-foreground underline"
                      data-rail-chrome-toggle
                      onClick={() => setRailChromeMode(showFullRailChrome() ? "compact" : "full")}
                    >
                      {showFullRailChrome() ? t("rail.less", localeId()) : t("rail.details", localeId())}
                    </button>
                  </div>
                </div>
                <div
                  class="mt-1.5 rounded border border-primary/20 bg-primary/5 px-2 py-1 text-[10px] leading-snug"
                  data-stage-spine-tip
                >
                  <div class="font-650 opacity-90" data-stage-spine-tip-goal>
                    {t("spine.tipGoal", localeId())}
                  </div>
                  <div class="opacity-85" data-stage-spine-tip-blurb>
                    {t("spine.tipBlurb", localeId())}
                  </div>
                  <button
                    type="button"
                    class="cs-btn cs-btn--xs mt-1 w-full"
                    data-stage-spine-support-faq
                    onClick={() => {
                      setSettingsSupportOpen(true);
                      setSettingsOpen(true);
                      setStatus(t("status.openSupportFaq", localeId()));
                      queueMicrotask(() => {
                        try {
                          document
                            .querySelector<HTMLElement>("[data-settings-support]")
                            ?.scrollIntoView({ block: "nearest" });
                          document
                            .querySelector<HTMLElement>('[data-support-faq="progress"]')
                            ?.scrollIntoView({ block: "nearest" });
                        } catch {
                          /* */
                        }
                      });
                    }}
                  >
                    {t("spine.tipSupport", localeId())}
                  </button>
                </div>
                <Show when={!showFullRailChrome()}>
                  <p class="mt-1 text-[11px] text-muted-foreground" data-rail-chrome-compact>
                    {t("rail.oneCapsule", localeId())}
                  </p>
                  <button
                    type="button"
                    class="cs-btn cs-btn--xs mt-1 w-full"
                    data-rail-compact-support-faq
                    onClick={() => {
                      setSettingsSupportOpen(true);
                      setSettingsOpen(true);
                      setStatus(t("status.openSupportFaq", localeId()));
                      queueMicrotask(() => {
                        try {
                          document
                            .querySelector<HTMLElement>("[data-settings-support]")
                            ?.scrollIntoView({ block: "nearest" });
                          document
                            .querySelector<HTMLElement>('[data-support-faq="softlock"]')
                            ?.scrollIntoView({ block: "nearest" });
                        } catch {
                          /* */
                        }
                      });
                    }}
                  >
                    {t("rail.compactSupport", localeId())}
                  </button>
                </Show>
                <Show when={showFullRailChrome()}>

                <Show when={certificationComplete(completedMissions())}>
                <div class="mt-0.5 text-[12px] font-600">{(() => { const s = stageProgressSummary(completedMissions(), localeId()); const cur = s.current; return cur ? stageCopy(cur.id, localeId(), cur).title : s.label; })()}</div>
                <Show when={stageProgressSummary(completedMissions(), localeId()).current}>
                  <p class="mt-0.5 text-[10px] font-600 leading-snug text-primary/90" data-stage-beat-label>
                    {stageProgressSummary(completedMissions(), localeId()).label}
                  </p>
                </Show>
                <p class="mt-0.5 text-[10px] text-muted-foreground leading-snug">
                  {stageProgressSummary(completedMissions(), localeId()).current ? stageCopy(stageProgressSummary(completedMissions(), localeId()).current!.id, localeId(), stageProgressSummary(completedMissions(), localeId()).current!).blurb : t("rail.allStagesClear", localeId())}
                </p>
                <Show when={stageProgressSummary(completedMissions(), localeId()).current ? stageCopy(stageProgressSummary(completedMissions(), localeId()).current!.id, localeId(), stageProgressSummary(completedMissions(), localeId()).current!).narrative : ""}>
                  <p class="mt-1 rounded border border-primary/20 bg-black/20 px-2 py-1 text-[10px] leading-snug text-foreground/90" data-stage-narrative>
                    {stageCopy(stageProgressSummary(completedMissions(), localeId()).current!.id, localeId(), stageProgressSummary(completedMissions(), localeId()).current!).narrative}
                  </p>
                </Show>
                <Show when={stageProgressSummary(completedMissions(), localeId()).current}>
                  <button
                    type="button"
                    class="cs-btn cs-btn--xs mt-1 w-full"
                    data-stage-narrative-support-faq
                    onClick={() => {
                      setSettingsSupportOpen(true);
                      setSettingsOpen(true);
                      setStatus(t("status.openSupportFaq", localeId()));
                      queueMicrotask(() => {
                        try {
                          document
                            .querySelector<HTMLElement>("[data-settings-support]")
                            ?.scrollIntoView({ block: "nearest" });
                          document
                            .querySelector<HTMLElement>('[data-support-faq="progress"]')
                            ?.scrollIntoView({ block: "nearest" });
                        } catch {
                          /* */
                        }
                      });
                    }}
                  >
                    {t("stage.narrativeSupport", localeId())}
                  </button>
                </Show>
                <Show when={stageProgressSummary(completedMissions(), localeId()).current?.id === "sequential"}>
                  <p class="mt-1 rounded border border-amber-500/25 bg-amber-500/10 px-2 py-1 text-[10px] leading-snug text-amber-50/95" data-seq-lab-coach title={t("coach.seqTitle", localeId())}>
                    {t("coach.seqBody", localeId())}
                  </p>
                </Show>
                <Show when={stageProgressSummary(completedMissions(), localeId()).current?.id === "boolean"}>
                  <p class="mt-1 rounded border border-sky-500/25 bg-sky-500/10 px-2 py-1 text-[10px] leading-snug text-sky-50/95" data-bool-lab-coach title={t("coach.boolTitle", localeId())}>
                    {t("coach.boolBody", localeId())}
                  </p>
                </Show>
                <Show when={stageProgressSummary(completedMissions(), localeId()).current?.id === "width"}>
                  <p class="mt-1 rounded border border-emerald-500/25 bg-emerald-500/10 px-2 py-1 text-[10px] leading-snug text-emerald-50/95" data-width-lab-coach title={t("coach.widthTitle", localeId())}>
                    {t("coach.widthBody", localeId())}
                  </p>
                </Show>
                <Show when={stageProgressSummary(completedMissions(), localeId()).current?.id === "structure"}>
                  <p class="mt-1 rounded border border-fuchsia-500/25 bg-fuchsia-500/10 px-2 py-1 text-[10px] leading-snug text-fuchsia-50/95" data-struct-lab-coach title={t("coach.structTitle", localeId())}>
                    {t("coach.structBody", localeId())}
                  </p>
                </Show>
                <Show when={stageProgressSummary(completedMissions(), localeId()).current?.id === "rv32i_build"}>
                  <p class="mt-1 rounded border border-orange-500/25 bg-orange-500/10 px-2 py-1 text-[10px] leading-snug text-orange-50/95" data-rv-lab-coach title={t("coach.rvTitle", localeId())}>
                    {t("coach.rvBody", localeId())}
                  </p>
                </Show>
                <Show when={stageProgressSummary(completedMissions(), localeId()).current?.id === "pipeline"}>
                  <p class="mt-1 rounded border border-rose-500/25 bg-rose-500/10 px-2 py-1 text-[10px] leading-snug text-rose-50/95" data-pipe-lab-coach title={t("coach.pipeTitle", localeId())}>
                    {t("coach.pipeBody", localeId())}
                  </p>
                </Show>
                <Show
                  when={
                    !!stageProgressSummary(completedMissions(), localeId()).current &&
                    [
                      "sequential",
                      "boolean",
                      "width",
                      "structure",
                      "rv32i_build",
                      "pipeline",
                    ].includes(stageProgressSummary(completedMissions(), localeId()).current!.id)
                  }
                >
                  <button
                    type="button"
                    class="cs-btn cs-btn--xs mt-1 w-full"
                    data-stage-lab-coach-support-faq
                    onClick={() => {
                      setSettingsSupportOpen(true);
                      setSettingsOpen(true);
                      setStatus(t("status.openSupportFaq", localeId()));
                      queueMicrotask(() => {
                        try {
                          document
                            .querySelector<HTMLElement>("[data-settings-support]")
                            ?.scrollIntoView({ block: "nearest" });
                          document
                            .querySelector<HTMLElement>('[data-support-faq="progress"]')
                            ?.scrollIntoView({ block: "nearest" });
                        } catch {
                          /* */
                        }
                      });
                    }}
                  >
                    {t("stage.labCoachSupport", localeId())}
                  </button>
                </Show>
                <Show when={pathDelayedReady()}>
                  <div class="mt-1 rounded border border-violet-500/30 bg-violet-500/10 px-2 py-1.5" data-path-delayed>
                    <p class="text-[10px] leading-snug text-violet-50/95">
                      {t("rail.pathDelayedReady", localeId())}
                    </p>
                    <p class="mt-1 text-[10px] leading-snug text-violet-50/90" data-path-delayed-gate2-tip>
                      {t("coach.gate2Transfer", localeId())}
                    </p>
                    <p class="mt-0.5 text-[9px] leading-snug text-violet-50/80" data-path-delayed-gate2-path>
                      {t("mission.gate2PathTip", localeId())}
                    </p>
                    <button
                      type="button"
                      class="cs-btn cs-btn--sm mt-1.5 w-full"
                      data-path-delayed-open
                      onClick={() => {
                        try {
                          markPathDelayedComplete();
                        } catch {
                          /* */
                        }
                        window.location.href = "/quiz?mode=path";
                      }}
                    >
                      {t("rail.openPathQuiz", localeId())}
                    </button>
                    <button
                      type="button"
                      class="cs-btn cs-btn--xs mt-1 w-full"
                      data-path-delayed-support-faq
                      onClick={() => {
                        setSettingsSupportOpen(true);
                        setSettingsOpen(true);
                        setStatus(t("status.openSupportFaq", localeId()));
                        queueMicrotask(() => {
                          try {
                            document
                              .querySelector<HTMLElement>("[data-settings-support]")
                              ?.scrollIntoView({ block: "nearest" });
                            document
                              .querySelector<HTMLElement>('[data-support-faq="exam"]')
                              ?.scrollIntoView({ block: "nearest" });
                          } catch {
                            /* */
                          }
                        });
                      }}
                    >
                      {t("rail.pathDelayedSupport", localeId())}
                    </button>
                  </div>
                </Show>
                <Show when={remainingRequiredInCurrentStage(completedMissions(), localeId()).length}>
                  <div class="mt-1.5" data-stage-remaining>
                    <div class="text-[10px] font-700 text-amber-100/90">{t("rail.stillRequired", localeId())}</div>
                    <p class="mt-0.5 text-[9px] leading-snug text-amber-50/80" data-stage-required-tip>
                      {t("stage.requiredTip", localeId())}
                    </p>
                    <button
                      type="button"
                      class="cs-btn cs-btn--xs mt-1 w-full"
                      data-stage-required-support-faq
                      onClick={() => {
                        setSettingsSupportOpen(true);
                        setSettingsOpen(true);
                        setStatus(t("status.openSupportFaq", localeId()));
                        queueMicrotask(() => {
                          try {
                            document
                              .querySelector<HTMLElement>("[data-settings-support]")
                              ?.scrollIntoView({ block: "nearest" });
                            document
                              .querySelector<HTMLElement>('[data-support-faq="progress"]')
                              ?.scrollIntoView({ block: "nearest" });
                          } catch {
                            /* */
                          }
                        });
                      }}
                    >
                      {t("stage.requiredSupport", localeId())}
                    </button>
                    <div class="mt-1 flex flex-wrap gap-1">
                      {remainingRequiredInCurrentStage(completedMissions(), localeId()).map((x) => (
                        <button
                          type="button"
                          class="rounded-full border border-amber-500/35 bg-amber-500/10 px-2 py-0.5 text-[10px] font-600 text-amber-50 hover:border-amber-400/60"
                          data-stage-required-id={x.id}
                          data-stage-required-track={missionTrackOf(x) || undefined}
                          data-stage-required-beat={x.beat != null ? String(x.beat) : undefined}
                          data-still-required-chip
                          title={
                            x.beat != null
                              ? t("rail.requiredBeat", localeId())
                                  .replace("{beat}", String(x.beat))
                                  .replace("{beats}", String(x.beats ?? ""))
                                  .replace("{theme}", x.beatTheme ? ` · ${x.beatTheme}` : "")
                              : t("rail.stillRequired", localeId())
                          }
                          onClick={() => openMissionById(x.id, { forceSeed: true })}
                        >
                          <span class="block">{x.title}</span>
                          <Show when={x.beat != null}>
                            <span class="block text-[8px] font-700 uppercase tracking-wide opacity-80" data-stage-required-beat-label>
                              {t("rail.requiredBeat", localeId())
                                .replace("{beat}", String(x.beat))
                                .replace("{beats}", String(x.beats ?? ""))
                                .replace("{theme}", x.beatTheme ? ` · ${x.beatTheme}` : "")}
                            </span>
                          </Show>
                        </button>
                      ))}
                    </div>
                  </div>
                </Show>
                <Show when={(stageProgressSummary(completedMissions(), localeId()).current?.labPath?.length ?? 0) > 0}>
                  <div class="mt-1.5" data-stage-lab-path>
                    <div class="text-[9px] font-700 uppercase tracking-wide text-muted-foreground">{t("rail.labPath", localeId())}</div>
                    <p class="mt-0.5 text-[9px] leading-snug text-muted-foreground" data-stage-lab-path-tip>
                      {t("spine.labPathTip", localeId())}
                    </p>
                    <button
                      type="button"
                      class="cs-btn cs-btn--xs mt-1 w-full"
                      data-stage-lab-path-tip-support-faq
                      onClick={() => {
                        setSettingsSupportOpen(true);
                        setSettingsOpen(true);
                        setStatus(t("status.openSupportFaq", localeId()));
                        queueMicrotask(() => {
                          try {
                            document
                              .querySelector<HTMLElement>("[data-settings-support]")
                              ?.scrollIntoView({ block: "nearest" });
                            document
                              .querySelector<HTMLElement>('[data-support-faq="progress"]')
                              ?.scrollIntoView({ block: "nearest" });
                          } catch {
                            /* */
                          }
                        });
                      }}
                    >
                      {t("spine.labPathSupport", localeId())}
                    </button>
                    <div class="mt-1 flex flex-col gap-1.5" data-stage-lab-beats>
                      {labPathBeatChunks(
                        stageProgressSummary(completedMissions(), localeId()).current,
                        localeId(),
                      ).map((chunk) => {
                        const beatDone = chunk.ids.every((id) => completedMissions().includes(id));
                        const beatActive = chunk.ids.some((id) => activeMission()?.id === id);
                        const themeBit = chunk.theme ? ` · ${chunk.theme}` : "";
                        return (
                          <div
                            class="rounded-md border px-1.5 py-1"
                            classList={{
                              "border-emerald-500/30 bg-emerald-500/5": beatDone,
                              "border-primary/35 bg-primary/5": beatActive && !beatDone,
                              "border-border/50 bg-black/15": !beatDone && !beatActive}}
                            data-lab-beat={chunk.beat}
                            data-lab-beat-done={beatDone ? "1" : "0"}
                          >
                            <div class="mb-1 text-[9px] font-700 uppercase tracking-wide text-muted-foreground" data-lab-beat-label>
                              {t("rail.labBeat", localeId())
                                .replace("{beat}", String(chunk.beat))
                                .replace("{beats}", String(chunk.beats))
                                .replace("{theme}", themeBit)}
                            </div>
                            <div class="flex flex-wrap items-center gap-1">
                              {chunk.ids.map((id, i, arr) => {
                                const done = completedMissions().includes(id);
                                const cur = activeMission()?.id === id;
                                const globalIdx =
                                  stageProgressSummary(completedMissions(), localeId()).current!.labPath.indexOf(id) + 1;
                                return (
                                  <>
                                    <button
                                      type="button"
                                      class="rounded-full border px-2 py-0.5 text-[10px] font-600"
                                      classList={{
                                        "border-emerald-500/40 bg-emerald-500/10 text-emerald-100": done,
                                        "border-primary/50 bg-primary/15 text-primary": cur && !done,
                                        "border-border/60 bg-black/25 text-muted-foreground": !done && !cur}}
                                      data-lab-step={id}
                                      data-lab-step-beat={chunk.beat}
                                      onClick={() => openMissionById(id, { forceSeed: true })}
                                    >
                                      {done ? "✓ " : `${globalIdx}. `}
                                      {capsuleTitle(id, localeId())}
                                    </button>
                                    <Show when={i < arr.length - 1}>
                                      <span class="text-[10px] text-muted-foreground">→</span>
                                    </Show>
                                  </>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    <Show when={stageProgressSummary(completedMissions(), localeId()).current?.bossId}>
                      <div class="mt-1 text-[10px] text-muted-foreground">
                        {t("rail.labBoss", localeId())}{" "}
                        <button
                          type="button"
                          class="font-600 text-primary underline-offset-2 hover:underline"
                          onClick={() =>
                            openMissionById(stageProgressSummary(completedMissions(), localeId()).current!.bossId!, { forceSeed: true })
                          }
                        >
                          {capsuleTitle(stageProgressSummary(completedMissions(), localeId()).current!.bossId, localeId())}
                        </button>
                      </div>
                    </Show>
                    <Show when={labHint() && labHint()!.stageId === stageProgressSummary(completedMissions(), localeId()).current?.id}>
                      <div class="mt-1.5 flex flex-col gap-1 rounded border border-sky-500/30 bg-sky-500/10 px-2 py-1" data-lab-hint>
                        <Show
                          when={labBeatForCapsule(
                            stageProgressSummary(completedMissions(), localeId()).current,
                            labHint()!.stepId,
                            localeId(),
                          )}
                        >
                          {(b) => (
                            <span
                              class="text-[9px] font-700 uppercase tracking-wide text-sky-100/90"
                              data-lab-hint-beat
                              data-lab-hint-beat-n={String(b().beat)}
                            >
                              {t("rail.continueBeat", localeId())
                                .replace("{beat}", String(b().beat))
                                .replace("{beats}", String(b().beats))
                                .replace("{theme}", b().theme ? ` · ${b().theme}` : "")}
                            </span>
                          )}
                        </Show>
                        <div class="flex items-center justify-between gap-2">
                        <span class="text-[10px] text-sky-50/95">
                          {t("rail.continueLab", localeId())}{" "}
                          <span class="font-700">{capsuleTitle(labHint()!.stepId, localeId())}</span>
                        </span>
                        <Show when={missionTrackOf(MISSIONS.find((x) => x.id === labHint()!.stepId) || { id: labHint()!.stepId })}>
                          <span
                            class="rounded-full border border-violet-500/35 bg-violet-500/10 px-1.5 py-0.5 text-[9px] font-700 uppercase tracking-wide text-violet-100"
                            data-lab-hint-track
                            data-lab-hint-track-kind={missionTrackOf(MISSIONS.find((x) => x.id === labHint()!.stepId) || { id: labHint()!.stepId })!}
                          >
                            {missionTrackOf(MISSIONS.find((x) => x.id === labHint()!.stepId) || { id: labHint()!.stepId }) === "run"
                              ? t("track.run", localeId())
                              : missionTrackOf(MISSIONS.find((x) => x.id === labHint()!.stepId) || { id: labHint()!.stepId }) === "explain"
                                ? t("track.explain", localeId())
                                : t("track.build", localeId())}
                          </span>
                        </Show>
                        <span class="basis-full text-[9px] leading-snug text-sky-50/80" data-lab-hint-tip>
                          {missionTrackOf(MISSIONS.find((x) => x.id === labHint()!.stepId) || { id: labHint()!.stepId }) === "explain"
                            ? t("spine.nextExplainTip", localeId())
                            : missionTrackOf(MISSIONS.find((x) => x.id === labHint()!.stepId) || { id: labHint()!.stepId }) === "run"
                              ? t("spine.nextRunTip", localeId())
                              : t("spine.nextBuildTip", localeId())}
                        </span>
                        <button
                          type="button"
                          class="cs-btn cs-btn--xs mt-1 w-full"
                          data-lab-hint-tip-support-faq
                          onClick={() => {
                            setSettingsSupportOpen(true);
                            setSettingsOpen(true);
                            setStatus(t("status.openSupportFaq", localeId()));
                            queueMicrotask(() => {
                              try {
                                document
                                  .querySelector<HTMLElement>("[data-settings-support]")
                                  ?.scrollIntoView({ block: "nearest" });
                                document
                                  .querySelector<HTMLElement>('[data-support-faq="progress"]')
                                  ?.scrollIntoView({ block: "nearest" });
                              } catch {
                                /* */
                              }
                            });
                          }}
                        >
                          {t("lab.hintSupport", localeId())}
                        </button>
                        <button
                          type="button"
                          class="cs-btn cs-btn--sm shrink-0"
                          data-lab-hint-go
                          onClick={() => openMissionById(labHint()!.stepId, { forceSeed: true })}
                        >
                          {t("lab.resume", localeId())}
                        </button>
                        </div>
                      </div>
                    </Show>
                  </div>
                </Show>
                </Show>
                <Show when={!certificationComplete(completedMissions())}>
                  <p class="mt-0.5 text-[10px] leading-snug text-muted-foreground">
                    {t("rail.gate1First", localeId())}
                  </p>
                </Show>
                <div class="mt-1.5 flex flex-wrap gap-1">
                  {CURRICULUM_STAGES.map((st) => {
                    const cleared = stageProgressSummary(completedMissions(), localeId()).clearedIndex;
                    const cur = stageProgressSummary(completedMissions(), localeId()).current?.index ?? 99;
                    const state = st.index <= cleared ? "done" : st.index === cur ? "now" : "locked";
                    return (
                      <span
                        class="rounded-full border px-2 py-0.5 text-[9px] font-700 uppercase tracking-wide"
                        classList={{
                          "border-emerald-500/40 bg-emerald-500/10 text-emerald-100": state === "done",
                          "border-primary/50 bg-primary/15 text-primary": state === "now",
                          "border-border/50 bg-black/20 text-muted-foreground": state === "locked"}}
                        data-stage-chip={st.id}
                      >
                        {st.index}. {stageCopy(st.id, localeId(), st).title}
                      </span>
                    );
                  })}
                </div>
                </Show>
              </div>
              <Show when={showFullRailChrome()}>
              <div class="mb-2 rounded-lg border border-border/60 bg-black/20 px-2.5 py-2" data-syllabus-hours>
                <div class="text-[10px] font-700 uppercase tracking-wide text-muted-foreground">
                  {t("syllabus.pace", localeId())}
                </div>
                <div class="mt-0.5 font-mono text-[11px] text-foreground/90">
                  {t("syllabus.certLine", localeId())
                    .replace("{done}", String(syllabusSummary(completedMissions(), undefined, localeId()).certDone))
                    .replace("{total}", String(syllabusSummary(completedMissions(), undefined, localeId()).certTotal))
                    .replace("{doneH}", String(syllabusSummary(completedMissions(), undefined, localeId()).hoursDone))
                    .replace("{leftH}", String(syllabusSummary(completedMissions(), undefined, localeId()).hoursLeft))}
                </div>
                <div class="text-[10px] text-muted-foreground">
                  {t("syllabus.thisBeat", localeId()).replace(
                    "{h}",
                    String(
                      activeMission()
                        ? hoursForMission(activeMission()!.id)
                        : syllabusSummary(completedMissions(), loadCampaign().pathId, localeId()).nextHours,
                    ),
                  )}
                </div>
                <div class="mt-0.5 text-[10px] text-muted-foreground/90" data-path-hours>
                  {t("syllabus.pathHours", localeId())
                    .replace("{label}", pathHoursLabel(loadCampaign().pathId, localeId()))
                    .replace(
                      "{h}",
                      String(syllabusSummary(completedMissions(), loadCampaign().pathId, localeId()).totalArcHours),
                    )}
                  <Show when={loadCampaign().pathId}>
                    <span class="block">
                      Path track ~{pathHoursLabel(loadCampaign().pathId, localeId())}
                    </span>
                  </Show>
                </div>
                <div class="mt-1 flex items-center justify-between gap-2 text-[10px]" data-exam-readiness>
                  <span class="text-muted-foreground">{t("exam.readyLabel", localeId())}</span>
                  <span class="font-700 text-emerald-300/95">{readinessPercent(masteryState())}%</span>
                </div>
                <div class="mt-0.5 h-1.5 overflow-hidden rounded-full bg-black/40" aria-hidden="true">
                  <div
                    class="h-full rounded-full bg-emerald-500/80"
                    style={{ width: `${readinessPercent(masteryState())}%` }}
                  />
                </div>
                <button
                  type="button"
                  class="cs-btn cs-btn--xs mt-1 w-full"
                  data-exam-readiness-support-faq
                  onClick={() => {
                    setSettingsSupportOpen(true);
                    setSettingsOpen(true);
                    setStatus(t("status.openSupportFaq", localeId()));
                    queueMicrotask(() => {
                      try {
                        document
                          .querySelector<HTMLElement>("[data-settings-support]")
                          ?.scrollIntoView({ block: "nearest" });
                        document
                          .querySelector<HTMLElement>('[data-support-faq="exam"]')
                          ?.scrollIntoView({ block: "nearest" });
                      } catch {
                        /* */
                      }
                    });
                  }}
                >
                  {t("exam.readinessSupport", localeId())}
                </button>
                
                <Show when={!!missionTrackOf(activeMission())}>
                  <div
                    class="mt-1 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-700 uppercase tracking-wide"
                    data-mission-track
                    data-mission-track-kind={missionTrackOf(activeMission())!}
                    classList={{
                      "border-sky-500/40 bg-sky-500/10 text-sky-100": missionTrackOf(activeMission()) === "build",
                      "border-emerald-500/40 bg-emerald-500/10 text-emerald-100": missionTrackOf(activeMission()) === "run",
                      "border-violet-500/40 bg-violet-500/10 text-violet-100": missionTrackOf(activeMission()) === "explain"}}
                  >
                    {missionTrackOf(activeMission()) === "run"
                      ? t("track.run", localeId())
                      : missionTrackOf(activeMission()) === "explain"
                        ? t("track.explain", localeId())
                        : t("track.build", localeId())}
                  </div>
                </Show>

                                <Show when={activeMission()?.difficulty}>
                  <div
                    class="mt-1 inline-flex items-center gap-1 rounded-full border border-border/60 bg-black/25 px-2 py-0.5 text-[10px] font-600"
                    data-mission-difficulty
                  >
                    {t("mission.difficultyLabel", localeId())} {"★".repeat(activeMission()!.difficulty!)}
                    <span class="font-400 text-muted-foreground">{"☆".repeat(5 - (activeMission()!.difficulty || 0))}</span>
                  </div>
                </Show>
                <Show when={lastFailTrace() && lastFailTrace()!.missionId === activeMission()?.id && !missionCheck()?.ok}>
                  <div class="mt-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2 py-1.5" data-fail-wave>
                    <div class="text-[10px] font-700 uppercase tracking-wide text-rose-100/90">{t("status.failingVectorRow", localeId()).replace("{n}", String(lastFailTrace()!.row + 1))}</div>
                    <div class="mt-1 flex flex-wrap gap-1" aria-label={t("props.inputWave", localeId())}>
                      {Object.entries(lastFailTrace()!.inn).map(([k, v]) => (
                        <span class="inline-flex items-center gap-1 rounded border border-border/50 bg-black/30 px-1.5 py-0.5 font-mono text-[10px]">
                          <span class="text-muted-foreground">{k}</span>
                          <span classList={{ "text-emerald-300": v === "1", "text-rose-200": v === "0", "text-amber-200": v !== "0" && v !== "1" }}>{v}</span>
                          <span class="text-muted-foreground" aria-hidden="true">{v === "1" ? "▮" : "▯"}</span>
                        </span>
                      ))}
                    </div>
                    <Show when={lastFailTrace()!.outs.length}>
                      <p class="mt-1 text-[10px] text-rose-100/85">{t("status.mismatchedOuts", localeId()).replace("{outs}", lastFailTrace()!.outs.join(", "))}</p>
                    </Show>
                    <button
                      type="button"
                      class="cs-btn cs-btn--xs mt-1 w-full"
                      data-fail-wave-support-faq
                      onClick={() => {
                        setSettingsSupportOpen(true);
                        setSettingsOpen(true);
                        setStatus(t("status.openSupportFaq", localeId()));
                        queueMicrotask(() => {
                          try {
                            document
                              .querySelector<HTMLElement>("[data-settings-support]")
                              ?.scrollIntoView({ block: "nearest" });
                            document
                              .querySelector<HTMLElement>('[data-support-faq="testStructure"]')
                              ?.scrollIntoView({ block: "nearest" });
                          } catch {
                            /* */
                          }
                        });
                      }}
                    >
                      {t("status.failWaveSupport", localeId())}
                    </button>
                  </div>
                </Show>
                <Show when={missingSkillPrereqs(activeMission()?.skillIds, completedMissions(), localeId()).length}>
                  <div class="mt-1.5 rounded border border-amber-500/30 bg-amber-500/10 px-2 py-1 text-[10px] text-amber-50/95" data-prereq-warn>
                    <span class="font-700">{t("mission.prereqSoftGap", localeId())}</span>{" "}
                    {missingSkillPrereqs(activeMission()?.skillIds, completedMissions(), localeId()).join(" · ")}
                    <span class="text-muted-foreground"> — {t("mission.prereqSoftGapHint", localeId())}</span>
                    <button
                      type="button"
                      class="cs-btn cs-btn--xs mt-1 w-full"
                      data-prereq-support-faq
                      onClick={() => {
                        setSettingsSupportOpen(true);
                        setSettingsOpen(true);
                        setStatus(t("status.openSupportFaq", localeId()));
                        queueMicrotask(() => {
                          try {
                            document
                              .querySelector<HTMLElement>("[data-settings-support]")
                              ?.scrollIntoView({ block: "nearest" });
                            document
                              .querySelector<HTMLElement>('[data-support-faq="progress"]')
                              ?.scrollIntoView({ block: "nearest" });
                          } catch {
                            /* */
                          }
                        });
                      }}
                    >
                      {t("mission.prereqSupport", localeId())}
                    </button>
                  </div>
                </Show>
                <Show when={relatedMissionLinks(activeMission()?.relatedIds, localeId()).length}>
                  <div class="mt-1.5 flex flex-wrap items-center gap-1" data-concept-graph>
                    <span class="text-[9px] font-700 uppercase tracking-wide text-muted-foreground">{t("rail.related", localeId())}</span>
                    {relatedMissionLinks(activeMission()?.relatedIds, localeId()).map((r) => {
                      const camp = campaignForUnlocks();
                      const unlocked = unlockedCapsuleIds(camp);
                      const open = unlocked.has(r.id) || completedMissions().includes(r.id);
                      const why = open
                        ? ""
                        : capsuleLockedReason(r.id, camp.completed, !!camp.certificationComplete, localeId()) ||
                          t("lock.generic", localeId());
                      const relTitle = capsuleTitle(r.id, localeId()) || r.title;
                      return (
                        <button
                          type="button"
                          class="rounded-full border border-border/60 bg-black/25 px-2 py-0.5 text-[10px] hover:border-primary/40"
                          classList={{ "opacity-45 cursor-not-allowed": !open }}
                          data-related-chip={r.id}
                          data-related-locked={open ? "0" : "1"}
                          title={open ? relTitle : why}
                          disabled={!open}
                          onClick={() => {
                            if (!open) {
                              setStatus(
                                why +
                                  " · " +
                                  t("status.relatedLockedTip", localeId()),
                              );
                              return;
                            }
                            openMissionById(r.id, { forceSeed: true });
                          }}
                        >
                          {open ? relTitle : `🔒 ${relTitle}`}
                        </button>
                      );
                    })}
                    <Show
                      when={relatedMissionLinks(activeMission()?.relatedIds, localeId()).some((r) => {
                        const camp = campaignForUnlocks();
                        const unlocked = unlockedCapsuleIds(camp);
                        return !(unlocked.has(r.id) || completedMissions().includes(r.id));
                      })}
                    >
                      <span
                        class="basis-full text-[9px] leading-snug text-amber-100/85"
                        data-related-lock-tip
                      >
                        {t("related.lockTip", localeId())}
                      </span>
                    </Show>
                    <button
                      type="button"
                      class="cs-btn cs-btn--xs basis-full"
                      data-related-support-faq
                      onClick={() => {
                        setSettingsSupportOpen(true);
                        setSettingsOpen(true);
                        setStatus(t("status.openSupportFaq", localeId()));
                        queueMicrotask(() => {
                          try {
                            document
                              .querySelector<HTMLElement>("[data-settings-support]")
                              ?.scrollIntoView({ block: "nearest" });
                            document
                              .querySelector<HTMLElement>('[data-support-faq="progress"]')
                              ?.scrollIntoView({ block: "nearest" });
                          } catch {
                            /* */
                          }
                        });
                      }}
                    >
                      {t("mission.relatedSupport", localeId())}
                    </button>
                  </div>
                </Show>
                <Show
                  when={
                    activeMission()?.domainId === "sequential_timing" ||
                    activeMission()?.domainId === "fsm"
                  }
                >
                  <div class="mt-1 rounded border border-amber-500/25 bg-amber-500/10 px-1.5 py-1 text-[10px] text-amber-100/95" data-seq-tip>
                    {t("seq.tip", localeId())}
                    <button
                      type="button"
                      class="cs-btn cs-btn--xs mt-1 w-full"
                      data-seq-tip-support-faq
                      onClick={() => {
                        setSettingsSupportOpen(true);
                        setSettingsOpen(true);
                        setStatus(t("status.openSupportFaq", localeId()));
                        queueMicrotask(() => {
                          try {
                            document
                              .querySelector<HTMLElement>("[data-settings-support]")
                              ?.scrollIntoView({ block: "nearest" });
                            document
                              .querySelector<HTMLElement>('[data-support-faq="testStructure"]')
                              ?.scrollIntoView({ block: "nearest" });
                          } catch {
                            /* */
                          }
                        });
                      }}
                    >
                      {t("seq.tipSupport", localeId())}
                    </button>
                  </div>
                </Show>

                <Show when={missionCheck()?.ok && activeMission()?.skillIds?.length}>
                  <div
                    class="mt-1 text-[9px] text-muted-foreground"
                    data-gate1-readiness
                    data-gate1-readiness-pct={gate1ReadinessPct()}
                  >
                    {t("status.gate1Readiness", localeId()).replace(
                      "{pct}",
                      String(gate1ReadinessPct()),
                    )}
                  </div>
                  <Show when={loadCampaign().pathId || loadCampaign().difficulty}>
                    <div
                      class="mt-0.5 flex flex-wrap items-center gap-1 font-mono text-[9px] text-muted-foreground"
                      data-studio-path-mode
                      data-studio-path-id={(campaignEpoch(), loadCampaign().pathId) || ""}
                      data-studio-path-epoch={campaignEpoch()}
                      data-studio-path-difficulty={loadCampaign().difficulty || "standard"}
                      data-studio-require-pred={effectiveRequirePrediction() ? "1" : "0"}
                    >
                      <span>
                        {(() => {
                          const camp = loadCampaign();
                          const path = ARCHITECTURE_PATHS.find((p) => p.id === camp.pathId);
                          const pc = path
                            ? pathCopy(camp.pathId, localeId(), path)
                            : { title: "" };
                          return pc.title || camp.pathId || "";
                        })()}
                      </span>
                      <span aria-hidden="true">·</span>
                      <button
                        type="button"
                        class="rounded border border-border/60 px-1 py-0.5 text-[9px] hover:border-teal-500/50 hover:text-foreground"
                        data-studio-difficulty-cycle
                        title={t("status.cycleDifficultyTip", localeId())}
                        aria-label={t("status.cycleDifficultyTip", localeId())}
                        onClick={() => {
                          const order = ["gentle", "standard", "hardline"] as const;
                          const cur = loadCampaign().difficulty || "standard";
                          const ix = order.indexOf(cur as (typeof order)[number]);
                          const next = order[(ix + 1) % order.length] ?? "standard";
                          setCampaignDifficulty(next);
                          setCampaignEpoch((n) => n + 1);
                          const found = PATH_DIFFICULTIES.find((d) => d.id === next);
                          setStatus(
                            t("status.difficultyNow", localeId()).replace(
                              "{diff}",
                              difficultyCopy(next, localeId(), copyTitleBlurb(found ?? { title: next, blurb: "" })).title,
                            ),
                          );
                          // force chrome memos that read campaign
                          setPredictionLockedSig(getPredictionLocked());
                        }}
                      >
                        {difficultyCopy(
                          loadCampaign().difficulty ?? "standard",
                          localeId(),
                          copyTitleBlurb(
                            PATH_DIFFICULTIES.find((d) => d.id === loadCampaign().difficulty) ?? {
                              title: loadCampaign().difficulty || "standard",
                              blurb: "",
                            },
                          ),
                        ).title}
                      </button>
                      <span aria-hidden="true">·</span>
                      <span>
                        {effectiveRequirePrediction()
                          ? t("status.pathModePredictFirst", localeId())
                          : t("status.pathModeLiving", localeId())}
                      </span>
                      <Show when={loadCampaign().pathId && loadCampaign().difficulty}>
                        <span aria-hidden="true">·</span>
                        <span
                          data-studio-path-score
                          title={t("status.pathChallengeTip", localeId())}
                        >
                          {t("status.pathChallenge", localeId()).replace(
                            "{score}",
                            String(
                              pathChallengeScore(
                                loadCampaign().pathId!,
                                loadCampaign().difficulty || "standard",
                              ),
                            ),
                          )}
                        </span>
                      </Show>
                    </div>
                  </Show>
                  <div class="mt-1.5 flex flex-wrap gap-1" data-mastery-chips>
                    {MASTERY_DIMS.slice(0, 5).map((d) => {
                      const sk = activeMission()?.skillIds?.[0];
                      const score = sk ? (masteryState().skills[sk]?.dims?.[d.id] ?? 0) : 0;
                      return (
                        <span
                          class="rounded border border-border/50 bg-black/30 px-1.5 py-0.5 text-[9px] uppercase tracking-wide"
                          classList={{ "text-emerald-300 border-emerald-500/40": score >= 0.6, "text-muted-foreground": score < 0.6 }}
                          title={`${masteryDimCopy(d.id, localeId(), d).title}: ${masteryDimCopy(d.id, localeId(), d).blurb}`}
                        >
                          {masteryDimCopy(d.id, localeId(), d).title.slice(0, 3)} {score >= 0.6 ? "●" : "○"}
                        </span>
                      );
                    })}
                    <button
                      type="button"
                      class="cs-btn cs-btn--xs"
                      data-mastery-support-faq
                      onClick={() => {
                        setSettingsSupportOpen(true);
                        setSettingsOpen(true);
                        setStatus(t("status.openSupportFaq", localeId()));
                        queueMicrotask(() => {
                          try {
                            document
                              .querySelector<HTMLElement>("[data-settings-support]")
                              ?.scrollIntoView({ block: "nearest" });
                            document
                              .querySelector<HTMLElement>('[data-support-faq="exam"]')
                              ?.scrollIntoView({ block: "nearest" });
                          } catch {
                            /* */
                          }
                        });
                      }}
                    >
                      {t("mission.masterySupport", localeId())}
                    </button>
                  </div>
                </Show>
              </div>
              </Show>
<Show when={pathChoiceNeeded()}>
                <div class="mb-2 rounded-lg border border-violet-500/30 bg-violet-500/10 px-2.5 py-2" data-path-handoff>
                  <div class="text-[10px] font-700 uppercase tracking-wide text-violet-200/90">{t("path.archHeader", localeId())}</div>
                  <p class="mt-0.5 text-[11px] text-muted-foreground">
                    {t("exam.certDonePath", localeId())}{" "}
                    {examPassed() ? t("exam.badgeOnFile", localeId()) : t("exam.boostHint", localeId())}
                  </p>
                  <button
                    type="button"
                    class="cs-btn cs-btn--xs mt-1.5 w-full"
                    data-path-handoff-support-faq
                    onClick={() => {
                      setSettingsSupportOpen(true);
                      setSettingsOpen(true);
                      setStatus(t("status.openSupportFaq", localeId()));
                      queueMicrotask(() => {
                        try {
                          document
                            .querySelector<HTMLElement>("[data-settings-support]")
                            ?.scrollIntoView({ block: "nearest" });
                          document
                            .querySelector<HTMLElement>('[data-support-faq="pathChoice"]')
                            ?.scrollIntoView({ block: "nearest" });
                        } catch {
                          /* */
                        }
                      });
                    }}
                  >
                    {t("path.handoffSupport", localeId())}
                  </button>
                  <div class="mt-2 flex flex-col gap-1">
                    <Show when={!examPassed()}>
                      <button
                        type="button"
                        class="cs-btn cs-btn--sm w-full"
                        data-optional-exam
                        onClick={() => {
                          window.location.href = "/quiz?mode=exam";
                        }}
                      >
                        {t("exam.takeGate1", localeId())}
                      </button>
                    </Show>
                                        <button
                      type="button"
                      class="cs-btn cs-btn--sm w-full"
                      data-path-continue
                      data-path-pick="logic_only"
                      onClick={() => {
                        chooseArchitecturePath("logic_only", "standard");
                        setCampaignTick((n) => n + 1);
                        try {
                          grantAchievement("path_walker");
                        } catch {
                          /* */
                        }
                        try {
                          const camp = loadCampaign();
                          const st = currentStage(camp.completed || completedMissions());
                          const first = st?.labPath?.[0] ?? "sf.alu-or";
                          openMissionById(String(first), { forceSeed: true });
                          setStatus(t("status.pathLogicCraft", localeId()));
                        } catch (e) {
                          setStatus(t("status.pathChosen", localeId()));
                        }
                        setInspectorTab("mission");
                        setRightOpen(true);
                      }}
                    >
                      {t("cta.continueBooleanRec", localeId())}
                    </button>
<For each={ARCHITECTURE_PATHS}>
                        {(path) => (
                          <button
                            type="button"
                            class="rounded-md border border-border/60 bg-black/20 px-2 py-1.5 text-left text-[11px] hover:bg-accent"
                            data-path-pick={path.id}
                            onClick={() => {
                              chooseArchitecturePath(path.id, "standard");
                              setCampaignTick((n) => n + 1);
                              grantAchievement("path_walker");
                              // First-hour: jump into Stage 1 lab path step 1
                              try {
                                const camp = loadCampaign();
                                const st = currentStage(camp.completed || completedMissions());
                                const first = st?.labPath?.[0];
                                if (first) {
                                  sessionStorage.setItem(
                                    `cs:labHint:${props.project.id}`,
                                    JSON.stringify({ stageId: st!.id, stepId: first, at: Date.now() }),
                                  );
                                  setLabHint({ stageId: st!.id, stepId: first });
                                  openMissionById(String(first), { forceSeed: true });
                                  setStatus(
      t("status.pathLab", localeId())
        .replace("{path}", pathCopy(path.id, localeId(), path).title)
        .replace("{n}", String(st!.index))
        .replace("{lab}", capsuleTitle(first, localeId())),
    );
                                } else {
                                  setStatus(t("status.pathCapsules", localeId()).replace("{name}", pathCopy(path.id, localeId(), path).title));
                                }
                              } catch {
                                setStatus(t("status.pathCapsules", localeId()).replace("{name}", pathCopy(path.id, localeId(), path).title));
                              }
                              setCheckEpoch((n) => n + 1);
                            }}
                          >
                            <span class="font-600">{pathCopy(path.id, localeId(), path).title}</span>
                            <span
                              class="mt-0.5 block text-[10px] text-muted-foreground"
                              data-path-hardness={path.hardness}
                              aria-label={t("path.hardnessAria", localeId()).replace("{n}", String(path.hardness))}
                            >
                              {pathCopy(path.id, localeId(), path).short || path.short}
                              {" · "}
                              <span aria-hidden="true">★{path.hardness}</span>
                            </span>
                          </button>
                        )}
                      </For>
                  </div>
                </div>
              </Show>
                            <Show when={activeMission() && glossaryTermsIn((() => { const m = activeMission()!; const c = missionCopy(m.id, localeId(), m); return `${c.title} ${c.blurb} ${c.goal} ${c.desire || m.desire || ""} ${m.hint || ""}`; })()).length}>
                <div class="mb-2 rounded-lg border border-sky-500/25 bg-sky-500/5 px-2.5 py-2" data-glossary-card>
                  <div class="text-[10px] font-700 uppercase tracking-wide text-sky-200/90">{t("rail.labGlossary", localeId())}</div>
                  <p class="mt-1 text-[9px] leading-snug text-sky-50/80" data-glossary-tip>
                    {t("glossary.tip", localeId())}
                  </p>
                  <button
                    type="button"
                    class="cs-btn cs-btn--xs mt-1 w-full"
                    data-glossary-tip-support-faq
                    onClick={() => {
                      setSettingsSupportOpen(true);
                      setSettingsOpen(true);
                      setStatus(t("status.openSupportFaq", localeId()));
                      queueMicrotask(() => {
                        try {
                          document
                            .querySelector<HTMLElement>("[data-settings-support]")
                            ?.scrollIntoView({ block: "nearest" });
                          document
                            .querySelector<HTMLElement>('[data-support-faq="mit"]')
                            ?.scrollIntoView({ block: "nearest" });
                        } catch {
                          /* */
                        }
                      });
                    }}
                  >
                    {t("glossary.tipSupport", localeId())}
                  </button>
                  <div class="mt-1.5 flex flex-wrap gap-1" data-glossary>
                    {glossaryTermsIn((() => { const m = activeMission()!; const c = missionCopy(m.id, localeId(), m); return `${c.title} ${c.blurb} ${c.goal} ${c.desire || m.desire || ""} ${m.hint || ""}`; })()).map((g) => (
                      <button
                        type="button"
                        class="cursor-help rounded-full border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 text-[10px] text-sky-100"
                        title={glossaryEntryCopy(g.term, localeId())?.def ?? g.def}
                        data-glossary-term={g.term}
                        aria-expanded={glossaryFocus()?.term === g.term}
                        aria-controls="cs-glossary-example"
                        onClick={() =>
                          setGlossaryFocus((cur) => (cur?.term === g.term ? null : g))
                        }
                      >
                        {g.term}
                      </button>
                    ))}
                  </div>
                  <Show when={glossaryFocus()}>
                    <div
                      id="cs-glossary-example"
                      class="mt-1 rounded border border-sky-500/25 bg-sky-500/10 px-2 py-1.5 text-[10px] text-sky-50/95"
                      data-glossary-example
                      role="region"
                      aria-label={t("props.glossaryExample", localeId())}
                    >
                      <div class="font-700 capitalize">{glossaryFocus()!.term}</div>
                      <p class="mt-0.5 opacity-90">{glossaryFocus()!.def}</p>
                      <p class="mt-1 text-sky-100/90">
                        <span class="font-600">{t("glossary.exampleLabel", localeId())}</span> {glossaryFocus()!.example}
                      </p>
                    </div>
                  </Show>
                </div>
              </Show>

              <MissionRailHost
                    celebrateActive={!!clearedToast()}
                epoch={checkEpoch()}
                mission={activeMission()}
                check={missionCheck()}
                completedIds={completedMissions()}
                mastery={masteryState()}
                ownership={ownershipState()}
                prediction={predictionDraft()}
                predictionLocked={predLockedUi()}
                blueprintMode={blueprintMode()}
                onPredictionChange={(next) => setPredictionDraft(next)}
                onCommitPrediction={() => {
                  const m = activeMission();
                  if (!m) return;
                  const row = m.rows[0];
                  const draft = { ...predictionDraft() };
                  setPredictionDraft(draft);
                  let correct = true;
                  if (row) {
                    for (const k of m.outputs) {
                      const v = draft[k];
                      if (v !== "0" && v !== "1") { correct = false; break; }
                      if (v !== row.out[k]) correct = false;
                    }
                  }
                  setPredLocked(true);
                  setPredictionLocked(true);
                  setOnboard(markOnboardStep("predict"));
                  patchSession({ predictionLocked: true });
                  setMasteryState(setPrediction(masteryState(), m.id, true, correct));
                  setStatus(correct ? t("status.predLockedOk", localeId()) : t("status.predLockedCompare", localeId()));
                  queueMicrotask(() => runSim());
                }}
                onToggleBlueprint={(on) => {
                  setBlueprintMode(on);
                  patchSession({ blueprintMode: on });
                  setStatus(on ? t("status.blueprintDeskOffline", localeId()) : t("status.livingModelRestored", localeId()));
                  if (!on) queueMicrotask(() => runSim());
                  else setSimValues({});
                }}
                onBlueprintSubmit={(answer, result) => {
                  const m = activeMission();
                  if (!m) return;
                  try {
                    document.documentElement.dataset.bpParent = `${m.id}:${result.ok ? "1" : "0"}`;
                  } catch {
                    /* ignore */
                  }
                  if (result.ok) {
                    try {
                      document.documentElement.dataset.blueprintComplete = m.id;
                    } catch {
                      /* ignore */
                    }
                    if (m.id === "sf.gate1-boss") setBossPhase("static");
                    // Complete first — mastery bookkeeping must not block cert progress
                    if (!completedMissions().includes(m.id)) {
                      try {
                        completeMissionFoundry(m);
                      } catch {
                        const prog = markMissionComplete(m.id);
                        setCompletedMissions(prog.completed);
                        patchSession({ completedIds: prog.completed });
                        try {
                          const camp = loadCampaign();
                          saveCampaign({
                            ...camp,
                            completed: Array.from(
                              new Set([...(camp.completed || []), ...prog.completed]),
                            )});
                        } catch {
                          /* ignore */
                        }
                      }
                    }
                    setStatus(t("status.blueprintCertified", localeId()).replace("{title}", missionCopy(m.id, localeId(), m).title || m.title));
                  } else {
                    setStatus(t("status.blueprintSharper", localeId()));
                  }
                  try {
                    let ms = masteryState();
                    for (const sid of m.skillIds ?? []) {
                      ms = recordEvidence(ms, {
                        skillId: sid,
                        dim: "transfer",
                        capsuleId: m.id,
                        scaffold: "blueprint",
                        score: result.score,
                        note: answer.slice(0, 160)});
                      ms = recordEvidence(ms, {
                        skillId: sid,
                        dim: "explain",
                        capsuleId: m.id,
                        scaffold: "blueprint",
                        score: result.score});
                    }
                    if (result.ok) {
                      ms = markCapsuleComplete(ms, m.id);
                      setOwnershipState(
                        applyCapsuleToOwnership(ownershipState(), m.id, {
                          hadPrediction: getPredictionLocked(),
                          staticOk: true}),
                      );
                    }
                    setMasteryState(ms);
                  } catch {
                    /* mastery optional */
                  }
                }}
                onCheck={() => {
                  void (runMissionCheckRef.current ?? runMissionCheck)();
                }}
                onNext={() => goNextMission()}
                onOpenArch={() => {
                  setInspectorTab("arch");
                  setRightPanelOpen(true);
                  setStatus(t("arch.status", localeId()));
                }}
                onSelect={(m) => {
                  // Free-play rail / dock picks must seed living labs (same path as Quest chips).
                  openMissionById(m.id, { forceSeed: true });
                }}
                onReview={() => {
                  setMissionCheck(null);
                  setMissionCheckGate(null);
                  patchSession({ check: null });
                  setCheckEpoch((n) => n + 1);
                }}
                onPathChosen={() => {
                  setCheckEpoch((n) => n + 1);
                  // Drop into first post-cert lab step (boolean craft)
                  try {
                    const st = CURRICULUM_STAGES.find((s) => s.id === "boolean") || CURRICULUM_STAGES[0];
                    const step = firstLabPathStep(st) || st?.labPath?.[0] || "sf.alu-or";
                    openMissionById(step, { forceSeed: true });
                    setStatus(t("status.pathLockedLab", localeId()).replace("{step}", capsuleTitle(step, localeId()) || step));
                  } catch {
                    setStatus(t("status.pathLocked", localeId()));
                  }
                }}
              />
            </Show>
          </div>
        </Show>

        
            <Show when={inspectorTab() === "research"}>
              <div class="cs-scroll min-h-0 flex-1 overflow-auto p-3" data-research-panel>
                <div class="cs-insp-empty-title mb-1">{t("research.title", localeId())}</div>
                <p class="mb-3 text-[11px] leading-relaxed text-muted-foreground" data-research-help>
                  {t("research.help", localeId())}
                </p>
                <p class="mb-2 text-[10px] leading-snug text-muted-foreground" data-research-tip>
                  {t("research.tip", localeId())}
                </p>
                <button
                  type="button"
                  class="cs-btn cs-btn--xs mb-2 w-full"
                  data-research-support-faq
                  onClick={() => {
                    setSettingsSupportOpen(true);
                    setSettingsOpen(true);
                    setStatus(t("status.openSupportFaq", localeId()));
                    queueMicrotask(() => {
                      try {
                        document
                          .querySelector<HTMLElement>("[data-settings-support]")
                          ?.scrollIntoView({ block: "nearest" });
                        document
                          .querySelector<HTMLElement>('[data-support-faq="progress"]')
                          ?.scrollIntoView({ block: "nearest" });
                      } catch {
                        /* */
                      }
                    });
                  }}
                >
                  {t("research.supportFaq", localeId())}
                </button>
                <div class="flex flex-col gap-2">
                  <div class="cs-fig-section-title">{t("research.crystallized", localeId())}</div>
                <p class="mb-2 text-[11px] text-muted-foreground">{t("research.foldHint", localeId())}</p>
                <div class="mb-3 flex flex-col gap-1.5">
                  <For each={UNLOCKS}>
                    {(u) => (
                      <div class="cs-unlock-row" data-unlock={u.id} data-on={isUnlocked(u.id, unlockProg()) ? "1" : "0"}>
                        <div>
                          <div class="text-[12px] font-semibold">{unlockCopy(u.id, localeId(), u).title}</div>
                          <div class="text-[11px] text-muted-foreground">{unlockCopy(u.id, localeId(), u).blurb}</div>
                        </div>
                        <Show when={!isUnlocked(u.id, unlockProg())} fallback={<span class="text-[10px] font-bold text-emerald-600">{t("research.earned", localeId())}</span>}>
                          <Button size="xs" variant="soft" data-crystallize={u.id} onClick={() => crystallizeUnlock(u.id)}>{t("rail.crystallize", localeId())}</Button>
                        </Show>
                      </div>
                    )}
                  </For>
                </div>
                <div class="cs-fig-section-title">{t("rail.curriculumSpinePlain", localeId())}</div>
                <For each={RESEARCH_NODES}>
                    {(node) => {
                      const done = () => isNodeResearched(node, researchProg());
                      const locked = () =>
                        !done() &&
                        node.requires.some(
                          (r) => !isNodeResearched(RESEARCH_NODES.find((n) => n.id === r) ?? node, researchProg()),
                        );
                      return (
                        <div
                          class="cs-research-node"
                          data-research-node={node.id}
                          data-done={done() ? "1" : "0"}
                          data-locked={locked() ? "1" : "0"}
                        >
                          <div class="flex items-start justify-between gap-2">
                            <div>
                              <div class="text-[12px] font-semibold tracking-tight">{researchNodeCopy(node.id, localeId(), node).title}</div>
                              <div class="mt-0.5 text-[11px] leading-snug text-muted-foreground">{researchNodeCopy(node.id, localeId(), node).blurb}</div>
                              <div class="mt-1 text-[10px] uppercase tracking-wide text-muted-foreground">{researchTrackCopy(node.track, localeId())} · ⭐{node.cost}</div>
                              <Show when={locked() && !done()}>
                                <div
                                  class="mt-1 rounded border border-amber-500/25 bg-amber-500/10 px-1.5 py-1 text-[9px] leading-snug"
                                  data-research-lock-tip
                                  data-research-lock-tip-node={node.id}
                                >
                                  <div class="font-650 opacity-90" data-research-lock-tip-goal>
                                    {t("research.lockTipGoal", localeId())}
                                  </div>
                                  <div class="opacity-85" data-research-lock-tip-blurb>
                                    {(node.requires || []).length ? (node.requires || []).join(" · ") + " · " : ""}{t("research.lockTipBlurb", localeId())}
                                  </div>
                                  <button
                                    type="button"
                                    class="cs-btn cs-btn--xs mt-1 w-full"
                                    data-research-lock-support-faq
                                    onClick={() => {
                                      setSettingsSupportOpen(true);
                                      setSettingsOpen(true);
                                      setStatus(t("status.openSupportFaq", localeId()));
                                      queueMicrotask(() => {
                                        try {
                                          document
                                            .querySelector<HTMLElement>("[data-settings-support]")
                                            ?.scrollIntoView({ block: "nearest" });
                                          document
                                            .querySelector<HTMLElement>('[data-support-faq="progress"]')
                                            ?.scrollIntoView({ block: "nearest" });
                                        } catch {
                                          /* */
                                        }
                                      });
                                    }}
                                  >
                                    {t("research.lockSupport", localeId())}
                                  </button>
                                </div>
                              </Show>
                            </div>
                            <Show
                              when={!done()}
                              fallback={<span class="text-[10px] font-bold text-emerald-600">{t("research.on", localeId())}</span>}
                            >
                              <Button
                                size="xs"
                                variant="soft"
                                data-research-do={node.id}
                                disabled={locked()}
                                title={
                                  locked()
                                    ? t("research.requiresTitle", localeId()).replace(
                                        "{list}",
                                        (node.requires || []).join(", ") || t("research.earlier", localeId()),
                                      )
                                    : undefined
                                }
                                onClick={() => doResearch(node.id)}
                              >{t("research.do", localeId())}</Button>
                            </Show>
                          </div>
                        </div>
                      );
                    }}
                  </For>
                </div>
              </div>
            </Show>

            <Show when={inspectorTab() === "arch"}>
              <div class="cs-scroll min-h-0 flex-1 overflow-auto p-3" data-arch-panel>
                <div class="cs-insp-empty-title mb-1">{t("arch.title", localeId())}</div>
                <p class="mb-3 text-[11px] leading-relaxed text-muted-foreground" data-arch-help>
                  {t("arch.help", localeId())}
                </p>
                <div
                  class="mb-3 rounded border border-sky-500/20 bg-sky-500/10 px-2 py-1.5 text-[10px] leading-snug"
                  data-arch-tip
                >
                  <div class="font-650 opacity-90" data-arch-tip-goal>
                    {t("arch.tipGoal", localeId())}
                  </div>
                  <div class="opacity-85" data-arch-tip-blurb>
                    {t("arch.tipBlurb", localeId())}
                  </div>
                  <button
                    type="button"
                    class="cs-btn cs-btn--xs mt-1.5 w-full"
                    data-arch-support-faq
                    onClick={() => {
                      setSettingsSupportOpen(true);
                      setSettingsOpen(true);
                      setStatus(t("status.openSupportFaq", localeId()));
                      queueMicrotask(() => {
                        try {
                          document
                            .querySelector<HTMLElement>("[data-settings-support]")
                            ?.scrollIntoView({ block: "nearest" });
                          document
                            .querySelector<HTMLElement>('[data-support-faq="pathChoice"]')
                            ?.scrollIntoView({ block: "nearest" });
                        } catch {
                          /* */
                        }
                      });
                    }}
                  >
                    {t("arch.supportFaq", localeId())}
                  </button>
                </div>
                <div class="cs-fig-section-title">{t("arch.isaFamily", localeId())}</div>
                <div class="mb-3 flex flex-wrap gap-1.5" data-arch-isa>
                  <For each={["riscv","arm","x86","lc3","beta"] as const}>
                    {(id) => (
                      <button
                        type="button"
                        class="cs-lens-btn"
                        data-arch-isa-id={id}
                        aria-pressed={isaFamily() === id}
                        onClick={() => {
                          setIsaFamily(id);
                          saveIsaFamily(id);
                          setStatus(
                            t("status.isa", localeId()).replace(
                              "{id}",
                              (() => {
                                const fam = ISA_FAMILIES.find((i) => i.id === id);
                                return fam
                                  ? isaFamilyCopy(fam.id, localeId(), fam).title
                                  : id;
                              })(),
                            ),
                          );
                        }}
                      >
                        {(() => {
                          const fam = ISA_FAMILIES.find((i) => i.id === id);
                          return fam
                            ? isaFamilyCopy(fam.id, localeId(), fam).short || isaFamilyCopy(fam.id, localeId(), fam).title
                            : id;
                        })()}
                      </button>
                    )}
                  </For>
                </div>
                <p class="mb-3 text-[11px] text-muted-foreground" data-arch-isa-blurb>
                  {(() => {
                    const fam = ISA_FAMILIES.find((i) => i.id === isaFamily());
                    return fam ? isaFamilyCopy(fam.id, localeId(), fam).blurb : "";
                  })()}
                </p>

                <div class="cs-fig-section-title">{t("rail.stateMachines", localeId())}</div>
                <p class="mb-2 text-[11px] text-muted-foreground">
                  {t("studio.fsmPhotoBlurb", localeId())}
                </p>
                <div class="mb-3 flex flex-col gap-1.5">
                  <Button size="sm" variant="soft" data-arch-fsm-traffic onClick={() => placeFsmExample("traffic")}>
                    {t("rail.placeTrafficFsm", localeId())}
                  </Button>
                  <Button size="sm" variant="ghost" data-arch-fsm-counter onClick={() => placeFsmExample("counter")}>
                    {t("rail.placeCounterFsm", localeId())}
                  </Button>
                  <Button size="sm" variant="ghost" data-arch-fsm-bluespec onClick={() => exportFsmBluespec("traffic")}>
                    {t("status.copyBluespecFsm", localeId())}
                  </Button>
                </div>

                <div class="mb-3 rounded-xl border border-violet-500/25 bg-violet-500/5 p-2.5" data-arch-core-lab>
                  <CoreLabPanel
                    mode={isaFamily() === "riscv" ? "single" : "single"}
                    onCpi={(cpi, ipc, stalls) => setCoreCpiLive({ cpi, ipc, stalls })}
                    onPass={(pid) => {
                      markCoreLabPass(pid);
                      grantAchievement("core_runner");
                      setStatus(t("status.coreLabPassPid", localeId()).replace("{pid}", pid));
                      if (activeMission()?.id === "sf.rv32i-sum") {
                        queueMicrotask(() => runMissionCheck());
                      }
                    }}
                  />
                </div>

                <div class="cs-fig-section-title">{t("rail.cpuFactories", localeId())}</div>
                <div class="mb-3 flex flex-col gap-1.5">
                  <For each={CPU_FACTORIES.filter((f) => f.isaFamily === isaFamily())}>
                    {(f) => (
                      <button
                        type="button"
                        class="cs-factory-card"
                        data-arch-factory={f.id}
                        onClick={() => placeCpuFactory(f.id)}
                      >
                        <div class="text-[12px] font-semibold">{cpuFactoryCopy(f.id, localeId(), f).title}</div>
                        <div class="text-[11px] text-muted-foreground">{cpuFactoryCopy(f.id, localeId(), f).blurb}</div>
                      </button>
                    )}
                  </For>
                </div>

                <div class="cs-fig-section-title">{t("rail.hdlExport", localeId())}</div>
                <div class="flex flex-col gap-1.5">
                  <Button size="sm" variant="ghost" onClick={() => exportNetlistBluespec()}>
                    {t("status.copyBluespecNetlist", localeId())}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      try {
                        const nl = buildNetlist();
                        if (!nl) { setStatus(t("status.noNetlist", localeId())); return; }
                        const src = netlistToVerilog(props.circuitName || "circuit", nl);
                        void navigator.clipboard?.writeText(src);
                        setStatus(t("status.verilogStructural", localeId()));
                      } catch (e) {
                        setStatus(t("status.verilogFailed", localeId()));
                      }
                    }}
                  >
                    {t("status.copyVerilogStructural", localeId())}
                  </Button>
                </div>
              </div>
            </Show>

<Show when={inspectorTab() === "share"}>
          <div class="cs-scroll min-h-0 flex-1 overflow-auto p-3">
            <ShareCard
              projectName={props.project.name}
              circuitName={props.circuitName}
              partCount={components().length}
              wireCount={wireCount()}
              onExportPng={exportPng}
              onExportSvg={exportSvg}
              onExportGit={exportGit}
              onExportVhdl={exportVhdl}
              onExportVerilog={exportVerilog}
              onCopyRemix={copyRemixJson}
              onImportCirc={importCircFile}
              importReport={circImportReport()}
            />
          </div>
        </Show>

        <Show when={inspectorTab() === "debug" && missionAssist().whyEnabled}>

          <div class="cs-scroll min-h-0 flex-1 space-y-3 overflow-auto p-3" data-why-panel>
            <div>
              <div class="text-[10px] font-700 uppercase tracking-wide text-muted-foreground">
                {t("why.title", localeId())}
              </div>
              <p class="mt-0.5 text-[11px] leading-snug text-muted-foreground">
                {t("why.blurb", localeId())}
              </p>
            </div>
            <button
              type="button"
              class="cs-btn cs-btn--sm w-full"
              data-why-run-ask
              onClick={() => {
                // Prefer selection / failing outs via askWhy paths; else first useful probe.
                // Keep engine explain (drivers + summary) — do not overwrite with a shallow card.
                if (selectedOne() || missionCheck()?.failOutputs?.length || lastFailTrace()?.outs?.length) {
                  if (missionCheck()?.failOutputs?.length || lastFailTrace()?.outs?.length) {
                    askWhyOnFail();
                  } else {
                    askWhy();
                  }
                  return;
                }
                runSim();
                queueMicrotask(() => {
                  const rows = probeRows();
                  const prefer =
                    rows.find((r) => /Y$|\.y$|\.q$|out/i.test(r.name)) ??
                    rows.find((r) => !/^A$|^B$|^CLK$/i.test(r.name)) ??
                    rows[0];
                  if (prefer) {
                    try {
                      inspectNode(prefer.node);
                    } catch {
                      askWhy();
                    }
                    setInspectorTab("debug");
                    setRightPanelOpen(true);
                  } else {
                    askWhy();
                  }
                });
              }}
            >
              {selectedOne() ? t("why.explainSelected", localeId()) : t("why.runExplain", localeId())}
            </button>
            <button
              type="button"
              class="cs-btn cs-btn--sm w-full"
              data-why-support-faq
              onClick={() => {
                setSettingsSupportOpen(true);
                setSettingsOpen(true);
                setStatus(t("status.openSupportFaq", localeId()));
                queueMicrotask(() => {
                  try {
                    document
                      .querySelector<HTMLElement>("[data-settings-support]")
                      ?.scrollIntoView({ block: "nearest" });
                    document
                      .querySelector<HTMLElement>('[data-support-faq="testStructure"]')
                      ?.scrollIntoView({ block: "nearest" });
                  } catch {
                    /* */
                  }
                });
              }}
            >
              {t("why.supportFaq", localeId())}
            </button>
            <Show when={simStats()}>
              {(s) => (
                <>
                <div class="grid grid-cols-4 gap-1" data-why-stats>
                  <div class="rounded-lg bg-muted/35 px-1 py-1.5 text-center">
                    <div class="font-mono text-[9px] text-muted-foreground">Δ</div>
                    <div class="font-mono text-sm font-semibold tabular-nums">{s().deltas}</div>
                  </div>
                  <div class="rounded-lg bg-muted/35 px-1 py-1.5 text-center">
                    <div class="font-mono text-[9px] text-muted-foreground">1</div>
                    <div class="font-mono text-sm font-semibold tabular-nums">{s().high}</div>
                  </div>
                  <div class="rounded-lg bg-muted/35 px-1 py-1.5 text-center">
                    <div class="font-mono text-[9px] text-muted-foreground">0</div>
                    <div class="font-mono text-sm font-semibold tabular-nums">{s().low}</div>
                  </div>
                  <button
                    type="button"
                    class="rounded-lg bg-muted/35 px-1 py-1.5 text-center hover:bg-muted/55"
                    data-sim-stat-x
                    title={t("why.statXTip", localeId())}
                    aria-label={t("why.statXTip", localeId())}
                    onClick={() => {
                      setStatus(t("why.statXTip", localeId()));
                      const row = probeRows().find((r) => r.val === "X");
                      if (row?.node) {
                        inspectNode(row.node);
                      } else {
                        setInspectorTab("debug");
                        setRightPanelOpen(true);
                      }
                    }}
                  >
                    <div class="font-mono text-[9px] text-muted-foreground">{t("why.statX", localeId())}</div>
                    <div class="font-mono text-sm font-semibold tabular-nums" data-sim-stat-x-n>
                      {s().unknown}
                    </div>
                  </button>
                  <button
                    type="button"
                    class="rounded-lg bg-muted/35 px-1 py-1.5 text-center hover:bg-muted/55"
                    data-sim-stat-z
                    title={t("why.statZTip", localeId())}
                    aria-label={t("why.statZTip", localeId())}
                    onClick={() => {
                      setStatus(t("why.statZTip", localeId()));
                      const row = probeRows().find((r) => r.val === "Z");
                      if (row?.node) {
                        inspectNode(row.node);
                      } else {
                        setInspectorTab("debug");
                        setRightPanelOpen(true);
                      }
                    }}
                  >
                    <div class="font-mono text-[9px] text-muted-foreground">{t("why.statZ", localeId())}</div>
                    <div class="font-mono text-sm font-semibold tabular-nums" data-sim-stat-z-n>
                      {s().floating}
                    </div>
                  </button>
                </div>
                <Show when={(s().unknown ?? 0) + (s().floating ?? 0) > 0}>
                  <p class="mt-1 text-[8px] leading-snug opacity-80" data-sim-xz-tip>
                    {t("why.xzSplitTip", localeId())}
                  </p>
                  <button
                    type="button"
                    class="cs-btn cs-btn--xs mt-1 w-full"
                    data-sim-xz-tip-support-faq
                    onClick={() => {
                      setSettingsSupportOpen(true);
                      setSettingsOpen(true);
                      setStatus(t("status.openSupportFaq", localeId()));
                      queueMicrotask(() => {
                        try {
                          document
                            .querySelector<HTMLElement>("[data-settings-support]")
                            ?.scrollIntoView({ block: "nearest" });
                          document
                            .querySelector<HTMLElement>('[data-support-faq="testStructure"]')
                            ?.scrollIntoView({ block: "nearest" });
                        } catch {
                          /* */
                        }
                      });
                    }}
                  >
                    {t("why.xzTipSupport", localeId())}
                  </button>
                </Show>
                </>
              )}
            </Show>
            <ul class="space-y-0.5" data-why-probes>
              <For
                each={probeRows()}
                fallback={
                  <li class="rounded-lg border border-dashed border-border/60 px-2 py-2 text-[12px] text-muted-foreground" data-why-empty>
                    {t("why.empty", localeId())}
                    <span class="mt-1 block text-[10px] leading-snug opacity-90" data-why-empty-tip>
                      {t("why.emptyTip", localeId())}
                    </span>
                    <button
                      type="button"
                      class="cs-btn cs-btn--xs mt-1 w-full"
                      data-why-empty-tip-support-faq
                      onClick={() => {
                        setSettingsSupportOpen(true);
                        setSettingsOpen(true);
                        setStatus(t("status.openSupportFaq", localeId()));
                        queueMicrotask(() => {
                          try {
                            document
                              .querySelector<HTMLElement>("[data-settings-support]")
                              ?.scrollIntoView({ block: "nearest" });
                            document
                              .querySelector<HTMLElement>('[data-support-faq="testStructure"]')
                              ?.scrollIntoView({ block: "nearest" });
                          } catch {
                            /* */
                          }
                        });
                      }}
                    >
                      {t("why.emptySupport", localeId())}
                    </button>
                  </li>
                }
              >
                {(row) => (
                  <li class="cs-probe-row grid grid-cols-[1fr_auto] items-center gap-2">
                    <button
                      type="button"
                      class="truncate text-left text-[12px] hover:text-primary"
                      data-why-probe={row.name}
                      onClick={() => {
                        inspectNode(row.node);
                        setInspectorTab("debug");
                        setRightPanelOpen(true);
                      }}
                    >
                      {row.name}
                    </button>
                    <span class="cs-probe-val font-mono" data-v={String(row.val)}>
                      {row.val}
                    </span>
                  </li>
                )}
              </For>
            </ul>
            <Show
              when={explanation()}
              fallback={
                <div
                  class="rounded-xl border border-border/70 bg-muted/15 p-2.5 text-[12px] leading-relaxed text-muted-foreground"
                  data-why-placeholder
                >
                  {t("why.placeholder", localeId())}
                </div>
              }
            >
              {(ex) => (
                <div
                  class="rounded-xl border border-sky-500/30 bg-sky-500/10 p-2.5"
                  data-why-explanation
                >
                  <div class="mb-1 text-[11px] font-700 uppercase tracking-wide text-sky-100/90">
                    {t("why.thisValue", localeId())}
                  </div>
                  <p class="text-[12px] leading-relaxed text-sky-50/95">{ex().summary}</p>
                  <Show
                    when={
                      Array.isArray(ex().drivers) && (ex().drivers?.length ?? 0) > 0
                    }
                  >
                    <div class="mt-2 space-y-1.5" data-why-drivers>
                      <div class="text-[10px] font-700 uppercase tracking-wide text-sky-100/80">
                        {t("why.drivers", localeId())}
                      </div>
                      <For
                        each={ex().drivers}
                      >
                        {(d) => (
                          <div
                            class="rounded-lg border border-sky-400/20 bg-sky-950/40 px-2 py-1.5"
                            data-why-driver={d.gateId}
                          >
                            <button
                              type="button"
                              class="flex w-full items-center justify-between gap-2 text-left text-[11px] text-sky-50/95 hover:text-primary"
                              data-why-driver-select={d.gateId}
                              onClick={() => {
                                try {
                                  setSelectedIds([d.gateId]);
                                } catch {
                                  /* */
                                }
                                const fan = d.inputs?.find((x) => x.node)?.node;
                                if (fan) inspectNode(fan);
                                setStatus(
                                  t("status.whyDriver", localeId())
                                    .replace("{kind}", d.kind)
                                    .replace("{val}", String(d.contribution)),
                                );
                              }}
                            >
                              <span class="font-650">
                                {d.kind}
                                <span class="ml-1 font-mono opacity-80">{d.contribution}</span>
                              </span>
                              <span class="text-[10px] opacity-70">{t("why.walkIn", localeId())}</span>
                            </button>
                            <Show when={(d.inputs?.length ?? 0) > 0}>
                              <div class="mt-1 flex flex-wrap gap-1" data-why-driver-inputs>
                                <For each={d.inputs ?? []}>
                                  {(inp) => (
                                    <button
                                      type="button"
                                      class="cs-chip cs-chip--xs"
                                      data-why-driver-input={inp.node}
                                      onClick={() => {
                                        inspectNode(inp.node);
                                        setInspectorTab("debug");
                                        setRightPanelOpen(true);
                                      }}
                                    >
                                      {(signalNames()[inp.node] ?? humanizeNode(inp.node)) +
                                        "=" +
                                        String(inp.value)}
                                    </button>
                                  )}
                                </For>
                              </div>
                            </Show>
                          </div>
                        )}
                      </For>
                    </div>
                  </Show>
                </div>
              )}
            </Show>
          </div>
        </Show>


        <Show when={inspectorTab() === "code"}>
          <div class="cs-scroll flex min-h-0 flex-1 flex-col gap-2 overflow-auto p-3">
              <div class="cs-rep-mode" title={t("rep.honestyTitle", localeId())}>
                <span class="cs-rep-mode-kicker">{t("rep.kicker", localeId())}</span>
                <select
                  class="cs-fig-input"
                  value={repMode()}
                  onChange={(e) => setRepMode(e.currentTarget.value as RepresentationMode)}
                  aria-label={t("props.representation", localeId())}
                >
                  <For each={REPRESENTATION_MODES}>
                    {(m) => (
                      <option value={m.id}>
                        {representationCopy(m.id, localeId(), m).title}
                      </option>
                    )}
                  </For>
                </select>
                <p class="cs-rep-mode-blurb" data-rep-mode-blurb>
                  {(() => {
                    const m = REPRESENTATION_MODES.find((x) => x.id === repMode());
                    return m ? representationCopy(m.id, localeId(), m).blurb : "";
                  })()}
                </p>
                <button
                  type="button"
                  class="cs-btn cs-btn--xs mt-1.5 w-full"
                  data-code-support-faq
                  onClick={() => {
                    setSettingsSupportOpen(true);
                    setSettingsOpen(true);
                    setStatus(t("status.openSupportFaq", localeId()));
                    queueMicrotask(() => {
                      try {
                        document
                          .querySelector<HTMLElement>("[data-settings-support]")
                          ?.scrollIntoView({ block: "nearest" });
                        document
                          .querySelector<HTMLElement>('[data-support-faq="testStructure"]')
                          ?.scrollIntoView({ block: "nearest" });
                      } catch {
                        /* */
                      }
                    });
                  }}
                >
                  {t("code.supportFaq", localeId())}
                </button>
              </div>

            <Show
              when={selectedOne()}
              fallback={
                <div class="rounded-md border border-border bg-background/40 p-3" data-code-empty>
                  <div class="cs-panel-title">{t("chrome.componentCode", localeId())}</div>
                  <p class="mt-1.5 text-[12px] leading-relaxed text-muted-foreground" data-props-empty-hdl>
                    {t("status.propsEmptyHdl", localeId())}
                  </p>
                  <div class="mt-3 flex flex-col gap-1.5">
                    <button
                      type="button"
                      class="cs-btn cs-btn--sm w-full"
                      data-code-select-first
                      disabled={components().length === 0}
                      onClick={() => {
                        const c = components()[0];
                        if (!c) return;
                        setSelectedIds([String(c.id)]);
                        setStatus(t("status.codeComponent", localeId()).replace("{name}", componentDisplayName(c)));
                      }}
                    >
                      {components().length ? t("empty.selectFirst", localeId()) : t("empty.boardEmpty", localeId())}
                    </button>
                    <button
                      type="button"
                      class="cs-btn cs-btn--sm w-full"
                      data-code-empty-support-faq
                      onClick={() => {
                        setSettingsSupportOpen(true);
                        setSettingsOpen(true);
                        setStatus(t("status.openSupportFaq", localeId()));
                        queueMicrotask(() => {
                          try {
                            document
                              .querySelector<HTMLElement>("[data-settings-support]")
                              ?.scrollIntoView({ block: "nearest" });
                            document
                              .querySelector<HTMLElement>('[data-support-faq="testStructure"]')
                              ?.scrollIntoView({ block: "nearest" });
                          } catch {
                            /* */
                          }
                        });
                      }}
                    >
                      {t("empty.codeSupport", localeId())}
                    </button>
                    <button
                      type="button"
                      class="cs-btn cs-btn--ghost cs-btn--sm w-full"
                      data-code-open-share
                      onClick={() => {
                        setInspectorTab("share");
                        setRightPanelOpen(true);
                      }}
                    >
                      {t("rail.openShareExports", localeId())}
                    </button>
                  </div>
                </div>
              }
            >
              {(c) => (
                <>
                  <div class="flex items-start justify-between gap-2">
                    <div class="min-w-0">
                      <div class="truncate text-[13px] font-semibold tracking-tight">
                        {componentDisplayName(c())}
                      </div>
                      <div class="font-mono text-[10px] text-muted-foreground">
                        {c().typeId}
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="xs"
                      class="h-7 shrink-0 px-2 text-[11px]"
                      onClick={async () => {
                        await navigator.clipboard.writeText(selectedComponentCode());
                        setStatus(t("status.componentCodeCopied", localeId()));
                      }}
                    >{t("common.copy", localeId())}</Button>
                  </div>
                  <p class="text-[10px] leading-relaxed text-muted-foreground">
                    {t("share.structuralPinView", localeId())}
                  </p>
                  <div class="flex flex-wrap gap-1" role="tablist" aria-label={t("chrome.codeLang", localeId())}>
                    {(
                      [
                        ["vhdl", "VHDL"],
                        ["verilog", "Verilog"],
                        ["starlark", "Starlark"],
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        type="button"
                        role="tab"
                        class="cs-tab"
                        aria-selected={codeLang() === id}
                        onClick={() => setCodeLang(id)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <CodeView
                    code={selectedComponentCode()}
                    lang={codeLang()}
                    class="min-h-[12rem] flex-1"
                    title={t("status.componentCodeSource", localeId()).replace("{name}", componentDisplayName(c())).replace("{lang}", codeLang())}
                  />
                  <div class="flex flex-wrap gap-2">
                    <Button
                      variant="ghost"
                      size="xs"
                      class="h-7 px-2 text-[11px]"
                      onClick={() => {
                        // Full-circuit structural export (Share path) — always open the VHDL dialog
                        // which holds the whole netlist; Verilog/BLIF still copy via their helpers.
                        if (codeLang() === "verilog") exportVerilog();
                        else if (codeLang() === "starlark") void exportStarlark();
                        else exportVhdl();
                      }}
                    >
                      {t("status.fullCircuitExport", localeId())}
                    </Button>
                    <Show when={codeLang() === "starlark"}>
                      <Button
                        variant="soft"
                        size="xs"
                        class="h-7 px-2 text-[11px]"
                        onClick={() => void runStarlarkSource(exampleInverterProgram().source!, "inverter")}
                      >
                        {t("rail.runInverterStar", localeId())}
                      </Button>
                      <Button
                        variant="ghost"
                        size="xs"
                        class="h-7 px-2 text-[11px]"
                        onClick={() => void runStarlarkSource(exampleHalfAdderProgram().source!, "half_adder")}
                      >
                        {t("status.runStarlarkNamed", localeId()).replace("{name}", "half_adder.star")}
                      </Button>
                    </Show>
                  </div>
                </>
              )}
            </Show>
          </div>
        </Show>

<Show when={inspectorTab() === "props"}>
          <div class="cs-scroll min-h-0 flex-1 overflow-auto">
            <Show
              when={selectedOne()}
              fallback={
                <Show
                  when={selectedIds().length > 1}
                  fallback={
                    <div class="space-y-0">
                      <div class="cs-fig-section">
                        <div class="cs-fig-section-title">{t("board.title", localeId())}</div>
                        <div class="cs-fig-row">
                          <span class="cs-fig-label">{t("board.parts", localeId())}</span>
                          <span class="cs-fig-value tabular-nums">{components().length}</span>
                        </div>
                        <div class="cs-fig-row">
                          <span class="cs-fig-label">{t("board.wires", localeId())}</span>
                          <span class="cs-fig-value tabular-nums">{wireCount()}</span>
                        </div>
                      </div>
                      <Show when={simRunning() && probeRows().length > 0}>
                        <div class="cs-fig-section">
                          <div class="cs-fig-section-title">{t("design.liveSignals", localeId())}</div>
                          <For each={probeRows().slice(0, 10)}>
                            {(row) => (
                              <div class="cs-probe-row">
                                <span class="truncate">{row.name}</span>
                                <span class="cs-probe-val" data-v={String(row.val)}>{row.val}</span>
                              </div>
                            )}
                          </For>
                        </div>
                      </Show>
                      <div class="cs-insp-empty" data-design-empty>
                        <div class="cs-insp-empty-title">{t("empty.noSelection", localeId())}</div>
                        <p class="cs-insp-empty-body">
                          {t("empty.designBody", localeId())}
                        </p>
                        <div class="mt-3 flex flex-col gap-1.5 px-3 pb-3">
                          <button
                            type="button"
                            class="cs-btn cs-btn--sm w-full"
                            data-design-support-faq
                            onClick={() => {
                              setSettingsSupportOpen(true);
                              setSettingsOpen(true);
                              setStatus(t("status.openSupportFaq", localeId()));
                              queueMicrotask(() => {
                                try {
                                  document
                                    .querySelector<HTMLElement>("[data-settings-support]")
                                    ?.scrollIntoView({ block: "nearest" });
                                  document
                                    .querySelector<HTMLElement>('[data-support-faq="softlock"]')
                                    ?.scrollIntoView({ block: "nearest" });
                                } catch {
                                  /* */
                                }
                              });
                            }}
                          >
                            {t("empty.designSupport", localeId())}
                          </button>
                          <button
                            type="button"
                            class="cs-btn cs-btn--sm w-full"
                            data-design-select-first
                            disabled={components().length === 0}
                            onClick={() => {
                              const list = components();
                              const prefer = ["C-NOT", "C-AND", "C-OR", "C-NAND", "C-NOR", "C-XOR", "C-CODE"];
                              const c =
                                list.find((x) => prefer.includes(x.typeId)) ?? list[0];
                              if (!c) return;
                              setSelectedIds([String(c.id)]);
                              setStatus(t("status.selectedName", localeId()).replace("{name}", componentDisplayName(c)));
                            }}
                          >
                            {components().length ? t("empty.selectFirst", localeId()) : t("empty.boardEmpty", localeId())}
                          </button>
                          <button
                            type="button"
                            class="cs-btn cs-btn--ghost cs-btn--sm w-full"
                            data-design-open-quest
                            onClick={() => {
                              setInspectorTab("mission");
                              setRightPanelOpen(true);
                            }}
                          >
                            {t("rail.backToQuest", localeId())}
                          </button>
                        </div>
                      </div>
                    </div>
                  }
                >
                  <div class="space-y-0">
                    <div class="cs-fig-section">
                      <div class="cs-fig-section-title">{t("rail.selection", localeId())}</div>
                      <Show
                        when={selectedIds().length === 1 && selectedOne()}
                        fallback={
                          <div class="cs-fig-row">
                            <span class="cs-fig-label">{t("design.count", localeId())}</span>
                            <span class="cs-fig-value tabular-nums">{selectedIds().length}</span>
                          </div>
                        }
                      >
                        {(c) => (
                          <div class="cs-insp-identity">
                            <div class="cs-insp-identity-name">{componentDisplayName(c())}</div>
                            <div
                              class="cs-insp-identity-meta"
                              title={c().typeId}
                              aria-label={t("insp.typeIdAria", localeId()).replace(
                                "{name}",
                                componentDisplayName(c()),
                              ).replace("{id}", c().typeId.replace(/^C-/, ""))}
                            >
                              {c().typeId.replace(/^C-/, "")}
                            </div>
                          </div>
                        )}
                      </Show>
                    </div>
                    <div class="cs-fig-section">
                      <div class="cs-fig-section-title">{t("insp.align", localeId())}</div>
                      <div class="cs-fig-icons">
                        <button type="button" class="cs-fig-icon" title={t("chrome.alignLeft", localeId())} onClick={() => alignSelection("left")}>L</button>
                        <button type="button" class="cs-fig-icon" title={t("chrome.alignRight", localeId())} onClick={() => alignSelection("right")}>R</button>
                        <button type="button" class="cs-fig-icon" title={t("chrome.alignTop", localeId())} onClick={() => alignSelection("top")}>T</button>
                        <button type="button" class="cs-fig-icon" title={t("chrome.alignBottom", localeId())} onClick={() => alignSelection("bottom")}>B</button>
                        <button type="button" class="cs-fig-icon" title={t("chrome.distH", localeId())} onClick={() => distributeSelection("h")}>H</button>
                        <button type="button" class="cs-fig-icon" title={t("chrome.distV", localeId())} onClick={() => distributeSelection("v")}>V</button>
                      </div>
                    </div>
                    <div class="cs-fig-section">
                      <div class="cs-fig-section-title">{t("rail.arrange", localeId())}</div>
                      <div class="cs-fig-icons">
                        <button type="button" class="cs-fig-icon" title={t("sel.group", localeId())} onClick={() => groupSelection()}>G</button>
                        <button type="button" class="cs-fig-icon" title={t("sel.ungroup", localeId())} onClick={() => ungroupSelection()}>U</button>
                        <button type="button" class="cs-fig-icon" title={t("chrome.rotate90", localeId())} onClick={() => rotateSelection(90)}>↻</button>
                        <button type="button" class="cs-fig-icon" title={t("chrome.snapGrid", localeId())} onClick={() => snapSelectionToGrid()}>#</button>
                      </div>
                    </div>
                  </div>
                </Show>
              }
            >
              {(c) => {
                const def = () => getComponentDef(c().typeId);
                const variants = () => {
                  const d = def() as { variants?: { id: string; name: string }[] } | undefined;
                  const vs = d?.variants;
                  return vs && vs.length > 1 ? vs : [];
                };
                return (
                  <div class="space-y-0">
                    <div class="cs-fig-section">
                      <div class="flex items-center gap-2 px-3 pb-2 pt-3">
                        <SymbolIcon typeId={c().typeId} class="size-10 bg-secondary/60" />
                        <div class="min-w-0 flex-1">
                          <div class="truncate text-[13px] font-semibold tracking-tight">{componentDisplayName(c())}</div>
                          <div
                            class="truncate font-mono text-[10px] text-muted-foreground"
                            title={c().typeId}
                            aria-label={t("insp.typeIdAria", localeId()).replace(
                              "{name}",
                              componentDisplayName(c()),
                            ).replace("{id}", c().typeId.replace(/^C-/, ""))}
                          >
                            {c().typeId.replace(/^C-/, "")}
                          </div>
                        </div>
                      </div>
                      <div class="cs-fig-row">
                        <span class="cs-fig-label">{t("design.name", localeId())}</span>
                        <input
                          class="cs-fig-input"
                          value={c().label ?? ""}
                          placeholder={t("design.namePlaceholder", localeId())}
                          aria-label={t("props.componentLabel", localeId())}
                          onInput={(ev) => {
                            if (!binding) return;
                            dispatchDocumentCommand({
                              type: "component.update",
                              id: c().id as ComponentId,
                              fields: { label: ev.currentTarget.value },
                            });
                            refresh();
                          }}
                        />
                      </div>
                      <Show when={variants().length > 0}>
                        <div class="cs-fig-row">
                          <span class="cs-fig-label">{t("design.variant", localeId())}</span>
                          <select
                            class="cs-fig-input"
                            value={c().variant}
                            aria-label={t("props.variant", localeId())}
                            onChange={(ev) => {
                              if (!binding) return;
                              dispatchDocumentCommand({
                                type: "component.update",
                                id: c().id as ComponentId,
                                fields: { variant: ev.currentTarget.value },
                              });
                              refresh();
                            }}
                          >
                            <For each={variants()}>{(v) => <option value={v.id}>{v.name}</option>}</For>
                          </select>
                        </div>
                      </Show>
                    <Show
                      when={
                        c().typeId === "C-NOT" ||
                        c().typeId === "C-AND" ||
                        c().typeId === "C-OR" ||
                        c().typeId === "C-XOR" ||
                        c().typeId === "C-NAND" ||
                        c().typeId === "C-NOR" ||
                        c().typeId === "C-CODE"
                      }
                    >
                      <div class="cs-fig-section px-3 pb-3">
                        <CmosForgePanel
                          typeId={c().typeId}
                          label={c().label}
                          {...((c() as { code?: string }).code !== undefined
                            ? { code: (c() as { code?: string }).code }
                            : {})}
                          level={implLevel()}
                          onLevel={(lv) => {
                            setImplLevel(lv);
                            if (lv === "cmos") {
                              markCmosForgeOpened();
                              grantAchievement("cmos_opened");
                            }
                          }}
                          onElaboratePlace={(k) => placeElaboratedNet(k)}
                          onMinispecPlace={(src) => placeMinispecExample(src)}
                          onCodeToCircuit={(src) => placeCodeToCircuit(src)}
                          onAluBitPlace={() => placeAluBitNest()}
                        />
                      </div>
                    </Show>
                    </div>

                    <div class="cs-fig-section">
                      <div class="cs-fig-section-title">{t("insp.position", localeId())}</div>
                      <div class="grid grid-cols-2 gap-2 px-3 pb-2">
                        <label class="cs-fig-xy">
                          <span>X</span>
                          <input
                            class="cs-fig-input"
                            type="number"
                            value={Math.round(c().x)}
                            aria-label="X"
                            onChange={(ev) => {
                              if (!binding) return;
                              const x = Number(ev.currentTarget.value);
                              if (!Number.isFinite(x)) return;
                              dispatchDocumentCommand({
                                type: "component.move",
                                id: c().id as ComponentId,
                                position: { x, y: c().y },
                              });
                              refresh();
                            }}
                          />
                        </label>
                        <label class="cs-fig-xy">
                          <span>Y</span>
                          <input
                            class="cs-fig-input"
                            type="number"
                            value={Math.round(c().y)}
                            aria-label="Y"
                            onChange={(ev) => {
                              if (!binding) return;
                              const y = Number(ev.currentTarget.value);
                              if (!Number.isFinite(y)) return;
                              dispatchDocumentCommand({
                                type: "component.move",
                                id: c().id as ComponentId,
                                position: { x: c().x, y },
                              });
                              refresh();
                            }}
                          />
                        </label>
                      </div>
                      <div class="cs-fig-row">
                        <span class="cs-fig-label">{t("props.rotation", localeId())}</span>
                        <span class="cs-fig-value tabular-nums">{c().rotation ?? 0}°</span>
                      </div>
                    </div>

                    <div class="cs-fig-section">
                      <div class="cs-fig-section-title">{t("rail.arrange", localeId())}</div>
                      <div class="cs-fig-icons">
                        <button type="button" class="cs-fig-icon" title={t("chrome.rotate90", localeId())} onClick={() => rotateSelection(90)}>↻</button>
                        <button type="button" class="cs-fig-icon" title={t("chrome.rotateNeg90", localeId())} onClick={() => rotateSelection(-90)}>↺</button>
                        <button type="button" class="cs-fig-icon" title={t("chrome.flipH", localeId())} onClick={() => flipSelection("h")}>↔</button>
                        <button type="button" class="cs-fig-icon" title={t("chrome.flipV", localeId())} onClick={() => flipSelection("v")}>↕</button>
                        <button type="button" class="cs-fig-icon" title={t("chrome.snapGrid", localeId())} onClick={() => snapSelectionToGrid()}>#</button>
                        <button type="button" class="cs-fig-icon" title={t("sel.bringFront", localeId())} onClick={() => { if (binding) { bringToFront(binding, selectedIds()); refresh(); } }}>⬆</button>
                        <button type="button" class="cs-fig-icon" title={t("sel.sendBack", localeId())} onClick={() => { if (binding) { sendToBack(binding, selectedIds()); refresh(); } }}>⬇</button>
                      </div>
                    </div>

                    <div class="cs-fig-section">
                      <div class="cs-fig-section-title">{t("insp.layer", localeId())}</div>
                      <div class="cs-fig-row">
                        <span class="cs-fig-label">{t("sel.lock", localeId())}</span>
                        <button
                          type="button"
                          class={`cs-fig-toggle ${c().locked ? "on" : ""}`}
                          aria-pressed={!!c().locked}
                          onClick={() => {
                            if (!binding) return;
                            const locked = !c().locked;
                            dispatchDocumentCommand({
                              type: "component.update",
                              id: c().id as ComponentId,
                              fields: { locked },
                            });
                            refresh();
                            setStatus(locked ? t("status.locked", localeId()) : t("status.unlocked", localeId()));
                          }}
                        >
                          {c().locked ? t("common.on", localeId()) : t("common.off", localeId())}
                        </button>
                      </div>
                      <Show when={c().typeId === "C-INPUT" || c().typeId === "C-BUTTON" || c().typeId === "C-SWITCH"}>
                        <div class="cs-fig-row">
                          <span class="cs-fig-label">{t("design.value", localeId())}</span>
                          <button type="button" class="cs-fig-toggle on" onClick={() => toggleInputDrive(c().id)}>
                            {(inputDrives()[c().id] ?? "0") === "0" ? "0 → 1" : "1 → 0"}
                          </button>
                        </div>
                      </Show>
                      <Show when={c().typeId === "C-CODE"}>
                        <div class="cs-fig-section">
                          <div class="cs-fig-section-title">{t("insp.function", localeId())}</div>
                          <p class="mb-1.5 px-1 text-[10px] leading-snug text-muted-foreground">
                            {t("share.editDefLive", localeId())}
                          </p>
                          <textarea
                            class="cs-code-editor"
                            spellcheck={false}
                            rows={10}
                            value={c().code || defaultCodeBlockSource()}
                            onInput={(ev) => {
                              if (!binding) return;
                              const code = ev.currentTarget.value;
                              const model = parseCodeBlock(code);
                              dispatchDocumentCommand({
                                type: "component.update",
                                id: c().id as ComponentId,
                                fields: { code, label: model.name || c().label || "block" },
                              });
                              refresh();
                              queueMicrotask(() => runSim());
                              setStatus(
                                model.error
                                  ? t("status.codeError", localeId()).replace("{msg}", String(model.error))
                                  : t("status.codeIoSummary", localeId())
                                      .replace("{name}", model.name)
                                      .replace("{ins}", String(model.inputs.length))
                                      .replace("{outs}", String(model.outputs.length)),
                              );
                            }}
                          />
                          <div class="mt-1.5 flex flex-wrap gap-1 px-0.5 text-[10px] text-muted-foreground">
                            <For each={parseCodeBlock(c().code || defaultCodeBlockSource()).inputs}>
                              {(p) => <span class="rounded bg-muted/50 px-1.5 py-0.5 font-mono">in {p.name}</span>}
                            </For>
                            <For each={parseCodeBlock(c().code || defaultCodeBlockSource()).outputs}>
                              {(p) => <span class="rounded bg-primary/15 px-1.5 py-0.5 font-mono text-primary">out {p.name}</span>}
                            </For>
                          </div>
                        </div>
                      </Show>

                      <Show when={c().typeId === "C-SUBCIRCUIT" && c().refCircuitId}>
                        <div class="cs-fig-row">
                          <span class="cs-fig-label">{t("design.child", localeId())}</span>
                          <button
                            type="button"
                            class="cs-fig-link"
                            data-open-chip-guts
                            onClick={() => {
                              const stack = pushModuleParent(props.project.id, props.circuitId);
                              setModuleStack(stack);
                              props.onSelectCircuit(c().refCircuitId!);
                              setStatus(
                                t("status.openModule", localeId()).replace(
                                  "{name}",
                                  c().label || c().refCircuitId || "chip",
                                ),
                              );
                            }}
                          >
                            {t("design.open", localeId())}
                          </button>
                        </div>
                      </Show>
                    </div>

                    <div class="cs-fig-section">
                      <div class="cs-fig-section-title">{t("insp.code", localeId())}</div>
                      <button
                        type="button"
                        class="cs-fig-primary mx-3 mb-3 flex h-8 w-[calc(100%-1.5rem)] items-center justify-center rounded-lg bg-secondary text-[12px] font-medium hover:bg-accent"
                        onClick={() => setInspectorTab("code")}
                      >
                        {t("rail.viewStructuralHdl", localeId())}
                      </button>
                    </div>
                  </div>
                );
              }}
            </Show>
          </div>
        </Show>
</aside>
      </Show>

      
      {/* Mobile Code sheet — Design rail is hidden under 1100px */}
      <Show when={mobileCodeOpen()}>
        <div
          class="fixed inset-0 z-[80] flex items-end justify-center bg-black/40 p-3 min-[1101px]:hidden"
          role="dialog"
          aria-modal="true"
          aria-label={t("props.componentCode", localeId())}
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileCodeOpen(false);
          }}
        >
          <div class="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-xl border border-border bg-sidebar shadow-2xl">
            <div class="flex h-11 items-center justify-between border-b border-border px-3">
              <div class="text-[13px] font-semibold tracking-tight">{t("chrome.componentCode", localeId())}</div>
              <Button variant="ghost" size="xs" class="h-7 px-2" onClick={() => setMobileCodeOpen(false)}>
                {t("common.close", localeId())}
              </Button>
            </div>
            <div class="cs-scroll min-h-0 flex-1 space-y-2 overflow-auto p-3">
              <Show
                when={selectedOne()}
                fallback={
                  <div class="cs-insp-empty">
                    <div class="cs-insp-empty-title">{t("empty.noPart", localeId())}</div>
                    <p class="cs-insp-empty-body">{t("empty.noPartBody", localeId())}</p>
                  </div>
                }
              >
                {(c) => (
                  <>
                    <div class="text-[12px] font-medium">{componentDisplayName(c())}</div>
                    <p class="text-[10px] text-muted-foreground">
                      {t("rail.structuralPinStub", localeId())}
                    </p>
                    <div class="flex flex-wrap gap-1" role="tablist" aria-label={t("chrome.codeLang", localeId())}>
                      {(
                        [
                          ["vhdl", "VHDL"],
                          ["verilog", "Verilog"],
                          ["starlark", "Starlark"],
                        ] as const
                      ).map(([id, label]) => (
                        <button
                          type="button"
                          role="tab"
                          class="cs-tab"
                          aria-selected={codeLang() === id}
                          onClick={() => setCodeLang(id)}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                    <CodeView
                      code={selectedComponentCode()}
                      lang={codeLang()}
                      class="min-h-[10rem]"
                      title={t("status.componentCodeSource", localeId()).replace("{name}", componentDisplayName(c())).replace("{lang}", codeLang())}
                    />
                    <Button
                      size="xs"
                      class="h-8"
                      onClick={async () => {
                        await navigator.clipboard.writeText(selectedComponentCode());
                        setStatus(t("status.componentCodeCopied", localeId()));
                      }}
                    >{t("common.copy", localeId())}</Button>
                  </>
                )}
              </Show>
            </div>
          </div>
        </div>
      </Show>

      {/* Narrow-screen Code affordance when a part is selected */}
      <Show when={selectedOne()}>
        <button
          type="button"
          data-testid="mobile-code"
          class="fixed bottom-4 right-4 z-[70] rounded-full border border-border bg-sidebar px-3 py-2 text-[12px] font-medium shadow-lg min-[1101px]:hidden"
          onClick={() => {
            setInspectorTab("code");
            setMobileCodeOpen(true);
          }}
        >
          {t("chrome.mobileCode", localeId())}
        </button>
      </Show>

<Show when={vhdlOpen()}>
        <div class="fixed inset-0 z-40 grid place-items-center bg-black/55 p-4 backdrop-blur-sm" onMouseDown={(e) => e.target === e.currentTarget && setVhdlOpen(false)}>
          <div class="max-h-[min(80vh,720px)] w-[min(640px,100%)] overflow-auto rounded-xl border border-border bg-card p-4 text-card-foreground shadow-2xl" role="dialog" aria-label={t("props.vhdlExport", localeId())} data-vhdl-dialog>
            <h2 class="text-base font-semibold tracking-tight">{t("share.structuralVhdl", localeId())}</h2>
            <p class="text-muted-foreground" style={{ "font-size": "0.88rem" }}>{t("share.generatedNetlist", localeId())}</p>
            <pre class="overflow-auto whitespace-pre-wrap rounded-lg border border-border bg-background/50 p-3 font-mono text-xs text-muted-foreground" data-vhdl-output>{vhdlText()}</pre>
            <div class="mt-3 flex justify-end gap-2">
              <Button variant="ghost" onClick={async () => { await navigator.clipboard.writeText(vhdlText()); setStatus(t("status.copied", localeId())); }}>{t("common.copy", localeId())}</Button>
              <Button onClick={() => setVhdlOpen(false)}>{t("common.close", localeId())}</Button>
            </div>
          </div>
        </div>
      </Show>

      <Show when={importOpen()}>
        <div class="fixed inset-0 z-40 grid place-items-center bg-black/55 p-4 backdrop-blur-sm" onMouseDown={(e) => e.target === e.currentTarget && setImportOpen(false)}>
          <div class="max-h-[min(80vh,720px)] w-[min(640px,100%)] overflow-auto rounded-xl border border-border bg-card p-4 text-card-foreground shadow-2xl" role="dialog" aria-label={t("props.logisimImport", localeId())}>
            <h2 class="text-base font-semibold tracking-tight">{t("share.importLogisim", localeId())}</h2>
            <p class="text-muted-foreground" style={{ "font-size": "0.88rem" }}>
              {t("share.logisimSecure", localeId())}
            </p>
            <button
              type="button"
              class="cs-btn cs-btn--xs mt-2 w-full"
              data-import-modal-support-faq
              onClick={() => {
                setSettingsSupportOpen(true);
                setSettingsOpen(true);
                setStatus(t("status.openSupportFaq", localeId()));
                queueMicrotask(() => {
                  try {
                    document
                      .querySelector<HTMLElement>("[data-settings-support]")
                      ?.scrollIntoView({ block: "nearest" });
                    document
                      .querySelector<HTMLElement>('[data-support-faq="logisim"]')
                      ?.scrollIntoView({ block: "nearest" });
                  } catch {
                    /* */
                  }
                });
              }}
            >
              {t("share.importSupport", localeId())}
            </button>
            <input type="file" accept=".circ,.xml,text/xml" onChange={(e) => { const f = e.currentTarget.files?.[0]; if (f) onImportFile(f); }} />
            <Show when={importReport()}>
              {(r) => (
                <div style={{ "margin-top": "0.85rem" }}>
                  <div class="inline-flex items-center gap-1 rounded-full border border-border bg-muted/40 px-2 py-0.5 font-mono text-[11px] text-muted-foreground tabular-nums" style={{ "margin-bottom": "0.5rem" }}>
                    {r().ok ? t("share.importOk", localeId()) : t("share.importBlocked", localeId())} · {r().profile} · {r().items.length} items
                  </div>
                  <ul class="flex flex-col gap-1">
                    <For each={r().items.slice(0, 40)}>
                      {(item) => (
                        <li>
                          <div class="grid w-full grid-cols-[28px_1fr] items-center gap-2 rounded-lg border border-border bg-background/30 px-2 py-1.5 text-left transition-colors hover:bg-muted/50 aria-pressed:border-primary/40 aria-pressed:bg-primary/10" style={{ cursor: "default", "grid-template-columns": "1fr" }}>
                            <span>
                              <span class="block text-[13px] font-medium tracking-tight">{item.kind}: {item.name}</span>
                              <span class="font-mono text-[10px] text-muted-foreground">{item.classification}</span>
                            </span>
                          </div>
                        </li>
                      )}
                    </For>
                  </ul>
                </div>
              )}
            </Show>
            <div class="mt-3 flex justify-end gap-2">
              <Button onClick={() => setImportOpen(false)}>{t("common.close", localeId())}</Button>
            </div>
          </div>
        </div>
      </Show>

      <Show when={agentOpen() && missionAssist().aiEnabled}>
        <div class="fixed inset-0 z-40 grid place-items-center bg-black/55 p-4 backdrop-blur-sm" onMouseDown={(e) => e.target === e.currentTarget && setAgentOpen(false)}>
          <div class="max-h-[min(80vh,720px)] w-[min(640px,100%)] overflow-auto rounded-xl border border-border bg-card p-4 text-card-foreground shadow-2xl" role="dialog" aria-label={t("props.aiProposal", localeId())}>
            <h2 class="text-base font-semibold tracking-tight">{t("share.aiAssist", localeId())}</h2>
            <p class="text-muted-foreground" style={{ "font-size": "0.88rem" }}>
              {t("share.aiTypedTools", localeId())}
            </p>
            
            <button
              type="button"
              class="cs-btn cs-btn--xs mt-2 w-full"
              data-agent-panel-support-faq
              onClick={() => {
                setSettingsSupportOpen(true);
                setSettingsOpen(true);
                setStatus(t("status.openSupportFaq", localeId()));
                queueMicrotask(() => {
                  try {
                    document
                      .querySelector<HTMLElement>("[data-settings-support]")
                      ?.scrollIntoView({ block: "nearest" });
                    document
                      .querySelector<HTMLElement>('[data-support-faq="ai"]')
                      ?.scrollIntoView({ block: "nearest" });
                  } catch {
                    /* */
                  }
                });
              }}
            >
              {t("share.aiSupport", localeId())}
            </button>
<div class="mt-3 flex flex-wrap gap-2">
              <Show when={missionAssist().aiEnabled}><Button variant="soft" onClick={() => runAgentBuilder()} data-share-draft-ai>{t("share.draftAnd", localeId())}</Button></Show>
              <Show when={proposalStatus() === "draft"}>
                <Button onClick={() => acceptProposal(false)}>{t("share.acceptAll", localeId())}</Button>
                <Button variant="soft" onClick={() => acceptProposal(true)}>{t("share.acceptSelected", localeId())}</Button>
                <Button variant="ghost" onClick={() => rejectProposal()}>{t("agent.reject", localeId())}</Button>
              </Show>
            </div>
            <Show when={proposalDiff()}>
              {(d) => (
                <div class="mt-3 rounded-lg border border-violet-500/30 bg-violet-500/5 px-2.5 py-2 text-[12px]">
                  <div class="text-[11px] font-medium uppercase tracking-wide text-violet-200/90">{t("share.semanticDiff", localeId())}</div>
                  <div class="mt-0.5 font-medium tracking-tight">{d().summary}</div>
                  <Show when={d().added.length}>
                    <ul class="mt-1 flex flex-col gap-0.5 text-[11px] text-muted-foreground">
                      <For each={d().added}>
                        {(c) => (
                          <li>
                            + {componentCopy(c.typeId, localeId(), { name: c.typeId.replace(/^C-/, "") }).name || c.typeId.replace(/^C-/, "")}
                            {c.label ? ` “${c.label}”` : ""} @ {c.x},{c.y}
                          </li>
                        )}
                      </For>
                    </ul>
                  </Show>
                </div>
              )}
            </Show>
            <Show when={(proposalDraft()?.components.length ?? 0) > 0}>
              <div class="mt-3 rounded-lg border border-sky-500/30 bg-sky-500/5 p-2">
                <div class="mb-1 text-[11px] font-medium uppercase tracking-wide text-sky-200/90">{t("share.ghostParts", localeId())}</div>
                <ul class="flex flex-col gap-0.5">
                  <For each={proposalDraft()?.components ?? []}>
                    {(p) => (
                      <li class="font-mono text-[11px] text-muted-foreground">
                        {componentCopy(p.typeId, localeId(), { name: p.typeId.replace(/^C-/, "") }).name || p.typeId.replace(/^C-/, "")} @ {p.x},{p.y}
                        {p.label ? ` “${p.label}”` : ""}
                      </li>
                    )}
                  </For>
                </ul>
                <Show when={(proposalDraft()?.wires.length ?? 0) > 0}>
                  <div class="mt-1 text-[10px] text-sky-200/70">
                    {t("agent.proposedWires", localeId()).replace("{n}", String(proposalDraft()!.wires.length))}
                  </div>
                </Show>
              </div>
            </Show>
            <ul class="flex flex-col gap-1" style={{ "margin-top": "0.75rem" }}>
              <For each={agentLog()} fallback={<li class="text-muted-foreground">{t("share.noRunsYet", localeId())}</li>}>
                {(line) => (
                  <li>
                    <div class="grid w-full grid-cols-[28px_1fr] items-center gap-2 rounded-lg border border-border bg-background/30 px-2 py-1.5 text-left transition-colors hover:bg-muted/50 aria-pressed:border-primary/40 aria-pressed:bg-primary/10" style={{ cursor: "default", "grid-template-columns": "1fr" }}>
                      <span class="block text-[13px] font-medium tracking-tight" style={{ "font-family": "var(--cs-mono)", "font-size": "0.78rem" }}>{line}</span>
                    </div>
                  </li>
                )}
              </For>
            </ul>
            <div class="mt-3 flex justify-end gap-2">
              <Button variant="ghost" onClick={() => { rejectProposal(); setAgentOpen(false); }}>{t("common.close", localeId())}</Button>
            </div>
          </div>
        </div>
      </Show>
    </div>
    </ErrorBoundary>
  );
}
