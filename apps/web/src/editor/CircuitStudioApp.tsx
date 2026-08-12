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
import {
  LucideEllipsis,
  LucideHouse,
  LucidePause,
  LucidePlus,
  LucideRedo2,
  LucideShare2,
  LucideUndo2,
  LucideVolume2,
  LucideVolumeX,
} from "lucide-solid";
import { MissionRailHost } from "./MissionRailHost";
import { AssetPalettePanel } from "./AssetPalettePanel";
import { VersionHistoryPanel, type StudioCircuitDiff } from "./VersionHistoryPanel";
import { LayersPanel } from "./LayersPanel";
import { WhyPanel } from "./WhyPanel";
import { ComponentCodePanel } from "./ComponentCodePanel";
import { InspectorPropertiesPanel } from "./InspectorPropertiesPanel";
import { ArchitecturePanel, ResearchPanel } from "./ProductLabsPanels";
import { MobileCodeLauncher, MobileCodeSheet } from "./MobileCodeSheet";
import { FirstSessionGuidance, FreePlayRail } from "./MissionPreludePanels";
import { MissionGlossary, PathHandoff } from "./CurriculumContextPanels";
import { CanvasToolDock } from "./CanvasToolDock";
import { CanvasMissionOverlay } from "./CanvasMissionOverlay";
import { MoreCommandMenu, SelectionContextMenu, SelectionToolbar } from "./EditorCommandMenus";
import { CanvasMetricsHud } from "./CanvasMetricsHud";
import { StudioPauseOverlay } from "./StudioPauseOverlay";
import { WorkspaceGuidance } from "./WorkspaceGuidance";
import { StageCompletionToast } from "./StageCompletionToast";
import { runPostBossCoachAction } from "./features/PostBossCoachController";
import { CurriculumSpine } from "./CurriculumSpine";
import { MissionReadinessCard, type SupportTopic } from "./MissionReadinessCard";
import { CollapseFailureToast } from "./CollapseFailureToast";
import { LivingDevicePanel } from "./LivingDevicePanel";
import { MissionClearedToast } from "./MissionClearedToast";
import { BuildRescueToast } from "./BuildRescueToast";
import { StuckHelpToast } from "./StuckHelpToast";
import { resolveKeyboardIntent, type KeyboardTarget } from "./keyboard/intents";
import { BoardEmptyState } from "./BoardEmptyState";
import { SequentialCoachPanel } from "./SequentialCoachPanel";
import { BoardProgressToasts } from "./BoardProgressToasts";
import { BoardCoachOverlays } from "./BoardCoachOverlays";
import { BoardDecisionOverlays } from "./BoardDecisionOverlays";
import { WireNameDialog } from "../components/WireNameDialog";
import { PostBossCoachCard, postBossCoachStage, shouldShowPostBossCoach } from "./PostBossCoachCard";
import { InspectorTabBar } from "./InspectorTabBar";
import { CanvasCollaborationOverlay } from "./CanvasCollaborationOverlay";
import { fromProjectCircuit, toProjectCircuit } from "./workspace/projectSnapshot";
import { componentIdsInRect, selectionBoundsOf, wireIdsInRect } from "./selection/geometry";
import { applyMarqueeSelection, cycleSelectionId } from "./selection/model";
import { alignmentGuides, snapMoveToAlignment } from "./selection/alignment";
import { connectedWireIds, growConnectedSelection, wireIdAtPoint } from "./selection/connectivity";
import { createSelectionClipboard, pasteBaseForLocation, pasteSelectionCommands, type SelectionClipboard } from "./selection/clipboard";
import { componentIdsAtPoint, nearestPinAtPoint, screenPixelsToWorldDistance } from "./selection/hitTesting";
import { alignSelectionCommands, distributeSelectionCommands, mirrorSelectionCommands, rotateSelectionCommands } from "./selection/transforms";
import { createCameraEffects } from "./workspace/effects";
import {
  CONNECT_PINS_EVENT,
  EDIT_PROPERTIES_EVENT,
  ENTER_MODULE_EVENT,
  EXIT_MODULE_EVENT,
  INSERT_COMPONENT_EVENT,
  MAKE_CHIP_EVENT,
  OPEN_LAYERS_EVENT,
  PLACE_COMPONENT_EVENT,
  resolveSemanticConnection,
  STEP_CLOCK_EVENT,
  TOGGLE_SELECTED_INPUT_EVENT,
  viewportPlacementPoint,
  type SemanticConnectRequest,
  type SemanticPlaceRequest,
} from "./workspace/semanticCommands";
import {
  beginMarqueeGesture,
  beginMoveGesture,
  beginPanGesture,
  beginWireSegmentGesture,
  cameraForPanGesture,
  updateMarqueeGesture,
  type PointerGesture,
} from "./gestures/state";
import { rerouteOrthogonalSegment, validateConnection, wireSegmentHandles, type ConnectionVerdict } from "./wiring/connection";
import {
  dispatchEditorCommand,
  dispatchUndoableEditorCommand,
  type AddWireCommand,
  type AtomicEditorCommand,
  type EditorCommand,
  type EditorCommandPorts,
  type PlaceComponentCommand,
} from "./document/commands";
import { createCollabCommandPorts } from "./document/collabCommandPorts";
import {
  componentGeometry as resolveComponentGeometry,
  componentSize as resolveComponentSize,
  componentWorldPins,
  nextPortLabel,
} from "./document/componentGeometry";
import { calculateBoardBudget } from "./workspace/boardBudget";
import {
  appendWaveSample,
  buildSignalPresentation,
  evaluateAssertions,
  summarizePackedSimulation,
  summarizeSimulation,
  timedWireFlow,
  updateBreakpoints,
  waveSamplesToVcd,
  type SimStats,
  type WaveSample,
} from "./simulation/session";
import { applyStarterSeed as applyStarterSeedImpl, resetStarterSeedGuard } from "./starterSeeds";
import { A } from "@solidjs/router";
import {
  addLayer,
  addWire,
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
import { EditorDocumentSession } from "./document/session";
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
  viewportWorldBounds,
  worldToScreen,
  zoomAt} from "@signal-foundry/renderer";
import {
  createComponentId,
  createPackedLogicValue,
  createWireId,
  type CircuitId,
  type ComponentId,
  type PackedLogicValue,
  type Point,
  type WireId,
} from "@signal-foundry/core";
// Point may be re-exported via renderer types
import {
  netlistFromCircuit,
  defaultCodeBlockSource,
  layoutCodeBlock,
  parseCodeBlock,
  type Logic,
  type Netlist,
  type NodeExplanation} from "@signal-foundry/simulator-js";
import { tryLoadWasm as loadWasmBackend } from "@signal-foundry/simulator-wasm";
import {
  PackedSimulationSessionManager,
  SimulationSessionManager,
  type SimulationDiagnostic,
  type SimulationSession,
} from "./simulation/SimulationSession";
import { buildPackedStudioNetlist, type PackedStudioIssueCode } from "./simulation/packedStudioNetlist";
import { analyzeErc, type ErcComponent, type ErcWire } from "./diagnostics/erc";
import { createErcWorkerClient, type ErcWorkerClient } from "./diagnostics/ercWorkerClient";
import { parsePackedInputValue } from "./simulation/packedInputValue";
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
import type { StudioCollaborationState } from "./CollaborationPanel";
import {
  createStudioCollaborationController,
  type StudioCollaborationController,
} from "./collaboration/studioCollaborationController";
import { MissionPanel } from "./MissionPanel";
import { DebugPanel } from "./DebugPanel";
import { TransferDialogs } from "./TransferDialogs";
import { AgentProposalDialog } from "./AgentProposalDialog";
import { StudioSettingsPanel } from "./StudioSettingsPanel";
import { ThemeToggle } from "../components/ThemeToggle";
import { track } from "../lib/analytics";
import { buildBlueprintPlacement, type Blueprint, listBlueprints, saveBlueprint, createBlueprintFromSelection, deleteBlueprint } from "../lib/blueprints";
import { foldSelectionToModule } from "../lib/foldModule";
import { promoteFoldPorts, childHasIoPorts } from "../lib/promoteFoldPorts";
import { scopeToContractFrame, makeContractFramePlaceOpts, placeFrameOrigin, CONTRACT_TYPE, DEFAULT_FRAME_SIZE } from "../lib/contractFrame";
import { loadModuleStack, pushModuleParent, navigateModuleStack, clearModuleStack } from "../lib/modulePath";
import { getDesktopBridge } from "../lib/desktop";
import { themeResolved } from "../lib/theme";
import { assistForScaffold, assistForPathDifficulty } from "../lib/scaffoldAssist";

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
type ProbeRow = { node: string; name: string; val: string };
type EditorTool = string;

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

