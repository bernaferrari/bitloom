// @ts-nocheck

import type { StudioViewActionSlices } from "./studioViewActionSlices";
import type { CircuitStudioViewCtx } from "./circuitStudioViewCtx";
import { ErrorBoundary, Show } from "solid-js";
const GRID = 10;
import { StudioDialogsSection } from "./viewDialogSections";
import { StudioBoardChrome } from "./StudioBoardChrome";
import { createStudioBoardChromeProps } from "./studioBoardChromeModel";
import {
  chromeMetricsCpi,
  chromeSelectedWire,
  chromeWireHintLabel,
} from "./studioBoardChromeOwner";
import { StudioLeftRailSection, StudioTopBarSection } from "./viewRailSections";
import { StudioBoardOverlaysSection, StudioDesignRailSection } from "./viewPanelSections";
import { scaffoldBannerBody, scaffoldBannerTone } from "./studioMissionUi";
import {
  ercSeverityCounts,
  flag01,
  flagTrueFalse,
  studioQaIds,
  studioQaPositions,
  studioQaScreenPositions,
} from "./studioShellDataset";
import { StudioBoardSurface } from "./StudioBoardSurface";
import { beginWireSegmentGesture } from "./gestures/state";
import { rerouteOrthogonalSegment } from "./wiring/connection";
import { waveSamplesToVcd } from "./simulation/session";
import { listWires, bringToFront } from "@signal-foundry/collab";
import { worldToScreen } from "@signal-foundry/renderer";
import { type WireId } from "@signal-foundry/core";
import { buildAccessibleCircuitStructure } from "./workspace/accessibleStructure";
import { coachToastCopy } from "../lib/coachToastCopy";
import { detectFactoryOnBoard, scoreCpi } from "../lib/cpiModel";
import { getPredictionLocked } from "../lib/predGate";
import { lensTitle, lensLegend } from "../lib/lensCopy";
import { componentDisplayName } from "./labels";
import { WorkspaceStateBar } from "./WorkspaceStateBar";
import { needsLargeDocumentAdvisory } from "./workspace/workspaceHealth";
import { t } from "../lib/i18n";

export type { CircuitStudioViewCtx } from "./circuitStudioViewCtx";

