import {
  type CircuitBinding,
  type LocalAwareness,
  type YComponent,
  type YGroup,
  type YJunction,
  type YWire,
  listComponents,
  listJunctions,
  listPeers,
  listRemoteCursors,
  listWires,
  snapshotCircuit,
  ungroup,
} from "@signal-foundry/collab";
import {
  formatZoom,
  screenToWorld,
  snapToGrid,
  type CanvasRenderer,
} from "@signal-foundry/renderer";
import type { Point } from "@signal-foundry/core";
import type { Logic } from "@signal-foundry/simulator-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { componentCopy } from "../lib/componentCopy";
import { componentDisplayName } from "./labels";
import { packedInputValueFor } from "./inspectorPropertiesModel";
import { wireMagnetPx } from "../lib/firstHour";
import type { StudioRefreshPorts, StudioRefreshProfile } from "./workspace/studioRefresh";
import type { StudioOnMountEnv } from "./studioOnMountBootstrap";
import type { StudioLeftoverSelectionPorts } from "./studioLeftoverSelectionActions";
import type { StudioSelectionActionPorts } from "./studioSelectionActions";
import type { StudioImportExportPorts } from "./studioImportExportActions";
import type { PointerDownControllerPorts } from "./workspace/pointerDownController";
import type { StudioMissionCheckRunnerPorts } from "./simulation/runMissionCheck";
import type { ProjectDocument } from "@signal-foundry/project-model";
import { toProjectCircuit } from "./workspace/projectSnapshot";
import type { PointerDownMessagePlan } from "./studioKeyboardEdit";
import type { PlaceGestureState } from "./workspace/placePointer";
import type { Mission } from "../lib/missions";
import type { ConnectionVerdict } from "./wiring/connection";
import type { StuckState } from "../lib/steamBridge";
import type { StudioPaletteDropPorts } from "./studioPaletteDropAction";
import type { FirstHourCampaignEvent } from "../lib/firstHourCampaign";

const GRID = 10;
const MAGNET = 26;

/** Opaque app closure accepted by owner adapters; each adapter narrows it. */
export type OpaqueStudioSession = unknown;

declare global {
  interface Window {
    __csSceneN?: number;
    __csRefreshProfile?: Omit<StudioRefreshProfile, "sceneComponents">;
    __csRefreshErr?: string;
  }
}

// The App `s` object is a live closure, not a declared interface.
type SessionMethod = <T = unknown>(...args: readonly unknown[]) => T;

