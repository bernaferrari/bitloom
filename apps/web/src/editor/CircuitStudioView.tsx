// @ts-nocheck

import type { StudioViewActionSlices } from "./studioViewActionSlices";
import type { CircuitStudioViewCtx } from "./circuitStudioViewCtx";
import { ErrorBoundary, Show } from "solid-js";
const GRID = 10;
import { StudioLeftRail } from "./StudioLeftRail";
import { StudioAppDialogs, focusAfterWireName, wireNameSavedStatus } from "./StudioAppDialogs";
import { BoardRescueSurface } from "./BoardRescueSurface";
import { StudioBoardChrome } from "./StudioBoardChrome";
import { createStudioBoardChromeProps } from "./studioBoardChromeModel";
import { applyFreePlayWorkspace, applyProgressReset, applyQuestHint, createStudioRecoveryActions, dismissLocalTip, foldNonContractSelection, persistFreePlaySession, scrollKeymapCard, scrollPredictCoach, stuckLabPathLabel } from "./studioRecoveryActions";
import { applyArchitecturePathChoice, applyRailPathChoice, createMissionRailActions, cycleCampaignDifficulty } from "./studioMissionRailActions";
import { createBoardCoachSurfaceProps } from "./boardCoachModel";
import { boardCelebrationBudget, createBoardRescueSurfaceProps, celebrationNextLabLabel } from "./boardRescueSurfaceModel";
import { createStudioBoardRescueOwner } from "./studioBoardRescueOwner";
import { createStudioBoardCoachOwner } from "./studioBoardCoachOwner";
import { chromeMetricsCpi, chromeSelectedWire, chromeWireHintLabel, peerScreenCss } from "./studioBoardChromeOwner";
import { packedBusInputDrives, packedInputValueFor } from "./inspectorPropertiesModel";
import { applyStudioFinishWire, buildWireAddCommand, connectionVerdictCopy as finishConnectionVerdictCopy, postWireFailStatus } from "./studioFinishWire";
import { createStudioMissionRailSnapshot } from "./studioMissionRailOwner";
import { applyFocusDataset, applyJobTitleDataset, applySimLiveDataset, clearStudioProgressKeys, nextCircuitName, toggleComponentSelection } from "./studioDocumentDatasets";
import { planChainWidthModules, planClockEdge, planClockTree, planStampWidthModules, sampleSeqLabeledValues as sampleStudioSeqLabeled } from "./studioStampActions";
import { circuitToStarlarkSource as studioCircuitToStarlark, orthogonalizePoints, resolveMinispecPlacement } from "./studioOrthogonalize";
import { clockEdgeStatusLine, isBlueprintDeskMission, missionUiSessionPatch, missionWantsTimedPath, nudgeSelectionDelta, pocketStampPosition, postWireActionStatus, scaffoldBannerBody, scaffoldBannerTone, shouldOpenArchLab, shouldResetCmosOnOpen } from "./studioMissionUi";
import {
  applyFailVectorDrives as planFailVectorDrives,
  componentIdByLabel as labeledComponentId,
  ercLocateSelection,
  failingOutputsForWhy,
  failingWhyStatus,
  firstResolvedFailOutput,
  applyStudioInspectNode,
  locateErcTarget,
  resolveLabeledEmitterNode as labeledEmitterNode,
  resolveWhyNode,
  selectFailOutputIds,
  WHY_INPUT_TYPES,
  WHY_OUTPUT_TYPES,
} from "./studioInspectExplain";
import { ercSeverityCounts, flag01, flagTrueFalse, studioQaIds, studioQaPositions, studioQaScreenPositions } from "./studioShellDataset";
import { createStudioDesignRailOwner } from "./studioDesignRailOwner";
import { StudioDesignRailSurface } from "./StudioDesignRailSurface";
import { StudioTopBar } from "./StudioTopBar";
import { circuitCreatedStatus, circuitSelectedStatus, confirmAndReset, createStudioTopBarCommandHandler, createStudioTopBarSettings, languageStatus, muteStatus, persistStudioFlag } from "./studioTopBarModel";
import { StudioRightRail } from "./StudioRightRail";
import { StudioMissionRailSurface } from "./StudioMissionRailSurface";
import { StudioRecoverySurface } from "./StudioRecoverySurface";
import { readCollaborationIdentity } from "./designRailSurfaceModel";
import { buildStudioDesignRailSurface } from "./designRailStudioProps";
import { buildMissionReadinessModel } from "./features/missionReadinessModel";
import { BoardCoachSurface } from "./BoardCoachSurface";
import { StudioBoardSurface } from "./StudioBoardSurface";
import {
  beginMarqueeGesture,
  beginJunctionGesture,
  beginMoveGesture,
  beginWireSegmentGesture,
  type PointerGesture,
} from "./gestures/state";
import { rerouteOrthogonalSegment, validateConnection, wireSegmentHandles, type ConnectionVerdict } from "./wiring/connection";
import {
  componentGeometry as resolveComponentGeometry,
  componentSize as resolveComponentSize,
  componentWorldPins,
  nextPortLabel,
} from "./document/componentGeometry";
import {
  appendWaveSample,
  waveSamplesToVcd,
  type SimStats,
  type WaveSample,
} from "./simulation/session";
import { applyStarterSeed as applyStarterSeedImpl, resetStarterSeedGuard } from "./starterSeeds";
import {
  addLayer,
  bringForward,
  bringToFront,
  captureVersion,
  createCircuitDoc,
  createThread,
  createUndoStack,
  deleteThread,
  diffCircuits,
  diffProposalDraft,
  ensureDefaultLayers,
  getActiveLayerId,
  listComponents,
  listGroups,
  listJunctions,
  listLayers,
  listPeers,
  listRemoteCursors,
  listThreads,
  listWires,
  loadDocFromIdb,
  type LocalAwareness,
  moveGroup,
  rebindCircuitDoc,
  replyToThread,
  resolveThread,
  restoreSnapshot,
  sendBackward,
  sendToBack,
  setActiveLayerId,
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
  type YJunction,
  type YThread,
  type YWire} from "@signal-foundry/collab";
import { type Guide,
  type Scene,
  CanvasRenderer,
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
  type JunctionId,
} from "@signal-foundry/core";
import { buildAccessibleCircuitStructure } from "./workspace/accessibleStructure";
import { applyLogicOnlyPathChoice, applyMissionBoardSeed, firstOpenElective, focusBlueprintAnswer, focusPredictionCoach, focusPropsLabel, gateCountExcludingIo, missionGlossarySource, persistTourStep, tickSequentialWave } from "./studioBoardActions";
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
import { coachToastCopy } from "../lib/coachToastCopy";
import { glossaryTermsIn, glossaryEntryCopy } from "../lib/glossary";
import { capsuleLockedReason, capsuleTitle, CURRICULUM_STAGES, remainingRequiredInCurrentStage, spineProgressLine, stageClearEvent, stageProgressSummary, currentStage, nextLabPathStep, firstLabPathStep, highestClearedStageIndex, labBeatProgress, labBeatHint, labPathBeatChunks, labBeatForCapsule,
  teachingSpineComplete} from "../lib/curriculumStages";
