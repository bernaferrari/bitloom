import type { OpaqueStudioSession } from "./studioAppSession";
import type { StudioKeyboardOwnerPorts } from "./studioKeyboardOwner";
import {
  bringForward,
  bringToFront,
  listWires,
  listComponents,
  listJunctions,
  sendBackward,
  sendToBack,
  type CircuitBinding,
} from "@signal-foundry/collab";
import type { LocaleId } from "../lib/i18n";
import { focusBoardCanvas } from "./studioBoardActions";
import { analyzeWireCrossing, wireCrossingCommand } from "./wiring/wireCrossing";
import { wireCrossingCopy } from "./wiring/wireCrossingCopy";

const GRID = 10;

/** App-closure fields the keyboard wiring reads through the session bag. */
interface StudioKeyboardWiringBag {
  localeId: () => LocaleId;
  commentMode: () => boolean;
  wireDraft: () => unknown;
  magnet: () => unknown;
  blueprintStamp: () => unknown;
  drag: () => unknown;
  selectedIds: () => readonly string[];
  selectedWireIds: () => readonly string[];
  selectedGroupId: () => string | null;
  tool: () => string;
  armedFoundryMod: () => unknown;
  setSettingsOpen: (v: boolean) => void;
  setStatus: (status: string) => void;
  setWireDraft: (v: null) => void;
  setWirePreviewPts: (v: null) => void;
  setMagnet: (v: null) => void;
  setWireActive: (v: boolean) => void;
  clearWireOriginAndGesture: () => void;
  setTool: (tool: string) => void;
  setDrag: (v: null) => void;
  setSelectedIds: (ids: string[]) => void;
  setSelectedWireIds: (ids: string[]) => void;
  setSettingsSupportOpen: (v: boolean) => void;
  setCommentMode: (v: boolean) => void;
  lastPlaceType: () => string;
  choosePlaceType: (typeId: string) => void;
  circuitLayers: () => readonly { id: string; visible?: boolean; locked?: boolean }[];
  activeLayerId: () => string;
  copySelection: () => void;
  flipSelection: (axis: "h" | "v") => void;
  duplicateSelection: (offset: boolean) => void;
  setShowGrid: (fn: (v: boolean) => boolean) => void;
  fitSelection: () => void;
  components: () => readonly { id: string; locked?: boolean; x?: number; y?: number }[];
  refresh: () => void;
  dispatchDocumentCommand: (command: never) => unknown;
  canvasEl: () => HTMLCanvasElement | undefined;
  getBinding: () => { circuitId?: unknown } | null | undefined;
  getCollaborationController?: () => { canMutate: () => boolean } | undefined;
  hydrationState?: () => string;
  simRunning?: () => boolean;
  runSim?: () => void;
  runCoachMissionCheck: () => void;
  setLeftPanel: (panel: "assets") => void;
}

/** Selection-action methods the keyboard wiring routes (structural subset). */
export interface StudioKeyboardSelectionDeps {
  invertSelection: () => void;
  toggleLockSelection: () => void;
  groupSelection: () => void;
  ungroupSelection: () => void;
  renameSelectedWire: () => void;
  copySelectionText: () => void;
  snapSelectionToGrid: () => void;
  rotateSelection: (deg: -90 | 90) => void;
  selectAllWires: () => void;
  selectAllComponents: () => void;
}

/** Leftover-selection methods the keyboard wiring routes (structural subset). */
export interface StudioKeyboardLeftoverDeps {
  copyComponentStyle: () => void;
  pasteComponentStyle: () => void;
  replaceSelectionType: () => void;
  selectSameType: () => void;
  deleteSelection: () => void;
  mirrorDuplicate: (axis: "h" | "v") => void;
  cutSelection: () => void;
  pasteSelection: (inPlace: boolean) => void;
  alignSelection: (edge: "left" | "right" | "top" | "bottom") => void;
  cycleSelectionAtCursor: (reverse: boolean) => void;
}

/** Late-bound deps: signals/creators defined after the session bag in the App. */
export type StudioKeyboardWiringLate = Readonly<{
  paused: () => boolean;
  settingsOpen: () => boolean;
  moreOpen: () => boolean;
  wireActive: () => boolean;
  setPausedStudio: (v: boolean) => void;
  setQuitConfirm: (v: boolean) => void;
  setMoreOpen: (v: boolean) => void;
  setBlueprintStamp: (v: null) => void;
  setSelectedGroupId: (id: string | null) => void;
  clearArmedFoundry: () => void;
  setKeyboardTip: (v: boolean) => void;
  setSpaceDown: (v: boolean) => void;
  selectLayer: (id: string) => void;
  setFlowAnim: (fn: (v: boolean) => boolean) => void;
  setGuidesEnabled: (fn: (v: boolean) => boolean) => void;
  setMagnetEnabled: (fn: (v: boolean) => boolean) => void;
  createWire: () => void;
  freezeSimulation: () => void;
  history: (redo: boolean) => void;
  centerSelection: () => void;
  resetZoom: () => void;
  editSelection: () => void;
  selection: StudioKeyboardSelectionDeps;
  leftover: StudioKeyboardLeftoverDeps;
}>;

/**
 * Keyboard-owner ports assembly (verbatim move of the App wiring block).
 * Bag covers closure state; `late` covers camera/selection/creator deps that
 * the App builds after the session bag.
 */