interface SessionView {
  activeLayerId: SessionMethod;
  activeMission: () => Mission | null;
  applyFailVectorDrives: SessionMethod;
  armedFoundryMod: SessionMethod;
  beginGestureUndoCapture: SessionMethod;
  beginJunctionGesture: SessionMethod;
  beginMarqueeGesture: SessionMethod;
  beginMoveGesture: SessionMethod;
  beginWireSegmentGesture: SessionMethod;
  blueprintMode: () => boolean;
  blueprintStamp: SessionMethod;
  bossPhase: SessionMethod;
  buildNetlist: SessionMethod;
  canvasEl: () => HTMLCanvasElement | undefined;
  checkMission: SessionMethod;
  choosePlaceType: SessionMethod;
  circuitId: string;
  circuitLayers: SessionMethod;
  circuitLibrary: SessionMethod;
  circuitName: string;
  clipboardForSelection: SessionMethod;
  cmosInvInspectSatisfied: SessionMethod;
  commentDraft: SessionMethod;
  commentMode: SessionMethod;
  completeMissionFoundry: SessionMethod;
  componentSize: SessionMethod;
  components: () => readonly YComponent[];
  connectionVerdictCopy: (verdict: ConnectionVerdict) => string;
  copySelection: SessionMethod;
  cursorWorld: SessionMethod;
  dispatchDocumentCommand: SessionMethod;
  dispatchGestureDocumentCommand: SessionMethod;
  directWireActive: () => boolean;
  drag: SessionMethod;
  dupCascade: SessionMethod;
  duplicateSelection: SessionMethod;
  effectiveRequirePrediction: SessionMethod;
  emptyStuck: SessionMethod;
  enterBossStaticFinale: SessionMethod;
  finishWireTo: SessionMethod;
  fitCircuitToView: SessionMethod;
  fitSelection: SessionMethod;
  flipSelection: SessionMethod;
  flowAnim: () => boolean;
  formatPredMismatchStatusLine: SessionMethod;
  geometryForComponent: (component: YComponent) => Readonly<{
    width: number;
    height: number;
    pins: readonly Readonly<{ id: string; direction: "in" | "inout" | "out" }>[];
  }>;
  getAwareness: () => LocalAwareness | undefined;
  getBinding: () => CircuitBinding | undefined;
  getCollaborationController: () => { canMutate: () => boolean } | undefined;
  getComponentDef: (typeId: string) => { name: string } | undefined;
  getDocumentRevisionValue: SessionMethod;
  getLastRefreshedDocumentRevision: SessionMethod;
  getPredictionDraft: SessionMethod;
  getPredictionLocked: SessionMethod;
  getRenderer: () => CanvasRenderer | undefined;
  getWireOrigin: SessionMethod;
  ghostOtherLayers: SessionMethod;
  grantAchievement: SessionMethod;
  groups: () => readonly YGroup[];
  guides: SessionMethod;
  guidesEnabled: SessionMethod;
  hasCmosForgeOpened: SessionMethod;
  hitTest: SessionMethod;
  hitTestAll: SessionMethod;
  hitTestJunction: SessionMethod;
  hitTestWire: SessionMethod;
  hoverId: SessionMethod;
  implLevel: SessionMethod;
  inputDrives: () => Readonly<Record<string, Logic>>;
  junctions: () => readonly YJunction[];
  lastPlaceType: SessionMethod;
  lastPointerWorld: SessionMethod;
  localeId: () => LocaleId;
  magnet: SessionMethod;
  magnetEnabled: SessionMethod;
  markOnboardStep: SessionMethod;
  meUser: SessionMethod;
  missionCheck: SessionMethod;
  nearestPin: SessionMethod;
  nearestDirectPin: SessionMethod;
  nodeByCompPin: () => Readonly<Record<string, string>>;
  onPlayCampaignEvent?: (event: FirstHourCampaignEvent) => void;
  noteMissionCheckFail: (prev: StuckState, missionId: string, boardSig: string) => StuckState;
  orthogonalize: (start: Point, end: Point) => readonly Point[];
  packedSimValues: SessionMethod;
  patchSession: SessionMethod;
  pinWorld: (component: YComponent) => readonly {
    id: string;
    name?: string;
    dir: "in" | "inout" | "out";
    width: number;
    x: number;
    y: number;
  }[];
  placeBlueprint: SessionMethod;
  placeGestureState: PlaceGestureState;
  placeType: SessionMethod;
  playFailPulse: SessionMethod;
  pointerDownMessagePlan: (key: string, value?: string) => PointerDownMessagePlan;
  project: ProjectDocument;
  projectLive: () => ProjectDocument;
  proposalDraft: () => {
    components: readonly { id?: string; typeId: string; x: number; y: number; label?: string }[];
  } | null;
  readGroups: () => readonly YGroup[];
  readWires: () => readonly YWire[];
  recordFailTrace: SessionMethod;
  refresh: SessionMethod;
  refreshUndoFlags: SessionMethod;
  runSim: SessionMethod;
  scheduleAutoCheckpoint: SessionMethod;
  scopeHistory: Map<string, number[]>;
  scopedMissionCheck: SessionMethod;
  selectFailOutputs: SessionMethod;
  selectedGroupId: SessionMethod;
  selectedIds: () => readonly string[];
  selectedWireIds: SessionMethod;
  selectionClipboard: SessionMethod;
  selectionPinOwners: SessionMethod;
  setActiveThreadId: SessionMethod;
  setButtonHeldId?: SessionMethod;
  setCelebrate: SessionMethod;
  setCheckEpoch: SessionMethod;
  setCircImportReport: SessionMethod;
  setCollapse: SessionMethod;
  setCommentDraft: SessionMethod;
  setCommentMode: SessionMethod;
  setComponentCount: SessionMethod;
  setComponents: (components: YComponent[]) => void;
  setCtxPos: SessionMethod;
  setCursorWorld: SessionMethod;
  setDrag: SessionMethod;
  setDupCascade: SessionMethod;
  setFailKind: SessionMethod;
  setGroups: (groups: YGroup[]) => void;
  setImportOpen: SessionMethod;
  setImportReport: SessionMethod;
  setInputDrives: (drives: Readonly<Record<string, Logic>>) => void;
  setInspectorTab: SessionMethod;
  setJunctions: (junctions: YJunction[]) => void;
  setLastPlaceType: SessionMethod;
  setLastPointerWorld: SessionMethod;
  setLastRefreshedDocumentRevision: SessionMethod;
  setMagnet: SessionMethod;
  setMissionCheck: SessionMethod;
  setMissionCheckGate: SessionMethod;
  setMobileCodeOpen: SessionMethod;
  setOnboard: SessionMethod;
  setPeerList: SessionMethod;
  setPeers: (peers: readonly unknown[]) => void;
  setPlaceGestureReady: SessionMethod;
  setRightPanelOpen: SessionMethod;
  setSeededEmpty: SessionMethod;
  setSelectedGroupId?: SessionMethod;
  setSelectedIds: SessionMethod;
  setSelectedWireIds: SessionMethod;
  setSelectionClipboard: SessionMethod;
  setSelectionMenu: SessionMethod;
  setSimRunning: SessionMethod;
  setStatus: SessionMethod;
  setStuckOpen: SessionMethod;
  setStuckState: SessionMethod;
  setStyleClipboard: SessionMethod;
  setThreads: SessionMethod;
  setTool: SessionMethod;
  setVhdlOpen: SessionMethod;
  setVhdlText: SessionMethod;
  setWireActive: SessionMethod;
  setDirectWireActive: SessionMethod;
  setWireCount: SessionMethod;
  setWireDraft: SessionMethod;
  setWireGestureTimeValue: (time: number) => void;
  setWireNameEditor: SessionMethod;
  setWireOriginValue: PointerDownControllerPorts["setWireOrigin"];
  setWirePreviewPts: SessionMethod;
  setWires: (wires: YWire[]) => void;
  setZoomLabel: SessionMethod;
  showGrid: SessionMethod;
  showLabels: SessionMethod;
  showPinNames: SessionMethod;
  showValues: SessionMethod;
  simRunning: () => boolean;
  simTimePs: SessionMethod;
  simValues: SessionMethod;
  spaceDown: SessionMethod;
  stuckState: () => StuckState;
  stuckThreshold: SessionMethod;
  styleClipboard: SessionMethod;
  syncLayersFromDoc: SessionMethod;
  timedSim: SessionMethod;
  toggleInputDrive: SessionMethod;
  tool: SessionMethod;
  track: SessionMethod;
  updateCtxToolbar: SessionMethod;
  vizLens: SessionMethod;
  wireConnectionPreview: () => ConnectionVerdict | null;
  wireDraft: SessionMethod;
  wireFlash: SessionMethod;
  wireFlow: SessionMethod;
  wirePreviewPts: SessionMethod;
}

