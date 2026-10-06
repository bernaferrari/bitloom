import { uiText as t, type LocaleId } from "../lib/i18n";
import type { CrossroadsSavedState } from "../lib/factoryCrossroads";
import type { Mission } from "../lib/missions";
import type { VizLens } from "../lib/productLenses";
import type { BoardInteractionOverlaysProps } from "./BoardInteractionOverlays";
import type { CanvasWorkspaceSurfaceProps } from "./CanvasWorkspaceSurface";
import type { BoardWireHandleView } from "./BoardCanvasViewport";
import type { StudioTool } from "./CanvasToolDock";
import {
  boardToolHints,
  boardWireHint,
  canEnterSelectedModule,
  canvasAriaDescription,
  downloadTextFile,
  isSelectableInputType,
  junctionMidpoint,
  nextBreakpointState,
} from "./boardInteractionOverlayModel";
import { wireHandleNudgeTarget } from "./workspace/wireHandleNudge";
import type { StudioBoardChromeProps } from "./StudioBoardChrome";
import type { WorkloadSlice } from "../lib/experience";
import type { WireCrossingAnalysis } from "./wiring/wireCrossing";

export type StudioBoardChromeModelPorts = Readonly<{
  locale: LocaleId;
  deckMode?: boolean;
  translate: typeof t;
  circuitName: string;
  tool: string;
  commentMode: boolean;
  timedSimulation: boolean;
  showValues: boolean;
  partsOpen: boolean;
  moreOpen: boolean;
  zoomLabel: string;
  spaceDown: boolean;
  partCount: number;
  wireCount: number;
  selectedIds: readonly string[];
  simRunning: boolean;
  simNote: string;
  handles: readonly BoardWireHandleView[];
  structure: CanvasWorkspaceSurfaceProps["viewport"]["structure"];
  debugOpen: boolean;
  debug: Omit<
    BoardInteractionOverlaysProps["debug"],
    "onToggleBreakpoint" | "onClose" | "onClearWave" | "onExportVcd"
  >;
  collaboration: BoardInteractionOverlaysProps["collaboration"];
  ctxPos: BoardInteractionOverlaysProps["selectionToolbar"]["position"];
  empty: boolean;
  selectedTypeId: string | undefined;
  selectedRefCircuitId: string | undefined;
  selectionMenu: BoardInteractionOverlaysProps["selectionMenu"]["position"];
  selectedWireCount: number;
  selectedWirePoints: readonly number[] | null;
  selectedWireId: string | undefined;
  crossing?: WireCrossingAnalysis;
  changeCrossing?: () => void;
  wirePreview: { valid: boolean } | null;
  wireHintPosition: { x: number; y: number } | null;
  wireHintLabel: string;
  mission: Mission | null;
  completedMissionIds: readonly string[];
  predictionLocked: boolean;
  checkPassed: boolean;
  testStructureAvailable: boolean;
  primaryInstructionVisible: boolean;
  vizLens: VizLens;
  activeLayerId: string;
  selectLayer?: (id: string) => void;
  layers: BoardInteractionOverlaysProps["mission"]["layers"];
  metrics: Omit<BoardInteractionOverlaysProps["metrics"], "locale">;
  throughput: BoardInteractionOverlaysProps["throughput"]["throughput"];
  crossroadsResult: CrossroadsSavedState | null;
  workloadSlice?: WorkloadSlice;
  onInspectNode: (node: string) => void;
  transactionTarget?: number;
  wireActive: boolean;
  stampName: string | null;
  grid: number;
  bindingReady: boolean;
  breakpoints: readonly string[];
  previousBreakValues: Readonly<Record<string, string>>;
  currentBreakValue: (node: string) => string | undefined;
  runSim: () => void;
  refresh: () => void;
  setCommentMode: (enabled: boolean) => void;
  clearStamp: () => void;
  setTool: (tool: StudioTool) => void;
  setStatus: (status: string) => void;
  setTimedSim: (enabled: boolean) => void;
  setShowValues: (enabled: boolean) => void;
  setInspectorTab: (tab: string) => void;
  setRightPanelOpen: (open: boolean) => void;
  setDockMoreOpen: (open: boolean) => void;
  setLeftPanelOpen: (open: boolean) => void;
  toggleIconParts: () => void;
  toggleGrid: () => void;
  fitSelection: () => void;
  nudgeZoom: (direction: -1 | 1) => void;
  resetZoom: () => void;
  setCanvasEl: (element: HTMLCanvasElement) => void;
  onPointerMove: (event: PointerEvent) => void;
  onPointerDown: CanvasWorkspaceSurfaceProps["viewport"]["onPointerDown"];
  onPointerUp: CanvasWorkspaceSurfaceProps["viewport"]["onPointerUp"];
  clearPlacePreview?: () => void;
  onWheel: CanvasWorkspaceSurfaceProps["viewport"]["onWheel"];
  onContextMenu: CanvasWorkspaceSurfaceProps["viewport"]["onContextMenu"];
  onDoubleClick: CanvasWorkspaceSurfaceProps["viewport"]["onDoubleClick"];
  beginWireHandleDrag: CanvasWorkspaceSurfaceProps["viewport"]["onHandlePointerDown"];
  isWireSegmentDrag: () => boolean;
  updateWireHandle: (
    wireId: string,
    points: readonly { x: number; y: number }[],
    segmentIndex: number,
    target: { x: number; y: number },
  ) => void;
  setBreakpoints: (next: readonly string[]) => void;
  setPreviousBreakValues: (next: Readonly<Record<string, string>>) => void;
  setBreakArmed: (armed: boolean) => void;
  setDebugOpen: (open: boolean) => void;
  clearWave: () => void;
  waveText: () => string;
  setSelectionMenu: (value: BoardInteractionOverlaysProps["selectionMenu"]["position"]) => void;
  focusCanvas: () => void;
  canMutate: boolean;
  editSelection: () => void;
  duplicateSelection: () => void;
  flipSelectedInput: () => void;
  deleteSelection: () => void;
  rotateSelection: () => void;
  makeChip: () => void;
  copySelection: () => void;
  cutSelection: () => void;
  enterSelectedModule: () => void;
  alignSelection: BoardInteractionOverlaysProps["selectionMenu"]["onAlign"];
  distributeSelection: BoardInteractionOverlaysProps["selectionMenu"]["onDistribute"];
  addJunction: (wireId: string, position: { x: number; y: number }) => void;
  openMission: () => void;
  nextMission: () => void;
  testStructure: () => void;
  setVizLens: (lens: VizLens) => void;
  askWhy: () => void;
  lensTitle: (lens: VizLens) => string;
  lensLegend: (lens: VizLens) => string;
  coachPlacement: string;
  coachWireActive: string;
  coachWireIdle: string;
}>;

