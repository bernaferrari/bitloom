import type { StudioViewModel } from "./studioViewModel";
import "./editorStudio.css";
import "./workspaceRedesign.css";
import { ErrorBoundary, Show, Suspense } from "solid-js";
const GRID = 10;
import { StudioDialogsSection } from "./viewDialogSections";
import { StudioBoardChrome } from "./StudioBoardChrome";
import { createStudioBoardChromeProps } from "./studioBoardChromeModel";
import { createStudioCrossingActions } from "./studioCrossingActions";
import { missionStructureReadyForTest } from "./studioBoardOverlayOwner";
import {
  chromeMetricsCpi,
  chromeSelectedWireProps,
  chromeWireHintLabel,
} from "./studioBoardChromeOwner";
import { StudioLeftRailSection, StudioTopBarSection } from "./viewRailSections";
import { StudioBoardOverlaysSection } from "./StudioBoardOverlaysSection";
import { scaffoldBannerBody, scaffoldBannerTone } from "./studioMissionUi";
import {
  ercSeverityCounts,
  flag01,
  flagTrueFalse,
  studioQaCamera,
  studioQaCollectionTruncated,
  studioQaIds,
  studioQaPositions,
  studioQaScreenPositions,
  studioQaPinScreenPositions,
} from "./studioShellDataset";
import { StudioBoardSurface } from "./StudioBoardSurface";
import {
  createStudioProjectionController,
  StudioProjectionWorkspace,
} from "./StudioProjectionWorkspace";
import { beginWireSegmentGesture } from "./gestures/state";
import { rerouteOrthogonalSegment } from "./wiring/connection";
import { waveSamplesToVcd } from "./simulation/session";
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
import { uiText as t } from "../lib/i18n";
import { experienceFromMetadata, workspacePolicyFromMetadata } from "../lib/experience";
import { StudioExperienceChrome } from "./StudioExperienceChrome";
import { DeferredStudioDesignRailSection } from "./playDemandNavigation";
export type { StudioViewModel } from "./studioViewModel";