function isSessionView(value: unknown): value is SessionView {
  return typeof value === "object" && value !== null;
}

function session(value: unknown): SessionView {
  if (!isSessionView(value)) throw new TypeError("Invalid studio session");
  return value;
}

type StudioOnMountSource = Omit<StudioOnMountEnv, "canvasEl">;

function isStudioOnMountSource(value: unknown): value is StudioOnMountSource {
  return typeof value === "object" && value !== null;
}

export function studioOnMountEnv(bag: unknown, canvasEl: HTMLCanvasElement): StudioOnMountEnv {
  if (!isStudioOnMountSource(bag)) throw new TypeError("Invalid studio mount session");
  return { ...bag, canvasEl };
}

export function studioPaletteDropPorts(bag: unknown): StudioPaletteDropPorts {
  const s = session(bag);
  return {
    renderer: () => s.getRenderer() ?? null,
    canvas: () => s.canvasEl() ?? null,
    activeLayerId: () => String(s.activeLayerId()),
    locale: s.localeId,
    placePart: (typeId, position, layerId) => {
      const id = s.dispatchDocumentCommand({
        type: "component.place",
        typeId,
        position,
        options: { layerId },
      });
      return id ? String(id) : null;
    },
    choosePlaceType: (typeId) => s.choosePlaceType(typeId),
    selectPart: (id) => {
      s.setSelectedIds([id]);
      s.setSelectedWireIds([]);
    },
    returnToSelect: () => s.setTool("select"),
    revealProperties: () => {
      s.setInspectorTab("props");
      s.setRightPanelOpen(true);
    },
    markBoardPopulated: () => s.setSeededEmpty(true),
    setStatus: (status) => s.setStatus(status),
    trackPlace: (typeId) => s.track({ type: "component_place", typeId }),
    refresh: () => s.refresh(),
  };
}