export function createStudioBoardChromeProps(
  p: StudioBoardChromeModelPorts,
): StudioBoardChromeProps {
  const locale = p.locale;
  return {
    stampBanner: p.stampName
      ? p.translate("chrome.blueprintStampArm", locale).replace("{name}", p.stampName)
      : null,
    workspace: {
      dock: {
        locale,
        tool: p.tool,
        commentMode: p.commentMode,
        timedSimulation: p.timedSimulation,
        showValues: p.showValues,
        debugOpen: p.debugOpen,
        partsOpen: p.partsOpen,
        moreOpen: p.moreOpen,
        zoomLabel: p.zoomLabel,
        onToolChange: (nextTool) => {
          p.setCommentMode(false);
          p.clearStamp();
          p.setTool(nextTool);
        },
        onCommentModeChange: (enabled) => {
          p.setCommentMode(enabled);
          p.setStatus(p.translate(enabled ? "dock.commentOn" : "dock.commentOff", locale));
        },
        onRun: p.runSim,
        onTimedSimulationChange: (enabled) => {
          p.setTimedSim(enabled);
          p.setStatus(p.translate(enabled ? "status.timedPathOn" : "status.timedPathOff", locale));
          queueMicrotask(() => p.runSim());
        },
        onShowValuesChange: (enabled) => {
          p.setShowValues(enabled);
          p.setStatus(
            p.translate(enabled ? "status.pinValuesOn" : "status.pinValuesHidden", locale),
          );
          queueMicrotask(() => p.refresh());
        },
        onOpenDebugger: () => {
          p.setInspectorTab("debug");
          window.dispatchEvent(new CustomEvent("cs:open-debug"));
        },
        onMoreOpenChange: p.setDockMoreOpen,
        onPartsOpenChange: (open) => p.setLeftPanelOpen(open),
        onOpenInspector: () => {
          p.setRightPanelOpen(true);
          p.setInspectorTab("props");
        },
        onToggleIconParts: p.toggleIconParts,
        onToggleGrid: p.toggleGrid,
        onFrameSelection: p.fitSelection,
        onZoom: p.nudgeZoom,
        onResetZoom: p.resetZoom,
      },
      viewport: {
        locale,
        circuitName: p.circuitName,
        cursor: p.commentMode ? "comment" : p.spaceDown || p.tool === "pan" ? "pan" : p.tool,
        ariaDescription: canvasAriaDescription({
          partsWires: p
            .translate("status.partsWires", locale)
            .replace("{p}", String(p.partCount))
            .replace("{w}", String(p.wireCount)),
          selected:
            p.selectedIds.length > 0
              ? p
                  .translate("a11y.selectedCount", locale)
                  .replace("{n}", String(p.selectedIds.length))
              : null,
          simulation: p.simRunning ? p.simNote : null,
        }),
        ...(p.structure ? { structure: p.structure } : {}),
        handles: p.handles,
        onCanvasRef: p.setCanvasEl,
        onPointerDown: p.onPointerDown,
        onPointerUp: p.onPointerUp,
        onPointerLeave: () => {
          p.clearPlacePreview?.();
          p.onPointerUp();
        },
        onWheel: p.onWheel,
        onContextMenu: p.onContextMenu,
        onDoubleClick: p.onDoubleClick,
        onHandlePointerDown: p.beginWireHandleDrag,
        onHandlePointerMove: (event) => {
          if (p.isWireSegmentDrag()) p.onPointerMove(event);
        },
        onHandlePointerUp: p.onPointerUp,
        onHandleClick: (handle) => {
          p.setStatus(
            p
              .translate("wire.rerouteSegment", locale)
              .replace("{n}", String(handle.segmentIndex + 1)),
          );
        },
        onHandleKeyDown: (handle, event) => {
          const target = wireHandleNudgeTarget(
            handle,
            event.key,
            event.shiftKey ? p.grid * 5 : p.grid,
          );
          if (!target) return;
          event.preventDefault();
          p.updateWireHandle(handle.wireId, handle.points, handle.segmentIndex, target);
        },
      },
    },
    overlays: {
      debug: {
        ...p.debug,
        onToggleBreakpoint: (node) => {
          const next = nextBreakpointState(
            p.breakpoints,
            p.previousBreakValues,
            node,
            p.currentBreakValue(node),
          );
          p.setPreviousBreakValues(next.previousBreakValues);
          p.setBreakpoints(next.breakpoints);
          p.setBreakArmed(false);
        },
        onClose: () => p.setDebugOpen(false),
        onClearWave: p.clearWave,
        onExportVcd: () => {
          downloadTextFile(`${p.circuitName.replace(/\W+/g, "_") || "circuit"}.vcd`, p.waveText());
          p.setStatus(p.translate("status.vcdExported", locale));
        },
      },
      collaboration: p.collaboration,
      selectionToolbar: {
        visible:
          !p.debugOpen &&
          !!p.ctxPos &&
          (p.selectedIds.length > 0 ||
            (p.selectedWireCount === 2 && !!p.crossing && p.crossing.kind !== "blocked")) &&
          !p.empty &&
          p.tool === "select",
        locale,
        position: p.ctxPos,
        selectedCount: p.selectedIds.length + p.selectedWireCount,
        wireOnly: p.selectedIds.length === 0,
        crossing: p.crossing,
        onChangeCrossing: p.changeCrossing,
        inputSelected: isSelectableInputType(p.selectedTypeId),
        canMutate: p.canMutate,
        onEdit: p.editSelection,
        onDuplicate: p.duplicateSelection,
        onFlipInput: p.flipSelectedInput,
        onDelete: () => {
          p.deleteSelection();
          requestAnimationFrame(() => p.focusCanvas());
        },
        onRotate: p.rotateSelection,
        onMakeChip: p.makeChip,
      },
      selectionMenu: {
        open: !!p.selectionMenu,
        locale,
        position: p.selectionMenu,
        selectedCount: p.selectedIds.length,
        selectedWireCount: p.selectedWireCount,
        crossing: p.crossing,
        onChangeCrossing: p.changeCrossing,
        isMac: typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform),
        canEnterModule: canEnterSelectedModule({
          selectedCount: p.selectedIds.length,
          typeId: p.selectedTypeId,
          refCircuitId: p.selectedRefCircuitId,
        }),
        onClose: () => {
          p.setSelectionMenu(null);
          queueMicrotask(() => p.focusCanvas());
        },
        onCopy: p.copySelection,
        onCut: p.cutSelection,
        onDuplicate: p.duplicateSelection,
        onDelete: p.deleteSelection,
        onFrame: p.fitSelection,
        onEnterModule: p.enterSelectedModule,
        onAlign: p.alignSelection,
        onDistribute: p.distributeSelection,
        onAddJunction: () => {
          const midpoint = p.selectedWirePoints ? junctionMidpoint(p.selectedWirePoints) : null;
          if (!p.selectedWireId || !midpoint) {
            p.setStatus(p.translate("status.selectWireName", locale));
            return;
          }
          p.addJunction(p.selectedWireId, midpoint);
        },
      },
      wireHint: boardWireHint({
        preview: p.wirePreview,
        position: p.wireHintPosition,
        label: p.wireHintLabel,
      }),
      mission: {
        locale,
        mission: p.mission,
        completed: !!p.mission && p.completedMissionIds.includes(p.mission.id),
        predictionLocked: p.predictionLocked,
        checkPassed: p.checkPassed,
        testStructureAvailable: p.testStructureAvailable,
        primaryInstructionVisible: p.primaryInstructionVisible,
        vizLens: p.vizLens,
        activeLayerId: p.activeLayerId,
        layers: p.layers,
        ...(p.selectLayer ? { onSelectLayer: p.selectLayer } : {}),
        onOpenMission: p.openMission,
        onNextMission: p.nextMission,
        onTestStructure: p.testStructure,
        onVizLensChange: (lens) => {
          p.setVizLens(lens);
          p.setStatus(
            p
              .translate("status.lensLine", locale)
              .replace("{title}", p.lensTitle(lens))
              .replace("{legend}", p.lensLegend(lens)),
          );
        },
        onAskWhy: p.askWhy,
      },
      metrics: { locale, ...p.metrics },
      throughput: {
        locale,
        visible: p.simRunning,
        throughput: p.throughput,
        crossroadsResult: p.crossroadsResult,
        ...(p.workloadSlice ? { workloadSlice: p.workloadSlice } : {}),
        onInspectNode: p.onInspectNode,
        ...(p.transactionTarget != null ? { transactionTarget: p.transactionTarget } : {}),
      },
      toolHints: boardToolHints({
        tool: p.tool,
        empty: p.empty,
        wireActive: p.wireActive,
        placementLabel: p.coachPlacement,
        wireActiveLabel: p.coachWireActive,
        wireIdleLabel: p.coachWireIdle,
      }),
    },
  };
}