export function CircuitStudioView(viewProps: {
  ctx: CircuitStudioViewCtx & StudioViewActionSlices;
}) {
  const {
    achToast,
    achievements,
    activeLayerId,
    activeMission,
    armFoundryModule,
    armedFoundryMod,
    askWhy,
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
    campaignEpoch,
    campaignForUnlocks,
    canRedo,
    canUndo,
    canvasEl,
    celebrate,
    chainWidthModules,
    checkEpoch,
    choosePlaceType,
    circuitLayers,
    circuitLibrary,
    cleanMode,
    clearFanfareKind,
    clearNextLabId,
    clearedToast,
    clockPhase,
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
    coreCpiLive,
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
    exportStudyData,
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
    hierarchyBlock,
    hydrationState,
    iconOnlyAssets,
    inspectNode,
    isEmpty,
    junctions,
    keyboardTip,
    labDockOpenChrome,
    labHint,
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
    placeGestureReady,
    placePocketModule,
    placeType,
    playMs,
    predLockedUi,
    predictionDraft,
    prevBreakValues,
    primaryNext,
    probeRows,
    projectLive,
    props,
    quitConfirm,
    refresh,
    refreshCircuitLibrary,
    renderer,
    resetAllProgress,
    resetZoom,
    restoreActiveMissionSeed,
    retryCurrentDocumentPersistence,
    retryingPersistence,
    role,
    runCoachAction,
    runMissionCheck,
    runPrimaryNext,
    runSim,
    sampleSeqLabeledValues,
    saveBlueprint,
    seedDemo,
    seedMissionBoard,
    selectLayer,
    selectedIds,
    selectedOne,
    selectedWireHandleViews,
    selectedWireIds,
    selectionMenu,
    seqCoachSnap,
    setActiveMission,
    setActiveThreadId,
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
    setCommentMode,
    setCompareVersionId,
    setCompletedMissions,
    setControllerTip,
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
    setInspectorTab,
    setKeyboardTip,
    setLabHint,
    setLeftPanel,
    setLeftPanelOpen,
    setLibCollapsed,
    setLocaleId,
    setMissionCheck,
    setMissionOpen,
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
    setRightOpen,
    setRightPanelOpen,
    setSelectedWireIds,
    setSelectionMenu,
    setSettingsOpen,
    setSettingsSupportOpen,
    setShowGrid,
    setShowValues,
    setStageToast,
    setStageToastNextId,
    setStageToastUnlocks,
    setStatus,
    setStayOnClear,
    setStudyConsent,
    setStuckOpen,
    setStuckState,
    setTimedSim,
    setTool,
    setTourStep,
    setUiScale,
    setVersionDiff,
    setVersionName,
    setVizLens,
    setWaveHistory,
    setWaveT,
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
    studyConsent,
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
    versionDiff,
    versionName,
    versions,
    vizLens,
    wallMeterSnap,
    watches,
    waveHistory,
    waveT,
    wireActive,
    wireConnectionPreview,
    wireCount,
    wireHintPosition,
    wires,
    zoomLabel,
    versionActions,
    selectionActions,
    leftoverSelection,
  } = viewProps.ctx;
  const {
    onCanvasContextMenu,
    duplicateSelection,
    deleteSelection,
    cutSelection,
    alignSelection,
    distributeSelection,
  } = leftoverSelection;
  const { rotateSelection, groupSelection, copySelection } = selectionActions;
  return (
    <ErrorBoundary
      fallback={(err, reset) => (
        <div class="grid h-full place-items-center p-6" data-studio-crash role="alert">
          <div class="max-w-md rounded-2xl border border-rose-500/40 bg-rose-500/10 p-5 shadow-xl">
            <div class="text-[12px] font-700 uppercase tracking-[0.08em] text-rose-200/90">
              {t("studio.crashTitle", localeId())}
            </div>
            <p class="mt-2 text-[13px] leading-relaxed text-rose-50/90">
              {t("studio.crashBody", localeId()).replace(
                "{msg}",
                String(err instanceof Error ? err.message : err).slice(0, 180),
              )}
            </p>
            <div class="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                class="cs-btn cs-btn--sm"
                data-studio-crash-retry
                onClick={() => reset()}
              >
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
          data-blueprint={
            blueprintMode() || activeMission()?.scaffold === "blueprint" ? "true" : "false"
          }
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
          data-wire-count={String(wireCount())}
          data-junction-count={String(junctions().length)}
          data-component-ids={studioQaIds(components())}
          data-wire-ids={studioQaIds(binding ? listWires(binding) : [])}
          data-junction-ids={studioQaIds(junctions())}
          data-junction-positions={studioQaPositions(junctions())}
          data-junction-screen-positions={studioQaScreenPositions(
            junctions(),
            worldToScreen,
            renderer?.getCamera() ?? { x: 0, y: 0, zoom: 1 },
          )}
          data-selected-wire-points={JSON.stringify(
            (binding ? listWires(binding) : []).find((wire) =>
              selectedWireIds().includes(String(wire.id)),
            )?.points ?? [],
          )}
          data-wire-preview-valid={
            wireConnectionPreview() ? String(wireConnectionPreview()!.valid) : ""
          }
          data-wire-preview-reason={
            wireConnectionPreview() ? connectionVerdictCopy(wireConnectionPreview()!) : ""
          }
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
            if (!(e.target as HTMLElement | null)?.closest?.("[data-selection-context-menu]"))
              setSelectionMenu(null);
            // Keep Escape/pause and hotkeys working after canvas clicks (Deck + browser)
            const root = e.currentTarget as HTMLElement;
            if (document.activeElement !== root) {
              const t = e.target as HTMLElement | null;
              if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable))
                return;
              root.focus({ preventScroll: true });
            }
          }}
          tabindex={0}
        >
          <Show
            when={
              missionAssist().id !== "living" ||
              missionAssist().probesOnly ||
              !missionAssist().allowSim ||
              timedSim()
            }
          >
            <div
              class="z-[55] border-b px-3 py-1.5 text-center text-[12px]"
              data-scaffold-banner={missionAssist().id}
              classList={{
                "border-violet-500/30 bg-violet-500/10 text-violet-100":
                  scaffoldBannerTone(missionAssist().id, missionAssist().probesOnly) === "violet",
                "border-amber-500/30 bg-amber-500/10 text-amber-50":
                  scaffoldBannerTone(missionAssist().id, missionAssist().probesOnly) === "amber",
                "border-sky-500/30 bg-sky-500/10 text-sky-50":
                  scaffoldBannerTone(missionAssist().id, missionAssist().probesOnly) === "sky",
              }}
            >
              <span class="font-700">
                {t("status.scaffoldLabel", localeId())} · {assistLabelLocalized()}
              </span>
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

          <StudioLeftRailSection ctx={viewProps.ctx} />

          <StudioTopBarSection ctx={viewProps.ctx} />

          {/* Canvas — full-bleed board; chrome floats above */}
          <div class="cs-studio-canvas">
            <StudioBoardSurface
              stampMode={!!armedFoundryMod()}
              wireMode={tool() === "wire"}
              onPointerDown={() => moreOpen() && setMoreOpen(false)}
            >
              <StudioBoardOverlaysSection ctx={viewProps.ctx} />

              <StudioBoardChrome
                {...createStudioBoardChromeProps({
                  locale: localeId(),
                  translate: t,
                  circuitName: props.circuitName,
                  tool: tool(),
                  commentMode: commentMode(),
                  timedSimulation: timedSim(),
                  showValues: showValues(),
                  moreOpen: dockMoreOpen(),
                  zoomLabel: zoomLabel(),
                  deckMode: deckMode(),
                  spaceDown: spaceDown(),
                  partCount: components().length,
                  wireCount: wireCount(),
                  selectedIds: selectedIds(),
                  simRunning: simRunning(),
                  simNote: simNote(),
                  handles: selectedWireHandleViews(),
                  structure: buildAccessibleCircuitStructure(
                    components(),
                    circuitLibrary(),
                    selectedIds(),
                    wireCount(),
                    componentDisplayName,
                  ),
                  debugOpen: debugOpen(),
                  debug: {
                    open: debugOpen(),
                    stats: simStats(),
                    probes: probeRows(),
                    watches: watches(),
                    breakpoints: breakpoints(),
                    breakArmed: breakArmed(),
                    explanation: explanation(),
                    simulationDiagnostic: simulationDiagnostic(),
                    ercIssues: ercIssues(),
                    wave: waveHistory(),
                    onToggleWatch: toggleWatch,
                    onInspect: inspectNode,
                    onLocateIssue: locateErcIssue,
                  },
                  collaboration: {
                    peers: peers().map((peer) => ({
                      id: peer.clientID,
                      name: peer.name,
                      color: peer.color,
                      tool: peer.tool,
                      ...peerScreen(peer),
                    })),
                    threads: threads()
                      .filter((thread) => !thread.resolved)
                      .map((thread) => ({
                        id: thread.id,
                        label: t("comment.byAuthor", localeId()).replace(
                          "{name}",
                          thread.body.slice(0, 24),
                        ),
                        replyCount: thread.replies.length,
                        ...peerScreen({ x: thread.x, y: thread.y }),
                      })),
                    onOpenThread: setActiveThreadId,
                  },
                  ctxPos: ctxPos(),
                  empty: isEmpty(),
                  selectedTypeId: selectedOne()?.typeId,
                  selectedRefCircuitId: selectedOne()?.refCircuitId,
                  selectionMenu: selectionMenu(),
                  ...((wire) => ({
                    selectedWireCount: wire.count,
                    selectedWirePoints: wire.points,
                    selectedWireId: wire.id,
                  }))(
                    chromeSelectedWire(selectedWireIds(), (id) =>
                      binding
                        ? (listWires(binding).find((entry) => String(entry.id) === id)?.points ??
                          null)
                        : null,
                    ),
                  ),
                  wirePreview: wireConnectionPreview(),
                  wireHintPosition: wireHintPosition(),
                  wireHintLabel: chromeWireHintLabel(
                    wireConnectionPreview(),
                    connectionVerdictCopy,
                  ),
                  mission: activeMission(),
                  completedMissionIds: completedMissions(),
                  predictionLocked: getPredictionLocked(),
                  checkPassed: !!missionCheck()?.ok,
                  vizLens: vizLens(),
                  activeLayerId: activeLayerId(),
                  layers: circuitLayers(),
                  metrics: {
                    cpi: chromeMetricsCpi(
                      coreCpiLive(),
                      components().map((component) => String(component.label ?? "")),
                      {
                        detect: detectFactoryOnBoard,
                        score: (factoryId) => {
                          const scored = scoreCpi(factoryId);
                          return scored
                            ? {
                                cpi: scored.cpi,
                                ipc: scored.ipc,
                                stalls: scored.hazards,
                                title: scored.title,
                                stages: scored.stages,
                              }
                            : null;
                        },
                      },
                    ),
                    liveCpi: !!coreCpiLive(),
                    budget: boardBudget(),
                    limits: activeMission()?.budget ?? null,
                    check: missionCheck(),
                    empty: isEmpty(),
                    timedSimulation: timedSim(),
                    simulationTimePs: simTimePs(),
                  },
                  throughput: throughput(),
                  wireActive: wireActive(),
                  stampName: blueprintStamp()?.name ?? null,
                  grid: GRID,
                  bindingReady: !!binding,
                  breakpoints: breakpoints(),
                  previousBreakValues: prevBreakValues,
                  currentBreakValue: (node) =>
                    packedSimValues()[node]?.bits.join("") ?? simValues()[node],
                  runSim,
                  refresh,
                  setCommentMode,
                  setTool,
                  setStatus,
                  setTimedSim,
                  setShowValues,
                  setInspectorTab,
                  setRightPanelOpen,
                  setDockMoreOpen,
                  setLeftPanelOpen,
                  toggleIconParts: () => setIconOnlyAssets((value) => !value),
                  toggleGrid: () => {
                    setShowGrid((value) => !value);
                    refresh();
                  },
                  fitSelection,
                  nudgeZoom,
                  resetZoom,
                  setCanvasEl,
                  onPointerMove,
                  onPointerDown,
                  onPointerUp,
                  clearPlacePreview,
                  onWheel,
                  onContextMenu: onCanvasContextMenu,
                  onDoubleClick: onCanvasDblClick,
                  beginWireHandleDrag: (handle, event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    beginGestureUndoCapture();
                    setDrag(
                      beginWireSegmentGesture(handle.wireId, handle.segmentIndex, handle.points),
                    );
                    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
                  },
                  isWireSegmentDrag: () => drag()?.kind === "wire-segment",
                  updateWireHandle: (wireId, points, segmentIndex, target) => {
                    dispatchDocumentCommand({
                      type: "wire.update",
                      id: wireId as WireId,
                      fields: { points: rerouteOrthogonalSegment(points, segmentIndex, target) },
                    });
                    refresh();
                  },
                  setBreakpoints: (next) => setBreakpoints([...next]),
                  setPreviousBreakValues: setPrevBreakValues,
                  setBreakArmed,
                  setDebugOpen,
                  clearWave: () => {
                    setWaveT(0);
                    setWaveHistory([]);
                  },
                  waveText: () => waveSamplesToVcd(waveHistory(), signalNames()),
                  setSelectionMenu,
                  focusCanvas: () => canvasEl?.focus({ preventScroll: true }),
                  duplicateSelection: () => duplicateSelection(),
                  flipSelectedInput: () => {
                    const one = selectedOne();
                    if (one) toggleInputDrive(one.id);
                  },
                  deleteSelection,
                  rotateSelection: () => rotateSelection(90),
                  groupSelection,
                  alignLeft: () => alignSelection("left"),
                  bringFront: () => {
                    if (!binding) return;
                    bringToFront(binding, selectedIds());
                    refresh();
                  },
                  copySelection,
                  cutSelection,
                  enterSelectedModule: () => {
                    const component = selectedOne();
                    if (component) enterModule(component);
                  },
                  alignSelection,
                  distributeSelection,
                  addJunction: (wireId, position) => {
                    dispatchDocumentCommand({
                      type: "junction.add",
                      position,
                      wireIds: [wireId as WireId],
                    });
                    setStatus(t("status.junctionAdded", localeId()));
                    refresh();
                  },
                  openMission: () => {
                    setInspectorTab("mission");
                    setRightPanelOpen(true);
                  },
                  nextMission: goNextMission,
                  testStructure: () => {
                    setInspectorTab("mission");
                    setRightPanelOpen(true);
                    runMissionCheck();
                  },
                  setVizLens,
                  askWhy,
                  lensTitle: (lens) => lensTitle(lens, localeId()),
                  lensLegend: (lens) => lensLegend(lens, localeId()),
                  coachPlacement: t("coach.clickToPlace", localeId()),
                  coachWireActive: coachToastCopy("Select end pin", localeId()),
                  coachWireIdle: coachToastCopy("Wire: pin → pin", localeId()),
                })}
              />
            </StudioBoardSurface>
          </div>

          {/* Design panel */}
          <StudioDesignRailSection ctx={viewProps.ctx} />

          <StudioDialogsSection ctx={viewProps.ctx} />
        </div>
      </div>
    </ErrorBoundary>
  );
}