export function studioRefreshPorts(bag: unknown): StudioRefreshPorts {
  const s = session(bag);
  return {
    binding: s.getBinding,
    renderer: s.getRenderer,
    documentRevision: s.getDocumentRevisionValue,
    lastRefreshedDocumentRevision: s.getLastRefreshedDocumentRevision,
    setLastRefreshedDocumentRevision: s.setLastRefreshedDocumentRevision,
    syncLayersFromDoc: s.syncLayersFromDoc,
    cachedComponents: s.components,
    cachedWires: s.readWires,
    cachedJunctions: s.junctions,
    cachedGroups: s.readGroups,
    applyGroupGeometry: (nextGroups) => s.setGroups([...nextGroups]),
    applyDocumentSnapshot: ({
      components: nextComponents,
      wires: nextWires,
      junctions: nextJunctions,
      groups: nextGroups,
    }) => {
      s.setComponents([...nextComponents]);
      s.setComponentCount(nextComponents.length);
      s.setWires([...nextWires]);
      s.setWireCount(nextWires.length);
      s.setJunctions([...nextJunctions]);
      s.setGroups([...nextGroups]);
    },
    scheduleAutoCheckpoint: s.scheduleAutoCheckpoint,
    setThreads: (nextThreads) => s.setThreads([...nextThreads]),
    syncPresence: () => {
      const awareness = s.getAwareness();
      if (!awareness) return;
      s.setPeers(
        listRemoteCursors(awareness).map((peer) => ({ ...peer, tool: null, selection: [] })),
      );
      s.setPeerList(
        listPeers(awareness).map((peer, index) => ({
          clientID: Number(peer.id) || index,
          name: peer.name ?? `User ${peer.id}`,
          color: peer.color ?? "#6c8cff",
          me: false,
          tool: null,
          selectionCount: 0,
        })),
      );
    },
    scene: {
      camera: () => s.getRenderer()?.getCamera() ?? { x: 0, y: 0, zoom: 1 },
      pinMap: s.nodeByCompPin,
      viewport: () => ({
        width: s.canvasEl()?.clientWidth || 1_440,
        height: s.canvasEl()?.clientHeight || 900,
      }),
      selectedIds: s.selectedIds,
      selectedWireIds: s.selectedWireIds,
      selectedGroupId: s.selectedGroupId,
      hoverId: s.hoverId,
      drag: s.drag,
      packedSimValues: s.packedSimValues,
      simValues: s.simValues,
      inputDrives: s.inputDrives,
      blueprintMode: s.blueprintMode,
      activeMissionScaffold: () => s.activeMission()?.scaffold,
      missionCheck: s.missionCheck,
      circuitLayers: s.circuitLayers,
      activeLayerId: s.activeLayerId,
      ghostOtherLayers: s.ghostOtherLayers,
      showGrid: s.showGrid,
      showLabels: s.showLabels,
      showPinNames: s.showPinNames,
      showValues: s.showValues,
      animateFlow: () =>
        s.flowAnim() &&
        s.simRunning() &&
        (s.vizLens() === "logic_propagation" ||
          s.vizLens() === "teaching_electrons" ||
          s.vizLens() === "power" ||
          (s.vizLens() as string) === "electron_flow"),
      highlightPorts: () => s.tool() === "wire" || s.directWireActive(),
      tool: s.tool,
      placeType: s.placeType,
      cursorWorld: s.cursorWorld,
      wireDraft: s.wireDraft,
      wirePreviewPoints: s.wirePreviewPts,
      wireConnectionPreview: () => {
        const verdict = s.wireConnectionPreview();
        return verdict ? { valid: verdict.valid, reason: s.connectionVerdictCopy(verdict) } : null;
      },
      wireFlash: s.wireFlash,
      wireOriginActive: () => !!s.getWireOrigin(),
      magnetEnabled: s.magnetEnabled,
      magnet: s.magnet,
      guidesEnabled: s.guidesEnabled,
      guides: s.guides,
      timedSimulation: s.timedSim,
      wireFlow: s.wireFlow,
      simulationTimePs: s.simTimePs,
      proposalComponents: () => s.proposalDraft()?.components ?? [],
      scopeHistory: s.scopeHistory,
      getComponentSize: s.componentSize,
      getComponentGeometry: s.geometryForComponent,
      getWorldPins: s.pinWorld,
      getNearestPin: s.nearestPin,
      getPackedInputValue: packedInputValueFor,
      getComponentLabel: componentDisplayName,
      getProposalLabel: (typeId, label) =>
        label ||
        componentCopy(typeId, s.localeId(), { name: typeId.replace(/^C-/, "") }).name ||
        typeId.replace(/^C-/, ""),
      getPlaceLabel: (typeId) =>
        componentCopy(typeId, s.localeId(), { name: typeId.replace(/^C-/, "") }).name ||
        typeId.replace(/^C-/, ""),
      getWirePreviewRadius: () => wireMagnetPx(s.activeMission()?.id, MAGNET),
      snapPoint: (point) => snapToGrid(point, GRID),
      orthogonalize: s.orthogonalize,
    },
    setMagnet: (point) => {
      if (point !== undefined) s.setMagnet(point);
    },
    updateContextToolbar: s.updateCtxToolbar,
    setZoomLabel: s.setZoomLabel,
    formatZoom,
    refreshUndoFlags: s.refreshUndoFlags,
    commitProfile: (profile: StudioRefreshProfile) => {
      try {
        window.__csSceneN = profile.sceneComponents;
        window.__csRefreshProfile = {
          readMs: profile.readMs,
          stateMs: profile.stateMs,
          sceneMs: profile.sceneMs,
          totalMs: profile.totalMs,
        };
      } catch {
        /* diagnostics are best effort */
      }
    },
    reportError: (error) => {
      console.error("refresh failed", error);
      try {
        window.__csRefreshErr = String(error);
      } catch {
        /* diagnostics are best effort */
      }
    },
  };
}