import { markCertFinishedForDelay, delayedReadyOrDebug, msUntilDelayed, markStageForPathDelay, pathDelayedReady, markPathDelayedComplete } from "../lib/delayedRetrieval";
import { examPassed } from "../lib/examGate";
import {
  ONBOARD_STEPS,
  dismissOnboard,
  loadOnboard,
  markOnboardStep,
  onboardComplete,
  type OnboardState} from "../lib/onboardingChecklist";
import { pathChallengeScore, setCampaignDifficulty,
  loadCampaign,
  saveCampaign,
  certificationComplete,
  needsPathChoice,
  certificationProgress,
  markGate1StaticReady,
  syncCampaignFromMissions,
  unlockedCapsuleIds} from "../lib/campaignPaths";
import {
  applyCapsuleToOwnership,
  advanceModule,
  loadOwnership,
  pocketModuleSeed,
  POCKET_MODULES,
  type OwnershipState,
  ownershipFrontier} from "../lib/ownership";
import { buildBlueprintPlacement, type Blueprint, listBlueprints, saveBlueprint, createBlueprintFromSelection, deleteBlueprint } from "../lib/blueprints";
import { scopeToContractFrame, makeContractFramePlaceOpts, placeFrameOrigin, CONTRACT_TYPE, DEFAULT_FRAME_SIZE } from "../lib/contractFrame";
import { loadModuleStack, navigateModuleStack } from "../lib/modulePath";
import { t, availableLocales, configuredLocale, setLocale, type LocaleId } from "../lib/i18n";
import { missionCopy,
  scaffoldHintCopy
} from "../lib/missionCopy";
import { resetLocalProgress, SOFTLOCK_STRANGER_TIP, SOFTLOCK_STRANGER_LAW } from "../lib/softlockRecovery";
import { defaultDeckMode, persistDeckMode, applyDeckMode } from "../lib/deckDetect";
import { applyUiScale, persistUiScale, readUiScale } from "../lib/uiScale";
import { applyReduceMotion, persistReduceMotion, readReduceMotion } from "../lib/reduceMotion";
import { playClearFanfare, isUnderBudgetClear, clearFanfareLabel, type FanfareKind } from "../lib/clearFanfare";
import { queueSteamUnlock, emptyStuck, noteMissionCheckFail, stuckThreshold, type StuckState } from "../lib/steamBridge";
import {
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
  shouldArmWireAfterPlace,
  uartShiftTextbookPlan,
  widthCodeSolution,
  wireMagnetPx,
} from "../lib/firstHour";
import { budgetCoachCopy } from "../lib/budgetCoachCopy";
import { detectFactoryOnBoard, scoreCpi } from "../lib/cpiModel";
import { markCoreLabPass, subscribeCoreLab, coreLabPassed, resetCoreLabPass } from "../lib/coreLabGate";
import { patchSession, markCmosForgeOpened, hasCmosForgeOpened } from "../lib/studioSession";
import { setPredLocked, setPredDraft, resetPredGate, getPredictionLocked, getPredictionDraft, setMissionCheckGate, setActiveMissionId, subscribePredGate, predictionMismatchLines } from "../lib/predGate";
import { missionTrackOf, missionWantsSeqLabels, missionWantsPinValues } from "../lib/missionTrack";
import {
  analyzeEdgeTiming,
  chainStatusLine,
  checkHierarchyWall,
  hierarchyReliefHint,
  clockTreeStatusLine,
  computeFloorJobBayDelta,
  countSubcircuits,
  edgeStepStatusLine,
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
  registerFoldedModule,
  saveFoundryFloor,
  scoreFactory,
  sequentialCoach,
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
import {
  isFocusInspectorTab,
  loadFocusPref,
  saveFocusPref,
  shouldFocusChrome,
  type FocusPref,
} from "../lib/focusMode";
import {
  bindComponentNets,
  componentToCode,
  evaluateStarlarkSource,
  exampleInverterProgram,
  exampleHalfAdderProgram,
  netlistToBlif,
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
import { loadIsaFamily, saveIsaFamily, type IsaFamilyId } from "../lib/isaLab";
import {
  demandMet,
  demandProfile,
  easeDemand,
  estimatePixelHz,
  raiseDemand,
  type DemandLevel,
  type DemandProfile,
} from "../lib/demandDial";
import { lensTitle, lensLegend } from "../lib/lensCopy";
import { componentDisplayName, humanizeExplainText, humanizeNode, pinSignalName } from "./labels";
import { WorkspaceStateBar, type WorkspaceHydrationState } from "./WorkspaceStateBar";
import { needsLargeDocumentAdvisory } from "./workspace/workspaceHealth";

export type { CircuitStudioViewCtx } from "./circuitStudioViewCtx";

export function CircuitStudioView(viewProps: { ctx: CircuitStudioViewCtx & StudioViewActionSlices }) {
  const {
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
    buildNetlist,
    campaignEpoch,
    campaignForUnlocks,
    canRedo,
    canUndo,
    canvasEl,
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
    setCanvasEl,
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
    setPrevBreakValues,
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
    setWaveT,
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
  } = viewProps.ctx;
  const { saveNamedVersion, compareNamedVersion, restoreNamedVersion, saveVersion } = versionActions;
  const { exportVhdl, exportVerilog, exportGit, importCircFile, onImportFile, scalarHdlCodeOrReport } = importExport;
  const { onCanvasContextMenu, duplicateSelection, deleteSelection, cutSelection, alignSelection, distributeSelection } = leftoverSelection;
  const { rotateSelection, groupSelection, copySelection, ungroupSelection, flipSelection, snapSelectionToGrid } = selectionActions;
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
      data-stamp-mode={flag01(!!armedFoundryMod())}
      data-wire-mode={flag01(tool() === "wire")}
      data-component-count={String(componentCount())}
      data-wire-count={String(binding ? listWires(binding).length : 0)}
      data-junction-count={String(junctions().length)}
      data-component-ids={studioQaIds(components())}
      data-wire-ids={studioQaIds(binding ? listWires(binding) : [])}
      data-junction-ids={studioQaIds(junctions())}
      data-junction-positions={studioQaPositions(junctions())}
      data-junction-screen-positions={studioQaScreenPositions(junctions(), worldToScreen, renderer?.getCamera() ?? { x: 0, y: 0, zoom: 1 })}
      data-selected-wire-points={JSON.stringify((binding ? listWires(binding) : []).find((wire) => selectedWireIds().includes(String(wire.id)))?.points ?? [])}
      data-wire-preview-valid={wireConnectionPreview() ? String(wireConnectionPreview()!.valid) : ""}
      data-wire-preview-reason={wireConnectionPreview() ? connectionVerdictCopy(wireConnectionPreview()!) : ""}
      data-selection-count={String(selectedIds().length)}
      data-undo-depth={String(undo?.undoManager.undoStack.length ?? 0)}
      data-sim-running={flag01(simRunning())}
      data-erc-error-count={String(ercSeverityCounts(ercIssues()).errors)}
      data-erc-warning-count={String(ercSeverityCounts(ercIssues()).warnings)}
      data-simulation-backend={simulationDiagnostic().backend}
      data-simulation-execution={simulationDiagnostic().execution ?? "main"}
      data-simulation-limitations={simulationDiagnostic().limitations.join(",")}
      data-simulation-reason={simulationDiagnostic().reason ?? ""}
      data-place-ready={flagTrueFalse(placeGestureReady())}
      data-document-revision={String(documentRevision())}
      data-persisted-revision={String(persistedRevision())}
      data-document-persisted={flagTrueFalse(persistedRevision() >= documentRevision())}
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
            "border-violet-500/30 bg-violet-500/10 text-violet-100": scaffoldBannerTone(missionAssist().id, missionAssist().probesOnly) === "violet",
            "border-amber-500/30 bg-amber-500/10 text-amber-50": scaffoldBannerTone(missionAssist().id, missionAssist().probesOnly) === "amber",
            "border-sky-500/30 bg-sky-500/10 text-sky-50": scaffoldBannerTone(missionAssist().id, missionAssist().probesOnly) === "sky"}}
        >
          <span class="font-700">{t("status.scaffoldLabel", localeId())} · {assistLabelLocalized()}</span>
          <span class="mx-2 opacity-50">·</span>
          <span>
            {scaffoldBannerBody({
              allowSim: missionAssist().allowSim,
              liveValues: missionAssist().liveValues,
              requirePrediction: missionAssist().requirePrediction,
              whyEnabled: missionAssist().whyEnabled,
              live: coachToastCopy("Live values on", localeId()),
              probes: coachToastCopy("Probes only — full bus values hidden", localeId()),
              frozen: coachToastCopy("Simulation frozen (static / closed-tool)", localeId()),
              predict: coachToastCopy(" · predict before run", localeId()),
              whyOff: coachToastCopy(" · Why? disabled", localeId()),
            })}
          </span>
          <Show when={timedSim()}>
            <span class="ml-2 font-mono text-[12px] opacity-80">t={simTimePs()}ps</span>
          </Show>
        </div>
      </Show>

      <StudioLeftRail
        open={leftPanelOpen()}
        locale={localeId()}
        panel={leftPanel()}
        onPanelChange={setLeftPanel}
        assets={{
          query: assetQuery(),
          focusIndex: paletteFocus(),
          groups: paletteGroups(),
          flatItems: flatPalette(),
          collapsedGroups: libCollapsed(),
          iconOnly: iconOnlyAssets(),
          placeType: placeType(),
          tool: tool(),
          activeMission: activeMission(),
          components: components(),
          onQueryChange: (query) => { setAssetQuery(query); setPaletteFocus(0); },
          onFocusChange: setPaletteFocus,
          onGroupCollapsedChange: (groupId, collapsed) => setLibCollapsed((groups) => ({ ...groups, [groupId]: collapsed })),
          onChoose: (item) => choosePlaceType(item.typeId),
        }}
        layers={{
          objectTreeFocusRequest: treeFocusRequest(),
          layers: circuitLayers(),
          activeLayerId: activeLayerId(),
          components: components(),
          wires: wires(),
          nodeByCompPin: nodeByCompPin(),
          values: simValues(),
          selectedIds: selectedIds(),
          selectedWireIds: selectedWireIds(),
          hierarchy: [
            projectLive().circuits[0]?.name ?? "Main",
            ...moduleStack().map((id) => projectLive().circuits.find((circuit) => circuit.id === id)?.name ?? id),
          ],
          ghostOtherLayers: ghostOtherLayers(),
          ownership: ownershipState(),
          ownershipFrontier: ownershipFrontierSnap(),
          achievements: achievements(),
          onOpenSupport: openSettingsSupport,
          onGhostOtherLayersChange: (ghost) => { setGhostOtherLayers(ghost); refresh(); },
          onAddLayer: () => {
            if (!binding) return;
            selectLayer(addLayer(binding, t("layers.floorName", localeId()).replace("{n}", String(circuitLayers().length))).id);
          },
          onToggleLayerVisibility: (layerId) => {
            if (!binding) return;
            setLayers(binding, circuitLayers().map((layer) => layer.id === layerId ? { ...layer, visible: layer.visible === false } : layer));
            syncLayersFromDoc();
            refresh();
          },
          onSelectLayer: selectLayer,
          onSelectComponent: (componentId) => {
            setSelectedIds([componentId]); setTool("select"); setInspectorTab("props"); setRightPanelOpen(true);
            queueMicrotask(() => { refresh(); fitSelection(); });
          },
          onToggleComponent: (componentId) => {
            setSelectedIds((current) => toggleComponentSelection(current, componentId));
            setSelectedWireIds([]); setTool("select");
          },
          onSelectWire: (wireId) => {
            setSelectedIds([]); setSelectedWireIds([wireId]); setTool("select");
            queueMicrotask(() => refresh());
          },
          onPlacePocketModule: placePocketModule,
          onPlaceCpuFactory: () => placeCpuFactory("rv32i-single"),
        }}
        versions={{
          name: versionName(),
          versions: versions(),
          diff: versionDiff(),
          comparedVersionId: compareVersionId(),
          onNameChange: setVersionName,
          onSave: saveNamedVersion,
          onOpenSupport: () => openSettingsSupport("progress"),
          onClearDiff: () => { setVersionDiff(null); setCompareVersionId(null); },
          onCompare: compareNamedVersion,
          onRestore: restoreNamedVersion,
        }}
      />

      <StudioTopBar
        locale={localeId()}
        circuitSwitcher={{
          locale: localeId(),
          circuitId: props.circuitId,
          circuitName: props.circuitName,
          circuits: projectLive().circuits,
          moduleStack: moduleStack(),
          onSelectCircuit: (id) => {
            const root = projectLive().circuits[0]?.id;
            setModuleStack(navigateModuleStack(props.project.id, id, root));
            props.onSelectCircuit(id);
            const name = projectLive().circuits.find((circuit) => circuit.id === id)?.name ?? id;
            setStatus(circuitSelectedStatus(localeId(), name));
          },
          onOpenSupport: openSettingsSupport,
            onCreateCircuit: () => {
              const result = addCircuitToProject(props.project.id, nextCircuitName(t("status.circuitName", localeId()), projectLive().circuits.length));
            if (!result) return;
            setProjectLive(result.project);
            props.onSelectCircuit(result.circuitId);
            setStatus(circuitCreatedStatus(localeId(), result.project.circuits, result.circuitId));
            void refreshCircuitLibrary();
          },
        }}
        canUndo={canUndo()}
        canRedo={canRedo()}
        status={status()}
        muted={muteSimSound()}
        moreOpen={moreOpen()}
        aiEnabled={missionAssist().aiEnabled}
        onUndo={() => performHistory(false)}
        onRedo={() => undo?.redo()}
        onMuteChange={(value) => {
          setMuteSimSound(value);
          persistStudioFlag("circuit-studio.mute", value);
          setStatus(muteStatus(localeId(), value));
        }}
        onPause={() => setPausedStudio(true)}
        onMoreOpenChange={setMoreOpen}
        onCommand={createStudioTopBarCommandHandler({
          closeMore: () => setMoreOpen(false),
          runSim,
          openMission: () => setMissionOpen(true),
          openDebug: () => {
            setInspectorTab("debug");
            setRightPanelOpen(true);
            window.dispatchEvent(new CustomEvent("cs:open-debug"));
          },
          exportVhdl, exportVerilog, exportBlif,
          runAgent: runAgentBuilder,
          saveBlueprint,
          foldModule: () => { void foldModule(); },
          openAchievements: () => { setLeftPanel("layers"); setStatus(t("menu.achievementsStatus", localeId())); },
          openSettings: () => setSettingsOpen(true),
          openSupport: () => openSettingsSupport("softlock"),
          openResetViaSupport: () => {
            setSettingsSupportOpen(true);
            setSettingsOpen(true);
            setStatus(t("status.openSupportBeforeReset", localeId()));
          },
          saveVersion,
        })}
        onShare={() => {
          setRightPanelOpen(true);
          setInspectorTab("share");
        }}
        settings={createStudioTopBarSettings({
          open: settingsOpen(),
          locale: localeId(),
          getBackupProject: currentWorkspaceProject,
          desktopInfo: desktopInfo(),
          playMs: playMs(),
          supportOpen: settingsSupportOpen(),
          unlockedAchievements: achievements().unlocked,
          cleanMode: cleanMode(),
          performanceMode: perfMode(),
          stayOnClear: stayOnClear(),
          reduceMotion: forceReduceMotion(),
          muted: muteSimSound(),
          deckMode: deckMode(),
          uiScale: uiScale(),
          onClose: () => setSettingsOpen(false),
          onSupportOpenChange: setSettingsSupportOpen,
          onOpenSupport: openSettingsSupport,
          onCleanModeChange: setCleanMode,
          setPerformanceMode: setPerfMode,
          setStayOnClear,
          onReduceMotionChange: (enabled) => {
            setForceReduceMotion(enabled);
            persistReduceMotion(enabled);
          },
          setMuted: setMuteSimSound,
          onDeckModeChange: (enabled) => {
            setDeckMode(enabled);
            persistDeckMode(enabled);
          },
          onUiScaleChange: (scale) => {
            setUiScale(scale);
            persistUiScale(scale);
          },
          onLocaleChange: (id) => {
            setLocale(id);
            setLocaleId(id);
            setStatus(languageStatus(id));
          },
          onStatus: setStatus,
          onExportStudyData: exportStudyData,
          onResetCertification: () => confirmAndReset(t("confirm.resetCertShort", localeId()), () => {
            resetLocalProgress("progress"); resetCoreLabPass(); setCompletedMissions([]);
            setCampaignTick((value) => value + 1); setStatus(t("status.progressResetHome", localeId()));
          }, () => { window.location.href = "/"; }),
          onResetProgress: () => confirmAndReset(t("confirm.resetCertDevice", localeId()), () => {
            resetLocalProgress("progress"); setStatus(t("status.progressResetQuest", localeId()));
          }, () => location.reload()),
          onResetProgressAndPrefs: () => confirmAndReset(t("confirm.resetCertAndPrefs", localeId()), () => {
            resetLocalProgress("progress_and_prefs"); setStatus(t("status.progressResetQuest", localeId()));
          }, () => location.reload()),
          onResetAll: resetAllProgress,
        })}
      />

      {/* Canvas — full-bleed board; chrome floats above */}
      <div class="cs-studio-canvas">

        <StudioBoardSurface
          stampMode={!!armedFoundryMod()}
          wireMode={tool() === "wire"}
          onPointerDown={() => moreOpen() && setMoreOpen(false)}
        >
          <BoardRescueSurface {...createBoardRescueSurfaceProps(createStudioBoardRescueOwner({
            locale: localeId(),
            empty: isEmpty(),
            clearedToast: !!clearedToast(),
            blueprintMode: blueprintMode(),
            missionScaffold: activeMission()?.scaffold,
            insideModule: moduleStack().length > 0,
            onPlaceStarter: seedDemo,
            onLeaveModule: leaveParentModule,
            onOpenSupport: openSettingsSupport,
            setInspectorTab,
            setRightPanelOpen,
            setRightOpen,
            setStatus,
            achievement: achToast() ? { id: achToast()!.id, title: achToast()!.title, blurb: achToast()!.blurb } : null,
            ghostText: ghostToast(),
            celebrating: celebrate(),
            fanfare: clearFanfareKind(),
            totalCleared: completedMissions().length,
            fanfareKicker: clearFanfareLabel(clearFanfareKind(), localeId() === "pt-BR" ? "pt-BR" : "en"),
            mission: activeMission(),
            missionTitle: activeMission() ? missionCopy(activeMission()!.id, localeId(), activeMission()!).title : "",
            celebrationBudget: boardCelebrationBudget(localeId(), boardBudget(), activeMission()?.budget, budgetCoachCopy),
            ghostBest: activeMission() ? foundryFloor().ghosts[activeMission()!.id] ?? null : null,
            nextLabLabel: clearNextLabId() ? celebrationNextLabLabel(clearNextLabId(), labBeatForCapsule(currentStage(completedMissions()), clearNextLabId()!, localeId()), capsuleTitle(clearNextLabId()!, localeId()), localeId()) : null,
            nextUnlockTitle: nextUnlockToast(),
            stuckOpen: stuckOpen(),
            hasPrimaryCoach: hasPrimaryAssembleCoach(activeMission()?.id),
            seedNeeded: needsSeedRescue({
              mission: activeMission(),
              componentCount: components().length,
              gateCount: gateCountExcludingIo(components()),
              predictionLocked: getPredictionLocked(),
            }),
            tip: notTipSnap(),
            openNextLab: () => {
              const id = clearNextLabId();
              if (id) openMissionById(id, { forceSeed: true });
              setClearNextLabId(null);
              setCelebrate(false);
            },
            seedMission: () => {
              const mission = activeMission();
              if (mission) openMissionById(mission.id, { forceSeed: true });
            },
            rescueVisible: boardRescueModel().visible,
            missionId: activeMission()?.id ?? null,
            codeMode: boardRescueModel().codeMode,
            wireReady: boardRescueModel().wireReady,
            staticReview: boardRescueModel().staticReview,
            bossStatic: boardRescueModel().bossStatic,
            recommendedType: boardRescueModel().recommendedType,
            predictionRequired: boardRescueModel().predictionRequired,
            bindingReady: !!binding,
            recommended: recommendedPlaceType(activeMission(), components()),
            choosePlaceType,
            findCode: () => binding ? listComponents(binding).find((component) => component.typeId === "C-CODE") : undefined,
            editCode: (id) => {
              setSelectedIds([id]);
              setInspectorTab("props");
              setRightPanelOpen(true);
              setTool("select");
              setStatus(t("status.editCodeBody", localeId()));
              refresh();
            },
            focusBlueprint: focusBlueprintAnswer,
            focusPrediction: focusPredictionCoach,
          }))} />

          <BoardCoachSurface {...createBoardCoachSurfaceProps(createStudioBoardCoachOwner({
            locale: localeId(),
            missionId: activeMission()?.id ?? null,
            scaffold: activeMission()?.scaffold ?? null,
            kind: activeMission()?.kind ?? null,
            bossPhase: bossPhase(),
            cmosOpen: hasCmosForgeOpened(),
            implLevel: implLevel(),
            wireBridgeVisible: boardWireBridgeModel().visible,
            tip: notTipSnap(),
            onRunWireBridge: runCoachAction,
            onOpenSupport: openSettingsSupport,
            empty: isEmpty(),
            primaryNext: primaryNext(),
            hierarchyBlock: hierarchyBlock(),
            armedName: armedFoundryMod()?.name ?? null,
            paused: pausedStudio(),
            tool: tool(),
            foundryModules: foundryFloor().modules,
            armedId: armedFoundryMod()?.id ?? null,
            armedRef: armedFoundryMod()?.ref ?? null,
            onPrimary: runPrimaryNext,
            hasSelection: selectedIds().length > 0,
            foldSelected: () => { void foldModule(); },
            setStatus,
            onArmModule: armFoundryModule,
            wallMeter: wallMeterSnap(),
            onStamp: stampWidthModules,
            onChain: chainWidthModules,
            sequentialVisible: !!seqCoachSnap() && !labDockOpenChrome(),
            sequentialLevel: seqCoachSnap()?.level ?? 0,
            labelsRequired: missionWantsSeqLabels(activeMission()),
            edges: edgeWaveStrip().edges,
            timing: timingCoachSnap(),
            onDistributeClock: distributeClockTree,
            onStepEdge: stepClockEdge,
            onTick: () => tickSequentialWave({
              simRunning: simRunning(),
              setSimRunning,
              runSim,
              sample: sampleSeqLabeledValues,
              clockPhase,
              setEdgeWave,
              pushSample: pushEdgeWaveSample,
            }),
            completedCount: completedCountChrome(),
            onOpenFoundry: () => { armFoundryModule("latest"); goFoundryFloorNav(); },
            labCoach: {
              missionId: activeMission()?.id ?? null,
              completedCount: (loadMissionProgress() as { completed?: string[] }).completed?.length ?? 0,
              ...(loadCampaign().difficulty ? { pathDifficulty: loadCampaign().difficulty } : {}),
              onStatus: (msg) => setStatus(msg),
              onApplyBoard: () => applyMissionBoardSeed({
                mission: activeMission(),
                seed: seedMissionBoard,
                setStatus,
                locale: localeId(),
              }),
            },
            pathChoiceNeeded: pathChoiceNeeded(),
            onContinuePath: () => applyLogicOnlyPathChoice({
              locale: localeId(), projectId: props.project.id, completedMissions: completedMissions(),
              openMission: (id) => openMissionById(id, { forceSeed: true }), setLabHint, setStatus, setClearedToast,
              bumpCampaign: () => setCampaignTick((value) => value + 1),
              grantPathWalker: () => grantAchievement("path_walker"),
              openMissionRail: () => { setInspectorTab("mission"); setRightOpen(true); },
              choosePath: applyArchitecturePathChoice,
            }),
            onShowPaths: () => { setClearedToast(null); setInspectorTab("mission"); setRightOpen(true); setStatus(t("status.questArchCards", localeId())); },
          }))} />
          <StudioRecoverySurface
            locale={localeId()}
            mission={activeMission}
            completedMissions={completedMissions}
            storedCompletedMissions={() => loadMissionProgress().completed.map(String)}
            stuckOpen={stuckOpen}
            stuckState={stuckState}
            clearedToast={clearedToast}
            missionClearedModel={missionClearedModel}
            stageToast={stageToast}
            stageToastUnlocks={stageToastUnlocks}
            stageToastNextId={stageToastNextId}
            nextStageBeat={(id) => labBeatForCapsule(currentStage(completedMissions()), id, localeId()) ?? null}
            stageNextTitle={(id) => capsuleTitle(id, localeId())}
            nextLabLabel={() => {
              const id = clearNextLabId() || labHint()?.stepId;
              return stuckLabPathLabel(id, id ? labBeatForCapsule(currentStage(completedMissions()), id, localeId()) : null, localeId());
            }}
            supportTopic={() => hierarchyBlock() ? "hierarchy" : "softlock"}
            notTip={notTipSnap}
            missionCheck={missionCheck}
            lastFailureHasOutputs={() => !!lastFailTrace()?.outs?.length}
            collapseVisible={collapse}
            collapseModel={collapseFailureModel}
            desktopInfo={desktopInfo}
            keyboardTip={keyboardTip}
            gamepadConnected={gamepadConnected}
            controllerTip={controllerTip}
            deckMode={deckMode}
            pausedStudio={pausedStudio}
            quitConfirm={quitConfirm}
            celebrate={celebrate}
            bossPhase={bossPhase}
            primaryAssembleCoach={(id) => hasPrimaryAssembleCoach(id)}
            focusPref={focusPref}
            coreLabPassed={() => coreLabPassed("sum3")}
            actions={createStudioRecoveryActions({
              locale: localeId(), projectId: props.project.id,
              runCoachAction, openSupport: openSettingsSupport,
              foldSelected: () => {
                if (!binding) return;
                setSelectedIds(foldNonContractSelection(listComponents(binding), CONTRACT_TYPE));
                void foldModule().then(() => setClearedToast((current) => current ? { ...current, offerFold: false } : current));
              },
              goNextOrOpen: (id) => { try { goNextMission(); } catch { openMissionById(id, { forceSeed: true }); } },
              clearedNextId: () => clearedToast()?.nextId,
              clearClearedToast: () => setClearedToast(null),
              setFreePlay: () => applyFreePlayWorkspace({
                setActiveMission, setActiveMissionId, persistWorkspaceMode, setBlueprintMode,
                setMissionCheck, setInspectorTab, setRightPanelOpen, setStatus, locale: localeId(),
              }),
              persistFreePlay: () => persistFreePlaySession(props.project.id),
              restoreSeed: () => { restoreActiveMissionSeed(); setStuckState(emptyStuck()); setStuckOpen(false); },
              openInspector: (tab) => { setInspectorTab(tab); setRightPanelOpen(true); },
              closeStuck: () => setStuckOpen(false),
              oscillationStuck: () => stuckState().lastSig === "oscillation",
              askWhyOnFail, focusPredict: focusPredictCoach,
              nextLabId: () => clearNextLabId() || labHint()?.stepId,
              openMission: (id) => openMissionById(id, { forceSeed: true }),
              confirmReset: () => window.confirm(t("confirm.resetCertDevice", localeId())),
              resetProgress: () => applyProgressReset({
                resetLocalProgress, setStatus, locale: localeId(), reload: () => location.reload(),
                clearStuck: () => { setStuckState(emptyStuck()); setStuckOpen(false); },
              }),
              stageNextId: () => stageToastNextId(),
              clearStageToast: () => { setStageToast(null); setStageToastNextId(null); setStageToastUnlocks([]); },
              dismissKeyboardTip: () => { setKeyboardTip(false); dismissLocalTip("circuit-studio.keyTip"); },
              dismissControllerTip: () => { setControllerTip(false); dismissLocalTip("circuit-studio.padTip"); },
              resume: () => setPausedStudio(false),
              openKeymap: () => { setPausedStudio(false); setSettingsOpen(true); queueMicrotask(() => scrollKeymapCard()); },
              openSettings: () => { setPausedStudio(false); setSettingsSupportOpen(false); setSettingsOpen(true); },
              setQuitConfirm,
              scrollToPredict: () => { setRightOpen(true); setInspectorTab("mission"); queueMicrotask(() => scrollPredictCoach()); },
              recordQuestHint: () => setStatus(applyQuestHint({
                mission: activeMission(), locale: localeId(), failRowMissing: missionCheck()?.failRow == null,
                recordHint: (id, kind) => studyEvents.recordHint(id, kind),
                scaffoldHint: (current) => scaffoldHintCopy(current.id, localeId(), buildScaffoldHint(current) || current.hint || ""),
              })),
              focusWhy: askWhyOnFail, focusCmos: focusCmosForge,
              focusPref, setFocusPref, saveFocusPref,
            })}
          />

          <StudioBoardChrome {...createStudioBoardChromeProps({
            locale: localeId(), translate: t, circuitName: props.circuitName,
            tool: tool(), commentMode: commentMode(), timedSimulation: timedSim(),
            showValues: showValues(), moreOpen: dockMoreOpen(), zoomLabel: zoomLabel(), deckMode: deckMode(),
            spaceDown: spaceDown(), partCount: components().length, wireCount: wireCount(),
            selectedIds: selectedIds(), simRunning: simRunning(), simNote: simNote(),
            handles: selectedWireHandleViews(),
            structure: buildAccessibleCircuitStructure(components(), circuitLibrary(), selectedIds(), wireCount(), componentDisplayName),
            debugOpen: debugOpen(),
            debug: {
              open: debugOpen(), stats: simStats(), probes: probeRows(), watches: watches(),
              breakpoints: breakpoints(), breakArmed: breakArmed(), explanation: explanation(),
              simulationDiagnostic: simulationDiagnostic(), ercIssues: ercIssues(), wave: waveHistory(),
              onToggleWatch: toggleWatch, onInspect: inspectNode, onLocateIssue: locateErcIssue,
            },
            collaboration: {
              peers: peers().map((peer) => ({ id: peer.clientID, name: peer.name, color: peer.color, tool: peer.tool, ...peerScreen(peer) })),
              threads: threads().filter((thread) => !thread.resolved).map((thread) => ({
                id: thread.id,
                label: t("comment.byAuthor", localeId()).replace("{name}", thread.body.slice(0, 24)),
                replyCount: thread.replies.length,
                ...peerScreen({ x: thread.x, y: thread.y }),
              })),
              onOpenThread: setActiveThreadId,
            },
            ctxPos: ctxPos(), empty: isEmpty(), selectedTypeId: selectedOne()?.typeId,
            selectedRefCircuitId: selectedOne()?.refCircuitId, selectionMenu: selectionMenu(),
            ...((wire) => ({
              selectedWireCount: wire.count,
              selectedWirePoints: wire.points,
              selectedWireId: wire.id,
            }))(chromeSelectedWire(selectedWireIds(), (id) =>
              binding ? (listWires(binding).find((entry) => String(entry.id) === id)?.points ?? null) : null,
            )),
            wirePreview: wireConnectionPreview(), wireHintPosition: wireHintPosition(),
            wireHintLabel: chromeWireHintLabel(wireConnectionPreview(), connectionVerdictCopy),
            mission: activeMission(), completedMissionIds: completedMissions(),
            predictionLocked: getPredictionLocked(), checkPassed: !!missionCheck()?.ok,
            vizLens: vizLens(), activeLayerId: activeLayerId(), layers: circuitLayers(),
            metrics: {
              cpi: chromeMetricsCpi(
                coreCpiLive(),
                components().map((component) => String(component.label ?? "")),
                {
                  detect: detectFactoryOnBoard,
                  score: (factoryId) => {
                    const scored = scoreCpi(factoryId);
                    return scored
                      ? { cpi: scored.cpi, ipc: scored.ipc, stalls: scored.hazards, title: scored.title, stages: scored.stages }
                      : null;
                  },
                },
              ),
              liveCpi: !!coreCpiLive(), budget: boardBudget(), limits: activeMission()?.budget ?? null,
              check: missionCheck(), empty: isEmpty(), timedSimulation: timedSim(), simulationTimePs: simTimePs(),
            },
            throughput: throughput(), wireActive: wireActive(), stampName: blueprintStamp()?.name ?? null,
            grid: GRID, bindingReady: !!binding, breakpoints: breakpoints(), previousBreakValues: prevBreakValues,
            currentBreakValue: (node) => packedSimValues()[node]?.bits.join("") ?? simValues()[node],
            runSim, refresh, setCommentMode, setTool, setStatus, setTimedSim, setShowValues,
            setInspectorTab, setRightPanelOpen, setDockMoreOpen, setLeftPanelOpen,
            toggleIconParts: () => setIconOnlyAssets((value) => !value),
            toggleGrid: () => { setShowGrid((value) => !value); refresh(); },
            fitSelection, nudgeZoom, resetZoom,
            setCanvasEl,
            onPointerMove, onPointerDown, onPointerUp, clearPlacePreview, onWheel,
            onContextMenu: onCanvasContextMenu, onDoubleClick: onCanvasDblClick,
            beginWireHandleDrag: (handle, event) => {
              event.preventDefault();
              event.stopPropagation();
              beginGestureUndoCapture();
              setDrag(beginWireSegmentGesture(handle.wireId, handle.segmentIndex, handle.points));
              (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
            },
            isWireSegmentDrag: () => drag()?.kind === "wire-segment",
            updateWireHandle: (wireId, points, segmentIndex, target) => {
              dispatchDocumentCommand({ type: "wire.update", id: wireId as WireId, fields: { points: rerouteOrthogonalSegment(points, segmentIndex, target) } });
              refresh();
            },
            setBreakpoints: (next) => setBreakpoints([...next]),
            setPreviousBreakValues: setPrevBreakValues,
            setBreakArmed, setDebugOpen,
            clearWave: () => { setWaveT(0); setWaveHistory([]); },
            waveText: () => waveSamplesToVcd(waveHistory(), signalNames()),
            setSelectionMenu, focusCanvas: () => canvasEl?.focus({ preventScroll: true }),
            duplicateSelection: () => duplicateSelection(), flipSelectedInput: () => { const one = selectedOne(); if (one) toggleInputDrive(one.id); },
            deleteSelection, rotateSelection: () => rotateSelection(90), groupSelection,
            alignLeft: () => alignSelection("left"), bringFront: () => { if (!binding) return; bringToFront(binding, selectedIds()); refresh(); },
            copySelection, cutSelection,
            enterSelectedModule: () => { const component = selectedOne(); if (component) enterModule(component); },
            alignSelection, distributeSelection,
            addJunction: (wireId, position) => {
              dispatchDocumentCommand({ type: "junction.add", position, wireIds: [wireId as WireId] });
              setStatus(t("status.junctionAdded", localeId()));
              refresh();
            },
            openMission: () => { setInspectorTab("mission"); setRightPanelOpen(true); },
            nextMission: goNextMission,
            testStructure: () => { setInspectorTab("mission"); setRightPanelOpen(true); runMissionCheck(); },
            setVizLens, askWhy, lensTitle: (lens) => lensTitle(lens, localeId()), lensLegend: (lens) => lensLegend(lens, localeId()),
            coachPlacement: t("coach.clickToPlace", localeId()),
            coachWireActive: coachToastCopy("Select end pin", localeId()),
            coachWireIdle: coachToastCopy("Wire: pin → pin", localeId()),
          })} />

        </StudioBoardSurface>

      </div>

      {/* Design panel */}
      <StudioRightRail open={rightPanelOpen()} locale={localeId()}>
        <>
        <Show when={inspectorTab() === "mission"}>
          <div class="cs-scroll min-h-0 flex-1 overflow-auto p-3">
            <StudioMissionRailSurface
              {...createStudioMissionRailSnapshot({
                locale: localeId(),
                mission: activeMission(),
                demandLevel: demandLevel(),
                demand: demand(),
                device: livingDevice(),
                simulationRunning: simRunning(),
                demandSatisfied: demandSatisfied(),
                guide: livingGuideTip(),
                completedMissions: completedMissions(),
                tourStep: tourStep(),
                onboard: onboard(),
                onboardComplete: onboardComplete(onboard()),
                hasPrimaryCoach: hasPrimaryAssembleCoach(activeMission()?.id),
                showFullRail: showFullRailChrome(),
                delayedPathReady: pathDelayedReady(),
                labHint: labHint(),
                readinessVisible: showFullRailChrome(),
                readinessModel: buildMissionReadinessModel({
                  mission: activeMission(), completedMissionIds: completedMissions(), campaign: campaignForUnlocks(),
                  locale: localeId(), mastery: masteryState(), missionCheckOk: !!missionCheck()?.ok,
                  gateReadiness: gate1ReadinessPct(), campaignEpoch: campaignEpoch(),
                  effectiveRequirePrediction: effectiveRequirePrediction(), lastFailTrace: lastFailTrace(),
                }),
                pathChoiceNeeded: pathChoiceNeeded(),
                examPassed: examPassed(),
                glossaryTerms: glossaryTermsIn(missionGlossarySource(activeMission(), missionCopy(activeMission()!.id, localeId(), activeMission()!))),
                glossaryFocus: glossaryFocus(),
                celebrateActive: !!clearedToast(),
                epoch: checkEpoch(),
                check: missionCheck(),
                mastery: masteryState(),
                ownership: ownershipState(),
                prediction: predictionDraft(),
                predictionLocked: predLockedUi(),
                blueprintMode: blueprintMode(),
                spineComplete: teachingSpineComplete(completedMissions()) || highestClearedStageIndex(completedMissions()) >= 6,
              })}
              actions={createMissionRailActions({
                locale: localeId(), runSim,
                easeDemand: () => setDemandLevel(easeDemand(demandLevel()).level as DemandLevel),
                raiseDemand: () => setDemandLevel(raiseDemand(demandLevel()).level as DemandLevel),
                openSupport: openSettingsSupport,
                openMission: (id) => openMissionById(id, { forceSeed: true }),
                firstBasicsId: MISSIONS.find((mission) => mission.id === "sf.and")?.id ?? MISSIONS[0]!.id,
                openElective: () => {
                  const id = firstOpenElective(MISSIONS, completedMissions());
                  if (id) openMissionById(id, { forceSeed: true });
                },
                openArchitecture: () => { setInspectorTab("arch"); setRightPanelOpen(true); setStatus(t("arch.status", localeId())); },
                openResearch: () => { setInspectorTab("research"); setRightPanelOpen(true); setStatus(t("research.status", localeId())); },
                setTourStep, persistTourStep,
                dismissOnboard: () => setOnboard(dismissOnboard()),
                setRailChromeMode, setSettingsSupportOpen, setSettingsOpen, setStatus,
                onRelatedLocked: (reason) => setStatus(reason + " · " + t("status.relatedLockedTip", localeId())),
                cycleDifficulty: () => cycleCampaignDifficulty({
                  locale: localeId(), loadDifficulty: () => loadCampaign().difficulty, setDifficulty: setCampaignDifficulty,
                  bumpEpoch: () => setCampaignEpoch((value) => value + 1), setStatus,
                  syncPrediction: () => setPredictionLockedSig(getPredictionLocked()),
                }),
                takeExam: () => { window.location.href = "/quiz?mode=exam"; },
                choosePath: (pathId) => applyRailPathChoice(pathId, {
                  locale: localeId(), projectId: props.project.id, completedMissions: completedMissions(),
                  openMission: (id) => openMissionById(id, { forceSeed: true }), setLabHint, setStatus,
                  bumpCampaign: () => setCampaignTick((value) => value + 1),
                  grantPathWalker: () => grantAchievement("path_walker"),
                  bumpCheck: () => setCheckEpoch((value) => value + 1),
                  openMissionRail: () => { setInspectorTab("mission"); setRightOpen(true); },
                }),
                toggleGlossaryTerm: (term) => setGlossaryFocus((current) => current?.term === term.term ? null : term),
                setPredictionDraft, missionHost: missionHostActions,
              })}
            />
          </div>
        </Show>

        <StudioDesignRailSurface
          {...buildStudioDesignRailSurface(createStudioDesignRailOwner({
            locale: localeId(),
            whyEnabled: missionAssist().whyEnabled,
            active: inspectorTab(),
            focusClamped: isFocusInspectorTab("mission"),
            onSelect: setInspectorTab,
            onCollapse: () => setRightPanelOpen(false),
            openSupport: openSettingsSupport,
            setStatus,
            setInspectorTab,
            setRightPanelOpen,
            setSelectedIds,
            unlocks: unlockProg(),
            research: researchProg(),
            onCrystallize: crystallizeUnlock,
            onResearch: doResearch,
            isaFamily: isaFamily(),
            activeMissionId: activeMission()?.id ?? null,
            setIsaFamily,
            saveIsaFamily,
            placeFsm: placeFsmExample,
            exportFsmBluespec: () => exportFsmBluespec("traffic"),
            setCoreMetrics: (cpi, ipc, stalls) => setCoreCpiLive({ cpi, ipc, stalls }),
            markCoreLabPass,
            grantAchievement,
            queueMissionCheck: () => queueMicrotask(() => runMissionCheck()),
            placeCpuFactory,
            exportNetlistBluespec,
            buildNetlist,
            exportVerilogFromNetlist: (netlist) =>
              scalarHdlCodeOrReport("verilog", props.circuitName || "circuit", netlist),
            copyText: (text) => { void navigator.clipboard?.writeText(text); },
            projectName: props.project.name,
            circuitName: props.circuitName,
            partCount: components().length,
            wireCount: wireCount(),
            importReport: circImportReport(),
            collaborationState: collaborationState(),
            identity: readCollaborationIdentity(window),
            onExportPng: exportPng,
            onExportSvg: exportSvg,
            onExportGit: exportGit,
            onExportVhdl: exportVhdl,
            onExportVerilog: exportVerilog,
            onCopyRemix: copyRemixJson,
            onImportCirc: importCircFile,
            collaboration: collaborationController,
            selected: selectedOne(),
            selectedCount: selectedIds().length,
            components: components(),
            simRunning: simRunning(),
            probes: probeRows(),
            implementationLevel: implLevel(),
            inputDrives: inputDrives(),
            packedInputDrives: packedBusInputDrives(components()),
            hasSelection: !!selectedOne(),
            simStats: simStats(),
            explanation: explanation(),
            signalNames: signalNames(),
            hasMissionFailure: !!missionCheck()?.failOutputs?.length,
            hasLastFailure: !!lastFailTrace()?.outs?.length,
            getProbes: probeRows,
            runSimulation: runSim,
            askWhyOnFail,
            askWhy,
            inspectNode,
            representationMode: repMode(),
            language: codeLang(),
            code: selectedComponentCode(),
            onRepresentationModeChange: setRepMode,
            onLanguageChange: setCodeLang,
            selectedCode: selectedComponentCode,
            exportStarlark: () => { void exportStarlark(); },
            runStarlark: (example) => {
              const program = example === "inverter" ? exampleInverterProgram() : exampleHalfAdderProgram();
              if (program.source) void runStarlarkSource(program.source, example);
            },
            onAlign: alignSelection,
            onDistribute: distributeSelection,
            onGroup: groupSelection,
            onUngroup: ungroupSelection,
            onRotate: rotateSelection,
            onFlip: flipSelection,
            onSnapToGrid: snapSelectionToGrid,
            binding,
            selectedIds,
            refresh,
            dispatchDocumentCommand,
            onElaboratePlace: placeElaboratedNet,
            onMinispecPlace: placeMinispecExample,
            onCodeToCircuit: placeCodeToCircuit,
            onAluBitPlace: placeAluBitNest,
            onToggleInput: toggleInputDrive,
            setSimRunning,
            setImplementationLevel: setImplLevel,
            projectId: props.project.id,
            circuitId: props.circuitId,
            onSelectCircuit: props.onSelectCircuit,
            setModuleStack,
            markCmosOpened: markCmosForgeOpened,
          }))}
        />
        </>
      </StudioRightRail>

      <StudioAppDialogs
        locale={localeId()}
        mobileCodeOpen={mobileCodeOpen()}
        selected={selectedOne()}
        language={codeLang()}
        code={selectedComponentCode()}
        onCloseMobileCode={() => setMobileCodeOpen(false)}
        onLanguageChange={setCodeLang}
        onCopyCode={async () => {
          await navigator.clipboard.writeText(selectedComponentCode());
          setStatus(t("status.componentCodeCopied", localeId()));
        }}
        onOpenMobileCode={() => { setInspectorTab("code"); setMobileCodeOpen(true); }}
        wireNameEditor={wireNameEditor()}
        canvasEl={canvasEl}
        onCancelWireName={() => {
          const returnFocus = wireNameEditor()?.returnFocus;
          setWireNameEditor(null);
          focusAfterWireName(returnFocus, canvasEl);
        }}
        onSaveWireName={(name) => {
          const editor = wireNameEditor();
          if (!editor) return;
          dispatchDocumentCommand({ type: "wire.update", id: editor.wireId as WireId, fields: { label: name } });
          setWireNameEditor(null);
          setStatus(wireNameSavedStatus(name, localeId()));
          refresh();
          focusAfterWireName(editor.returnFocus, canvasEl);
        }}
        vhdlOpen={vhdlOpen()}
        vhdlText={vhdlText()}
        importOpen={importOpen()}
        importReport={importReport()}
        onCloseVhdl={() => setVhdlOpen(false)}
        onCloseImport={() => setImportOpen(false)}
        onCopiedVhdl={() => setStatus(t("status.copied", localeId()))}
        onImportFile={onImportFile}
        onOpenImportSupport={() => openSettingsSupport("logisim")}
        agentOpen={agentOpen() && missionAssist().aiEnabled}
        proposalStatus={proposalStatus()}
        proposalDiff={proposalDiff()}
        proposalDraft={proposalDraft()}
        agentLog={agentLog()}
        onDismissAgent={() => setAgentOpen(false)}
        onDraftAgent={runAgentBuilder}
        onAcceptAll={() => acceptProposal(false)}
        onAcceptSelected={() => acceptProposal(true)}
        onRejectAgent={rejectProposal}
        onOpenAgentSupport={() => openSettingsSupport("ai")}
      />
    </div>
    </div>
    </ErrorBoundary>
  );
}