export function studioKeyboardWiring(
  bag: OpaqueStudioSession,
  late: StudioKeyboardWiringLate,
): StudioKeyboardOwnerPorts {
  const s = bag as unknown as StudioKeyboardWiringBag;
  const binding = () => {
    const current = s.getBinding();
    return current ? { id: current.circuitId } : undefined;
  };
  return {
    locale: s.localeId,
    grid: GRID,
    paused: late.paused,
    settingsOpen: late.settingsOpen,
    moreOpen: late.moreOpen,
    commentMode: s.commentMode,
    wireDraft: s.wireDraft,
    wireActive: late.wireActive,
    magnet: s.magnet,
    blueprintStamp: s.blueprintStamp,
    drag: s.drag,
    selectedIds: s.selectedIds,
    selectedWireIds: s.selectedWireIds,
    selectedGroupId: s.selectedGroupId,
    tool: s.tool,
    armedFoundry: s.armedFoundryMod,
    setPausedStudio: late.setPausedStudio,
    setQuitConfirm: late.setQuitConfirm,
    setSettingsOpen: s.setSettingsOpen,
    setMoreOpen: late.setMoreOpen,
    setCommentMode: s.setCommentMode,
    setStatus: s.setStatus,
    setWireDraft: s.setWireDraft,
    setWirePreviewPts: s.setWirePreviewPts,
    setMagnet: s.setMagnet,
    setWireActive: s.setWireActive,
    clearWireGesture: s.clearWireOriginAndGesture,
    setBlueprintStamp: late.setBlueprintStamp,
    setTool: s.setTool,
    setDrag: s.setDrag,
    setSelectedIds: s.setSelectedIds,
    setSelectedWireIds: s.setSelectedWireIds,
    setSelectedGroupId: late.setSelectedGroupId,
    clearArmedFoundry: late.clearArmedFoundry,
    setSettingsSupportOpen: s.setSettingsSupportOpen,
    setKeyboardTip: late.setKeyboardTip,
    invertSelection: late.selection.invertSelection,
    toggleLock: late.selection.toggleLockSelection,
    groupSelection: late.selection.groupSelection,
    ungroupSelection: late.selection.ungroupSelection,
    renameWire: late.selection.renameSelectedWire,
    binding,
    listWires: () => {
      const current = s.getBinding();
      return current ? listWires(current as CircuitBinding) : [];
    },
    dispatchJunction: (position, wireId) =>
      s.dispatchDocumentCommand({
        type: "junction.add",
        position,
        wireIds: [wireId],
      } as never),
    changeCrossing: () => {
      const current = s.getBinding() as CircuitBinding | undefined;
      if (!current) return;
      const analysis = analyzeWireCrossing({
        wires: listWires(current),
        junctions: listJunctions(current),
        components: listComponents(current),
        layers: s.circuitLayers(),
        selectedWireIds: s.selectedWireIds(),
        selectedComponentIds: s.selectedIds(),
        canMutate:
          s.hydrationState?.() === "ready" && !!s.getCollaborationController?.()?.canMutate(),
      });
      const command = wireCrossingCommand(analysis);
      if (!command) {
        s.setStatus(wireCrossingCopy(analysis, s.localeId()).description);
        return;
      }
      const result = s.dispatchDocumentCommand(command as never);
      if (result === null || result === false) return;
      s.refresh();
      if (s.simRunning?.()) s.runSim?.();
      s.setStatus(wireCrossingCopy(analysis, s.localeId()).status);
    },
    refresh: s.refresh,
    createWire: late.createWire,
    lastPlaceType: s.lastPlaceType,
    choosePlaceType: s.choosePlaceType,
    freezeSimulation: late.freezeSimulation,
    beginSpacePan: () => late.setSpaceDown(true),
    history: late.history,
    bringToFront: (ids) => {
      const current = s.getBinding();
      if (current) bringToFront(current as CircuitBinding, [...ids]);
    },
    sendToBack: (ids) => {
      const current = s.getBinding();
      if (current) sendToBack(current as CircuitBinding, [...ids]);
    },
    bringForward: (ids) => {
      const current = s.getBinding();
      if (current) bringForward(current as CircuitBinding, [...ids]);
    },
    sendBackward: (ids) => {
      const current = s.getBinding();
      if (current) sendBackward(current as CircuitBinding, [...ids]);
    },
    layers: s.circuitLayers,
    activeLayerId: s.activeLayerId,
    selectLayer: late.selectLayer,
    copyStyle: late.leftover.copyComponentStyle,
    pasteStyle: late.leftover.pasteComponentStyle,
    copySelectionText: late.selection.copySelectionText,
    copySelection: s.copySelection,
    cutSelection: late.leftover.cutSelection,
    rotateSelection: late.selection.rotateSelection,
    alignSelection: late.leftover.alignSelection,
    setFlowAnim: late.setFlowAnim,
    fitSelection: s.fitSelection,
    setGuidesEnabled: late.setGuidesEnabled,
    setMagnetEnabled: late.setMagnetEnabled,
    setShowGrid: s.setShowGrid,
    snapSelection: late.selection.snapSelectionToGrid,
    flipSelection: s.flipSelection,
    pasteSelection: late.leftover.pasteSelection,
    mirrorDuplicate: late.leftover.mirrorDuplicate,
    duplicateSelection: s.duplicateSelection,
    selectAllWires: late.selection.selectAllWires,
    selectAllComponents: late.selection.selectAllComponents,
    selectSameType: late.leftover.selectSameType,
    replaceSelectionType: late.leftover.replaceSelectionType,
    centerSelection: late.centerSelection,
    resetZoom: late.resetZoom,
    editSelection: late.editSelection,
    cycleSelection: late.leftover.cycleSelectionAtCursor,
    deleteSelection: late.leftover.deleteSelection,
    components: s.components,
    dispatchNudge: (commands) =>
      s.dispatchDocumentCommand({ type: "batch", commands: [...commands] } as never),
    focusCanvas: () => focusBoardCanvas(s.canvasEl()),
    testMission: s.runCoachMissionCheck,
    setLeftPanel: s.setLeftPanel,
  };
}