export function studioLeftoverPorts(bag: unknown): StudioLeftoverSelectionPorts {
  const s = session(bag);
  return {
    locale: s.localeId,
    binding: s.getBinding,
    canMutate: () => !!s.getCollaborationController()?.canMutate(),
    grid: GRID,
    selectedIds: s.selectedIds,
    setSelectedIds: s.setSelectedIds,
    selectedWireIds: s.selectedWireIds,
    setSelectedWireIds: s.setSelectedWireIds,
    selectedGroupId: s.selectedGroupId,
    setSelectedGroupId: (id) => {
      s.setSelectedGroupId?.(id);
    },
    setStatus: s.setStatus,
    components: s.components,
    lastPlaceType: s.lastPlaceType,
    getComponentDef: s.getComponentDef,
    dispatchBatch: (commands) => {
      if (commands.length) s.dispatchDocumentCommand({ type: "batch", commands: [...commands] });
    },
    dispatchGestureBatch: s.dispatchGestureDocumentCommand,
    dispatchClear: s.dispatchDocumentCommand,
    refresh: s.refresh,
    styleClipboard: s.styleClipboard,
    setStyleClipboard: s.setStyleClipboard,
    listWires: () => {
      const binding = s.getBinding();
      return (binding ? listWires(binding) : []).map((wire) => ({
        id: String(wire.id),
        points: [...(wire.points ?? [])],
        ...(wire.label ? { label: wire.label } : {}),
        ...(wire.start ? { start: wire.start } : {}),
        ...(wire.end ? { end: wire.end } : {}),
      }));
    },
    listJunctions: () => {
      const binding = s.getBinding();
      return (binding ? listJunctions(binding) : []).map((junction) => ({
        id: String(junction.id),
        wireIds: junction.wireIds.map(String),
      }));
    },
    pinPointsFor: (id) => {
      const component = s.components().find((candidate: { id: string }) => candidate.id === id);
      return component
        ? s
            .pinWorld(component)
            .map((point: { x: number; y: number }) => ({ x: point.x, y: point.y }))
        : [];
    },
    clipboardForSelection: s.clipboardForSelection,
    setSelectionClipboard: s.setSelectionClipboard,
    selectionClipboard: s.selectionClipboard,
    dupCascade: s.dupCascade,
    setDupCascade: s.setDupCascade,
    copySelection: s.copySelection,
    flipSelection: s.flipSelection,
    lastPointer: s.lastPointerWorld,
    canvasCenter: () => {
      const renderer = s.getRenderer();
      const rect = s.canvasEl()?.getBoundingClientRect();
      const centerScreen =
        renderer && rect
          ? renderer.clientToScreen(rect.left + rect.width / 2, rect.top + rect.height / 2)
          : { x: 0, y: 0 };
      return renderer ? screenToWorld(renderer.getCamera(), centerScreen) : { x: 0, y: 0 };
    },
    componentSize: (part) =>
      s.componentSize(
        s.components().find((component: { id: string }) => component.id === part.id) ?? {
          id: part.id,
          typeId: part.typeId,
          x: part.x,
          y: part.y,
        },
      ),
    groups: s.groups,
    ungroup: (groupId) => {
      const binding = s.getBinding();
      if (binding) ungroup(binding, groupId);
    },
    selectionPinOwners: s.selectionPinOwners,
    junctions: s.junctions,
    cursorWorld: s.cursorWorld,
    hitTestAll: s.hitTestAll,
    hitTest: s.hitTest,
    hitTestWire: s.hitTestWire,
    setCursorWorld: s.setCursorWorld,
    setLastPointerWorld: s.setLastPointerWorld,
    setSelectionMenu: s.setSelectionMenu,
    clientToWorld: (clientX, clientY) => {
      const renderer = s.getRenderer();
      if (!renderer) return null;
      return screenToWorld(renderer.getCamera(), renderer.clientToScreen(clientX, clientY));
    },
    viewport: () => ({ width: window.innerWidth, height: window.innerHeight }),
    ...(s.onPlayCampaignEvent ? { onPlayCampaignEvent: s.onPlayCampaignEvent } : {}),
  };
}