export function CircuitStudioView(viewProps: { model: StudioViewModel }) {
  const crossing = createStudioCrossingActions(() => viewProps.model.shell);
  const {
    activeLayerId,
    activeMission,
    armedFoundryMod,
    clearArmedFoundry,
    askWhy,
    assistLabelLocalized,
    beginGestureUndoCapture,
    binding,
    blueprintMode,
    blueprintStamp,
    boardBudget,
    cameraRevision,
    breakArmed,
    breakpoints,
    focusCanvas,
    circuitLayers,
    circuitLibrary,
    cleanMode,
    collaborationState,
    commentMode,
    compactShell,
    completedMissions,
    componentCount,
    components,
    directWireActive,
    connectionVerdictCopy,
    coreCpiLive,
    crossroadsResult,
    cursorWorld,
    ctxPos,
    debugOpen,
    deckMode,
    dispatchDocumentCommand,
    dockMoreOpen,
    documentRevision,
    downloadCurrentWorkspaceBackup,
    drag,
    editSelectedProperties,
    enterModule,
    ercIssues,
    explanation,
    fitSelection,
    forceReduceMotion,
    goNextMission,
    hydrationState,
    inspectNode,
    isEmpty,
    junctions,
    learningAssessment,
    magnet,
    leftPanelOpen,
    localeId,
    locateErcIssue,
    missionAssist,
    missionCheck,
    makeChip,
    moreOpen,
    nudgeZoom,
    observedComponentValues,
    onCanvasDblClick,
    onKeyDown,
    onKeyUp,
    onPointerDown,
    onPointerMove,
    pinWorld,
    onPointerLeave,
    onPointerUp,
    clearPlacePreview,
    onWheel,
    online,
    openMissionById,
    packedSimValues,
    peerScreen,
    peers,
    perfMode,
    persistedRevision,
    persistenceError,
    placeGestureReady,
    prevBreakValues,
    probeRows,
    props,
    refresh,
    renderer,
    resetZoom,
    retryCurrentDocumentPersistence,
    retryingPersistence,
    role,
    runMissionCheck,
    runSim,
    selectedIds,
    selectedOne,
    selectedWireHandleViews,
    selectedWireIds,
    selectionMenu,
    setActiveThreadId,
    setBreakArmed,
    setBreakpoints,
    setCanvasEl,
    setCommentMode,
    setDebugOpen,
    setDockMoreOpen,
    setDrag,
    setIconOnlyAssets,
    setInspectorTab,
    setLeftPanelOpen,
    setMoreOpen,
    setPerfMode,
    setPrevBreakValues,
    setRightPanelOpen,
    setSelectionMenu,
    setShowGrid,
    setShowValues,
    setStatus,
    setTimedSim,
    setTool,
    setVizLens,
    setWaveHistory,
    setWaveT,
    showValues,
    signalNames,
    simNote,
    simRunning,
    simStats,
    simTimePs,
    simValues,
    simulationDiagnostic,
    spaceDown,
    threads,
    throughput,
    timedSim,
    toggleInputDrive,
    toggleWatch,
    tool,
    uiScale,
    undoDepth,
    vizLens,
    watches,
    waveHistory,
    waveT,
    wireActive,
    wireConnectionPreview,
    wireCount,
    wireOrigin,
    wireHintPosition,
    wires,
    zoomLabel,
    selectionActions,
    leftoverSelection,
  } = viewProps.model.shell;
  const projection = createStudioProjectionController(viewProps.model.shell, viewProps.model.rail);
  const qaCamera = () => studioQaCamera(renderer, cameraRevision);
  const experience = () => experienceFromMetadata(props.project.metadata);
  const workspacePolicy = () => workspacePolicyFromMetadata(props.project.metadata);
  const {
    onCanvasContextMenu,
    duplicateSelection,
    deleteSelection,
    cutSelection,
    alignSelection,
    distributeSelection,
  } = leftoverSelection;
  const { rotateSelection, copySelection } = selectionActions;
  return (
    <ErrorBoundary
      fallback={(err, reset) => (
        <div class="grid h-full place-items-center p-6" data-studio-crash role="alert">
          <div class="max-w-md rounded-2xl border border-destructive/40 bg-destructive/10 p-5 shadow-xl">
            <div class="text-xs font-700 uppercase tracking-kicker text-muted-foreground">
              {t("studio.crashTitle", localeId())}
            </div>
            <p class="mt-2 ui-text-13 leading-relaxed text-foreground">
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
      <div class="cs-studio-shell" data-experience={experience().id}>
        <h1 class="sr-only">{t("chrome.circuitStudio", localeId())}</h1>
        <StudioExperienceChrome
          shell={viewProps.model.shell}
          project={viewProps.model.rail.projectLive()}
        />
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
          data-projection={projection.mode()}
          data-board-open={projection.boardOpen() ? "true" : "false"}
          data-blueprint={
            blueprintMode() || activeMission()?.scaffold === "blueprint" ? "true" : "false"
          }
          data-clean-mode={cleanMode() ? "true" : "false"}
          data-perf-mode={perfMode() ? "true" : "false"}
          data-ui-scale={uiScale()}
          data-deck-mode={deckMode() ? "true" : "false"}
          data-reduce-motion={forceReduceMotion() ? "true" : "false"}
          data-compact-shell={compactShell() ? "true" : "false"}
          data-camera={JSON.stringify(qaCamera())}
          data-drag-kind={drag()?.kind ?? ""}
          data-scaffold={missionAssist().id}
          aria-label={t("chrome.circuitStudio", localeId())}
          role="application"
          tabIndex={0}
          data-panning={drag()?.kind === "pan" ? "true" : "false"}
          data-stamp-mode={flag01(!!armedFoundryMod())}
          data-wire-mode={flag01(tool() === "wire")}
          data-wire-gesture={directWireActive() ? "direct" : tool() === "wire" ? "tool" : "idle"}
          data-wire-active={flagTrueFalse(wireActive())}
          data-wire-origin={wireOrigin() ? `${wireOrigin()!.compId}.${wireOrigin()!.pinId}` : ""}
          data-cursor-world={JSON.stringify(cursorWorld())}
          data-magnet-world={JSON.stringify(magnet())}
          data-component-count={String(componentCount())}
          data-wire-count={String(wireCount())}
          data-junction-count={String(junctions().length)}
          data-qa-components-truncated={studioQaCollectionTruncated(components())}
          data-qa-wires-truncated={studioQaCollectionTruncated(wires())}
          data-qa-junctions-truncated={studioQaCollectionTruncated(junctions())}
          data-component-ids={studioQaIds(components())}
          data-wire-ids={studioQaIds(wires())}
          data-junction-ids={studioQaIds(junctions())}
          data-junction-positions={studioQaPositions(junctions())}
          data-junction-screen-positions={studioQaScreenPositions(
            junctions(),
            worldToScreen,
            qaCamera(),
          )}
          data-pin-screen-positions={studioQaPinScreenPositions(
            components(),
            pinWorld,
            (component) => component.id,
            worldToScreen,
            qaCamera(),
          )}
          data-selected-wire-points={JSON.stringify(
            wires().find((wire) => selectedWireIds().includes(String(wire.id)))?.points ?? [],
          )}
          data-wire-preview-valid={
            wireConnectionPreview() ? String(wireConnectionPreview()!.valid) : ""
          }
          data-wire-preview-reason={
            wireConnectionPreview() ? connectionVerdictCopy(wireConnectionPreview()!) : ""
          }
          data-selection-count={String(selectedIds().length)}
          data-undo-depth={String(undoDepth())}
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
              class="ui-z-55 border-b px-3 py-1.5 text-center text-xs"
              data-scaffold-banner={missionAssist().id}
              classList={{
                "border-accent/30 bg-accent/10 text-accent":
                  scaffoldBannerTone(missionAssist().id, !!missionAssist().probesOnly) === "violet",
                "border-warning/30 bg-warning/10 text-warning":
                  scaffoldBannerTone(missionAssist().id, !!missionAssist().probesOnly) === "amber",
                "border-info/30 bg-info/10 text-info":
                  scaffoldBannerTone(missionAssist().id, !!missionAssist().probesOnly) === "sky",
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
                <span class="ml-2 font-mono text-xs opacity-80">t={simTimePs()}ps</span>
              </Show>
            </div>
          </Show>

          <StudioLeftRailSection
            ctx={{ ...viewProps.model.rail, dropPalettePart: projection.dropPalettePart }}
            onClose={() => setLeftPanelOpen(false)}
          />

          <StudioTopBarSection ctx={viewProps.model.rail} viewSwitcher={projection.switcher} />

          {/* Canvas — full-bleed board; chrome floats above */}
          <div class="cs-studio-canvas">
            <StudioBoardSurface
              stampMode={!!armedFoundryMod()}
              wireMode={tool() === "wire"}
              onPointerDown={() => moreOpen() && setMoreOpen(false)}
            >
              <StudioProjectionWorkspace controller={projection}>
                <Show when={!learningAssessment()}>
                  <StudioBoardOverlaysSection ctx={viewProps.model.overlays} />
                </Show>

                <StudioBoardChrome
                  debugMount={projection.debugMount()}
                  {...createStudioBoardChromeProps({
                    crossing: crossing.analysis(), changeCrossing: crossing.change,
                    locale: localeId(),
                    translate: t,
                    circuitName: props.circuitName,
                    tool: tool(),
                    commentMode: commentMode(),
                    timedSimulation: timedSim(),
                    showValues: showValues(),
                    partsOpen: leftPanelOpen(),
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
                      open:
                        debugOpen() &&
                        (!viewProps.model.designRail.rightPanelOpen() ||
                          viewProps.model.designRail.inspectorTab() !== "debug"),
                      stats: simStats(),
                      probes: probeRows(),
                      watches: watches(),
                      breakpoints: [...breakpoints()],
                      breakArmed: breakArmed(),
                      explanation: explanation(),
                      simulationDiagnostic: simulationDiagnostic(),
                      ercIssues: ercIssues(),
                      wave: waveHistory(),
                      onToggleWatch: toggleWatch,
                      onInspect: inspectNode,
                      ...(locateErcIssue ? { onLocateIssue: locateErcIssue } : {}),
                    },
                    collaboration: {
                      peers: peers().map((peer) => ({
                        id: peer.clientID,
                        name: peer.name,
                        color: peer.color,
                        tool: peer.tool,
                        ...peerScreen({ x: peer.x ?? 0, y: peer.y ?? 0 }),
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
                    ...chromeSelectedWireProps(
                      selectedWireIds(),
                      (id) => wires().find((entry) => String(entry.id) === id)?.points ?? null,
                    ),
                    wirePreview: wireConnectionPreview(),
                    wireHintPosition: wireHintPosition(),
                    wireHintLabel: wireConnectionPreview()
                      ? connectionVerdictCopy(wireConnectionPreview()!)
                      : "",
                    // Held-out assessments expose only the objective and the learner's board.
                    // The standard mission chrome includes truth-row coaching and repair hints.
                    mission: learningAssessment() ? null : activeMission(),
                    completedMissionIds: completedMissions(),
                    predictionLocked: getPredictionLocked(),
                    checkPassed: !!missionCheck()?.ok,
                    testStructureAvailable: missionStructureReadyForTest(
                      learningAssessment() ? null : activeMission(),
                      components(),
                      wireCount(),
                    ),
                    primaryInstructionVisible: !!viewProps.model.overlays.primaryNext(),
                    vizLens: vizLens(),
                    activeLayerId: activeLayerId(),
                    selectLayer: viewProps.model.rail.selectLayer,
                    layers: circuitLayers(),
                    metrics: {
                      evaluationAvailable: !!activeMission(),
                      cpi: chromeMetricsCpi(
                        coreCpiLive(),
                        components().map((component) => String(component.label ?? "")),
                        {
                          detect: (labels) => detectFactoryOnBoard([...labels]),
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
                    workloadSlice: experience().capabilities.transactionWorkload
                      ? "display-foundry"
                      : "legacy",
                    onInspectNode: inspectNode,
                    transactionTarget:
                      viewProps.model.designRail.livingDevice().economy?.targetTransactions ??
                      viewProps.model.designRail.livingDevice().socketsNeeded,
                    crossroadsResult:
                      activeMission()?.id === "sf.factory-crossroads" ? crossroadsResult() : null,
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
                    clearStamp: clearArmedFoundry,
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
                    focusCanvas,
                    canMutate: role() !== "viewer",
                    editSelection: editSelectedProperties,
                    duplicateSelection: () => duplicateSelection(),
                    flipSelectedInput: () => {
                      const one = selectedOne();
                      if (one) toggleInputDrive(one.id);
                    },
                    deleteSelection,
                    rotateSelection: () => rotateSelection(90),
                    makeChip: () => void makeChip(),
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
              </StudioProjectionWorkspace>
            </StudioBoardSurface>
          </div>

          <Show when={viewProps.model.designRail.rightPanelOpen()}>
            <Suspense
              fallback={
                <aside
                  class="cs-panel cs-studio-right"
                  aria-label={t("aria.designPanel", localeId())}
                  aria-busy="true"
                  data-design-rail-loading
                />
              }
            >
              <DeferredStudioDesignRailSection ctx={viewProps.model.designRail} />
            </Suspense>
          </Show>

          <StudioDialogsSection ctx={viewProps.model.dialogs} />
        </div>
      </div>
    </ErrorBoundary>
  );
}