function packedInputValueFor(component: Pick<YComponent, "typeId" | "inputValue">): PackedLogicValue {
  const width = Number(/^C-BUS(1|4|8)-/.exec(component.typeId)?.[1] ?? 1);
  const parsed = parsePackedInputValue(component.inputValue ?? "0", width);
  return parsed.ok ? parsed.value : createPackedLogicValue(Array(width).fill("0"));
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
import { componentSimulationCapability } from "@signal-foundry/components";
import { applyLocalBackup, downloadLocalBackup, parseBackupJson } from "../lib/localBackup";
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
  packedDesignToSystemVerilog,
  packedDesignToVhdl,
  type ComponentCodeLang,
  type ComponentHdlInput,
  type PackedHdlDesign,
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
import { WorkspaceStateBar, type WorkspaceHydrationState } from "./WorkspaceStateBar";
import { needsLargeDocumentAdvisory } from "./workspace/workspaceHealth";
import { resolveWorkspaceLaunch } from "./workspace/workspaceLaunch";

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
  const [armedFoundryMod, setArmedFoundryMod] = createSignal<{ id: string; ref: string; name: string } | null>(null);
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
  let renderer: CanvasRenderer | undefined;
  let hoverRaf = 0;
  let binding: CircuitBinding | undefined;
  let documentSession: EditorDocumentSession | undefined;
  let awareness: LocalAwareness | undefined;
  let undo: UndoStack | undefined;
  let collaborationController: StudioCollaborationController | undefined;
  let clockTimer: ReturnType<typeof setInterval> | undefined;
  let placeGestureReadyTimer: ReturnType<typeof setTimeout> | undefined;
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

  const scheduleDocumentRefresh = () => {
    if (documentRefreshRaf) return;
    documentRefreshRaf = requestAnimationFrame(() => {
      documentRefreshRaf = 0;
      refresh();
    });
  };

  function resetUndoForActiveBinding() {
    undo?.destroy();
    undo = binding ? createUndoStack(binding) : undefined;
    refreshUndoFlags();
  }

  function replaceActiveCollaborationDocument(nextDocument: import("yjs").Doc) {
    documentSession?.replaceDocument(nextDocument);
  }

  const localCollaborationRoom = `circuit:${props.circuitId}`;
  const collaborationStorageKey = `cs.collaboration.${props.project.id}.${props.circuitId}`;
  const collaborationCredentialKey = `${collaborationStorageKey}.identity`;

  function updatePeerPresence() {
    if (!awareness) return;
    setPeers(listRemoteCursors(awareness).map((peer) => ({
      ...peer,
      tool: null,
      selection: [],
    })));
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
  function dispatchDocumentCommand(command: Exclude<EditorCommand, PlaceComponentCommand | AddWireCommand>): void;
  function dispatchDocumentCommand(command: EditorCommand): ComponentId | WireId | import("@signal-foundry/core").JunctionId | null | void {
    if (hydrationState() === "loading"
      || !collaborationController?.canMutate()) return null;
    const ports = editorCommandPorts();
    if (!ports) return null;
    return dispatchUndoableEditorCommand(command, ports, undo?.undoManager ?? { stopCapturing() {} });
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
      document.querySelector<HTMLElement>("[data-settings-support]")?.scrollIntoView({ block: "nearest" });
      document.querySelector<HTMLElement>(`[data-support-faq="${topic}"]`)?.scrollIntoView({ block: "nearest" });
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
  const [componentCount, setComponentCount] = createSignal(0);
  const [wires, setWires] = createSignal<YWire[]>([]);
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
  let wireOrigin: { x: number; y: number; compId: string; pinId: string; dir: "in" | "out" | "inout"; width: number } | null = null;
  let lastPlaceGestureAt = 0;
  let placeLockUntilUp = false;
  const [wirePreviewPts, setWirePreviewPts] = createSignal<Point[] | null>(null);
  const [wireConnectionPreview, setWireConnectionPreview] = createSignal<ConnectionVerdict | null>(null);
  const [wireHintPosition, setWireHintPosition] = createSignal<Point | null>(null);
  const [wireNameEditor, setWireNameEditor] = createSignal<{ wireId: string; initialName: string; returnFocus: HTMLElement | null } | null>(null);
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
  const [ercIssues, setErcIssues] = createSignal<ReturnType<typeof analyzeErc>>([]);
  let ercWorkerClient: ErcWorkerClient | null = null;
  let ercAnalysisToken = 0;
  onCleanup(() => {
    ercWorkerClient?.dispose();
    ercWorkerClient = null;
  });
  const [peers, setPeers] = createSignal<
    { clientID: number; name: string; color: string; x: number; y: number; tool: string | null; selection: string[] }[]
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
  const [selectionClipboard, setSelectionClipboard] = createSignal<SelectionClipboard | null>(null);
  const [agentLog, setAgentLog] = createSignal<string[]>([]);
  const [rail, setRail] = createSignal<"design" | "sim" | "ai" | "compat">("design");
  const [seededEmpty, setSeededEmpty] = createSignal(false);
  const [zoomLabel, setZoomLabel] = createSignal("100%");
  const [cameraRevision, setCameraRevision] = createSignal(0);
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
  const readGroups = groups;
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
          setStatus(t("status.mission", localeId()).replace("{title}", missionCopy(m.id, localeId(), m).title || m.title));
        } else if (launch.freePlay || launch.blank) {
          setActiveMission(null);
          setStatus(launch.blank ? t("status.blankCanvas", localeId()) : t("status.freePlay", localeId()));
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
    const wires = binding ? listWires(binding) : [];
    return calculateBoardBudget(comps, wires, (typeId) => {
      const id = String(typeId);
      if (["C-INPUT", "C-OUTPUT", "C-CLOCK"].includes(id)) return false;
      try { if (isInstrumentType(id)) return false; } catch { /* */ }
      if (["C-LED","C-PROBE","C-HEXDIG","C-SEVEN_SEG","C-BITBAR","C-SCOPE","C-ASSERT","C-LABEL"].includes(id)) return false;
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
  const simulationSessions = new SimulationSessionManager();
  const packedSimulationSessions = new PackedSimulationSessionManager();
  let lastEngine: SimulationSession | null = null;
  let simulationRunToken = 0;
  let waveSessionKey = "";

  function prepareWaveSession(key: string) {
    if (key === waveSessionKey) return;
    waveSessionKey = key;
    waveT = 0;
    prevBreakValues = {};
    setBreakArmed(false);
    setWaveHistory([]);
  }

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
    resetUndoForActiveBinding();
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
      .map((c) => `${c.id}:${c.typeId}:${c.x},${c.y}:${c.label}:${c.inputValue ?? ""}`)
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
    const order = ["io", "debug", "gates", "arith", "hdl", "sequential", "wiring", "memory", "plexers", "other"] as const;
    const labels: Record<string, string> = {
      io: t("palette.io", localeId()),
      debug: t("palette.debug", localeId()),
      gates: t("palette.gates", localeId()),
      arith: t("palette.arith", localeId()),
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
        "C-BUS1-INPUT",
        "C-BUS1-OUTPUT",
        "C-BUS4-INPUT",
        "C-BUS4-OUTPUT",
        "C-BUS8-INPUT",
        "C-BUS8-OUTPUT",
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
        "C-BUS4-NOT",
        "C-BUS4-AND",
        "C-BUS8-NOT",
        "C-BUS8-AND",
      ],
      sequential: ["C-REGISTER", "C-BUS8-REGISTER", "C-BUS8-COUNTER", "C-DFF", "C-TFF", "C-JKFF", "C-LATCH", "C-SR", "C-CLOCK"],
      wiring: ["C-VIA", "C-INPUT", "C-OUTPUT", "C-BUS8-SPLIT4", "C-BUS8-CONCAT4", "C-PROBE", "C-LABEL", "C-TRI", "C-PULL"],
      memory: ["C-ROM4", "C-RAM8", "C-BUS8-RAM16"],
      plexers: ["C-MUX2", "C-BUS8-MUX", "C-DEMUX12", "C-DECODER24"],
      arith: ["C-HALFADD", "C-ADDER", "C-BUS8-ADD", "C-BUS8-SUB", "C-BUS8-EQ", "C-BUS8-LT"],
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

  
  function componentSize(component: YComponent) {
    return resolveComponentSize(component);
  }

  function observedComponentValues() {
    const nodes = nodeByCompPin();
    const values = simValues();
    const packedValues = packedSimValues();
    return components().map((component) => {
      const geometry = geometryForComponent(component);
      const pin = geometry.pins.find((candidate) => candidate.direction === "out")
        ?? geometry.pins.find((candidate) => candidate.direction === "in");
      const node = pin ? nodes[`${component.id}.${pin.id}`] : undefined;
      const value = /^C-BUS(1|4|8)-INPUT$/.test(component.typeId)
        ? packedInputValueFor(component).bits.join("")
        : component.typeId === "C-INPUT"
        ? inputDrives()[component.id] ?? "0"
        : node && packedValues[node]
          ? packedValues[node]!.bits.join("")
          : node ? values[node] ?? "X" : "X";
      return { id: component.id, typeId: component.typeId, label: component.label ?? "", value };
    });
  }

  function updateCtxToolbar(bounds: { x: number; y: number; w: number; h: number } | null) {
    if (!renderer || !bounds) {
      setCtxPos(null);
      return;
    }
    const topCenter = worldToScreen(renderer.getCamera(), { x: bounds.x + bounds.w / 2, y: bounds.y });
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
  ): { compId: string; pinId: string; x: number; y: number; dir: "in" | "out" | "inout"; width: number } | null {
    const maximumDistance = screenPixelsToWorldDistance(maxDistPx, renderer?.getCamera().zoom ?? 1);
    const owners = components()
      .filter((component) => component.typeId === "C-VIA" || (component.layerId ?? "L0") === activeLayerId())
      .map((component) => ({ id: component.id, pins: pinWorld(component) }));
    const direct = nearestPinAtPoint(world, owners, maximumDistance, prefer);
    if (direct) {
      return { ...direct, width: direct.width ?? 1 };
    }
    const hit = hitTest(world);
    const fallback = hit ? nearestPinAtPoint(world, owners.filter((owner) => owner.id === hit), Infinity, prefer) : null;
    if (!fallback) return null;
    return { ...fallback, width: fallback.width ?? 1 };
  }

  function connectionVerdictCopy(verdict: ConnectionVerdict): string {
    if (verdict.valid) return t("wire.connectionValid", localeId()).replace("{width}", String(verdict.width));
    if (verdict.code === "same-pin") return t("wire.samePin", localeId());
    if (verdict.code === "no-driver") return t("wire.noDriver", localeId());
    if (verdict.code === "multiple-drivers") return t("wire.multipleDrivers", localeId());
    return t("wire.widthMismatch", localeId())
      .replace("{sourceWidth}", String(verdict.params?.sourceWidth ?? verdict.width))
      .replace("{targetWidth}", String(verdict.params?.targetWidth ?? verdict.width));
  }

  function finishWireTo(snap: { compId: string; pinId: string; x: number; y: number; dir: "in" | "out" | "inout"; width: number }) {
    if (!binding || !wireOrigin) {
      return false;
    }
    const a = { x: wireOrigin.x, y: wireOrigin.y };
    const pt = { x: snap.x, y: snap.y };
    if (Math.hypot(a.x - pt.x, a.y - pt.y) < 1) {
      setStatus(t("status.pickDifferentPort", localeId()));
      return false;
    }
    const verdict = validateConnection(
      { componentId: wireOrigin.compId, pinId: wireOrigin.pinId, direction: wireOrigin.dir, width: wireOrigin.width },
      { componentId: snap.compId, pinId: snap.pinId, direction: snap.dir, width: snap.width },
    );
    setWireConnectionPreview(verdict);
    if (!verdict.valid) {
      setStatus(connectionVerdictCopy(verdict));
      return false;
    }
    const pts = orthogonalize(a, pt);
    const endpointOptions = {
      layerId: activeLayerId(),
      start: {
        componentId: verdict.driver.componentId as ComponentId,
        pinId: verdict.driver.pinId,
        role: verdict.driver.direction === "inout" ? "inout" as const : "source" as const,
      },
      end: {
        componentId: verdict.receiver.componentId as ComponentId,
        pinId: verdict.receiver.pinId,
        role: verdict.receiver.direction === "inout" ? "inout" as const : "target" as const,
      },
      ...(verdict.width > 1 ? { bitWidth: verdict.width } : {}),
    };
    dispatchDocumentCommand({
      type: "wire.add",
      points: pts,
      options: endpointOptions,
    });
    // success flash along new wire
    setWireFlash(pts);
    if (wireFlashTimer) window.clearTimeout(wireFlashTimer);
    wireFlashTimer = window.setTimeout(() => setWireFlash(null), 380);
    wireOrigin = null;
    wireGesture = 0;
    setWireActive(false);
    setWireDraft(null);
    setWirePreviewPts(null);
    setWireConnectionPreview(null);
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

  function createWireFromKeyboard() {
    const selected = components().filter((component) => selectedIds().includes(component.id));
    if (!selected.length) {
      setStatus(t("wire.keyboardSelectEndpoints", localeId()));
      return;
    }
    const pins = selected.flatMap((component) => pinWorld(component).map((pin) => ({
      ...pin,
      compId: component.id,
      pinId: pin.id,
      width: pin.width,
    })));
    const connected = (pin: { x: number; y: number }) => (binding ? listWires(binding) : []).some((wire) => {
      if (wire.points.length < 4) return false;
      const endpoints = [
        { x: wire.points[0]!, y: wire.points[1]! },
        { x: wire.points[wire.points.length - 2]!, y: wire.points[wire.points.length - 1]! },
      ];
      return endpoints.some((endpoint) => Math.hypot(endpoint.x - pin.x, endpoint.y - pin.y) <= 1);
    });
    if (!wireOrigin) {
      const source = pins.find((pin) => pin.dir === "out" || pin.dir === "inout");
      if (!source) {
        setStatus(t("wire.keyboardNoOutput", localeId()));
        return;
      }
      wireOrigin = source;
      setWireActive(true);
      setWireDraft([{ x: source.x, y: source.y }]);
      const receivers = pins.filter((pin) => pin.compId !== source.compId && (pin.dir === "in" || pin.dir === "inout"));
      const target = receivers.find((pin) => !connected(pin));
      if (target) finishWireTo(target);
      else if (receivers.length) {
        wireOrigin = null;
        setWireActive(false);
        setWireDraft(null);
        setStatus(t("wire.keyboardNoFreeInput", localeId()));
      } else setStatus(t("wire.keyboardSelectTarget", localeId()));
      refresh();
      return;
    }
    const receivers = pins.filter((pin) => pin.compId !== wireOrigin!.compId && (pin.dir === "in" || pin.dir === "inout"));
    const target = receivers.find((pin) => !connected(pin));
    if (target) finishWireTo(target);
    else setStatus(t(receivers.length ? "wire.keyboardNoFreeInput" : "wire.keyboardTargetInput", localeId()));
    refresh();
  }


  function hitComponents() {
    return components().map((component) => {
      const size = componentSize(component);
      return { id: String(component.id), x: component.x, y: component.y, width: size.w, height: size.h };
    });
  }

  function hitTest(world: Point): string | null {
    const padding = screenPixelsToWorldDistance(6, renderer?.getCamera().zoom ?? 1);
    return componentIdsAtPoint(world, hitComponents(), padding)[0] ?? null;
  }

  function hitTestAll(world: Point): string[] {
    const padding = screenPixelsToWorldDistance(6, renderer?.getCamera().zoom ?? 1);
    return componentIdsAtPoint(world, hitComponents(), padding);
  }


  function selectionPinOwners() {
    return components().map((component) => ({
      id: String(component.id),
      pins: pinWorld(component).map(({ x, y }) => ({ x, y })),
    }));
  }

  function growSelection() {
    if (!selectedIds().length && !selectedWireIds().length) {
      setStatus(t("status.selectPartsFirst", localeId()));
      return;
    }
    const selection = growConnectedSelection(
      selectedIds(),
      selectedWireIds(),
      selectionPinOwners(),
      binding ? listWires(binding) : [],
    );
    setSelectedIds(selection.componentIds);
    setSelectedWireIds(selection.wireIds);
    setStatus(t("status.grewTo", localeId()).replace("{parts}", String(selection.componentIds.length)).replace("{wires}", String(selection.wireIds.length)));
    refresh();
  }

  function selectConnectedWires() {
    if (!selectedIds().length) {
      setStatus(t("status.selectPartFirst", localeId()));
      return;
    }
    const ids = connectedWireIds(selectedIds(), selectionPinOwners(), binding ? listWires(binding) : []);
    setSelectedWireIds(ids);
    setStatus(ids.length ? t("status.selectedConnectedWires", localeId()).replace("{n}", String(ids.length)) : t("status.nothingSelect", localeId()));
    refresh();
  }

  function hitTestWire(world: Point, thresholdPx = 7): string | null {
    const threshold = screenPixelsToWorldDistance(thresholdPx, renderer?.getCamera().zoom ?? 1);
    return wireIdAtPoint(world, binding ? listWires(binding) : [], threshold);
  }

  function cycleSelectionAtCursor(reverse = false) {
    const world = cursorWorld();
    const hits = world ? hitTestAll(world) : [];
    const candidates = hits.length > 0 ? hits : components().map(({ id }) => String(id));
    if (candidates.length < 2) {
      if (candidates.length === 1) {
        setSelectedIds([candidates[0]!]);
        setStatus(t("status.oneUnderCursor", localeId()));
      } else setStatus(t("status.noStacked", localeId()));
      return;
    }
    const id = cycleSelectionId(candidates, selectedIds()[0], reverse)!;
    const idx = candidates.indexOf(id);
    setSelectedIds([id]);
    setSelectedGroupId(null);
    setStatus(t("status.cycle", localeId()).replace("{a}", String(idx + 1)).replace("{b}", String(candidates.length)));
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
    const refreshStarted = performance.now();
    const documentChanged = lastRefreshedDocumentRevision !== documentRevisionValue;
    if (documentChanged) syncLayersFromDoc();
    const cachedWires = readWires();
    const cachedGroups = readGroups();
    const comps = documentChanged ? listComponents(binding) : components();
    const wires = documentChanged ? listWires(binding) : cachedWires;
    const gs = documentChanged ? listGroups(binding) : cachedGroups;
    const documentReadFinished = performance.now();
    if (documentChanged) {
      lastRefreshedDocumentRevision = documentRevisionValue;
      setComponents(comps);
      setComponentCount(comps.length);
      setWires(wires);
      setWireCount(wires.length);
      setGroups(gs);
      scheduleAutoCheckpoint();
      setThreads(listThreads(binding));
    }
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
    const packedValues = packedSimValues();
    const values: Record<string, string> = blueprintMode() || activeMission()?.scaffold === "blueprint"
      ? {}
      : Object.keys(packedValues).length
        ? Object.fromEntries(Object.entries(packedValues).map(([node, value]) => [node, value.bits.join("")]))
        : simValues();
    const pinMap = nodeByCompPin();
    const selected = new Set(selectedIds());
    const d = drag();
    const renderBounds = comps.length >= 1_000 && canvasEl
      ? viewportWorldBounds(renderer.getCamera(), canvasEl.clientWidth || 1_440, canvasEl.clientHeight || 900, 96)
      : null;
    const intersectsRenderBounds = (x: number, y: number, width: number, height: number) => !renderBounds
      || (x <= renderBounds.x + renderBounds.width
        && x + width >= renderBounds.x
        && y <= renderBounds.y + renderBounds.height
        && y + height >= renderBounds.y);
    const sceneComponents = renderBounds ? comps.filter((component) => {
      const size = componentSize(component);
      return intersectsRenderBounds(component.x, component.y, size.w, size.h);
    }) : comps;
    const sceneWires = renderBounds ? wires.filter((wire) => {
      if (wire.points.length < 2) return false;
      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;
      for (let index = 0; index + 1 < wire.points.length; index += 2) {
        minX = Math.min(minX, wire.points[index]!);
        minY = Math.min(minY, wire.points[index + 1]!);
        maxX = Math.max(maxX, wire.points[index]!);
        maxY = Math.max(maxY, wire.points[index + 1]!);
      }
      return intersectsRenderBounds(minX, minY, maxX - minX, maxY - minY);
    }) : wires;
    const sceneGroups = renderBounds ? gs.filter((group) =>
      intersectsRenderBounds(group.x, group.y, group.w, group.h)) : gs;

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
    const sceneBuildStarted = performance.now();
    const scene: Scene = {
      gridSize: showGrid() ? GRID : 0,
      animateFlow: flowAnim() && simRunning() && (vizLens() === "logic_propagation" || vizLens() === "teaching_electrons" || vizLens() === "power" || (vizLens() as string) === "electron_flow"),
      showLabels: showLabels(),
      showPinNames: showPinNames(),
      showValues: showValues(),
      highlightPorts: tool() === "wire",
      ...(failHighlightIds ? { failHighlightIds } : {}),
      components: [
        ...sceneComponents.filter((c) => {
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
            ...(p.width === 1 && node && values[node] ? { value: values[node] } : {}),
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
        if (c.typeId.endsWith("-INPUT") && c.typeId.startsWith("C-BUS") && value == null) {
          value = packedInputValueFor(c).bits.join("");
        } else if ((c.typeId === "C-INPUT" || c.typeId === "C-CLOCK") && (value == null || value === "X")) {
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
      groups: sceneGroups.map((g) => ({
        id: g.id,
        name: g.name,
        x: g.x,
        y: g.y,
        w: g.w,
        h: g.h,
        selected: selectedGroupId() === g.id})),
      wires: sceneWires.filter((w) => {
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
        points: cached && cached.length >= 2 ? cached : orthogonalize(draft[0]!, end),
        ...(wireConnectionPreview() ? {
          valid: wireConnectionPreview()!.valid,
          reason: connectionVerdictCopy(wireConnectionPreview()!),
        } : {}),
      };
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
    const selectedWire = wires.find((wire) => selectedWireIds().includes(String(wire.id)));
    if (selectedWire) {
      const points: Point[] = [];
      for (let index = 0; index + 1 < selectedWire.points.length; index += 2)
        points.push({ x: selectedWire.points[index]!, y: selectedWire.points[index + 1]! });
      scene.wireHandles = wireSegmentHandles(points);
    }
    updateCtxToolbar(sb);
    if (renderer) setZoomLabel(formatZoom(renderer.getCamera().zoom));

    renderer.setScene(scene);
    const refreshFinished = performance.now();
    refreshUndoFlags();
    try {
      const diagnostics = window as unknown as {
        __csSceneN?: number;
        __csRefreshProfile?: { readMs: number; stateMs: number; sceneMs: number; totalMs: number };
      };
      diagnostics.__csSceneN = scene.components.length;
      diagnostics.__csRefreshProfile = {
        readMs: documentReadFinished - refreshStarted,
        stateMs: sceneBuildStarted - documentReadFinished,
        sceneMs: refreshFinished - sceneBuildStarted,
        totalMs: refreshFinished - refreshStarted,
      };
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
    const unsupported = comps.find((component) => componentSimulationCapability(component.typeId) === "unsupported");
    if (unsupported) {
      setStatus(t("status.simUnsupported", localeId()).replace("{type}", unsupported.typeId));
      setSimulationDiagnostic({ backend: "js", limitations: ["unsupported-component"], reason: unsupported.typeId });
      return null;
    }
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

  function updateErcDiagnostics(
    componentsForErc: readonly ErcComponent[],
    wiresForErc: readonly ErcWire[],
    legacyAmbiguousWireIds: readonly string[],
  ): void {
    const revision = documentRevision();
    const token = ++ercAnalysisToken;
    if (componentsForErc.length + wiresForErc.length < 500) {
      setErcIssues(analyzeErc(componentsForErc, wiresForErc, legacyAmbiguousWireIds));
      return;
    }
    ercWorkerClient ??= createErcWorkerClient();
    if (!ercWorkerClient) {
      setErcIssues(analyzeErc(componentsForErc, wiresForErc, legacyAmbiguousWireIds));
      return;
    }
    void ercWorkerClient.run(revision, componentsForErc, wiresForErc, legacyAmbiguousWireIds)
      .then((issues) => {
        if (token === ercAnalysisToken && revision === documentRevision()) setErcIssues([...issues]);
      })
      .catch(() => {
        if (token === ercAnalysisToken && revision === documentRevision()) {
          setErcIssues(analyzeErc(componentsForErc, wiresForErc, legacyAmbiguousWireIds));
        }
      });
  }

  async function runSimSync() {
    if (!binding) return;
    const runToken = ++simulationRunToken;
    const revisionAtStart = documentRevision();
    const compsNow = listComponents(binding);
    const wiresNow = listWires(binding);
    const ercComponents: ErcComponent[] = compsNow.map((component) => {
      const pins = resolveComponentGeometry(component, circuitLibrary()).pins;
      const capability = componentSimulationCapability(component.typeId);
      const memory = component.typeId === "C-RAM8"
        ? { addressWidth: 3, dataWidth: 1, depth: 8 }
        : component.typeId === "C-ROM4"
          ? { addressWidth: 2, dataWidth: 1, depth: 4 }
          : component.typeId === "C-BUS8-RAM16"
            ? { addressWidth: 4, dataWidth: 8, depth: 16 }
            : undefined;
      return {
        id: String(component.id),
        kind: component.typeId,
        requiresClock: pins.some((pin) => pin.direction === "in" && /^(clk|clock|tck)$/i.test(pin.id)),
        requiresReset: pins.some((pin) => pin.direction === "in" && /^(reset|rst|clear|clr)$/i.test(pin.id)),
        simulationSupport: capability === "scalar-v1" || capability === "packed-v2" ? "supported" : "unsupported",
        ...(memory ? { memory } : {}),
        pins: pins.map((pin) => ({
          id: pin.id,
          name: pin.name,
          direction: pin.direction,
          width: pin.bitWidth ?? 1,
        })),
      };
    });
    updateErcDiagnostics(
      ercComponents,
      wiresNow,
      wiresNow.filter((wire) => !wire.start || !wire.end).map((wire) => String(wire.id)),
    );
    const packed = buildPackedStudioNetlist(compsNow, wiresNow, circuitLibrary());
    if (packed) {
      if (!packed.ok) {
        const statusKey: Record<
          PackedStudioIssueCode,
          "status.packedMixed" | "status.packedUnsupported" | "status.packedWidth"
        > = {
          "mixed-simulation-models": "status.packedMixed",
          "unsupported-packed-component": "status.packedUnsupported",
          "wire-width-mismatch": "status.packedWidth",
          "net-width-mismatch": "status.packedWidth",
        };
        setStatus(t(statusKey[packed.code], localeId()).replace("{detail}", packed.detail));
        setSimRunning(false);
        return;
      }
      const inputs: Record<string, PackedLogicValue> = {};
      for (const component of compsNow) {
        const gate = packed.build.inputGateByComponent[String(component.id)];
        if (!gate) continue;
        inputs[gate] = packedInputValueFor(component);
      }
      const session = packedSimulationSessions.session({
        netlist: packed.build.netlist,
        timed: timedSim(),
        defaultDelayPs: 100,
      });
      prepareWaveSession(session.key);
      const result = session.run(inputs);
      const packedValues = Object.fromEntries(
        Object.entries(result.values).map(([node, value]) => [node, value.bits.join("")]),
      );
      lastEngine = null;
      setSimulationDiagnostic(session.diagnostic());
      setSimTimePs("timePs" in result ? result.timePs : 0);
      setWireFlow({});
      setSimValues({});
      setPackedSimValues({ ...result.values });
      setNodeByCompPin({ ...packed.build.nodeByComponentPin });
      const componentById = new Map(compsNow.map((component) => [String(component.id), component]));
      const packedNames = Object.fromEntries(Object.entries(packed.build.nodeByComponentPin).map(([key, node]) => {
        const separator = key.lastIndexOf(".");
        const component = componentById.get(key.slice(0, separator));
        const pin = key.slice(separator + 1);
        return [node, component ? `${componentDisplayName(component)}.${pin}` : key];
      }));
      setSignalNames(packedNames);
      const resultTime = "timePs" in result ? result.timePs : 0;
      waveT = timedSim() && resultTime > waveT ? resultTime : waveT + 1;
      setWaveHistory((previous) => appendWaveSample(previous, { t: waveT, values: packedValues }));
      const breakpointState = updateBreakpoints(breakpoints(), prevBreakValues, packedValues);
      prevBreakValues = breakpointState.previous;
      setBreakArmed(breakpointState.armed);
      if (breakpointState.hit) {
        if (clockTimer) {
          clearInterval(clockTimer);
          clockTimer = undefined;
        }
        setStatus(t("status.breakpoint", localeId()));
      }
      setSimStats(summarizePackedSimulation(result.values, result));
      setSimRunning(true);
      refresh();
      return;
    }
    const nl = buildNetlist();
    if (!nl) return;
    setPackedSimValues({});
    const drives = inputDrives();
    const sessionInputs: Record<string, Logic> = {};
    for (const g of nl.gates) {
      if (g.kind === "INPUT") sessionInputs[g.id] = drives[g.id] ?? "0";
      if (g.kind === "CLOCK" || (g.kind as string) === "CLOCKEN")
        sessionInputs[g.id] = clockPhase();
    }
    const session = simulationSessions.session({
      netlist: nl,
      revision: documentRevision(),
      timed: timedSim(),
      defaultDelayPs: 100,
      requireExplanation: nl.gates.some(
        (gate) => gate.kind === "DFF" || gate.kind === "RAM8",
      ),
    });
    prepareWaveSession(session.key);
    const result = await session.runAsync(sessionInputs);
    if (runToken !== simulationRunToken || revisionAtStart !== documentRevision()) return;
    lastEngine = session;
    setSimulationDiagnostic(session.diagnostic());
    setSimTimePs(result.timePs ?? 0);
    setWireFlow(timedWireFlow(result.values, timedSim(), result.timePs));
    setSimValues(result.values);
    const presentation = buildSignalPresentation(
      nl,
      compsNow,
      (component) => componentDisplayName(component),
      (component, pin) => pinSignalName(component, pin),
    );
    setNodeByCompPin(presentation.nodeByCompPin);
    setSignalNames(presentation.signalNames);
    // Living Device verification lamps (C-ASSERT expect-high)
    try {
      const assertions = evaluateAssertions(compsNow, presentation.nodeByCompPin, result.values);
      if (assertions.count > 0) {
        if (assertions.failed > 0) {
          setStatus(
            t("status.assertFail", localeId()).replace("{n}", String(assertions.failed)),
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
    setWaveHistory((previous) => appendWaveSample(previous, { t: waveT, values: result.values }));
    // Breakpoints: pause free-running clock when a watched node changes
    const breakpointState = updateBreakpoints(breakpoints(), prevBreakValues, result.values);
    prevBreakValues = breakpointState.previous;
    setBreakArmed(breakpointState.armed);
    if (breakpointState.hit) {
      if (clockTimer) {
        clearInterval(clockTimer);
        clockTimer = undefined;
      }
      setStatus(t("status.breakpoint", localeId()));
    }
    setSimRunning(true);
    const stats = summarizeSimulation(result.values, result);
    setSimStats(stats);
    track({
      type: "sim_run",
      deltas: result.deltas,
      nodes: Object.keys(result.values ?? {}).length,
      oscillation: result.oscillation});

    setSimNote(
      result.oscillation
        ? t("status.oscillationDeltas", localeId()).replace("{n}", String(result.deltas ?? 0))
        : t("status.settledDeltas", localeId()).replace("{n}", String(result.deltas ?? 0)),
    );
    if (result.oscillation) {
      setStatus(t("status.oscillation", localeId()));
    } else if (!collapse()) {
      // MIT four-state literacy: X≠Z — tip when fabric is not fully legal 0/1 (don't clobber fail toast).
      const x = stats.unknown;
      const z = stats.floating;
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
    const packedComponent = components().find(
      (component) => component.id === compId && /^C-BUS(1|4|8)-INPUT$/.test(component.typeId),
    );
    if (packedComponent) {
      const current = packedInputValueFor(packedComponent);
      const nextBits = [...current.bits];
      for (let index = nextBits.length - 1; index >= 0; index--) {
        if (nextBits[index] === "0") {
          nextBits[index] = "1";
          break;
        }
        nextBits[index] = "0";
      }
      const next = createPackedLogicValue(nextBits);
      if (binding) {
        dispatchDocumentCommand({
          type: "component.update",
          id: packedComponent.id,
          fields: { inputValue: next.bits.join("") },
        });
        refresh();
      }
      setStatus(t("status.packedInput", localeId())
        .replace("{name}", componentDisplayName(packedComponent))
        .replace("{value}", next.bits.join("")));
      if (!simRunning()) setSimRunning(true);
      queueMicrotask(() => runSim());
      return;
    }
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
    if (props.focusOnMount) canvasEl.focus({ preventScroll: true });
    void loadWasmBackend().then((backend) => {
      if (backend.available) {
        simulationSessions.dispose();
        packedSimulationSessions.dispose();
        queueMicrotask(() => runSim());
      } else {
        setSimulationDiagnostic({
          backend: "js",
          limitations: [],
          reason: backend.reason ?? "wasm-unavailable",
        });
      }
    });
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
    const room = localCollaborationRoom;
    binding = createCircuitDoc(props.circuitId as CircuitId, props.circuitName);
    documentSession = new EditorDocumentSession({
      roomId: room,
      binding,
      getFallbackSnapshot: () => {
        const fallbackCircuit = loadProject(props.project.id)?.circuitDocuments[props.circuitId];
        return fallbackCircuit ? fromProjectCircuit(fallbackCircuit) : undefined;
      },
      persistProject: (activeBinding) => {
        const storedProject = loadProject(props.project.id);
        if (!storedProject) return;
        const nextProject = {
          ...storedProject,
          updatedAt: new Date().toISOString(),
          circuitDocuments: {
            ...storedProject.circuitDocuments,
            [props.circuitId]: toProjectCircuit(snapshotCircuit(activeBinding)),
          },
        };
        saveProject(nextProject);
        setProjectLive(nextProject);
      },
      onRevision: (revision, activeBinding) => {
        documentRevisionValue = revision;
        setDocumentRevision(revision);
        setComponentCount(activeBinding.components.size);
        scheduleDocumentRefresh();
      },
      onPersisted: (revision) => setPersistedRevision(revision),
      onState: setHydrationState,
      onPersistenceError: (error) => setPersistenceError(error?.message ?? null),
      onBindingReplaced: (activeBinding) => {
        binding = activeBinding;
        resetUndoForActiveBinding();
        lastRefreshedDocumentRevision = -1;
        setComponentCount(activeBinding.components.size);
      },
      onSelectionPrune: (componentIds, wireIds) => {
        setSelectedIds((ids) => ids.filter((id) => componentIds.has(id)));
        setSelectedWireIds((ids) => ids.filter((id) => wireIds.has(id)));
      },
      refresh,
    });
    documentSession.attach();
    awareness = new LocalAwareness();
    const me = defaultAwarenessState();
    awareness.setLocalStateField("user", me.user);
    awareness.setLocalStateField("tool", "select");
    setMeUser(me.user);
    resetUndoForActiveBinding();
    const injectedCollaborationIdentity = (window as unknown as {
      signalFoundryCollaborationIdentity?: {
        displayName: string;
        getCredential: () => string | Promise<string>;
      };
    }).signalFoundryCollaborationIdentity;
    collaborationController = createStudioCollaborationController({
      localRoomId: localCollaborationRoom,
      storageKey: collaborationStorageKey,
      credentialKey: collaborationCredentialKey,
      awareness,
      getDocument: () => binding!.doc,
      replaceDocument: replaceActiveCollaborationDocument,
      onState: setCollaborationState,
      onRole: setRole,
      onAwarenessChange: updatePeerPresence,
      ...(injectedCollaborationIdentity
        ? { getExternalIdentityCredential: () => injectedCollaborationIdentity.getCredential() }
        : {}),
    });

    const onSemanticPlace = (event: Event) => {
      const request = (event as CustomEvent<SemanticPlaceRequest>).detail;
      if (!request?.typeId || !Number.isFinite(request.position?.x) || !Number.isFinite(request.position?.y)) return;
      dispatchDocumentCommand({ type: "component.place", typeId: request.typeId, position: request.position });
      setSeededEmpty(true);
    };
    const onInsertComponent = (event: Event) => {
      if (!renderer || !canvasEl || !binding) return;
      if (role() === "viewer") {
        setStatus(t("banner.viewerStatus", localeId()));
        return;
      }
      const typeId = (event as CustomEvent<{ typeId?: string }>).detail?.typeId;
      const definition = typeId ? listPaletteAll().find((component) => component.typeId === typeId) : undefined;
      if (!typeId || !definition) return;
      const rect = canvasEl.getBoundingClientRect();
      const screen = renderer.clientToScreen(rect.left + rect.width / 2, rect.top + rect.height / 2);
      const center = screenToWorld(renderer.getCamera(), screen);
      const position = viewportPlacementPoint(
        center,
        { width: definition.width, height: definition.height },
        listComponents(binding).map((component) => {
          const size = componentSize(component);
          return { x: component.x, y: component.y, width: size.w, height: size.h };
        }),
        GRID,
      );
      const id = dispatchDocumentCommand({ type: "component.place", typeId, position, options: { layerId: activeLayerId() } });
      if (!id) return;
      setRecentTypeIds((previous) => {
        const next = [typeId, ...previous.filter((candidate) => candidate !== typeId)].slice(0, 12);
        try { localStorage.setItem("cs.recentParts", JSON.stringify(next)); } catch { /* storage is optional */ }
        return next;
      });
      setPlaceType(typeId);
      setLastPlaceType(typeId);
      setSelectedIds([id]);
      setSelectedWireIds([]);
      setTool("select");
      setSeededEmpty(true);
      setStatus(t("status.placeArmed", localeId()).replace("{name}", componentCopy(typeId, localeId(), { name: typeId.replace(/^C-/, "") }).name));
      track({ type: "component_place", typeId });
      refresh();
      queueMicrotask(() => canvasEl?.focus({ preventScroll: true }));
    };
    const onSemanticConnect = (event: Event) => {
      if (!binding) return;
      const request = (event as CustomEvent<SemanticConnectRequest>).detail;
      const current = listComponents(binding);
      const points = request
        ? resolveSemanticConnection(current, request, pinWorld)
        : null;
      if (!points) return;
      const fromComponent = current[request.from.componentIndex];
      const toComponent = current[request.to.componentIndex];
      const from = fromComponent && pinWorld(fromComponent).find((pin) => pin.id === request.from.pinId);
      const to = toComponent && pinWorld(toComponent).find((pin) => pin.id === request.to.pinId);
      if (!fromComponent || !toComponent || !from || !to) return;
      const verdict = validateConnection(
        { componentId: String(fromComponent.id), pinId: from.id, direction: from.dir, width: from.width },
        { componentId: String(toComponent.id), pinId: to.id, direction: to.dir, width: to.width },
      );
      if (!verdict.valid) {
        setStatus(connectionVerdictCopy(verdict));
        return;
      }
      const routed = orthogonalize(points[0], points[1]);
      const endpointOptions = {
        start: {
          componentId: verdict.driver.componentId as ComponentId,
          pinId: verdict.driver.pinId,
          role: verdict.driver.direction === "inout" ? "inout" as const : "source" as const,
        },
        end: {
          componentId: verdict.receiver.componentId as ComponentId,
          pinId: verdict.receiver.pinId,
          role: verdict.receiver.direction === "inout" ? "inout" as const : "target" as const,
        },
      };
      if (verdict.width > 1) {
        dispatchDocumentCommand({ type: "wire.add", points: routed, options: { ...endpointOptions, bitWidth: verdict.width } });
      } else {
        dispatchDocumentCommand({ type: "wire.add", points: routed, options: endpointOptions });
      }
      refresh();
    };
    window.addEventListener(PLACE_COMPONENT_EVENT, onSemanticPlace);
    window.addEventListener(CONNECT_PINS_EVENT, onSemanticConnect);
    window.addEventListener(INSERT_COMPONENT_EVENT, onInsertComponent);
    onCleanup(() => {
      window.removeEventListener(PLACE_COMPONENT_EVENT, onSemanticPlace);
      window.removeEventListener(CONNECT_PINS_EVENT, onSemanticConnect);
      window.removeEventListener(INSERT_COMPONENT_EVENT, onInsertComponent);
    });

    void (async () => {
      const loaded = await documentSession?.hydrate();
      documentSession?.installPersistence();
      collaborationController?.installLocal();
      if (localStorage.getItem(collaborationStorageKey)) {
        try {
          await collaborationController?.reconnect();
        } catch {
          setCollaborationState((state) => ({ ...state, mode: "error", reason: "reconnect-failed" }));
        }
      }
      if (loaded) {
        setPersistedRevision(documentRevisionValue);
      } else if (hydrationState() === "ready" && binding) {
        await documentSession?.retryPersistence();
      }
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
      const launch = resolveWorkspaceLaunch({
        metadata: projectLive().metadata,
        sessionFreePlay: typeof sessionStorage !== "undefined" &&
          sessionStorage.getItem(`cs:freePlay:${props.project.id}`) === "1",
        sessionMissionId: missionHint,
        sessionSeed: seed,
      });
      missionHint = launch.missionId;
      const fromSeed = mod.missionById(missionHint) ?? mod.missionBySeed(seed || undefined);
      const active =
        fromSeed ??
        (launch.freePlay ? null : mod.missionById(prog.activeId) ?? mod.MISSIONS[0] ?? null);
      if (launch.freePlay || launch.blank) {
        setActiveMission(null);
        setStatus(launch.blank ? t("status.blankCanvas", localeId()) : t("status.freePlay", localeId()));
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
      const boardComponentCount = listComponents(binding!).length;
      const emptyBoard = boardComponentCount === 0;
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
      setCameraRevision((revision) => revision + 1);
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
    const onOpenParts = () => { setLeftPanel("assets"); setLeftPanelOpen(true); };
    const onOpenInspector = () => setRightPanelOpen(true);
    const onFrameSelection = () => fitSelection();
    const onToggleGrid = () => { setShowGrid((visible) => !visible); refresh(); };
    const onOpenLayers = () => {
      setLeftPanel("layers");
      setLeftPanelOpen(true);
      setTreeFocusRequest((request) => request + 1);
    };
    const onToggleSelectedInput = () => {
      const component = selectedOne();
      if (!component || (!["C-INPUT", "C-BUTTON", "C-SWITCH"].includes(component.typeId)
        && !/^C-BUS(1|4|8)-INPUT$/.test(component.typeId))) {
        setStatus(t("status.selectPartFirst", localeId()));
        return;
      }
      toggleInputDrive(component.id);
    };
    const onStepClock = () => stepClockEdge();
    const onEditProperties = () => {
      if (!selectedOne()) {
        setStatus(t("status.selectPartFirst", localeId()));
        return;
      }
      setInspectorTab("props");
      setRightPanelOpen(true);
      setStatus(t("status.editProperties", localeId()));
      queueMicrotask(() => document.querySelector<HTMLInputElement>("[data-props-label]")?.focus({ preventScroll: true }));
    };
    const onMakeChip = () => {
      if (role() === "viewer") {
        setStatus(t("banner.viewerStatus", localeId()));
        return;
      }
      void foldModule();
    };
    const onEnterModule = () => {
      const component = selectedOne();
      if (!component || component.typeId !== "C-SUBCIRCUIT" || !component.refCircuitId) {
        setStatus(t("status.selectModuleFirst", localeId()));
        return;
      }
      enterModule(component);
    };
    const onExitModule = () => {
      if (moduleStack().length === 0) {
        setStatus(t("status.alreadyAtRoot", localeId()));
        return;
      }
      leaveParentModule();
    };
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
    const onOff = () => {
      setOnline(false);
      collaborationController?.handleOffline();
    };
    const onOn = () => {
      setOnline(true);
      collaborationController?.handleOnline();
    };
    const onSettings = () => {
      if (collaborationState().mode !== "local" && collaborationState().mode !== "error") return;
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
    window.addEventListener("cs:open-parts", onOpenParts);
    window.addEventListener("cs:open-inspector", onOpenInspector);
    window.addEventListener("cs:frame-selection", onFrameSelection);
    window.addEventListener("cs:toggle-grid", onToggleGrid);
    window.addEventListener(EDIT_PROPERTIES_EVENT, onEditProperties);
    window.addEventListener(MAKE_CHIP_EVENT, onMakeChip);
    window.addEventListener(ENTER_MODULE_EVENT, onEnterModule);
    window.addEventListener(EXIT_MODULE_EVENT, onExitModule);
    window.addEventListener(OPEN_LAYERS_EVENT, onOpenLayers);
    window.addEventListener(TOGGLE_SELECTED_INPUT_EVENT, onToggleSelectedInput);
    window.addEventListener(STEP_CLOCK_EVENT, onStepClock);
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
      window.removeEventListener("cs:open-parts", onOpenParts);
      window.removeEventListener("cs:open-inspector", onOpenInspector);
      window.removeEventListener("cs:frame-selection", onFrameSelection);
      window.removeEventListener("cs:toggle-grid", onToggleGrid);
      window.removeEventListener(EDIT_PROPERTIES_EVENT, onEditProperties);
      window.removeEventListener(MAKE_CHIP_EVENT, onMakeChip);
      window.removeEventListener(ENTER_MODULE_EVENT, onEnterModule);
      window.removeEventListener(EXIT_MODULE_EVENT, onExitModule);
      window.removeEventListener(OPEN_LAYERS_EVENT, onOpenLayers);
      window.removeEventListener(TOGGLE_SELECTED_INPUT_EVENT, onToggleSelectedInput);
      window.removeEventListener(STEP_CLOCK_EVENT, onStepClock);
      window.removeEventListener("cs:open-support", onOpenSupport);
      ro.disconnect();
      if (documentRefreshRaf) cancelAnimationFrame(documentRefreshRaf);
      if (placeGestureReadyTimer) clearTimeout(placeGestureReadyTimer);
      renderer?.stop();
      documentSession?.dispose();
      documentSession = undefined;
      collaborationController?.destroy();
      collaborationController = undefined;
      undo?.destroy();
      simulationSessions.dispose();
      packedSimulationSessions.dispose();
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
    setLastPointerWorld(world);
    setWireHintPosition(screen);
    awareness?.setLocalStateField("cursor", snapToGrid(world, GRID));

    const d = drag();
    if (d?.kind === "pan") {
      const next = cameraForPanGesture(d, { x: e.clientX, y: e.clientY });
      if (next) {
        renderer.setCamera(next);
        setCameraRevision((revision) => revision + 1);
      }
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
      const { dx, dy, guides: g } = snapMoveToAlignment(d.ids, d.starts, d.origin, world, comps, componentSize);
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
        dispatchGestureDocumentCommand({ type: "batch", commands });
      }
      refresh();
      return;
    }
    if (d?.kind === "wire-segment") {
      const points = rerouteOrthogonalSegment(d.points, d.segmentIndex, snapToGrid(world, GRID));
      dispatchGestureDocumentCommand({
        type: "wire.update",
        id: d.wireId as WireId,
        fields: { points },
      });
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
          const verdict = validateConnection(
            { componentId: wireOrigin.compId, pinId: wireOrigin.pinId, direction: wireOrigin.dir, width: wireOrigin.width },
            { componentId: snap.compId, pinId: snap.pinId, direction: snap.dir, width: snap.width },
          );
          setWireConnectionPreview(verdict);
          const dst = components().find((c) => c.id === snap.compId);
          const n = dst ? componentDisplayName(dst) : "port";
          setStatus(verdict.valid ? t("status.snapPin", localeId()).replace("{dst}", `${n}.${snap.pinId.toUpperCase()}`) : connectionVerdictCopy(verdict));
          setWirePreviewPts(orthogonalize({ x: wireOrigin.x, y: wireOrigin.y }, { x: snap.x, y: snap.y }));
        }
      } else {
        setMagnet(null);
        setWireConnectionPreview(null);
        if (tool() === "wire" && wireOrigin) {
          setWirePreviewPts(orthogonalize({ x: wireOrigin.x, y: wireOrigin.y }, world));
        }
      }
    } else {
      setMagnet(null);
      setWirePreviewPts(null);
      setWireConnectionPreview(null);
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

  function clipboardForSelection(ids = selectedIds()): SelectionClipboard | null {
    return createSelectionClipboard(
      components().filter((component) => ids.includes(component.id)),
      binding ? listWires(binding) : [],
      selectionPinOwners(),
      GRID * 0.6,
    );
  }

function copySelection() {
    setDupCascade(0);
    const clipboard = clipboardForSelection();
    if (!clipboard) {
      setStatus(t("status.nothingTo", localeId()).replace("{action}", t("status.actionCopy", localeId())));
      return;
    }
    setSelectionClipboard(clipboard);
    setStatus(
      t("status.partsCopied", localeId()).replace("{n}", String(clipboard.comps.length)) +
        (clipboard.wires.length ? ` + ${clipboard.wires.length} wire${clipboard.wires.length === 1 ? "" : "s"}` : ""),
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
    if (!selectedIds().length) {
      setStatus(t("status.selectFlip", localeId()));
      return;
    }
    const selected = components().filter((component) => selectedIds().includes(component.id));
    dispatchDocumentCommand({ type: "batch", commands: mirrorSelectionCommands(selected, axis, componentSize) });
    refresh();
    setStatus(t("status.flipped", localeId()).replace("{n}", String(selected.length)).replace("{axis}", axis));
  }

  function rotateSelection(delta: 90 | -90 = 90) {
    if (!selectedIds().length) {
      setStatus(t("status.selectRotate", localeId()));
      return;
    }
    const selected = components().filter((component) => selectedIds().includes(component.id) && !component.locked);
    if (!selected.length) {
      setStatus(t("status.selectionLocked", localeId()));
      return;
    }
    dispatchDocumentCommand({ type: "batch", commands: rotateSelectionCommands(selected, delta, GRID, componentSize) });
    refresh();
    setStatus(t("status.rotated", localeId()).replace("{n}", String(selected.length)).replace("{deg}", delta > 0 ? "+90" : "-90"));
  }


  function renameSelectedWire() {
    const wids = selectedWireIds();
    if (!wids.length) {
      setStatus(t("status.selectWireName", localeId()));
      return;
    }
    const wid = wids[0]!;
    const current = listWires(binding!).find((wire) => String(wire.id) === wid)?.label ?? "";
    setWireNameEditor({ wireId: wid, initialName: current, returnFocus: document.activeElement as HTMLElement | null });
  }

  function selectedWireHandleViews() {
    cameraRevision();
    if (!renderer) return [];
    const wire = wires().find((candidate) => selectedWireIds().includes(String(candidate.id)));
    if (!wire) return [];
    const points: Point[] = [];
    for (let index = 0; index + 1 < wire.points.length; index += 2)
      points.push({ x: wire.points[index]!, y: wire.points[index + 1]! });
    return wireSegmentHandles(points).map((handle) => ({
      ...handle,
      wireId: String(wire.id),
      points,
      screen: worldToScreen(renderer!.getCamera(), handle),
    }));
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

  function deleteSelection() {
    if (!binding) return;
    const selectedPartIds = selectedIds();
    const compsNow = components();
    const toDelete = selectedPartIds.filter((id) => !compsNow.find((component) => component.id === id)?.locked);
    const lockedSkipped = selectedPartIds.length - toDelete.length;
    const pinPoints = toDelete.flatMap((id) => {
      const component = compsNow.find((candidate) => candidate.id === id);
      return component ? pinWorld(component).map((point) => ({ x: point.x, y: point.y })) : [];
    });
    const wireIds = new Set(selectedWireIds());
    for (const wire of listWires(binding)) {
      const points = wire.points;
      if (points.length < 4) continue;
      const ends = [{ x: points[0]!, y: points[1]! }, { x: points[points.length - 2]!, y: points[points.length - 1]! }];
      if (ends.some((end) => pinPoints.some((point) => Math.hypot(point.x - end.x, point.y - end.y) <= 3))) wireIds.add(wire.id as string);
    }
    const commands: AtomicEditorCommand[] = [
      ...toDelete.map((id) => ({ type: "component.delete" as const, id: id as ComponentId })),
      ...[...wireIds].map((id) => ({ type: "wire.delete" as const, id: id as WireId })),
    ];
    if (commands.length) dispatchDocumentCommand({ type: "batch", commands });
    setSelectedWireIds([]);
    setSelectedIds([]);
    refresh();
    const parts = toDelete.length ? `${toDelete.length} part${toDelete.length === 1 ? "" : "s"}` : "";
    const wires = wireIds.size ? `${wireIds.size} wire${wireIds.size === 1 ? "" : "s"}` : "";
    const skipped = lockedSkipped ? `${lockedSkipped} locked skipped` : "";
    setStatus([parts || wires ? t("status.deletedParts", localeId()).replace("{detail}", [parts, wires].filter(Boolean).join(" + ")) : "", skipped].filter(Boolean).join(" · ") || (selectedPartIds.length ? t("status.lockedNotDeleted", localeId()) : t("status.nothingDeleted", localeId())));
  }

  function duplicateSelection(inPlace = false, continuous = false): string[] {
    if (!binding) return [];
    if (!selectedIds().length) {
      setStatus(t("status.nothingTo", localeId()).replace("{action}", t("status.actionDuplicate", localeId())));
      return [];
    }
    const clip = clipboardForSelection();
    if (!clip || !clip.comps.length) return [];
    setSelectionClipboard(clip);
    const comps = selectedIds()
      .map((id) => components().find((c) => c.id === id))
      .filter((c): c is YComponent => !!c);
    if (!comps.length) return [];
    const minX = Math.min(...comps.map((c) => c.x));
    const minY = Math.min(...comps.map((c) => c.y));
    const n = inPlace ? 0 : dupCascade() + 1;
    if (!inPlace) setDupCascade(n);
    const baseX = inPlace ? minX : minX + GRID * 2 * n;
    const baseY = inPlace ? minY : minY + GRID * 2 * n;
    const paste = pasteSelectionCommands(clip, { x: baseX, y: baseY });
    const command = { type: "batch" as const, origin: "local", commands: paste.commands };
    if (continuous) dispatchGestureDocumentCommand(command);
    else dispatchDocumentCommand(command);
    const created = paste.componentIds.map(String);
    setSelectedIds(created);
    refresh();
    setStatus(t("status.duplicatedInPlace", localeId()).replace("{n}", String(created.length)));
    return created;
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
    const clipboard = selectionClipboard();
    if (!clipboard) {
      setStatus(t("status.clipboardEmpty", localeId()));
      return;
    }
    const rect = canvasEl?.getBoundingClientRect();
    const centerScreen = renderer && rect
      ? renderer.clientToScreen(rect.left + rect.width / 2, rect.top + rect.height / 2)
      : { x: 0, y: 0 };
    const centerWorld = renderer ? screenToWorld(renderer.getCamera(), centerScreen) : { x: 0, y: 0 };
    const base = pasteBaseForLocation(clipboard, {
      inPlace,
      lastPointer: lastPointerWorld(),
      canvasCenter: centerWorld,
      grid: GRID,
    });
    const paste = pasteSelectionCommands(clipboard, base);
    dispatchDocumentCommand({ type: "batch", commands: paste.commands });
    setSelectedIds(paste.componentIds);
    refresh();
    setStatus(t("status.pastedInPlace", localeId()).replace("{n}", String(paste.componentIds.length)));
  }

  function alignSelection(mode: "left" | "right" | "top" | "bottom" | "hcenter" | "vcenter") {
    if (selectedIds().length < 2) {
      setStatus(t("status.select2Align", localeId()));
      return;
    }
    const selected = components().filter((component) => selectedIds().includes(component.id));
    dispatchDocumentCommand({ type: "batch", commands: alignSelectionCommands(selected, mode, componentSize) });
    refresh();
    setStatus(t("status.aligned", localeId()).replace("{n}", String(selected.length)).replace("{mode}", mode));
  }

  function distributeSelection(axis: "h" | "v") {
    if (selectedIds().length < 3) {
      setStatus(t("status.select3Dist", localeId()));
      return;
    }
    const selected = components().filter((component) => selectedIds().includes(component.id));
    dispatchDocumentCommand({ type: "batch", commands: distributeSelectionCommands(selected, axis, componentSize) });
    refresh();
    setStatus(t("status.distributed", localeId()).replace("{n}", String(selected.length)).replace("{axis}", axis));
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

  function onCanvasContextMenu(e: MouseEvent) {
    if (!renderer || !binding) return;
    e.preventDefault();
    const screen = renderer.clientToScreen(e.clientX, e.clientY);
    const world = screenToWorld(renderer.getCamera(), screen);
    setCursorWorld(world);
    setLastPointerWorld(world);
    const hit = hitTest(world);
    const wireHit = hit ? null : hitTestWire(world);
    if (hit && !selectedIds().includes(hit)) {
      setSelectedIds([hit]);
      setSelectedWireIds([]);
      setSelectedGroupId(null);
    } else if (wireHit && !selectedWireIds().includes(wireHit)) {
      setSelectedIds([]);
      setSelectedWireIds([wireHit]);
      setSelectedGroupId(null);
    } else if (!hit && !wireHit && !selectedIds().length && !selectedWireIds().length) {
      setSelectionMenu(null);
      return;
    }
    setSelectionMenu({
      x: Math.max(8, Math.min(e.clientX, window.innerWidth - 248)),
      y: Math.max(8, Math.min(e.clientY, window.innerHeight - 360)),
    });
  }

  function onPointerDown(e: PointerEvent) {
    if (!renderer || !binding) return;
    canvasEl?.focus();
    const screen = renderer.clientToScreen(e.clientX, e.clientY);
    const worldRaw = screenToWorld(renderer.getCamera(), screen);
    const world = snapToGrid(worldRaw, GRID);
    setCursorWorld(worldRaw);
    setLastPointerWorld(worldRaw);
    if (e.button === 2) return;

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
          ? nextPortLabel("C-INPUT", components())
          : placeType() === "C-OUTPUT"
            ? nextPortLabel("C-OUTPUT", components())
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
      const pt = { x: snap.x, y: snap.y, compId: snap.compId, pinId: snap.pinId, dir: snap.dir, width: snap.width };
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

    const selectedWire = (binding ? listWires(binding) : []).find((wire) => selectedWireIds().includes(String(wire.id)));
    if (tool() === "select" && selectedWire) {
      const points: Point[] = [];
      for (let index = 0; index + 1 < selectedWire.points.length; index += 2)
        points.push({ x: selectedWire.points[index]!, y: selectedWire.points[index + 1]! });
      const threshold = screenPixelsToWorldDistance(9, renderer.getCamera().zoom);
      const handle = wireSegmentHandles(points).find((candidate) => Math.hypot(candidate.x - worldRaw.x, candidate.y - worldRaw.y) <= threshold);
      if (handle) {
        beginGestureUndoCapture();
        setDrag(beginWireSegmentGesture(String(selectedWire.id), handle.segmentIndex, points));
        setStatus(t("status.selected", localeId()));
        return;
      }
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
      beginGestureUndoCapture();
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
        : selectedIds().includes(hit)
          ? selectedIds()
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
      if (e.altKey && e.button === 0) {
        beginGestureUndoCapture();
        const created = duplicateSelection(true, true);
        const starts: Record<string, Point> = {};
        for (const id of created) {
          const duplicate = components().find((candidate) => candidate.id === id);
          if (duplicate) starts[id] = { x: duplicate.x, y: duplicate.y };
        }
        setDrag(beginMoveGesture(created, worldRaw, starts));
        setStatus(t("sel.duplicated", localeId()));
        return;
      }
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
      } else if (comp && /^C-BUS(1|4|8)-INPUT$/.test(comp.typeId) && e.detail >= 2) {
        toggleInputDrive(hit);
        return;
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
      beginGestureUndoCapture();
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
        if (moved > screenPixelsToWorldDistance(12, renderer?.getCamera().zoom ?? 1)) {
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
    if (d?.kind === "move" || d?.kind === "wire-segment") endGestureUndoCapture();
    setGuides([]);
    setDrag(null);
  }

  const cameraEffects = createCameraEffects({
    renderer: () => renderer ?? null,
    viewport: () => canvasEl ?? null,
    bounds: () => {
      const ids = selectedIds();
      const all = components();
      return {
        bounds: selectionBoundsOf(ids.length ? ids : all.map((component) => component.id), all, componentSize),
        selectionOnly: ids.length > 0,
      };
    },
    onZoom: setZoomLabel,
    onRefresh: () => { setCameraRevision((revision) => revision + 1); refresh(); },
    onStatus: (kind) => {
      const keys = {
        "empty-frame": ["status.nothingTo", "status.actionFrame"],
        "empty-center": ["status.nothingTo", "status.actionCenter"],
        "framed-selection": ["status.framedSelection"],
        "framed-all": ["status.framedAll"],
        centered: ["status.centered"],
      } as const;
      const [key, action] = keys[kind];
      setStatus(action ? t(key, localeId()).replace("{action}", t(action, localeId())) : t(key, localeId()));
    },
  });
  function onWheel(event: WheelEvent) { cameraEffects.wheel(event); }
  function fitSelection() { cameraEffects.fit(); }
  function centerOnSelection() { cameraEffects.center(); }
  function nudgeZoom(direction: 1 | -1) { cameraEffects.nudge(direction); }
  function resetZoom() { cameraEffects.reset(); }


  function onKeyDown(e: KeyboardEvent) {
    const element = e.target as HTMLElement | null;
    const target: KeyboardTarget = e.target instanceof HTMLInputElement
      ? "input"
      : e.target instanceof HTMLTextAreaElement
        ? "textarea"
        : element?.isContentEditable
          ? "contenteditable"
          : "other";
    const hasDraftOrSelection = !!(
      wireDraft() || wireActive() || magnet() || blueprintStamp() || drag() ||
      selectedIds().length || selectedWireIds().length || selectedGroupId() ||
      tool() !== "select" || armedFoundryMod()
    );
    const intent = resolveKeyboardIntent(
      {
        key: e.key,
        code: e.code,
        metaKey: e.metaKey,
        ctrlKey: e.ctrlKey,
        altKey: e.altKey,
        shiftKey: e.shiftKey,
        repeat: e.repeat,
      },
      {
        target,
        paused: pausedStudio(),
        settingsOpen: settingsOpen(),
        moreOpen: moreOpen(),
        commentMode: commentMode(),
        hasDraftOrSelection,
        selectionCount: selectedIds().length,
        tool: (["select", "place", "wire", "pan", "comment"] as const).includes(tool() as "select") ? tool() as "select" | "place" | "wire" | "pan" | "comment" : "select",
      },
    );
    if (intent.type === "none") return;
    e.preventDefault();
    if (intent.type === "block") return;

    switch (intent.type) {
      case "pause.resume": setPausedStudio(false); setQuitConfirm(false); return;
      case "pause.open": setPausedStudio(true); return;
      case "settings.close": setSettingsOpen(false); return;
      case "menu.close": setMoreOpen(false); return;
      case "comment.close": setCommentMode(false); setStatus(t("dock.commentOff", localeId())); return;
      case "workspace.clear":
        setWireDraft(null); setWirePreviewPts(null); setMagnet(null); setWireActive(false);
        wireGesture = 0; wireOrigin = null; setBlueprintStamp(null); setTool("select"); setDrag(null);
        setSelectedIds([]); setSelectedWireIds([]); setSelectedGroupId(null);
        if (armedFoundryMod()) { setArmedFoundryMod(null); setStatus(t("chrome.stampModeCancel", localeId())); }
        else setStatus(t("status.selectionCleared", localeId()));
        return;
      case "keyboard.help":
        setSettingsSupportOpen(true); setSettingsOpen(true); setKeyboardTip(false);
        try { localStorage.setItem("circuit-studio.keyTip", "1"); } catch { /* */ }
        setStatus(t("status.keyboardHelp", localeId())); return;
      case "selection.invert": invertSelection(); return;
      case "selection.lock-toggle": toggleLockSelection(); return;
      case "selection.group": intent.ungroup ? ungroupSelection() : groupSelection(); return;
      case "wire.rename": renameSelectedWire(); return;
      case "junction.add": {
        if (!binding) return;
        const wire = listWires(binding).find((candidate) => selectedWireIds().includes(String(candidate.id)));
        if (!wire || wire.points.length < 4) {
          setStatus(t("status.selectWireName", localeId()));
          return;
        }
        const midpoint = {
          x: (wire.points[0]! + wire.points[wire.points.length - 2]!) / 2,
          y: (wire.points[1]! + wire.points[wire.points.length - 1]!) / 2,
        };
        dispatchDocumentCommand({ type: "junction.add", position: midpoint, wireIds: [wire.id] });
        setStatus(t("status.junctionAdded", localeId()));
        refresh();
        return;
      }
      case "wire.keyboard": createWireFromKeyboard(); return;
      case "place.last": {
        const typeId = lastPlaceType(); choosePlaceType(typeId); setCommentMode(false); setBlueprintStamp(null);
        const name = componentCopy(typeId, localeId(), { name: typeId.replace(/^C-/, "") }).name || typeId.replace(/^C-/, "");
        setStatus(t("status.place", localeId()).replace("{name}", name)); return;
      }
      case "palette.search":
        setLeftPanel("assets"); queueMicrotask(() => { const input = document.querySelector<HTMLInputElement>("[data-palette-search]"); input?.focus(); input?.select(); }); return;
      case "simulation.freeze": freezeSim(); return;
      case "pan.space": setSpaceDown(true); return;
      case "history": intent.redo ? undo?.redo() : undo?.undo(); return;
      case "zorder":
        if (binding) {
          if (intent.action === "front") bringToFront(binding, selectedIds());
          else if (intent.action === "back") sendToBack(binding, selectedIds());
          else if (intent.action === "forward") bringForward(binding, selectedIds());
          else sendBackward(binding, selectedIds());
        }
        setStatus(t(intent.action === "front" ? "status.broughtFront" : intent.action === "back" ? "status.sentBack" : intent.action === "forward" ? "status.broughtForward" : "status.sentBackward", localeId()));
        refresh(); return;
      case "layer.cycle": {
        const layers = circuitLayers();
        const index = Math.max(0, layers.findIndex((layer) => layer.id === activeLayerId()));
        const next = layers[Math.max(0, Math.min(layers.length - 1, index + intent.direction))];
        if (next) selectLayer(next.id); return;
      }
      case "style.copy": copyComponentStyle(); return;
      case "style.paste": pasteComponentStyle(); return;
      case "selection.copy-text": void copySelectionText(); return;
      case "selection.copy": copySelection(); return;
      case "selection.cut": cutSelection(); return;
      case "selection.rotate": rotateSelection(intent.degrees); return;
      case "selection.align": alignSelection(intent.edge); return;
      case "flow.toggle":
        setFlowAnim((value) => { const next = !value; setStatus(next ? t("status.flowOn", localeId()) : t("status.flowOff", localeId())); return next; }); refresh(); return;
      case "selection.fit": {
        if (!intent.all) { fitSelection(); return; }
        const previous = selectedIds(); setSelectedIds([]); fitSelection(); setSelectedIds(previous); return;
      }
      case "guides.toggle":
        setGuidesEnabled((value) => { const next = !value; setStatus(next ? t("status.guidesOn", localeId()) : t("status.guidesOff", localeId())); return next; }); refresh(); return;
      case "magnet.toggle":
        setMagnetEnabled((value) => { const next = !value; setStatus(next ? t("status.magnetOn", localeId()) : t("status.magnetOff", localeId())); if (!next) setMagnet(null); return next; }); refresh(); return;
      case "grid.toggle":
        setShowGrid((value) => { const next = !value; setStatus(next ? t("status.gridOn", localeId()) : t("status.gridOff", localeId())); return next; }); refresh(); return;
      case "selection.snap": snapSelectionToGrid(); return;
      case "selection.flip": flipSelection(intent.axis); return;
      case "selection.paste": pasteSelection(intent.inPlace); return;
      case "selection.duplicate":
        if (intent.mirror) mirrorDuplicate(intent.mirror); else duplicateSelection(intent.offset); return;
      case "selection.all": intent.wires ? selectAllWires() : selectAllComponents(); return;
      case "selection.same-type": selectSameType(); return;
      case "selection.replace-type": replaceSelectionType(); return;
      case "selection.center": centerOnSelection(); return;
      case "zoom.reset": resetZoom(); setStatus(t("status.zoom100", localeId())); return;
      case "selection.cycle": cycleSelectionAtCursor(intent.reverse); return;
      case "selection.delete": deleteSelection(); return;
      case "selection.nudge": {
        if (!binding || selectedIds().length === 0) return;
        const step = GRID * intent.multiplier;
        const dx = intent.direction === "left" ? -step : intent.direction === "right" ? step : 0;
        const dy = intent.direction === "up" ? -step : intent.direction === "down" ? step : 0;
        const commands: AtomicEditorCommand[] = selectedIds().flatMap((id) => {
          const component = components().find((candidate) => candidate.id === id);
          if (!component || component.locked) return [];
          return [{ type: "component.move" as const, id: id as ComponentId, position: { x: Math.round((component.x + dx) / GRID) * GRID, y: Math.round((component.y + dy) / GRID) * GRID } }];
        });
        if (commands.length) dispatchDocumentCommand({ type: "batch", commands });
        refresh(); setStatus(t("status.movedParts", localeId()).replace("{n}", String(commands.length)).replace("{step}", String(step))); return;
      }
      case "tool.select": setTool("select"); queueMicrotask(() => canvasEl?.focus({ preventScroll: true })); return;
      case "tool.wire": setTool("wire"); queueMicrotask(() => canvasEl?.focus({ preventScroll: true })); return;
      case "tool.pan": setTool("pan"); queueMicrotask(() => canvasEl?.focus({ preventScroll: true })); return;
      case "mission.test": (runMissionCheckRef.current ?? runMissionCheck)(); return;
      case "comment.open": setCommentMode(true); setStatus(t("dock.commentOn", localeId())); return;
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
    const name = props.circuitName.replace(/\W+/g, "_") || "circuit";
    const packed = buildPackedHdlDesign(name);
    if (packed === false) return;
    const nl = packed ? null : buildNetlist();
    if (!packed && !nl) return;
    const text = packed ? packedDesignToVhdl(packed) : netlistToVhdl(name, nl!);
    setVhdlText(text);
    setVhdlOpen(true);
    setStatus(t("status.vhdlReady", localeId()));
    track({ type: "export", kind: "vhdl" });
  }

  function exportVerilog() {
    const name = props.circuitName.replace(/\W+/g, "_") || "circuit";
    const packed = buildPackedHdlDesign(name);
    if (packed === false) return;
    const nl = packed ? null : buildNetlist();
    if (!packed && !nl) return;
    const text = packed ? packedDesignToSystemVerilog(packed) : netlistToVerilog(name, nl!);
    void navigator.clipboard.writeText(text).then(() => {
      setStatus(t("status.verilogCopied", localeId()));
      track({ type: "export", kind: "verilog" });
    });
  }

  function buildPackedHdlDesign(name: string): PackedHdlDesign | null | false {
    if (!binding) return false;
    const packed = buildPackedStudioNetlist(listComponents(binding), listWires(binding), circuitLibrary());
    if (!packed) return null;
    if (!packed.ok) {
      const statusKey: Record<
        PackedStudioIssueCode,
        "status.packedMixed" | "status.packedUnsupported" | "status.packedWidth"
      > = {
        "mixed-simulation-models": "status.packedMixed",
        "unsupported-packed-component": "status.packedUnsupported",
        "wire-width-mismatch": "status.packedWidth",
        "net-width-mismatch": "status.packedWidth",
      };
      setStatus(t(statusKey[packed.code], localeId()).replace("{detail}", packed.detail));
      return false;
    }
    return { name, netlist: packed.build.flat, ports: packed.build.ports };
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
    if (lastEngine?.enableExplanation()) setSimulationDiagnostic(lastEngine.diagnostic());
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

  function locateErcIssue(issue: ReturnType<typeof analyzeErc>[number]): void {
    if (!binding || !issue.objectId) return;
    const component = listComponents(binding).find((candidate) => String(candidate.id) === issue.objectId);
    if (component) {
      setSelectedIds([String(component.id)]);
      setSelectedWireIds([]);
    } else {
      const wire = listWires(binding).find((candidate) => String(candidate.id) === issue.objectId);
      if (!wire) return;
      setSelectedIds([]);
      setSelectedWireIds([String(wire.id)]);
    }
    setDebugOpen(true);
    setInspectorTab("debug");
    setStatus(t("status.ercLocated", localeId()).replace("{code}", issue.code));
    queueMicrotask(() => fitSelection());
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
    const packed = packedSimValues();
    const values: Record<string, string> = Object.keys(packed).length
      ? Object.fromEntries(Object.entries(packed).map(([node, value]) => [node, value.bits.join("")]))
      : simValues();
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
      setCameraRevision((revision) => revision + 1);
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
      setCameraRevision((revision) => revision + 1);
      setZoomLabel(formatZoom(cam.zoom));
      refresh();
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    } catch {
      try {
        renderer.setCamera(createCamera({ x: -20, y: -10, zoom: 0.95 }));
        setCameraRevision((revision) => revision + 1);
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


  function currentWorkspaceProject(): ProjectDocument {
    const project = projectLive();
    if (!binding) return project;
    return {
      ...project,
      updatedAt: new Date().toISOString(),
      circuitDocuments: {
        ...project.circuitDocuments,
        [props.circuitId]: toProjectCircuit(snapshotCircuit(binding)),
      },
    };
  }

  function persistWorkspaceMode(mode: "freeplay" | "mission", missionId?: string) {
    const current = loadProject(props.project.id) ?? projectLive();
    const { missionId: _previousMissionId, ...metadata } = current.metadata;
    const next: ProjectDocument = {
      ...current,
      updatedAt: new Date().toISOString(),
      metadata: {
        ...metadata,
        workspaceMode: mode,
        ...(mode === "mission" && missionId ? { missionId } : {}),
      },
    };
    saveProject(next);
    setProjectLive(next);
  }

  function downloadCurrentWorkspaceBackup() {
    try {
      downloadLocalBackup(currentWorkspaceProject());
      setStatus(t("settings.backupOk", localeId()));
    } catch {
      setStatus(t("settings.backupFail", localeId()));
    }
  }

  async function retryCurrentDocumentPersistence(): Promise<void> {
    if (!documentSession || retryingPersistence()) return;
    setRetryingPersistence(true);
    const saved = await documentSession.retryPersistence();
    setRetryingPersistence(false);
    if (!saved) return;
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
    try {
      sessionStorage.removeItem(`cs:freePlay:${props.project.id}`);
    } catch {
      /* private */
    }
    persistWorkspaceMode("mission", m.id);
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
      persistWorkspaceMode("mission", next.id);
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
      circuitLibrary(),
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
    if (role() === "viewer") {
      setStatus(t("banner.viewerStatus", localeId()));
      return;
    }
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
    const placement = buildBlueprintPlacement(bp, origin);
    const created: string[] = [];
    for (const c of placement.components) {
      const opts: Parameters<typeof placeComponent>[3] = { rotation: c.rotation };
      if (c.label !== undefined) opts.label = c.label;
      if (c.variant !== undefined) opts.variant = c.variant;
      if (c.locked !== undefined) opts.locked = c.locked;
      if (c.refCircuitId !== undefined) opts.refCircuitId = c.refCircuitId;
      if (c.zIndex !== undefined) opts.zIndex = c.zIndex;
      if (c.code !== undefined) opts.code = c.code;
      if (c.inputValue !== undefined) opts.inputValue = c.inputValue;
      if (c.layerId !== undefined) opts.layerId = c.layerId;
      const id = placeComponent(
        binding,
        c.typeId,
        { x: c.x, y: c.y },
        opts,
      ) as string;
      created.push(id);
    }
    for (const w of placement.wires) {
      const pts: { x: number; y: number }[] = [];
      for (let i = 0; i + 1 < w.points.length; i += 2) {
        pts.push({ x: w.points[i]!, y: w.points[i + 1]! });
      }
      if (pts.length >= 2) {
        const options: Parameters<typeof addWire>[2] = {};
        if (w.bitWidth !== undefined) options.bitWidth = w.bitWidth;
        if (w.label !== undefined) options.label = w.label;
        if (w.layerId !== undefined) options.layerId = w.layerId;
        addWire(binding, pts, options);
      }
    }
    setSelectedIds(created);
    setBlueprintStamp(null);
    setTool("select");
    setStatus(t("status.placeArmed", localeId()).replace("{name}", bp.name));
    refresh();
    queueMicrotask(() => runSim());
  }


  function enterModule(component: YComponent) {
    if (component.typeId !== "C-SUBCIRCUIT" || !component.refCircuitId) return;
    const stack = pushModuleParent(props.project.id, props.circuitId);
    setModuleStack(stack);
    props.onSelectCircuit(component.refCircuitId);
    setStatus(t("status.openModule", localeId()).replace("{name}", component.label || "child"));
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
        enterModule(comp);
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

  function runCoachAction() {
    const activeBinding = binding;
    if (!activeBinding) return;
    runPostBossCoachAction({
      actions: {
        readComponents: () => listComponents(activeBinding),
        readWires: () => listWires(activeBinding),
        dispatch: dispatchDocumentCommand,
      },
      locale: localeId(),
      getMission: activeMission,
      getBossPhase: bossPhase,
      getCompletedMissions: completedMissions,
      setPredictionLocked,
      setStatus,
      setTool,
      setImplementationLevel: setImplLevel,
      setInspectorTab,
      setRightOpen,
      setRightPanelOpen,
      setSelectedIds,
      completeMission: completeMissionFoundry,
      grantAchievement,
      runMissionCheck: () => (runMissionCheckRef.current ?? runMissionCheck)(),
    });
  }


  return (
    <ErrorBoundary
      fallback={(err, reset) => (
        <div class="grid h-full place-items-center p-6" data-studio-crash role="alert">
          <div class="max-w-md rounded-2xl border border-rose-500/40 bg-rose-500/10 p-5 shadow-xl">
            <div class="text-[12px] font-700 uppercase tracking-[0.08em] text-rose-200/90">{t("studio.crashTitle", localeId())}</div>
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
      <div class="cs-studio-shell">
      <h1 class="sr-only">{t("chrome.circuitStudio", localeId())}</h1>
      <WorkspaceStateBar
        locale={localeId()}
        hydration={hydrationState()}
        persistenceError={persistenceError() !== null}
        retryingPersistence={retryingPersistence()}
        persisted={persistedRevision() >= documentRevision()}
        online={online()}
        readOnly={role() === "viewer"}
        largeDocument={needsLargeDocumentAdvisory(componentCount(), wireCount())}
        performanceMode={perfMode()}
        onRetryPersistence={() => void retryCurrentDocumentPersistence()}
        onExportBackup={downloadCurrentWorkspaceBackup}
        onEnablePerformanceMode={() => setPerfMode(true)}
        remoteMode={collaborationState().mode}
        remotePeerCount={collaborationState().peerCount}
      />
    <div
      class="cs-studio h-full min-h-0"
      inert={hydrationState() === "loading" || collaborationState().mode === "connecting"}
      aria-busy={hydrationState() === "loading" || collaborationState().mode === "connecting"}
      data-hydration-state={hydrationState()}
      data-tool={tool()}
      data-blueprint={blueprintMode() || activeMission()?.scaffold === "blueprint" ? "true" : "false"}
      data-clean-mode={cleanMode() ? "true" : "false"}
      data-perf-mode={perfMode() ? "true" : "false"}
      data-ui-scale={uiScale()}
      data-deck-mode={deckMode() ? "true" : "false"}
      data-reduce-motion={forceReduceMotion() ? "true" : "false"}
      data-compact-shell={compactShell() ? "true" : "false"}
      data-scaffold={missionAssist().id}
      aria-label={t("chrome.circuitStudio", localeId())}
      role="application"
      tabIndex={0}
      data-panning={drag()?.kind === "pan" ? "true" : "false"}
      data-stamp-mode={armedFoundryMod() ? "1" : "0"}
      data-wire-mode={tool() === "wire" ? "1" : "0"}
      data-component-count={String(componentCount())}
      data-wire-count={String(binding ? listWires(binding).length : 0)}
      data-component-ids={JSON.stringify(components().map(({ id }) => String(id)))}
      data-wire-ids={JSON.stringify((binding ? listWires(binding) : []).map(({ id }) => String(id)))}
      data-selected-wire-points={JSON.stringify((binding ? listWires(binding) : []).find((wire) => selectedWireIds().includes(String(wire.id)))?.points ?? [])}
      data-wire-preview-valid={wireConnectionPreview() ? String(wireConnectionPreview()!.valid) : ""}
      data-wire-preview-reason={wireConnectionPreview() ? connectionVerdictCopy(wireConnectionPreview()!) : ""}
      data-selection-count={String(selectedIds().length)}
      data-undo-depth={String(undo?.undoManager.undoStack.length ?? 0)}
      data-sim-running={simRunning() ? "1" : "0"}
      data-erc-error-count={String(ercIssues().filter((issue) => issue.severity === "error").length)}
      data-erc-warning-count={String(ercIssues().filter((issue) => issue.severity === "warning").length)}
      data-simulation-backend={simulationDiagnostic().backend}
      data-simulation-limitations={simulationDiagnostic().limitations.join(",")}
      data-simulation-reason={simulationDiagnostic().reason ?? ""}
      data-place-ready={placeGestureReady() ? "true" : "false"}
      data-document-revision={String(documentRevision())}
      data-persisted-revision={String(persistedRevision())}
      data-document-persisted={persistedRevision() >= documentRevision() ? "true" : "false"}
      data-observed-values={JSON.stringify(observedComponentValues())}
      onKeyDown={onKeyDown}
      onKeyUp={onKeyUp}
      onPointerDown={(e) => {
        if (!(e.target as HTMLElement | null)?.closest?.("[data-selection-context-menu]")) setSelectionMenu(null);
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
          class="z-[55] border-b px-3 py-1.5 text-center text-[12px]"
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
            <span class="ml-2 font-mono text-[12px] opacity-80">t={simTimePs()}ps</span>
          </Show>
        </div>
      </Show>

            {/* Tools moved to floating bottom dock */}

{/* Assets / Layers */}
      <Show when={leftPanelOpen()}>
      <aside
        class="cs-panel cs-studio-left"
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
          <AssetPalettePanel
            locale={localeId()}
            query={assetQuery()}
            focusIndex={paletteFocus()}
            groups={paletteGroups()}
            flatItems={flatPalette()}
            collapsedGroups={libCollapsed()}
            iconOnly={iconOnlyAssets()}
            placeType={placeType()}
            tool={tool()}
            activeMission={activeMission()}
            components={components()}
            onQueryChange={(query) => {
              setAssetQuery(query);
              setPaletteFocus(0);
            }}
            onFocusChange={setPaletteFocus}
            onGroupCollapsedChange={(groupId, collapsed) =>
              setLibCollapsed((groups) => ({ ...groups, [groupId]: collapsed }))
            }
            onChoose={(item) => choosePlaceType(item.typeId)}
          />
        </Show>
        <Show when={leftPanel() === "layers"}>
          <LayersPanel
            objectTreeFocusRequest={treeFocusRequest()}
            locale={localeId()}
            layers={circuitLayers()}
            activeLayerId={activeLayerId()}
            components={components()}
            wires={wires()}
            nodeByCompPin={nodeByCompPin()}
            values={simValues()}
            selectedIds={selectedIds()}
            selectedWireIds={selectedWireIds()}
            hierarchy={[
              projectLive().circuits[0]?.name ?? "Main",
              ...moduleStack().map((id) => projectLive().circuits.find((circuit) => circuit.id === id)?.name ?? id),
            ]}
            ghostOtherLayers={ghostOtherLayers()}
            ownership={ownershipState()}
            ownershipFrontier={ownershipFrontierSnap()}
            achievements={achievements()}
onOpenSupport={openSettingsSupport}
            onGhostOtherLayersChange={(ghost) => {
              setGhostOtherLayers(ghost);
              refresh();
            }}
            onAddLayer={() => {
              if (!binding) return;
              const layer = addLayer(binding, t("layers.floorName", localeId()).replace("{n}", String(circuitLayers().length)));
              selectLayer(layer.id);
            }}
            onToggleLayerVisibility={(layerId) => {
              if (!binding) return;
              setLayers(binding, circuitLayers().map((layer) =>
                layer.id === layerId ? { ...layer, visible: layer.visible === false } : layer,
              ));
              syncLayersFromDoc();
              refresh();
            }}
            onSelectLayer={selectLayer}
            onSelectComponent={(componentId) => {
              setSelectedIds([componentId]);
              setTool("select");
              setInspectorTab("props");
              setRightPanelOpen(true);
              queueMicrotask(() => {
                refresh();
                fitSelection();
              });
            }}
            onToggleComponent={(componentId) => {
              setSelectedIds((current) => current.includes(componentId)
                ? current.filter((id) => id !== componentId)
                : [...current, componentId]);
              setSelectedWireIds([]);
              setTool("select");
            }}
            onSelectWire={(wireId) => {
              setSelectedIds([]);
              setSelectedWireIds([wireId]);
              setTool("select");
              queueMicrotask(() => refresh());
            }}
            onPlacePocketModule={placePocketModule}
            onPlaceCpuFactory={() => placeCpuFactory("rv32i-single")}
          />
        </Show>
        <Show when={leftPanel() === "versions"}>
          <VersionHistoryPanel
            locale={localeId()}
            name={versionName()}
            versions={versions()}
            diff={versionDiff()}
            comparedVersionId={compareVersionId()}
            onNameChange={setVersionName}
            onSave={saveNamedVersion}
            onOpenSupport={() => {
              setSettingsSupportOpen(true);
              setSettingsOpen(true);
              setStatus(t("status.openSupportFaq", localeId()));
              queueMicrotask(() => {
                document.querySelector<HTMLElement>("[data-settings-support]")?.scrollIntoView({ block: "nearest" });
                document.querySelector<HTMLElement>('[data-support-faq="progress"]')?.scrollIntoView({ block: "nearest" });
              });
            }}
            onClearDiff={() => {
              setVersionDiff(null);
              setCompareVersionId(null);
            }}
            onCompare={compareNamedVersion}
            onRestore={restoreNamedVersion}
          />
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
            <LucideHouse size={16} strokeWidth={1.8} aria-hidden="true" />
          </A>

          <div class="flex min-w-0 shrink items-center gap-1">
            <select
              class="h-8 min-w-0 max-w-[11rem] truncate rounded-lg border-0 bg-transparent px-2 text-[13px] font-semibold tracking-normal outline-none hover:bg-accent"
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
                class="ml-1 flex max-w-[14rem] items-center gap-0.5 overflow-hidden text-[12px] text-muted-foreground"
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
              <LucidePlus size={16} strokeWidth={1.8} aria-hidden="true" />
            </button>
          </div>

          <div class="mx-1 hidden h-5 w-px bg-border sm:block" />

          <div class="hidden items-center gap-0.5 sm:flex">
            <button type="button" class="cs-rail-btn size-8" data-undo title={`${t("chrome.undo", localeId())} (⌘Z)`} aria-label={t("chrome.undo", localeId())} disabled={!canUndo()} onClick={() => { undo?.undo(); }}>
              <LucideUndo2 size={16} strokeWidth={1.8} aria-hidden="true" />
            </button>
            <button type="button" class="cs-rail-btn size-8" data-redo title={`${t("chrome.redo", localeId())} (⌘⇧Z)`} aria-label={t("chrome.redo", localeId())} disabled={!canRedo()} onClick={() => { undo?.redo(); }}>
              <LucideRedo2 size={16} strokeWidth={1.8} aria-hidden="true" />
            </button>
          </div>

          <div class="flex-1" />

          <span class="mr-1 hidden max-w-[14rem] truncate text-[12px] text-muted-foreground md:inline" role="status" aria-live="polite">{status()}</span>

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
            <Show when={muteSimSound()} fallback={<LucideVolume2 size={16} strokeWidth={1.8} aria-hidden="true" />}>
              <LucideVolumeX size={16} strokeWidth={1.8} aria-hidden="true" />
            </Show>
          </button>
          <button
            type="button"
            class="cs-rail-btn size-8 shrink-0"
            title={`${t("chrome.pause", localeId())} (Esc)`}
            aria-label={t("chrome.pauseStudio", localeId())}
            data-studio-pause
            onClick={() => setPausedStudio(true)}
          >
            <LucidePause size={16} strokeWidth={1.8} aria-hidden="true" />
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
              <LucideEllipsis size={16} strokeWidth={1.8} aria-hidden="true" />
            </button>
            <MoreCommandMenu
              open={moreOpen()}
              locale={localeId()}
              aiEnabled={missionAssist().aiEnabled}
              onCommand={(command) => {
                setMoreOpen(false);
                if (command === "run") runSim();
                else if (command === "mission") setMissionOpen(true);
                else if (command === "debug") {
                  setInspectorTab("debug");
                  setRightPanelOpen(true);
                  window.dispatchEvent(new CustomEvent("cs:open-debug"));
                } else if (command === "vhdl") exportVhdl();
                else if (command === "verilog") exportVerilog();
                else if (command === "blif") exportBlif();
                else if (command === "ai") runAgentBuilder();
                else if (command === "blueprint") saveBlueprint();
                else if (command === "fold") void foldModule();
                else if (command === "achievements") {
                  setLeftPanel("layers");
                  setStatus(t("menu.achievementsStatus", localeId()));
                } else if (command === "settings") setSettingsOpen(true);
                else if (command === "support") {
                  setSettingsSupportOpen(true);
                  setSettingsOpen(true);
                  setStatus(t("status.openSupportFaq", localeId()));
                  queueMicrotask(() => {
                    document.querySelector<HTMLElement>("[data-settings-support]")?.scrollIntoView({ block: "nearest" });
                    document.querySelector<HTMLElement>('[data-support-faq="softlock"]')?.scrollIntoView({ block: "nearest" });
                  });
                } else if (command === "reset") {
                  setSettingsSupportOpen(true);
                  setSettingsOpen(true);
                  setStatus(t("status.openSupportBeforeReset", localeId()));
                } else if (command === "checkpoint") saveVersion();
              }}
            />
      <StudioSettingsPanel
        open={settingsOpen()}
        locale={localeId()}
        getBackupProject={currentWorkspaceProject}
        desktopInfo={desktopInfo()}
        playMs={playMs()}
        supportOpen={settingsSupportOpen()}
        unlockedAchievements={achievements().unlocked}
        cleanMode={cleanMode()}
        performanceMode={perfMode()}
        stayOnClear={stayOnClear()}
        reduceMotion={forceReduceMotion()}
        muted={muteSimSound()}
        deckMode={deckMode()}
        uiScale={uiScale()}
        onClose={() => setSettingsOpen(false)}
        onSupportOpenChange={setSettingsSupportOpen}
onOpenSupport={openSettingsSupport}
        onCleanModeChange={setCleanMode}
        onPerformanceModeChange={(enabled) => {
          setPerfMode(enabled);
          try { localStorage.setItem("circuit-studio.perf", enabled ? "1" : "0"); } catch { /* */ }
        }}
        onStayOnClearChange={(enabled) => {
          setStayOnClear(enabled);
          try { localStorage.setItem("circuit-studio.stayOnClear", enabled ? "1" : "0"); } catch { /* */ }
        }}
        onReduceMotionChange={(enabled) => {
          setForceReduceMotion(enabled);
          persistReduceMotion(enabled);
        }}
        onMutedChange={(enabled) => {
          setMuteSimSound(enabled);
          try { localStorage.setItem("circuit-studio.mute", enabled ? "1" : "0"); } catch { /* */ }
        }}
        onDeckModeChange={(enabled) => {
          setDeckMode(enabled);
          persistDeckMode(enabled);
        }}
        onUiScaleChange={(scale) => {
          setUiScale(scale);
          persistUiScale(scale);
        }}
        onLocaleChange={(id) => {
          setLocale(id);
          setLocaleId(id);
          setStatus(id === "pt-BR" ? t("status.languagePt", id) : t("status.languageEn", id));
        }}
        onStatus={setStatus}
        onResetCertification={() => {
          if (!confirm(t("confirm.resetCertShort", localeId()))) return;
          resetLocalProgress("progress");
          resetCoreLabPass();
          setCompletedMissions([]);
          setCampaignTick((value) => value + 1);
          setStatus(t("status.progressResetHome", localeId()));
          window.location.href = "/";
        }}
        onResetProgress={() => {
          if (!confirm(t("confirm.resetCertDevice", localeId()))) return;
          resetLocalProgress("progress");
          setStatus(t("status.progressResetQuest", localeId()));
          location.reload();
        }}
        onResetProgressAndPrefs={() => {
          if (!confirm(t("confirm.resetCertAndPrefs", localeId()))) return;
          resetLocalProgress("progress_and_prefs");
          setStatus(t("status.progressResetQuest", localeId()));
          location.reload();
        }}
        onResetAll={resetAllProgress}
      />

          </div>

          <button
            type="button"
            class="cs-rail-btn size-8 shrink-0"
            aria-label={t("chrome.share", localeId())}
            title={t("chrome.share", localeId())}
            onClick={() => {
              setRightPanelOpen(true);
              setInspectorTab("share");
            }}
            data-open-share
          >
            <LucideShare2 size={16} strokeWidth={1.8} aria-hidden="true" />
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
          <BoardEmptyState
            locale={localeId()}
            visible={isEmpty() && !clearedToast()}
            blueprint={blueprintMode() || activeMission()?.scaffold === "blueprint"}
            insideModule={moduleStack().length > 0}
            onPlaceStarter={seedDemo}
            onLeaveModule={leaveParentModule}
onOpenSupport={openSettingsSupport}
            onFocusBlueprint={() => {
              setInspectorTab("mission"); setRightPanelOpen(true);
              queueMicrotask(() => document.querySelector<HTMLTextAreaElement>("[data-blueprint-answer]")?.focus());
            }}
          />

          <BoardProgressToasts
            achievement={achToast() ? { ...achToast()!, blurb: achToast()!.blurb || undefined } : null}
            achievementKicker={t("rail.achievement", localeId())}
            achievementSaved={t("ach.savedLocal", localeId())}
            achievementSupport={t("ach.toastSupport", localeId())}
            ghost={ghostToast() && !celebrate() ? {
              text: ghostToast()!,
              kicker: t("status.ghostKicker", localeId()),
              goalLabel: t("ghost.tipGoal", localeId()),
              blurb: t("ghost.tipBlurb", localeId()),
              support: t("ghost.tipSupport", localeId()),
            } : null}
            celebration={celebrate() ? {
              fanfare: clearFanfareKind(),
              kicker: clearFanfareKind() === "clear"
                ? t("toast.bridgeHolds", localeId())
                : clearFanfareLabel(clearFanfareKind(), localeId() === "pt-BR" ? "pt-BR" : "en"),
              title: activeMission()
                ? missionCopy(activeMission()!.id, localeId(), activeMission()!).title
                : t("toast.levelCleared", localeId()),
              budget: budgetCoachCopy(boardBudget(), activeMission()?.budget, localeId()) ??
                t("budget.freeCost", localeId())
                  .replace("{g}", String(boardBudget().gates))
                  .replace("{w}", String(boardBudget().wires))
                  .replace("{d}", String(boardBudget().delay)),
              ghostBest: activeMission() && foundryFloor().ghosts[activeMission()!.id]
                ? t("ghost.bestLine", localeId())
                  .replace("{gates}", String(foundryFloor().ghosts[activeMission()!.id]!.gates))
                  .replace("{wires}", String(foundryFloor().ghosts[activeMission()!.id]!.wires))
                  .replace("{delay}", String(foundryFloor().ghosts[activeMission()!.id]!.delay))
                : null,
              nextLabLabel: clearNextLabId() ? (() => {
                const id = clearNextLabId()!;
                const beat = labBeatForCapsule(currentStage(completedMissions()), id, localeId());
                const title = capsuleTitle(id, localeId());
                return beat
                  ? `${t("clear.nextLabBeat", localeId()).replace("{beat}", String(beat.beat)).replace("{beats}", String(beat.beats)).replace("{theme}", beat.theme ? ` · ${beat.theme}` : "")} · ${title}`
                  : `${t("clear.nextLabStep", localeId())} · ${title}`;
              })() : null,
            } : null}
            celebrationTruthGreen={t("toast.truthGreen", localeId())}
            celebrationSupport={t("toast.celebrateSupport", localeId())}
            nextUnlock={nextUnlockToast() && !clearedToast() ? {
              title: nextUnlockToast()!,
              kicker: t("toast.unlockedPath", localeId()),
              support: t("toast.nextUnlockSupport", localeId()),
            } : null}
            seedRescue={!stuckOpen() && !hasPrimaryAssembleCoach(activeMission()?.id) && needsSeedRescue({
              mission: activeMission(),
              componentCount: components().length,
              gateCount: components().filter((component) =>
                component.typeId !== "C-INPUT" && component.typeId !== "C-OUTPUT" && component.typeId !== "C-CLOCK"
              ).length,
              predictionLocked: getPredictionLocked(),
            }) ? {
              kicker: t("coach.firstHourRescue", localeId()),
              title: t("coach.boardEmpty", localeId()),
              description: t("coach.placeSeed", localeId()),
              softlockTip: FIRST_HOUR_SOFTLOCK_TIP,
              action: `${t("coach.placeStarter", localeId())} ${activeMission() ? missionCopy(activeMission()!.id, localeId(), activeMission()!).title : t("coach.missionFallback", localeId())}`,
              support: t("coach.seedRescueSupport", localeId()),
            } : null}
            tip={notTipSnap()}
onOpenSupport={openSettingsSupport}
            onOpenNextLab={() => {
              const id = clearNextLabId();
              if (id) openMissionById(id, { forceSeed: true });
              setClearNextLabId(null);
              setCelebrate(false);
            }}
            onSeedMission={() => {
              const mission = activeMission();
              if (mission) openMissionById(mission.id, { forceSeed: true });
            }}
          />
          
            <BuildRescueToast
              locale={localeId()}
              visible={
                !hasPrimaryAssembleCoach(activeMission()?.id) &&
                needsBuildRescue({
                  mission: activeMission(),
                  components: components(),
                  predictionLocked: !!predLockedUi(),
                  failCount: stuckState().fails,
                  wireCount: wireCount(),
                  forgeOpened: hasCmosForgeOpened(),
                  implLevel: implLevel(),
                  blueprintComplete: typeof document !== "undefined" && document.documentElement.dataset.blueprintComplete === activeMission()?.id,
                  completedIds: loadMissionProgress().completed.map(String),
                  coreLabOk: coreLabPassed("sum3"),
                })
              }
              missionId={activeMission()?.id ?? null}
              codeMode={activeMission()?.id === "sf.code-and" || (components().some((component) => component.typeId === "C-CODE") && !recommendedPlaceType(activeMission(), components()))}
              wireReady={(() => {
                const comps = components().map((component) => ({ id: String(component.id), typeId: component.typeId, x: component.x, y: component.y, label: component.label }));
                const wires = Array.from({ length: wireCount() }, () => ({ points: [0, 0, 1, 1] }));
                return needsFirstLightWireBridge(activeMission()?.id, comps, wires) || needsAndWireBridge(activeMission()?.id, comps, wires) || needsOrCoverWireBridge(activeMission()?.id, comps, wires) || needsBinarySpineWireBridge(activeMission()?.id, comps, wires) || needsMuxSpineWireBridge(activeMission()?.id, comps, wires);
              })()}
              staticReview={activeMission()?.scaffold === "blueprint" || activeMission()?.kind === "static_cert"}
              bossStatic={activeMission()?.id === "sf.gate1-boss" && bossPhase() === "static"}
              recommendedType={recommendedPlaceType(activeMission(), components()) ?? null}
              predictionRequired={!!activeMission()?.requirePrediction && !predLockedUi() && !getPredictionLocked() && !hasPrimaryAssembleCoach(activeMission()?.id)}
              tip={notTipSnap()}
              onOpenPrediction={() => {
                setRightOpen(true);
                setInspectorTab("mission");
                queueMicrotask(() => {
                  document.querySelector<HTMLElement>("[data-pred-coach]")?.scrollIntoView({ block: "nearest", behavior: "smooth" });
                  document.querySelector<HTMLElement>("[data-pred-outputs] button, [data-pred-out] button")?.focus?.();
                });
                setStatus(t("status.questPickY", localeId()));
              }}
              onArmBuild={() => {
                const recommended = recommendedPlaceType(activeMission(), components());
                if (recommended) {
                  choosePlaceType(recommended);
                  setStatus(t("status.clickPlace", localeId()).replace("{name}", recommended.replace(/^C-/, "")));
                  return;
                }
                if (!binding) return;
                const code = listComponents(binding).find((component) => component.typeId === "C-CODE");
                if (!code) return;
                setSelectedIds([code.id as string]);
                setInspectorTab("props");
                setRightPanelOpen(true);
                setTool("select");
                setStatus(t("status.editCodeBody", localeId()));
                refresh();
              }}
              onOpenSupport={() => {
                setSettingsSupportOpen(true);
                setSettingsOpen(true);
                setStatus(t("status.openSupportFaq", localeId()));
                queueMicrotask(() => {
                  document.querySelector<HTMLElement>("[data-settings-support]")?.scrollIntoView({ block: "nearest" });
                  document.querySelector<HTMLElement>('[data-support-faq="softlock"]')?.scrollIntoView({ block: "nearest" });
                });
              }}
            />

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
                      onClick={runCoachAction}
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
                        class="mt-1 rounded border border-sky-500/20 bg-sky-500/10 px-2 py-1 text-[12px] leading-snug"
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

          
          
          
          <BoardCoachOverlays
            primary={!isEmpty() && primaryNext() ? {
              verb: primaryNext()!.verb,
              label: localizePrimaryNextLabel(primaryNext()!.label, localeId()),
              detail: localizePrimaryNextDetail(primaryNext()!.detail, localeId()),
            } : null}
            tip={notTipSnap()}
            hierarchy={hierarchyBlock() ? {
              label: localizeHierarchyReliefLabel(hierarchyReliefLabel(hierarchyBlock()!), localeId()),
              message: localizeHierarchyMessage(hierarchyBlock()!, localeId()),
              hint: localizeHierarchyReliefHint(hierarchyReliefHint(hierarchyBlock()!), localeId()),
              fold: t("status.foldRelief", localeId()),
              support: t("status.hierarchySupportFaq", localeId()),
              tipBlurb: t("hierarchy.tipBlurb", localeId()),
              tipSupport: t("hierarchy.tipSupport", localeId()),
            } : null}
            mode={armedFoundryMod() ? {
              kind: "stamp",
              goal: t("chrome.stampModeGoal", localeId()).replace("{name}", armedFoundryMod()!.name),
              blurb: t("chrome.stampModeBlurb", localeId()),
              support: t("chrome.stampModeSupport", localeId()),
            } : !pausedStudio() && tool() === "wire" ? {
              kind: "wire",
              goal: t("chrome.wireModeGoal", localeId()),
              blurb: t("chrome.wireModeBlurb", localeId()),
              support: t("chrome.wireModeSupport", localeId()),
            } : !pausedStudio() && tool() === "place" ? {
              kind: "place",
              goal: t("chrome.placeModeGoal", localeId()),
              blurb: t("chrome.placeModeBlurb", localeId()),
              support: t("chrome.placeModeSupport", localeId()),
            } : null}
            inventory={foundryFloor().modules.length ? {
              title: t("status.foundryInvTitle", localeId()),
              hint: t("status.foundryInvHint", localeId()),
              support: t("status.foundryInvSupport", localeId()),
              modules: foundryFloor().modules.slice(0, 8).map((module) => ({
                id: module.id,
                ref: module.ref,
                name: module.name || module.ref,
                armed: armedFoundryMod()?.id === module.id || armedFoundryMod()?.ref === module.ref,
                title: t("status.foundryStampTitle", localeId()).replace("{name}", module.name || module.ref),
              })),
            } : null}
            onPrimary={runPrimaryNext}
            onFold={() => {
              if (!selectedIds().length) {
                setStatus(t("status.hierarchyFoldHint", localeId()));
                return;
              }
              void foldModule();
            }}
            onArmModule={armFoundryModule}
onOpenSupport={openSettingsSupport}
          />

          <BoardDecisionOverlays
            wall={wallMeterSnap() ? {
              jobTitle: wallMeterSnap()!.jobTitle,
              chips: wallMeterSnap()!.chips,
              stampBlurb: wallMeterSnap()!.stamp?.blurb ?? null,
              stampLabel: t("status.stampWidth", localeId()),
              chainLabel: t("status.chainWidth", localeId()),
              support: t("status.wallMeterSupport", localeId()),
              tipBlurb: t("width.tipBlurb", localeId()),
              tipSupport: t("width.tipSupport", localeId()),
            } : null}
            path={null}
            tip={notTipSnap()}
            onStamp={stampWidthModules}
            onChain={chainWidthModules}
            onContinuePath={() => {}}
            onShowPaths={() => {}}
onOpenSupport={openSettingsSupport}
          />
          <SequentialCoachPanel
            locale={localeId()}
            visible={!!seqCoachSnap() && !labDockOpenChrome()}
            level={seqCoachSnap()?.level ?? 0}
            labelsRequired={missionWantsSeqLabels(activeMission())}
            edges={edgeWaveStrip().edges}
            timing={timingCoachSnap()}
onOpenSupport={openSettingsSupport}
            onAddClock={() => setStatus(t("status.placeClockRegister", localeId()))}
            onDistributeClock={distributeClockTree}
            onStepEdge={stepClockEdge}
            onTick={() => {
              if (!simRunning()) setSimRunning(true);
              try { runSim(); } catch { /* */ }
              const values = sampleSeqLabeledValues();
              setEdgeWave([]);
              setEdgeWave((wave) => pushEdgeWaveSample(wave, { t: 1, edge: "tick", values: { ...values, CLK: String(clockPhase()), D: values.D ?? values.d ?? "0" } }));
            }}
          />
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
<MissionClearedToast
            locale={localeId()}
            model={(() => {
              const cleared = clearedToast();
              if (!cleared) return null;
              const nextMission = MISSIONS.find((mission) => mission.id === cleared.nextId) ?? (cleared.nextId ? { id: cleared.nextId } : null);
              const nextTrack = nextMission ? missionTrackOf(nextMission) ?? "lab" : "lab";
              return {
                title: cleared.title,
                nextTitle: cleared.nextTitle ?? null,
                nextId: cleared.nextId ?? null,
                nextTrack,
                nextLabel: clearAdvanceLabel(clearAdvanceLeft(), `${t("clear.nextMissionBtn", localeId())}${cleared.nextTitle ? ` · ${cleared.nextTitle}` : ""}`),
                takeaway: cleared.takeaway ?? null,
                pathChoiceNeeded: pathChoiceNeeded(),
                offerFold: !!cleared.offerFold,
                spineDone: !!cleared.spineDone,
                tip: notTipSnap(),
              };
            })()}
onOpenSupport={openSettingsSupport}
            onFoldModule={() => {
              if (!binding) return;
              setSelectedIds(listComponents(binding).filter((component) => component.typeId !== CONTRACT_TYPE).map((component) => component.id as string));
              void foldModule().then(() => setClearedToast((current) => current ? { ...current, offerFold: false } : current));
            }}
            onNextMission={() => {
              const id = clearedToast()?.nextId;
              setClearedToast(null);
              if (!id) return;
              try { goNextMission(); } catch { openMissionById(id, { forceSeed: true }); }
            }}
            onEnterFreePlay={() => {
              setClearedToast(null);
              setActiveMission(null);
              try { setActiveMissionId(""); } catch { /* optional */ }
              try {
                sessionStorage.removeItem(`cs:mission:${props.project.id}`);
                sessionStorage.setItem(`cs:seed:${props.project.id}`, "blank");
                sessionStorage.setItem(`cs:freePlay:${props.project.id}`, "1");
              } catch { /* private */ }
              try { saveMissionProgress({ ...loadMissionProgress(), activeId: "" }); } catch { /* ignore */ }
              persistWorkspaceMode("freeplay");
              setBlueprintMode(false);
              setMissionCheck(null);
              setInspectorTab("mission");
              setRightPanelOpen(true);
              setStatus(t("status.spineComplete", localeId()) + " · " + t("status.freePlay", localeId()));
            }}
            onKeepReviewing={() => setClearedToast(null)}
          />

          <BoardDecisionOverlays
            wall={null}
            path={pathChoiceNeeded() ? {
              kicker: t("clear.certComplete", localeId()),
              title: t("path.chooseToast", localeId()),
              description: t("rail.unlockStage1Mit", localeId()),
              goal: t("toast.pathChoiceGoal", localeId()),
              blurb: t("toast.pathChoiceBlurb", localeId()),
              tipSupport: t("toast.pathChoiceSupport", localeId()),
              continueLabel: t("cta.continueBoolean", localeId()),
              allPathsLabel: t("cta.seeAllPaths", localeId()),
              support: t("path.choiceSupport", localeId()),
            } : null}
            tip={null}
            onStamp={() => {}}
            onChain={() => {}}
            onContinuePath={() => {
              setClearedToast(null);
              chooseArchitecturePath("logic_only", "standard");
              setCampaignTick((value) => value + 1);
              grantAchievement("path_walker");
              const campaign = loadCampaign();
              const stage = currentStage(campaign.completed || completedMissions());
              openMissionById(String(stage?.labPath?.[0] ?? "sf.alu-or"), { forceSeed: true });
              setStatus(t("status.pathLogicCraft", localeId()));
              setInspectorTab("mission");
              setRightOpen(true);
            }}
            onShowPaths={() => {
              setClearedToast(null);
              setInspectorTab("mission");
              setRightOpen(true);
              setStatus(t("status.questArchCards", localeId()));
            }}
onOpenSupport={openSettingsSupport}
          />

          <PostBossCoachCard
            visible={shouldShowPostBossCoach(
              activeMission()?.id ?? null,
              new Set(loadMissionProgress().completed.map(String).concat(completedMissions())),
              stuckOpen() || !!clearedToast(),
              coreLabPassed("sum3"),
            )}
            kicker={(() => {
              const stage = postBossCoachStage(activeMission()?.id ?? "");
              if (stage === "core") return "Core lab";
              if (stage === "first") return t("coach.firstHour", localeId());
              if (stage === "timing") return "Timing";
              if (stage === "register") return "Register";
              return t("coach.stageN", localeId()).replace("{n}", String(stage));
            })()}
            title={coachTitleLabel(activeMission()?.id ?? "", localeId())}
            action={activeMission()?.id === "sf.gate1-boss"
              ? gate1BossCtaLabel(bossPhase(), localeId())
              : coachCtaLabel(activeMission()?.id ?? "", localeId())}
            onAction={runCoachAction}
          />
<StuckHelpToast
            locale={localeId()}
            visible={stuckOpen() && !!activeMission()}
            failureCount={stuckState().fails}
            signature={stuckState().lastSig}
            tip={notTipSnap()}
            whyAvailable={stuckState().lastSig === "oscillation" || !!(missionCheck()?.failOutputs?.length || lastFailTrace()?.outs?.length)}
            nextLabLabel={(() => {
              const id = clearNextLabId() || labHint()?.stepId;
              if (!id) return null;
              const beat = labBeatForCapsule(currentStage(completedMissions()), id, localeId());
              return beat ? t("stuck.labPathBeat", localeId()).replace("{beat}", String(beat.beat)).replace("{beats}", String(beat.beats)).replace("{theme}", beat.theme ? ` · ${beat.theme}` : "") : t("stuck.labPath", localeId());
            })()}
            supportTopic={hierarchyBlock() ? "hierarchy" : "softlock"}
            onRestoreSeed={() => { restoreActiveMissionSeed(); setStuckState(emptyStuck()); setStuckOpen(false); }}
            onOpenQuest={() => { setInspectorTab("mission"); setRightPanelOpen(true); setStuckOpen(false); }}
            onOpenPrediction={() => { focusPredictCoach(); setStuckOpen(false); }}
            onOpenWhy={() => {
              if (stuckState().lastSig === "oscillation") { setInspectorTab("debug"); setRightPanelOpen(true); } else askWhyOnFail();
              setStuckOpen(false);
            }}
            onOpenNextLab={() => {
              const id = clearNextLabId() || labHint()?.stepId;
              if (id) openMissionById(id, { forceSeed: true });
              setStuckOpen(false);
            }}
            onResetProgress={() => {
              if (!window.confirm(t("confirm.resetCertDevice", localeId()))) return;
              resetLocalProgress("progress"); setStuckState(emptyStuck()); setStuckOpen(false); setStatus(t("status.progressResetQuest", localeId()));
              try { location.reload(); } catch { /* */ }
            }}
onOpenSupport={openSettingsSupport}
            onDismiss={() => setStuckOpen(false)}
          />
          <StageCompletionToast
            visible={!!stageToast() && !clearedToast()}
            locale={localeId()}
            title={stageToast()}
            unlocks={stageToastUnlocks()}
            nextMissionTitle={stageToastNextId() ? capsuleTitle(stageToastNextId()!, localeId()) : null}
            nextBeat={stageToastNextId() ? (labBeatForCapsule(currentStage(completedMissions()), stageToastNextId(), localeId()) ?? null) : null}
            onOpenProgressSupport={() => {
              setSettingsSupportOpen(true);
              setSettingsOpen(true);
              setStatus(t("status.openSupportFaq", localeId()));
              queueMicrotask(() => {
                document.querySelector<HTMLElement>("[data-settings-support]")?.scrollIntoView({ block: "nearest" });
                document.querySelector<HTMLElement>('[data-support-faq="progress"]')?.scrollIntoView({ block: "nearest" });
              });
            }}
            onStartNext={() => {
              const id = stageToastNextId();
              if (id) openMissionById(id, { forceSeed: true });
              setStageToast(null);
              setStageToastNextId(null);
              setStageToastUnlocks([]);
            }}
          />
          <WorkspaceGuidance
            locale={localeId()}
            desktopInfo={desktopInfo()}
            keyboardTipVisible={keyboardTip() && !gamepadConnected() && !pausedStudio() && !celebrate() && !clearedToast() && !hasPrimaryAssembleCoach(activeMission()?.id)}
            controllerTipVisible={gamepadConnected() && controllerTip() && !pausedStudio()}
            gamepadHintVisible={(gamepadConnected() || deckMode()) && !pausedStudio()}
            gamepadConnected={gamepadConnected()}
            deckMode={deckMode()}
            controllerTip={controllerTip()}
            onOpenDeckSupport={() => {
              setSettingsSupportOpen(true);
              setSettingsOpen(true);
              setStatus(t("status.openSupportFaq", localeId()));
              queueMicrotask(() => {
                document.querySelector<HTMLElement>("[data-settings-support]")?.scrollIntoView({ block: "nearest" });
                document.querySelector<HTMLElement>('[data-support-faq="deck"]')?.scrollIntoView({ block: "nearest" });
              });
            }}
            onDismissKeyboardTip={() => {
              setKeyboardTip(false);
              try { localStorage.setItem("circuit-studio.keyTip", "1"); } catch { /* ignore */ }
            }}
            onDismissControllerTip={() => {
              setControllerTip(false);
              try { localStorage.setItem("circuit-studio.padTip", "1"); } catch { /* ignore */ }
            }}
          />
          <StudioPauseOverlay
            visible={pausedStudio()}
            locale={localeId()}
            deckMode={deckMode()}
            quitConfirm={quitConfirm()}
            onResume={() => setPausedStudio(false)}
            onOpenKeymap={() => {
              setPausedStudio(false);
              setSettingsOpen(true);
              queueMicrotask(() => {
                document.querySelector("[data-keymap-card]")?.scrollIntoView({ block: "nearest", behavior: "smooth" });
              });
            }}
            onOpenSettings={() => {
              setPausedStudio(false);
              setSettingsSupportOpen(false);
              setSettingsOpen(true);
            }}
onOpenSupport={openSettingsSupport}
            onQuitConfirmChange={setQuitConfirm}
          />
          <CollapseFailureToast
            locale={localeId()}
            visible={collapse()}
            model={(() => {
              const mission = activeMission();
              const check = missionCheck();
              const budget = boardBudget();
              const score = factoryScore();
              return {
                kind: failKind(),
                title: mission ? missionCopy(mission.id, localeId(), mission).title : t("fail.structureFailed", localeId()),
                message: check?.message ?? null,
                coach: check ? coachFirstFail(check, mission, localeId()) : "",
                questHint: mission ? scaffoldHintCopy(mission.id, localeId(), buildScaffoldHint(mission) || mission.hint || "") : "",
                budgetFail: !!check?.budgetFail,
                failRow: check?.failRow ?? null,
                failInputs: check?.failIn ?? null,
                failOutputs: check?.failOutputs ?? [],
                notTip: notTipSnap(),
                cmosForgeAvailable: mission?.id === "sf.cmos-inv" && !hasCmosForgeOpened(),
                board: { gates: budget.gates, wires: budget.wires, delay: budget.delay },
                factory: { label: score.label, total: score.total, capacity: score.capacity, blurb: score.blurb },
                focusLabel: focusPref() === "on" ? t("status.focusOn", localeId()) : focusPref() === "off" ? t("status.focusFull", localeId()) : t("status.focusAuto", localeId()),
                budget: mission?.budget ?? null,
              };
            })()}
            onOpenQuestLock={() => {
              setRightOpen(true);
              setInspectorTab("mission");
              queueMicrotask(() => document.querySelector<HTMLElement>("[data-pred-coach]")?.scrollIntoView({ block: "nearest", behavior: "smooth" }));
            }}
            onOpenQuestHint={() => {
              setInspectorTab("mission");
              setRightPanelOpen(true);
              setStatus((activeMission() ? scaffoldHintCopy(activeMission()!.id, localeId(), buildScaffoldHint(activeMission()) || activeMission()!.hint || "") : "") || (missionCheck()?.failRow == null ? t("status.readCoachTip", localeId()) : t("status.checkFailingRow", localeId())));
            }}
            onOpenWhy={askWhyOnFail}
            onFocusPredict={focusPredictCoach}
            onFocusCmosForge={focusCmosForge}
onOpenSupport={openSettingsSupport}
            onCycleFocus={() => {
              const current = focusPref();
              const next = current === "auto" ? "on" : current === "on" ? "off" : "auto";
              setFocusPref(next);
              saveFocusPref(next);
            }}
          />

          <Show when={blueprintStamp()}>
            <div
              class="cs-pill pointer-events-none absolute bottom-14 left-1/2 z-10 -translate-x-1/2 px-3 py-1.5 text-[12px] font-medium text-primary"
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
            simulationDiagnostic={simulationDiagnostic()}
            ercIssues={ercIssues()}
            wave={waveHistory()}
            onToggleWatch={toggleWatch}
            onToggleBreakpoint={(node: string) => {
              const removing = breakpoints().includes(node);
              if (removing) {
                const remaining = { ...prevBreakValues };
                delete remaining[node];
                prevBreakValues = remaining;
              } else {
                const current = packedSimValues()[node]?.bits.join("") ?? simValues()[node];
                if (current !== undefined) prevBreakValues = { ...prevBreakValues, [node]: current };
              }
              setBreakpoints((prev) => removing ? prev.filter((entry) => entry !== node) : [...prev, node]);
              setBreakArmed(false);
            }}
            onInspect={inspectNode}
            onLocateIssue={locateErcIssue}
            onClose={() => setDebugOpen(false)}
            onClearWave={() => {
              waveT = 0;
              setWaveHistory([]);
            }}
            onExportVcd={() => {
              const text = waveSamplesToVcd(waveHistory(), signalNames());
              const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
              const anchor = document.createElement("a");
              anchor.href = url;
              anchor.download = `${props.circuitName.replace(/\W+/g, "_") || "circuit"}.vcd`;
              anchor.click();
              URL.revokeObjectURL(url);
              setStatus(t("status.vcdExported", localeId()));
            }}
          />

          <CanvasCollaborationOverlay
            peers={peers().map((peer) => ({ id: peer.clientID, name: peer.name, color: peer.color, tool: peer.tool, ...peerScreen(peer) }))}
            threads={threads().filter((thread) => !thread.resolved).map((thread) => ({
              id: thread.id,
              label: t("comment.byAuthor", localeId()).replace("{name}", thread.body.slice(0, 24)),
              replyCount: thread.replies.length,
              ...peerScreen({ x: thread.x, y: thread.y }),
            }))}
            onOpenThread={setActiveThreadId}
          />

          <SelectionToolbar
            visible={!debugOpen() && !!ctxPos() && selectedIds().length > 0 && !isEmpty() && tool() === "select"}
            locale={localeId()}
            position={ctxPos()}
            selectedCount={selectedIds().length}
            inputSelected={["C-INPUT", "C-BUTTON", "C-SWITCH"].includes(selectedOne()?.typeId ?? "")
              || /^C-BUS(1|4|8)-INPUT$/.test(selectedOne()?.typeId ?? "")}
            onDuplicate={() => duplicateSelection()}
            onFlipInput={() => selectedOne() && toggleInputDrive(selectedOne()!.id)}
            onDelete={deleteSelection}
            onRotate={() => rotateSelection(90)}
            onGroup={groupSelection}
            onAlignLeft={() => alignSelection("left")}
            onBringFront={() => {
              if (!binding) return;
              bringToFront(binding, selectedIds());
              refresh();
            }}
          />
          <SelectionContextMenu
            open={!!selectionMenu()}
            locale={localeId()}
            position={selectionMenu()}
            selectedCount={selectedIds().length}
            isMac={typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform)}
            canEnterModule={selectedIds().length === 1 && selectedOne()?.typeId === "C-SUBCIRCUIT" && !!selectedOne()?.refCircuitId}
            onClose={() => { setSelectionMenu(null); queueMicrotask(() => canvasEl?.focus({ preventScroll: true })); }}
            onCopy={copySelection}
            onCut={cutSelection}
            onDuplicate={() => duplicateSelection()}
            onDelete={deleteSelection}
            onFrame={fitSelection}
            onEnterModule={() => { const component = selectedOne(); if (component) enterModule(component); }}
            onAlign={alignSelection}
            onDistribute={distributeSelection}
          />
          <Show when={wireConnectionPreview()}>{(preview) =>
            <div
              class="cs-wire-hint"
              classList={{ "is-valid": preview().valid, "is-invalid": !preview().valid }}
              style={{ left: `${(wireHintPosition()?.x ?? 0) + 14}px`, top: `${(wireHintPosition()?.y ?? 0) + 14}px` }}
              role="status"
              aria-live="polite"
              data-wire-connection-hint
            >
              {connectionVerdictCopy(preview())}
            </div>
          }</Show>
          <CanvasToolDock
            locale={localeId()}
            tool={tool()}
            commentMode={commentMode()}
            timedSimulation={timedSim()}
            showValues={showValues()}
            moreOpen={dockMoreOpen()}
            zoomLabel={zoomLabel()}
            onToolChange={(nextTool) => {
              setCommentMode(false);
              setTool(nextTool);
            }}
            onCommentModeChange={(enabled) => {
              setCommentMode(enabled);
              setStatus(enabled ? t("dock.commentOn", localeId()) : t("dock.commentOff", localeId()));
            }}
            onRun={runSim}
            onTimedSimulationChange={(enabled) => {
              setTimedSim(enabled);
              setStatus(enabled ? t("status.timedPathOn", localeId()) : t("status.timedPathOff", localeId()));
              queueMicrotask(() => runSim());
            }}
            onShowValuesChange={(enabled) => {
              setShowValues(enabled);
              setStatus(enabled ? t("status.pinValuesOn", localeId()) : t("status.pinValuesHidden", localeId()));
              queueMicrotask(() => refresh());
            }}
            onOpenDebugger={() => {
              setInspectorTab("debug");
              setRightPanelOpen(true);
              window.dispatchEvent(new CustomEvent("cs:open-debug"));
            }}
            onMoreOpenChange={setDockMoreOpen}
            onOpenParts={() => setLeftPanelOpen(true)}
            onOpenInspector={() => {
              setRightPanelOpen(true);
              setInspectorTab("props");
            }}
            onToggleIconParts={() => setIconOnlyAssets((value) => !value)}
            onToggleGrid={() => {
              setShowGrid((value) => !value);
              refresh();
            }}
            onFrameSelection={fitSelection}
            onZoom={nudgeZoom}
            onResetZoom={resetZoom}
          />
          <p id="circuit-canvas-description" class="sr-only" aria-live="polite">
            {t("status.partsWires", localeId())
              .replace("{p}", String(components().length))
              .replace("{w}", String(wireCount()))}
            {selectedIds().length > 0 ? ` · ${t("a11y.selectedCount", localeId()).replace("{n}", String(selectedIds().length))}` : ""}
            {simRunning() ? ` · ${simNote()}` : ""}
          </p>
          <canvas
            ref={(el) => {
              canvasEl = el;
            }}
            class="circuit-canvas absolute inset-0 size-full"
            data-cursor={commentMode() ? "comment" : spaceDown() || tool() === "pan" ? "pan" : tool()}
            tabindex={0}
            role="img"
            aria-label={t("status.circuitAria", localeId()).replace("{name}", props.circuitName)}
            aria-describedby="circuit-canvas-description"
            onPointerMove={onPointerMove}
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
            onPointerLeave={onPointerUp}
            onWheel={onWheel}
            onContextMenu={onCanvasContextMenu}
            onDblClick={onCanvasDblClick}
          />
          <For each={selectedWireHandleViews()}>{(handle) =>
            <button
              type="button"
              class="cs-wire-reroute-handle"
              aria-label={t("wire.rerouteSegment", localeId()).replace("{n}", String(handle.segmentIndex + 1))}
              data-wire-reroute-handle={handle.segmentIndex}
              style={{ left: `${handle.screen.x}px`, top: `${handle.screen.y}px` }}
              onPointerDown={(event) => {
                event.preventDefault();
                event.stopPropagation();
                beginGestureUndoCapture();
                setDrag(beginWireSegmentGesture(handle.wireId, handle.segmentIndex, handle.points));
                event.currentTarget.setPointerCapture(event.pointerId);
              }}
              onPointerMove={(event) => { if (drag()?.kind === "wire-segment") onPointerMove(event); }}
              onPointerUp={() => onPointerUp()}
              onPointerCancel={() => onPointerUp()}
              onClick={() => setStatus(t("wire.rerouteSegment", localeId()).replace("{n}", String(handle.segmentIndex + 1)))}
              onKeyDown={(event) => {
                const start = handle.points[handle.segmentIndex];
                const end = handle.points[handle.segmentIndex + 1];
                if (!start || !end) return;
                const horizontal = Math.abs(end.x - start.x) >= Math.abs(end.y - start.y);
                const delta = event.shiftKey ? GRID * 5 : GRID;
                const target = horizontal
                  ? event.key === "ArrowUp" ? { x: handle.x, y: handle.y - delta } : event.key === "ArrowDown" ? { x: handle.x, y: handle.y + delta } : null
                  : event.key === "ArrowLeft" ? { x: handle.x - delta, y: handle.y } : event.key === "ArrowRight" ? { x: handle.x + delta, y: handle.y } : null;
                if (!target) return;
                event.preventDefault();
                dispatchDocumentCommand({ type: "wire.update", id: handle.wireId as WireId, fields: { points: rerouteOrthogonalSegment(handle.points, handle.segmentIndex, target) } });
                refresh();
              }}
            />
          }</For>

          <CanvasMissionOverlay
            locale={localeId()}
            mission={activeMission()}
            completed={!!activeMission() && completedMissions().includes(activeMission()!.id)}
            predictionLocked={getPredictionLocked()}
            checkPassed={!!missionCheck()?.ok}
            vizLens={vizLens()}
            activeLayerId={activeLayerId()}
            layers={circuitLayers()}
            onOpenMission={() => {
              setInspectorTab("mission");
              setRightPanelOpen(true);
            }}
            onNextMission={goNextMission}
            onTestStructure={() => {
              setInspectorTab("mission");
              setRightPanelOpen(true);
              (runMissionCheckRef.current ?? runMissionCheck)();
            }}
            onVizLensChange={(lens) => {
              setVizLens(lens);
              setStatus(t("status.lensLine", localeId()).replace("{title}", lensTitle(lens, localeId())).replace("{legend}", lensLegend(lens, localeId())));
            }}
            onAskWhy={askWhy}
          />
          <CanvasMetricsHud
            locale={localeId()}
            cpi={coreCpiLive() ?? (() => {
              const factoryId = detectFactoryOnBoard(components().map((component) => String(component.label ?? "")));
              const score = factoryId ? scoreCpi(factoryId) : null;
              return score ? { cpi: score.cpi, ipc: score.ipc, stalls: score.hazards, title: score.title, stages: score.stages } : null;
            })()}
            liveCpi={!!coreCpiLive()}
            budget={boardBudget()}
            limits={activeMission()?.budget ?? null}
            check={missionCheck()}
            empty={isEmpty()}
            timedSimulation={timedSim()}
            simulationTimePs={simTimePs()}
          />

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
            <div class="cs-pill pointer-events-none absolute bottom-3 left-1/2 z-10 -translate-x-1/2 px-3 py-1.5 text-[12px] font-medium text-muted-foreground">
              {t("coach.clickToPlace", localeId())}
            </div>
          </Show>
          <Show when={tool() === "wire"}>
            <div class="cs-pill pointer-events-none absolute bottom-[4.75rem] left-1/2 z-10 -translate-x-1/2 px-3 py-1.5 text-[12px] font-medium text-foreground/85 shadow-sm">
              {wireActive() ? coachToastCopy("Select end pin", localeId()) : coachToastCopy("Wire: pin → pin", localeId())}
            </div>
          </Show>
        </div>
      
      </div>


      {/* Design panel */}
      <Show when={rightPanelOpen()}>
      <aside
        class="cs-panel cs-studio-right"
        aria-label={t("aria.designPanel", localeId())}
      >
        <InspectorTabBar
          tabs={([
            ["mission", "tab.quest"], ["props", "tab.design"], ["code", "tab.code"],
            ["debug", "tab.why"], ["arch", "tab.arch"], ["research", "tab.tree"], ["share", "tab.share"],
          ] as const).filter(([id]) => id !== "debug" || missionAssist().whyEnabled).map(([id, key]) => ({ id, label: t(key, localeId()) }))}
          active={inspectorTab()}
          focusClamped={isFocusInspectorTab("mission")}
          collapseTitle={t("chrome.collapseInspector", localeId())}
          collapseLabel={t("chrome.collapseInsp", localeId())}
          onSelect={setInspectorTab}
          onCollapse={() => setRightPanelOpen(false)}
        />

        <Show when={inspectorTab() === "mission"}>
          <div class="cs-scroll min-h-0 flex-1 overflow-auto p-3">
            <LivingDevicePanel
              locale={localeId()}
              demandLevel={demandLevel()}
              demand={demand()}
              device={livingDevice()}
              simulationRunning={simRunning()}
              demandSatisfied={demandSatisfied()}
              guide={livingGuideTip()}
              onRunSimulation={runSim}
              onEaseDemand={() => setDemandLevel(easeDemand(demandLevel()).level as DemandLevel)}
              onRaiseDemand={() => setDemandLevel(raiseDemand(demandLevel()).level as DemandLevel)}
              onOpenSupport={openSettingsSupport}
            />
            <Show
              when={activeMission()}
              fallback={
                <FreePlayRail
                  locale={localeId()}
                  spineComplete={teachingSpineComplete(completedMissions()) || highestClearedStageIndex(completedMissions()) >= 6}
                  firstLightComplete={completedMissions().includes("sf.blink")}
                  onOpenSupport={() => {
                    setSettingsSupportOpen(true);
                    setSettingsOpen(true);
                    setStatus(t("status.openSupportFaq", localeId()));
                    queueMicrotask(() => {
                      document.querySelector<HTMLElement>("[data-settings-support]")?.scrollIntoView({ block: "nearest" });
                      document.querySelector<HTMLElement>('[data-support-faq="emptyEndgame"]')?.scrollIntoView({ block: "nearest" });
                    });
                  }}
                  onStartFirstLight={() => openMissionById("sf.blink", { forceSeed: true })}
                  onContinueBasics={() => openMissionById(MISSIONS.find((mission) => mission.id === "sf.and")?.id ?? MISSIONS[0]!.id, { forceSeed: true })}
                  onOpenElective={() => {
                    const mission = MISSIONS.find((entry) => entry.id === "sf.ring3") ?? MISSIONS.find((entry) => entry.id === "sf.meta-sync") ?? MISSIONS.find((entry) => !completedMissions().includes(entry.id));
                    if (mission) openMissionById(mission.id, { forceSeed: true });
                  }}
                  onOpenArchitecture={() => {
                    setInspectorTab("arch");
                    setRightPanelOpen(true);
                    setStatus(t("arch.status", localeId()));
                  }}
                  onOpenResearch={() => {
                    setInspectorTab("research");
                    setRightPanelOpen(true);
                    setStatus(t("research.status", localeId()));
                  }}
                  onReplayFirstLight={() => openMissionById("sf.blink", { forceSeed: true })}
                />
              }
            >
              
              <FirstSessionGuidance
                locale={localeId()}
                visible={!onboardComplete(onboard()) && !hasPrimaryAssembleCoach(activeMission()?.id)}
                tourStep={tourStep()}
                onboard={onboard()}
                onTourStepChange={(step) => {
                  setTourStep(step);
                  try { localStorage.setItem("circuit-studio.tour.v1", String(step)); } catch { /* */ }
                }}
                onDismissOnboarding={() => setOnboard(dismissOnboard())}
                onOpenSupport={() => {
                  setSettingsSupportOpen(true);
                  setSettingsOpen(true);
                  setStatus(t("status.openSupportFaq", localeId()));
                  queueMicrotask(() => {
                    document.querySelector<HTMLElement>("[data-settings-support]")?.scrollIntoView({ block: "nearest" });
                    document.querySelector<HTMLElement>('[data-support-faq="softlock"]')?.scrollIntoView({ block: "nearest" });
                  });
                }}
              />
              <CurriculumSpine
                locale={localeId()}
                completedMissionIds={completedMissions()}
                activeMissionId={activeMission()?.id ?? null}
                full={showFullRailChrome()}
                delayedPathReady={pathDelayedReady()}
                labHint={labHint()}
                onRailModeChange={setRailChromeMode}
                onSettingsSupportOpenChange={setSettingsSupportOpen}
                onSettingsOpenChange={setSettingsOpen}
                onStatusChange={setStatus}
                onOpenMission={(missionId) => openMissionById(missionId, { forceSeed: true })}
              />
              <MissionReadinessCard
                locale={localeId()}
                visible={showFullRailChrome()}
                model={(() => {
                  const summary = syllabusSummary(completedMissions(), loadCampaign().pathId, localeId());
                  const mission = activeMission();
                  const campaign = campaignForUnlocks();
                  const unlocked = unlockedCapsuleIds(campaign);
                  const path = ARCHITECTURE_PATHS.find((entry) => entry.id === campaign.pathId);
                  const difficulty = campaign.difficulty || "standard";
                  const difficultyEntry = PATH_DIFFICULTIES.find((entry) => entry.id === difficulty) ?? { title: difficulty, blurb: "" };
                  const skillId = mission?.skillIds?.[0];
                  return {
                    certDone: summary.certDone,
                    certTotal: summary.certTotal,
                    hoursDone: summary.hoursDone,
                    hoursLeft: summary.hoursLeft,
                    currentHours: mission ? hoursForMission(mission.id) : summary.nextHours,
                    pathLabel: pathHoursLabel(campaign.pathId, localeId()),
                    pathHours: summary.totalArcHours,
                    pathId: campaign.pathId ?? null,
                    readiness: readinessPercent(masteryState()),
                    track: missionTrackOf(mission),
                    difficulty: mission?.difficulty ?? null,
                    failTrace: (() => {
                      const trace = lastFailTrace();
                      return trace && trace.missionId === mission?.id && !missionCheck()?.ok
                        ? { row: trace.row, inputs: trace.inn, outputs: trace.outs }
                        : null;
                    })(),
                    prerequisites: missingSkillPrereqs(mission?.skillIds, completedMissions(), localeId()),
                    related: relatedMissionLinks(mission?.relatedIds, localeId()).map((related) => {
                      const open = unlocked.has(related.id) || completedMissions().includes(related.id);
                      const reason = open ? "" : capsuleLockedReason(related.id, campaign.completed, !!campaign.certificationComplete, localeId()) || t("lock.generic", localeId());
                      return { id: related.id, title: capsuleTitle(related.id, localeId()) || related.title, open, reason };
                    }),
                    sequentialTip: mission?.domainId === "sequential_timing" || mission?.domainId === "fsm",
                    gateReadiness: missionCheck()?.ok && mission?.skillIds?.length ? gate1ReadinessPct() : null,
                    pathMode: campaign.pathId || campaign.difficulty ? {
                      id: campaign.pathId || "",
                      epoch: campaignEpoch(),
                      difficulty,
                      difficultyTitle: difficultyCopy(difficulty, localeId(), copyTitleBlurb(difficultyEntry)).title,
                      title: path ? pathCopy(path.id, localeId(), path).title : campaign.pathId || "",
                      requirePrediction: effectiveRequirePrediction(),
                      challengeScore: campaign.pathId && campaign.difficulty ? pathChallengeScore(campaign.pathId, difficulty) : null,
                    } : null,
                    mastery: MASTERY_DIMS.slice(0, 5).map((dimension) => ({
                      id: dimension.id,
                      title: masteryDimCopy(dimension.id, localeId(), dimension).title,
                      blurb: masteryDimCopy(dimension.id, localeId(), dimension).blurb,
                      score: skillId ? masteryState().skills[skillId]?.dims?.[dimension.id] ?? 0 : 0,
                    })),
                  };
                })()}
                onOpenSupport={(topic: SupportTopic) => {
                  setSettingsSupportOpen(true);
                  setSettingsOpen(true);
                  setStatus(t("status.openSupportFaq", localeId()));
                  queueMicrotask(() => {
                    document.querySelector<HTMLElement>("[data-settings-support]")?.scrollIntoView({ block: "nearest" });
                    document.querySelector<HTMLElement>(`[data-support-faq="${topic}"]`)?.scrollIntoView({ block: "nearest" });
                  });
                }}
                onOpenRelated={(missionId) => openMissionById(missionId, { forceSeed: true })}
                onRelatedLocked={(reason) => setStatus(reason + " · " + t("status.relatedLockedTip", localeId()))}
                onCycleDifficulty={() => {
                  const order = ["gentle", "standard", "hardline"] as const;
                  const current = loadCampaign().difficulty || "standard";
                  const next = order[(order.indexOf(current as (typeof order)[number]) + 1) % order.length] ?? "standard";
                  setCampaignDifficulty(next);
                  setCampaignEpoch((value) => value + 1);
                  const found = PATH_DIFFICULTIES.find((entry) => entry.id === next) ?? { title: next, blurb: "" };
                  setStatus(t("status.difficultyNow", localeId()).replace("{diff}", difficultyCopy(next, localeId(), copyTitleBlurb(found)).title));
                  setPredictionLockedSig(getPredictionLocked());
                }}
              />
              <PathHandoff
                visible={pathChoiceNeeded()}
                locale={localeId()}
                examPassed={examPassed()}
                onOpenSupport={() => {
                  setSettingsSupportOpen(true);
                  setSettingsOpen(true);
                  setStatus(t("status.openSupportFaq", localeId()));
                  queueMicrotask(() => {
                    document.querySelector<HTMLElement>("[data-settings-support]")?.scrollIntoView({ block: "nearest" });
                    document.querySelector<HTMLElement>('[data-support-faq="pathChoice"]')?.scrollIntoView({ block: "nearest" });
                  });
                }}
                onTakeExam={() => { window.location.href = "/quiz?mode=exam"; }}
                onChoosePath={(pathId) => {
                  chooseArchitecturePath(pathId, "standard");
                  setCampaignTick((value) => value + 1);
                  grantAchievement("path_walker");
                  try {
                    const campaign = loadCampaign();
                    const stage = currentStage(campaign.completed || completedMissions());
                    const first = stage?.labPath?.[0] ?? "sf.alu-or";
                    if (pathId !== "logic_only" && stage) {
                      sessionStorage.setItem(`cs:labHint:${props.project.id}`, JSON.stringify({ stageId: stage.id, stepId: first, at: Date.now() }));
                      setLabHint({ stageId: stage.id, stepId: first });
                    }
                    openMissionById(String(first), { forceSeed: true });
                    const path = ARCHITECTURE_PATHS.find((entry) => entry.id === pathId);
                    setStatus(pathId === "logic_only"
                      ? t("status.pathLogicCraft", localeId())
                      : t("status.pathLab", localeId()).replace("{path}", path ? pathCopy(path.id, localeId(), path).title : pathId).replace("{n}", String(stage?.index ?? 1)).replace("{lab}", capsuleTitle(first, localeId())));
                  } catch {
                    setStatus(t("status.pathChosen", localeId()));
                  }
                  setCheckEpoch((value) => value + 1);
                  setInspectorTab("mission");
                  setRightOpen(true);
                }}
              />
              <MissionGlossary
                locale={localeId()}
                terms={activeMission() ? glossaryTermsIn((() => {
                  const mission = activeMission()!;
                  const copy = missionCopy(mission.id, localeId(), mission);
                  return `${copy.title} ${copy.blurb} ${copy.goal} ${copy.desire || mission.desire || ""} ${mission.hint || ""}`;
                })()) : []}
                focused={glossaryFocus()}
                onOpenSupport={() => {
                  setSettingsSupportOpen(true);
                  setSettingsOpen(true);
                  setStatus(t("status.openSupportFaq", localeId()));
                  queueMicrotask(() => {
                    document.querySelector<HTMLElement>("[data-settings-support]")?.scrollIntoView({ block: "nearest" });
                    document.querySelector<HTMLElement>('[data-support-faq="mit"]')?.scrollIntoView({ block: "nearest" });
                  });
                }}
                onToggleTerm={(term) => setGlossaryFocus((current) => current?.term === term.term ? null : term)}
              />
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
          <ResearchPanel
            locale={localeId()}
            unlocks={unlockProg()}
            research={researchProg()}
            onOpenSupport={() => {
              setSettingsSupportOpen(true);
              setSettingsOpen(true);
              setStatus(t("status.openSupportFaq", localeId()));
              queueMicrotask(() => {
                document.querySelector<HTMLElement>("[data-settings-support]")?.scrollIntoView({ block: "nearest" });
                document.querySelector<HTMLElement>('[data-support-faq="progress"]')?.scrollIntoView({ block: "nearest" });
              });
            }}
            onCrystallize={crystallizeUnlock}
            onResearch={doResearch}
          />
        </Show>
        <Show when={inspectorTab() === "arch"}>
          <ArchitecturePanel
            locale={localeId()}
            isaFamily={isaFamily()}
            onOpenSupport={() => {
              setSettingsSupportOpen(true);
              setSettingsOpen(true);
              setStatus(t("status.openSupportFaq", localeId()));
              queueMicrotask(() => {
                document.querySelector<HTMLElement>("[data-settings-support]")?.scrollIntoView({ block: "nearest" });
                document.querySelector<HTMLElement>('[data-support-faq="pathChoice"]')?.scrollIntoView({ block: "nearest" });
              });
            }}
            onIsaFamilyChange={(familyId) => {
              setIsaFamily(familyId);
              saveIsaFamily(familyId);
              const family = ISA_FAMILIES.find((entry) => entry.id === familyId);
              setStatus(t("status.isa", localeId()).replace("{id}", family ? isaFamilyCopy(family.id, localeId(), family).title : familyId));
            }}
            onPlaceFsm={placeFsmExample}
            onExportFsmBluespec={() => exportFsmBluespec("traffic")}
            onCoreMetrics={(cpi, ipc, stalls) => setCoreCpiLive({ cpi, ipc, stalls })}
            onCorePass={(programId) => {
              markCoreLabPass(programId);
              grantAchievement("core_runner");
              setStatus(t("status.coreLabPassPid", localeId()).replace("{pid}", programId));
              if (activeMission()?.id === "sf.rv32i-sum") queueMicrotask(() => runMissionCheck());
            }}
            onPlaceCpuFactory={placeCpuFactory}
            onExportNetlistBluespec={exportNetlistBluespec}
            onExportVerilog={() => {
              try {
                const netlist = buildNetlist();
                if (!netlist) {
                  setStatus(t("status.noNetlist", localeId()));
                  return;
                }
                void navigator.clipboard?.writeText(netlistToVerilog(props.circuitName || "circuit", netlist));
                setStatus(t("status.verilogStructural", localeId()));
              } catch {
                setStatus(t("status.verilogFailed", localeId()));
              }
            }}
          />
        </Show>
            <ShareCard
              visible={inspectorTab() === "share"}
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
              collaboration={{
                state: collaborationState(),
                ...((window as unknown as {
                  signalFoundryCollaborationIdentity?: {
                    displayName: string;
                    getCredential: () => string | Promise<string>;
                  };
                }).signalFoundryCollaborationIdentity?.displayName
                  ? { externalDisplayName: (window as unknown as {
                    signalFoundryCollaborationIdentity: { displayName: string };
                  }).signalFoundryCollaborationIdentity.displayName }
                  : {}),
                onCreateRoom: (serverUrl, displayName) => collaborationController!.createRoom(serverUrl, displayName),
                onJoinRoom: (serverUrl, displayName, invite) => collaborationController!.joinRoom(serverUrl, displayName, invite),
                onReconnect: () => collaborationController!.reconnect(),
                onWorkOffline: () => collaborationController?.workOffline(),
                onLeaveRoom: () => collaborationController!.leaveRoom(),
                onExportGuestRecovery: () => {
                  const payload = collaborationController!.exportGuestRecovery();
                  const bridge = getDesktopBridge();
                  if (!bridge?.saveFile) throw new Error("collaboration_recovery_export_unavailable");
                  void bridge.saveFile({
                    name: `signal-foundry-guest-recovery-${Date.now()}.json`,
                    data: payload,
                    mime: "application/json",
                  });
                },
                onRecoverGuest: (payload) => collaborationController!.recoverGuest(payload),
                onForgetGuest: () => collaborationController!.forgetGuest(),
                onCreateInvite: (inviteRole) => collaborationController!.createInvite(inviteRole),
                onRevokeInvite: (inviteId) => collaborationController!.revokeInvite(inviteId),
              }}
            />

        <Show when={inspectorTab() === "debug" && missionAssist().whyEnabled}>
          <WhyPanel
            locale={localeId()}
            hasSelection={!!selectedOne()}
            stats={simStats()}
            probes={probeRows()}
            explanation={explanation()}
            signalNames={signalNames()}
            onRunExplain={() => {
              if (selectedOne() || missionCheck()?.failOutputs?.length || lastFailTrace()?.outs?.length) {
                if (missionCheck()?.failOutputs?.length || lastFailTrace()?.outs?.length) askWhyOnFail();
                else askWhy();
                return;
              }
              runSim();
              queueMicrotask(() => {
                const rows = probeRows();
                const preferred =
                  rows.find((row) => /Y$|\.y$|\.q$|out/i.test(row.name)) ??
                  rows.find((row) => !/^A$|^B$|^CLK$/i.test(row.name)) ??
                  rows[0];
                if (preferred) {
                  try { inspectNode(preferred.node); } catch { askWhy(); }
                  setInspectorTab("debug");
                  setRightPanelOpen(true);
                } else {
                  askWhy();
                }
              });
            }}
            onOpenSupport={() => {
              setSettingsSupportOpen(true);
              setSettingsOpen(true);
              setStatus(t("status.openSupportFaq", localeId()));
              queueMicrotask(() => {
                document.querySelector<HTMLElement>("[data-settings-support]")?.scrollIntoView({ block: "nearest" });
                document.querySelector<HTMLElement>('[data-support-faq="testStructure"]')?.scrollIntoView({ block: "nearest" });
              });
            }}
            onInspectValue={(value) => {
              setStatus(t(value === "X" ? "why.statXTip" : "why.statZTip", localeId()));
              const row = probeRows().find((probe) => probe.val === value);
              if (row?.node) inspectNode(row.node);
              else {
                setInspectorTab("debug");
                setRightPanelOpen(true);
              }
            }}
            onInspectNode={(node) => {
              inspectNode(node);
              setInspectorTab("debug");
              setRightPanelOpen(true);
            }}
            onSelectDriver={(driver) => {
              setSelectedIds([driver.gateId]);
              const fan = driver.inputs?.find((input) => input.node)?.node;
              if (fan) inspectNode(fan);
              setStatus(t("status.whyDriver", localeId()).replace("{kind}", driver.kind).replace("{val}", String(driver.contribution)));
            }}
          />
        </Show>
        <Show when={inspectorTab() === "code"}>
          <ComponentCodePanel
            locale={localeId()}
            representationMode={repMode()}
            selected={selectedOne()}
            components={components()}
            language={codeLang()}
            code={selectedComponentCode()}
            onRepresentationModeChange={setRepMode}
            onOpenSupport={() => {
              setSettingsSupportOpen(true);
              setSettingsOpen(true);
              setStatus(t("status.openSupportFaq", localeId()));
              queueMicrotask(() => {
                document.querySelector<HTMLElement>("[data-settings-support]")?.scrollIntoView({ block: "nearest" });
                document.querySelector<HTMLElement>('[data-support-faq="testStructure"]')?.scrollIntoView({ block: "nearest" });
              });
            }}
            onSelectComponent={(component) => {
              setSelectedIds([String(component.id)]);
              setStatus(t("status.codeComponent", localeId()).replace("{name}", componentDisplayName(component)));
            }}
            onOpenShare={() => {
              setInspectorTab("share");
              setRightPanelOpen(true);
            }}
            onCopy={async () => {
              await navigator.clipboard.writeText(selectedComponentCode());
              setStatus(t("status.componentCodeCopied", localeId()));
            }}
            onLanguageChange={setCodeLang}
            onExport={(language) => {
              if (language === "verilog") exportVerilog();
              else if (language === "starlark") void exportStarlark();
              else exportVhdl();
            }}
            onRunStarlarkExample={(example) => {
              const program = example === "inverter" ? exampleInverterProgram() : exampleHalfAdderProgram();
              if (program.source) void runStarlarkSource(program.source, example);
            }}
          />
        </Show>
        <Show when={inspectorTab() === "props"}>
          <InspectorPropertiesPanel
            locale={localeId()}
            selected={selectedOne()}
            selectedCount={selectedIds().length}
            components={components()}
            wireCount={wireCount()}
            simRunning={simRunning()}
            probes={probeRows()}
            implementationLevel={implLevel()}
            inputDrives={inputDrives()}
            packedInputDrives={Object.fromEntries(
              components()
                .filter((component) => /^C-BUS(1|4|8)-INPUT$/.test(component.typeId))
                .map((component) => [String(component.id), packedInputValueFor(component)]),
            )}
            onOpenSupport={() => {
              setSettingsSupportOpen(true);
              setSettingsOpen(true);
              setStatus(t("status.openSupportFaq", localeId()));
              queueMicrotask(() => {
                document.querySelector<HTMLElement>("[data-settings-support]")?.scrollIntoView({ block: "nearest" });
                document.querySelector<HTMLElement>('[data-support-faq="softlock"]')?.scrollIntoView({ block: "nearest" });
              });
            }}
            onSelectComponent={(component) => {
              setSelectedIds([String(component.id)]);
              setStatus(t("status.selectedName", localeId()).replace("{name}", componentDisplayName(component)));
            }}
            onOpenQuest={() => {
              setInspectorTab("mission");
              setRightPanelOpen(true);
            }}
            onAlign={alignSelection}
            onDistribute={distributeSelection}
            onGroup={groupSelection}
            onUngroup={ungroupSelection}
            onRotate={rotateSelection}
            onFlip={flipSelection}
            onSnapToGrid={snapSelectionToGrid}
            onBringToFront={() => {
              if (!binding) return;
              bringToFront(binding, selectedIds());
              refresh();
            }}
            onSendToBack={() => {
              if (!binding) return;
              sendToBack(binding, selectedIds());
              refresh();
            }}
            onLabelChange={(id, label) => {
              if (!binding) return;
              dispatchDocumentCommand({ type: "component.update", id, fields: { label } });
              refresh();
            }}
            onVariantChange={(id, variant) => {
              if (!binding) return;
              dispatchDocumentCommand({ type: "component.update", id, fields: { variant } });
              refresh();
            }}
            onMove={(id, position) => {
              if (!binding) return;
              dispatchDocumentCommand({ type: "component.move", id, position });
              refresh();
            }}
            onImplementationLevelChange={(level) => {
              setImplLevel(level);
              if (level === "cmos") {
                markCmosForgeOpened();
                grantAchievement("cmos_opened");
              }
            }}
            onElaboratePlace={placeElaboratedNet}
            onMinispecPlace={placeMinispecExample}
            onCodeToCircuit={placeCodeToCircuit}
            onAluBitPlace={placeAluBitNest}
            onLockChange={(id, locked) => {
              if (!binding) return;
              dispatchDocumentCommand({ type: "component.update", id, fields: { locked } });
              refresh();
              setStatus(locked ? t("status.locked", localeId()) : t("status.unlocked", localeId()));
            }}
            onToggleInput={toggleInputDrive}
            onPackedInputChange={(id, value) => {
              if (!binding) return;
              dispatchDocumentCommand({
                type: "component.update",
                id,
                fields: { inputValue: value.bits.join("") },
              });
              refresh();
              if (!simRunning()) setSimRunning(true);
              queueMicrotask(() => runSim());
            }}
            onCodeChange={(id, code) => {
              if (!binding) return;
              const component = components().find((entry) => entry.id === id);
              if (!component) return;
              const model = parseCodeBlock(code);
              dispatchDocumentCommand({
                type: "component.update",
                id,
                fields: { code, label: model.name || component.label || "block" },
              });
              refresh();
              queueMicrotask(() => runSim());
              setStatus(
                model.error
                  ? t("status.codeError", localeId()).replace("{msg}", String(model.error))
                  : t("status.codeIoSummary", localeId()).replace("{name}", model.name).replace("{ins}", String(model.inputs.length)).replace("{outs}", String(model.outputs.length)),
              );
            }}
            onOpenSubcircuit={(component) => {
              if (!component.refCircuitId) return;
              setModuleStack(pushModuleParent(props.project.id, props.circuitId));
              props.onSelectCircuit(component.refCircuitId);
              setStatus(t("status.openModule", localeId()).replace("{name}", component.label || component.refCircuitId || "chip"));
            }}
            onOpenCode={() => setInspectorTab("code")}
          />
        </Show>
</aside>
      </Show>

      
      {/* Mobile Code sheet — Design rail is hidden under 1100px */}
      <MobileCodeSheet
        open={mobileCodeOpen()}
        locale={localeId()}
        selected={selectedOne()}
        language={codeLang()}
        code={selectedComponentCode()}
        onClose={() => setMobileCodeOpen(false)}
        onLanguageChange={setCodeLang}
        onCopy={async () => {
          await navigator.clipboard.writeText(selectedComponentCode());
          setStatus(t("status.componentCodeCopied", localeId()));
        }}
      />
      <MobileCodeLauncher visible={!!selectedOne()} locale={localeId()} onOpen={() => { setInspectorTab("code"); setMobileCodeOpen(true); }} />

      <WireNameDialog
        open={!!wireNameEditor()}
        locale={localeId()}
        initialName={wireNameEditor()?.initialName ?? ""}
        onCancel={() => {
          const returnFocus = wireNameEditor()?.returnFocus;
          setWireNameEditor(null);
          queueMicrotask(() => (returnFocus?.isConnected ? returnFocus : canvasEl)?.focus({ preventScroll: true }));
        }}
        onSave={(name) => {
          const editor = wireNameEditor();
          if (!editor) return;
          dispatchDocumentCommand({ type: "wire.update", id: editor.wireId as WireId, fields: { label: name } });
          const returnFocus = editor.returnFocus;
          setWireNameEditor(null);
          setStatus(name ? t("status.namedWire", localeId()).replace("{name}", name) : t("status.wireNameCleared", localeId()));
          refresh();
          queueMicrotask(() => (returnFocus?.isConnected ? returnFocus : canvasEl)?.focus({ preventScroll: true }));
        }}
      />

      <TransferDialogs
        locale={localeId()}
        vhdlOpen={vhdlOpen()}
        vhdlText={vhdlText()}
        importOpen={importOpen()}
        importReport={importReport()}
        onCloseVhdl={() => setVhdlOpen(false)}
        onCloseImport={() => setImportOpen(false)}
        onCopiedVhdl={() => setStatus(t("status.copied", localeId()))}
        onImportFile={onImportFile}
        onOpenImportSupport={() => {
          setSettingsSupportOpen(true);
          setSettingsOpen(true);
          setStatus(t("status.openSupportFaq", localeId()));
          queueMicrotask(() => {
            document.querySelector<HTMLElement>("[data-settings-support]")?.scrollIntoView({ block: "nearest" });
            document.querySelector<HTMLElement>('[data-support-faq="logisim"]')?.scrollIntoView({ block: "nearest" });
          });
        }}
      />

      <AgentProposalDialog
        open={agentOpen() && missionAssist().aiEnabled}
        locale={localeId()}
        status={proposalStatus()}
        diff={proposalDiff()}
        draft={proposalDraft()}
        log={agentLog()}
        onDismiss={() => setAgentOpen(false)}
        onDraft={runAgentBuilder}
        onAcceptAll={() => acceptProposal(false)}
        onAcceptSelected={() => acceptProposal(true)}
        onReject={rejectProposal}
        onOpenSupport={() => {
          setSettingsSupportOpen(true);
          setSettingsOpen(true);
          setStatus(t("status.openSupportFaq", localeId()));
          queueMicrotask(() => {
            document.querySelector<HTMLElement>("[data-settings-support]")?.scrollIntoView({ block: "nearest" });
            document.querySelector<HTMLElement>('[data-support-faq="ai"]')?.scrollIntoView({ block: "nearest" });
          });
        }}
      />
    </div>
    </div>
    </ErrorBoundary>
  );
}