export function studioSelectionPorts(bag: unknown): StudioSelectionActionPorts {
  const s = session(bag);
  return {
    binding: s.getBinding,
    canMutate: () => !!s.getCollaborationController()?.canMutate(),
    locale: s.localeId,
    grid: GRID,
    selectedIds: s.selectedIds,
    setSelectedIds: s.setSelectedIds,
    selectedWireIds: s.selectedWireIds,
    setSelectedWireIds: s.setSelectedWireIds,
    selectedGroupId: s.selectedGroupId,
    setSelectedGroupId: (id) => {
      s.setSelectedGroupId?.(id);
    },
    setStatus: s.setStatus,
    groupsCount: () => s.groups().length,
    components: s.components,
    listWires: () => {
      const binding = s.getBinding();
      return binding ? listWires(binding) : [];
    },
    junctions: s.junctions,
    selectionPinOwners: s.selectionPinOwners,
    componentSize: (part) =>
      s.componentSize(
        s.components().find((component: { id: string }) => component.id === part.id) ?? {
          id: part.id,
          typeId: part.typeId,
          x: part.x,
          y: part.y,
        },
      ),
    dispatchBatch: (commands) => {
      if (commands.length) s.dispatchDocumentCommand({ type: "batch", commands: [...commands] });
    },
    refresh: s.refresh,
    trackGroup: (count) => s.track({ type: "group_create", count }),
    setDupCascade: s.setDupCascade,
    setSelectionClipboard: s.setSelectionClipboard,
    setWireNameEditor: s.setWireNameEditor,
    activeElement: () => document.activeElement as HTMLElement | null,
  };
}

export function studioImportExportPorts(bag: unknown): StudioImportExportPorts {
  const s = session(bag);
  return {
    locale: s.localeId,
    binding: s.getBinding,
    canMutate: () => !!s.getCollaborationController()?.canMutate(),
    circuitName: s.circuitName,
    project: s.project,
    currentProject: () => {
      const project = s.projectLive();
      const binding = s.getBinding();
      return binding
        ? {
            ...project,
            circuitDocuments: {
              ...project.circuitDocuments,
              [binding.circuitId]: toProjectCircuit(snapshotCircuit(binding)),
            },
          }
        : project;
    },
    listComponents: () => {
      const binding = s.getBinding();
      return binding ? listComponents(binding) : [];
    },
    listWires: () => {
      const binding = s.getBinding();
      return binding ? listWires(binding) : [];
    },
    listJunctions: () => {
      const binding = s.getBinding();
      return binding ? listJunctions(binding) : [];
    },
    circuitLibrary: s.circuitLibrary,
    dispatchGenerated: s.dispatchDocumentCommand,
    setCircImportReport: s.setCircImportReport,
    setImportReport: s.setImportReport,
    setImportOpen: s.setImportOpen,
    setStatus: s.setStatus,
    setInspectorTab: s.setInspectorTab,
    setRightPanelOpen: s.setRightPanelOpen,
    setSelectedIds: s.setSelectedIds,
    setSelectedWireIds: s.setSelectedWireIds,
    setSelectedGroupId: (id) => {
      s.setSelectedGroupId?.(id);
    },
    fitSelection: s.fitSelection,
    setVhdlText: s.setVhdlText,
    setVhdlOpen: s.setVhdlOpen,
    setSeededEmpty: s.setSeededEmpty,
    refresh: s.refresh,
    fitCircuitToView: s.fitCircuitToView,
    runSim: s.runSim,
    buildNetlist: s.buildNetlist,
    track: s.track,
    writeClipboard: (text) => navigator.clipboard.writeText(text),
    downloadUrl: (url, filename) => {
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = filename;
      anchor.click();
      URL.revokeObjectURL(url);
    },
  };
}

export function studioPointerDownPorts(bag: unknown): PointerDownControllerPorts {
  const s = session(bag);
  return {
    grid: GRID,
    magnet: MAGNET,
    renderer: () => s.getRenderer() ?? null,
    canvas: s.canvasEl,
    binding: () => s.getBinding() ?? null,
    locale: s.localeId,
    tool: s.tool,
    spaceDown: s.spaceDown,
    commentMode: s.commentMode,
    blueprintStamp: s.blueprintStamp,
    placeType: s.placeType,
    components: s.components,
    wires: () => {
      const binding = s.getBinding();
      return binding ? listWires(binding) : [];
    },
    junctions: s.junctions,
    groups: s.groups,
    activeLayerId: s.activeLayerId,
    armedModule: s.armedFoundryMod,
    otherCircuit: () =>
      s.projectLive().circuits.find((c: { id: string }) => c.id !== s.circuitId) ?? null,
    activeMission: s.activeMission,
    selectedComponentIds: s.selectedIds,
    selectedWireIds: s.selectedWireIds,
    wireOrigin: s.getWireOrigin,
    setWireOrigin: (origin) => {
      s.setWireOriginValue(origin);
    },
    setWireGestureTime: (time) => {
      s.setWireGestureTimeValue(time);
    },
    setButtonHeldId: (id) => {
      s.setButtonHeldId?.(id);
    },
    placeGesture: s.placeGestureState,
    meUser: s.meUser,
    commentDraft: s.commentDraft,
    awareness: () => s.getAwareness() ?? null,
    dispatchPlace: (typeId, position, options) => {
      const id = s.dispatchDocumentCommand({ type: "component.place", typeId, position, options });
      return id ? String(id) : null;
    },
    choosePlaceType: s.choosePlaceType,
    setPlaceGestureReady: s.setPlaceGestureReady,
    setSelectedIds: (ids) => s.setSelectedIds([...ids]),
    setSelectedWireIds: (ids) => s.setSelectedWireIds([...ids]),
    setSelectedGroupId: (id) => {
      s.setSelectedGroupId?.(id);
    },
    setTool: s.setTool,
    setSeededEmpty: s.setSeededEmpty,
    setLastPlaceType: s.setLastPlaceType,
    setStatus: s.setStatus,
    setCursorWorld: s.setCursorWorld,
    setLastPointerWorld: s.setLastPointerWorld,
    setDrag: s.setDrag,
    setMagnet: s.setMagnet,
    setWireActive: s.setWireActive,
    setWireDraft: s.setWireDraft,
    setWirePreview: s.setWirePreviewPts,
    setDirectWireActive: s.setDirectWireActive,
    setActiveThreadId: s.setActiveThreadId,
    setCommentDraft: s.setCommentDraft,
    setCommentMode: s.setCommentMode,
    track: s.track,
    grantDebugKitAchievement: () => s.grantAchievement("debug_kit"),
    refresh: s.refresh,
    fitBlueprint: s.placeBlueprint,
    finishWire: s.finishWireTo,
    onToggleInput: s.toggleInputDrive,
    onOpenCode: (component) => {
      const selected = s
        .components()
        .find((candidate: { id: string }) => String(candidate.id) === component.id);
      if (!selected) return;
      s.setInspectorTab("code");
      s.setRightPanelOpen(true);
      if (typeof window !== "undefined" && window.matchMedia("(max-width: 1100px)").matches)
        s.setMobileCodeOpen(true);
      s.setStatus(
        t("status.codeComponent", s.localeId()).replace("{name}", componentDisplayName(selected)),
      );
    },
    onSelectionProperties: () => {
      s.setInspectorTab("props");
      s.setRightPanelOpen(true);
    },
    onSimulationRequested: () => queueMicrotask(() => s.runSim()),
    simulationRunning: s.simRunning,
    nearestPin: s.nearestPin,
    nearestDirectPin: s.nearestDirectPin,
    hitTest: s.hitTest,
    hitTestWire: s.hitTestWire,
    hitTestJunction: s.hitTestJunction,
    beginGestureUndoCapture: s.beginGestureUndoCapture,
    beginMoveGesture: s.beginMoveGesture,
    beginJunctionGesture: s.beginJunctionGesture,
    beginWireSegmentGesture: s.beginWireSegmentGesture,
    beginMarqueeGesture: s.beginMarqueeGesture,
    duplicateSelection: s.duplicateSelection,
    setInputDrive: (componentId, value) =>
      s.setInputDrives({ ...s.inputDrives(), [componentId]: value === "1" ? "1" : "0" }),
    updatePointerMessage: (key, value) => {
      const locale = s.localeId();
      const plan = s.pointerDownMessagePlan(key, value);
      if (plan.kind === "fromPickTarget")
        return t("status.fromPickTarget", locale).replace("{src}", plan.src);
      if (plan.kind === "groupMove")
        return t("status.groupMove", locale).replace("{name}", plan.name);
      if (plan.kind === "wiresN") return t("status.wiresN", locale).replace("{n}", plan.n);
      return t(plan.i18nKey as Parameters<typeof t>[0], locale);
    },
  };
}

export function studioMissionCheckPorts(bag: unknown): StudioMissionCheckRunnerPorts {
  const s = session(bag);
  return {
    hasBinding: () => !!s.getBinding(),
    components: () => {
      const binding = s.getBinding();
      return binding ? listComponents(binding) : [];
    },
    wires: () => {
      const binding = s.getBinding();
      return binding ? listWires(binding) : [];
    },
    checkMission: s.checkMission,
    activeMission: s.activeMission,
    locale: s.localeId,
    requirePrediction: s.effectiveRequirePrediction,
    getPredictionLocked: s.getPredictionLocked,
    blueprintMode: s.blueprintMode,
    cmosForgeOpened: s.hasCmosForgeOpened,
    implLevel: s.implLevel,
    bossPhase: s.bossPhase,
    check: s.scopedMissionCheck,
    cmosInspectSatisfied: s.cmosInvInspectSatisfied,
    noteFail: (signature) => {
      const current = s.activeMission();
      if (!current) return s.stuckState();
      const next = s.noteMissionCheckFail(s.stuckState(), current.id, signature);
      s.setStuckState(next);
      return next;
    },
    stuckThreshold: s.stuckThreshold,
    formatPredMismatch: (result) =>
      s.formatPredMismatchStatusLine(
        s.getPredictionLocked(),
        s.getPredictionDraft(),
        result,
        s.localeId(),
      ),
    selectFailOutputs: s.selectFailOutputs,
    applyFailVector: s.applyFailVectorDrives,
    simRunning: s.simRunning,
    markOnboard: () => {
      s.setOnboard(s.markOnboardStep("test_structure"));
      s.setOnboard(s.markOnboardStep("place_or_seed"));
    },
    clearSelection: () => {
      s.setSelectedIds([]);
      s.setCtxPos(null);
    },
    setCheck: (result) => {
      const current = s.activeMission();
      s.setMissionCheck(result);
      if (current) s.recordFailTrace(result, current.id);
      s.setMissionCheckGate(result);
      s.setCheckEpoch((n: number) => n + 1);
      s.patchSession({ check: result });
    },
    setStuckOpen: s.setStuckOpen,
    setCelebrate: s.setCelebrate,
    playFailPulse: s.playFailPulse,
    setFailKind: s.setFailKind,
    setCollapse: s.setCollapse,
    setStatus: s.setStatus,
    openMissionInspector: () => {
      s.setInspectorTab("mission");
      s.setRightPanelOpen(true);
    },
    enterBossStaticFinale: s.enterBossStaticFinale,
    setMissionCheck: s.setMissionCheck,
    bumpCheckEpoch: () => s.setCheckEpoch((n: number) => n + 1),
    completeMissionFoundry: s.completeMissionFoundry,
    clearStuck: () => {
      s.setStuckState(s.emptyStuck());
      s.setStuckOpen(false);
      s.setCollapse(false);
    },
    setSimRunning: s.setSimRunning,
    runSim: s.runSim,
    schedule: (task, delayMs) => window.setTimeout(task, delayMs),
  };
}
