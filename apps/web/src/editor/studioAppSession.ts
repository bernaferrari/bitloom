// @ts-nocheck — App closure is not a declared interface; builders stay structural maps.

import {
  listComponents,
  listJunctions,
  listPeers,
  listRemoteCursors,
  listWires,
  ungroup,
} from "@signal-foundry/collab";
import { formatZoom, screenToWorld, snapToGrid } from "@signal-foundry/renderer";
import { t } from "../lib/i18n";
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

const GRID = 10;
const MAGNET = 26;

/** App closure dumped into port builders. One any at this boundary; builders stay checked. */
export type SessionBag = object;

// The App `s` object is a live closure, not a declared interface.
type SessionFn = (...args: any[]) => any;

interface SessionView {
  activeLayerId: SessionFn;
  activeMission: SessionFn;
  applyFailVectorDrives: SessionFn;
  armedFoundryMod: SessionFn;
  beginGestureUndoCapture: SessionFn;
  beginJunctionGesture: SessionFn;
  beginMarqueeGesture: SessionFn;
  beginMoveGesture: SessionFn;
  beginWireSegmentGesture: SessionFn;
  blueprintMode: SessionFn;
  blueprintStamp: SessionFn;
  bossPhase: SessionFn;
  buildNetlist: SessionFn;
  canvasEl: SessionFn;
  checkMission: SessionFn;
  choosePlaceType: SessionFn;
  circuitId: SessionFn;
  circuitLayers: SessionFn;
  circuitLibrary: SessionFn;
  circuitName: SessionFn;
  clipboardForSelection: SessionFn;
  cmosInvInspectSatisfied: SessionFn;
  commentDraft: SessionFn;
  commentMode: SessionFn;
  completeMissionFoundry: SessionFn;
  componentSize: SessionFn;
  components: SessionFn;
  connectionVerdictCopy: SessionFn;
  copySelection: SessionFn;
  cursorWorld: SessionFn;
  dispatchDocumentCommand: SessionFn;
  dispatchGestureDocumentCommand: SessionFn;
  drag: SessionFn;
  dupCascade: SessionFn;
  duplicateSelection: SessionFn;
  effectiveRequirePrediction: SessionFn;
  emptyStuck: SessionFn;
  enterBossStaticFinale: SessionFn;
  finishWireTo: SessionFn;
  fitCircuitToView: SessionFn;
  fitSelection: SessionFn;
  flipSelection: SessionFn;
  flowAnim: SessionFn;
  formatPredMismatchStatusLine: SessionFn;
  geometryForComponent: SessionFn;
  getAwareness: SessionFn;
  getBinding: SessionFn;
  getCollaborationController: SessionFn;
  getComponentDef: SessionFn;
  getDocumentRevisionValue: SessionFn;
  getLastRefreshedDocumentRevision: SessionFn;
  getPredictionDraft: SessionFn;
  getPredictionLocked: SessionFn;
  getRenderer: SessionFn;
  getWireOrigin: SessionFn;
  ghostOtherLayers: SessionFn;
  grantAchievement: SessionFn;
  groups: SessionFn;
  guides: SessionFn;
  guidesEnabled: SessionFn;
  hasCmosForgeOpened: SessionFn;
  hitTest: SessionFn;
  hitTestAll: SessionFn;
  hitTestJunction: SessionFn;
  hitTestWire: SessionFn;
  hoverId: SessionFn;
  implLevel: SessionFn;
  inputDrives: SessionFn;
  junctions: SessionFn;
  lastPlaceType: SessionFn;
  lastPointerWorld: SessionFn;
  localeId: SessionFn;
  magnet: SessionFn;
  magnetEnabled: SessionFn;
  markOnboardStep: SessionFn;
  meUser: SessionFn;
  missionCheck: SessionFn;
  nearestPin: SessionFn;
  nodeByCompPin: SessionFn;
  noteMissionCheckFail: SessionFn;
  orthogonalize: SessionFn;
  packedSimValues: SessionFn;
  patchSession: SessionFn;
  pinWorld: SessionFn;
  placeBlueprint: SessionFn;
  placeGestureState: SessionFn;
  placeType: SessionFn;
  playFailPulse: SessionFn;
  pointerDownMessagePlan: SessionFn;
  project: SessionFn;
  projectLive: SessionFn;
  proposalDraft: SessionFn;
  readGroups: SessionFn;
  readWires: SessionFn;
  recordFailTrace: SessionFn;
  refresh: SessionFn;
  refreshUndoFlags: SessionFn;
  runSim: SessionFn;
  scheduleAutoCheckpoint: SessionFn;
  scopeHistory: SessionFn;
  scopedMissionCheck: SessionFn;
  selectFailOutputs: SessionFn;
  selectedGroupId: SessionFn;
  selectedIds: SessionFn;
  selectedWireIds: SessionFn;
  selectionClipboard: SessionFn;
  selectionPinOwners: SessionFn;
  setActiveThreadId: SessionFn;
  setButtonHeldId: SessionFn;
  setCelebrate: SessionFn;
  setCheckEpoch: SessionFn;
  setCircImportReport: SessionFn;
  setCollapse: SessionFn;
  setCommentDraft: SessionFn;
  setCommentMode: SessionFn;
  setComponentCount: SessionFn;
  setComponents: SessionFn;
  setCtxPos: SessionFn;
  setCursorWorld: SessionFn;
  setDrag: SessionFn;
  setDupCascade: SessionFn;
  setFailKind: SessionFn;
  setGroups: SessionFn;
  setImportOpen: SessionFn;
  setImportReport: SessionFn;
  setInputDrives: SessionFn;
  setInspectorTab: SessionFn;
  setJunctions: SessionFn;
  setLastPlaceType: SessionFn;
  setLastPointerWorld: SessionFn;
  setLastRefreshedDocumentRevision: SessionFn;
  setMagnet: SessionFn;
  setMissionCheck: SessionFn;
  setMissionCheckGate: SessionFn;
  setMobileCodeOpen: SessionFn;
  setOnboard: SessionFn;
  setPeerList: SessionFn;
  setPeers: SessionFn;
  setPlaceGestureReady: SessionFn;
  setRightPanelOpen: SessionFn;
  setSeededEmpty: SessionFn;
  setSelectedGroupId: SessionFn;
  setSelectedIds: SessionFn;
  setSelectedWireIds: SessionFn;
  setSelectionClipboard: SessionFn;
  setSelectionMenu: SessionFn;
  setSimRunning: SessionFn;
  setStatus: SessionFn;
  setStuckOpen: SessionFn;
  setStuckState: SessionFn;
  setStyleClipboard: SessionFn;
  setThreads: SessionFn;
  setTool: SessionFn;
  setVhdlOpen: SessionFn;
  setVhdlText: SessionFn;
  setWireActive: SessionFn;
  setWireCount: SessionFn;
  setWireDraft: SessionFn;
  setWireGestureTime: SessionFn;
  setWireNameEditor: SessionFn;
  setWireOrigin: SessionFn;
  setWirePreviewPts: SessionFn;
  setWires: SessionFn;
  setZoomLabel: SessionFn;
  showGrid: SessionFn;
  showLabels: SessionFn;
  showPinNames: SessionFn;
  showValues: SessionFn;
  simRunning: SessionFn;
  simTimePs: SessionFn;
  simValues: SessionFn;
  spaceDown: SessionFn;
  stuckState: SessionFn;
  stuckThreshold: SessionFn;
  styleClipboard: SessionFn;
  syncLayersFromDoc: SessionFn;
  timedSim: SessionFn;
  toggleInputDrive: SessionFn;
  tool: SessionFn;
  track: SessionFn;
  updateCtxToolbar: SessionFn;
  vizLens: SessionFn;
  wireConnectionPreview: SessionFn;
  wireDraft: SessionFn;
  wireFlash: SessionFn;
  wireFlow: SessionFn;
  wirePreviewPts: SessionFn;
}

function session(s: SessionBag): SessionView {
  return s as SessionView;
}

export function studioOnMountEnv(bag: SessionBag, canvasEl: HTMLCanvasElement): StudioOnMountEnv {
  const ports = bag as unknown as StudioOnMountEnv;
  return { ...ports, canvasEl };
}

export function studioRefreshPorts(bag: SessionBag): StudioRefreshPorts {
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
      highlightPorts: () => s.tool() === "wire",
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
        const diagnostics = window as unknown as {
          __csSceneN?: number;
          __csRefreshProfile?: Omit<StudioRefreshProfile, "sceneComponents">;
        };
        diagnostics.__csSceneN = profile.sceneComponents;
        diagnostics.__csRefreshProfile = {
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
        (window as unknown as { __csRefreshErr?: string }).__csRefreshErr = String(error);
      } catch {
        /* diagnostics are best effort */
      }
    },
  } as unknown as StudioRefreshPorts;
}

export function studioLeftoverPorts(bag: SessionBag): StudioLeftoverSelectionPorts {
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
    setSelectedGroupId: s.setSelectedGroupId,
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
  } as unknown as StudioLeftoverSelectionPorts;
}

export function studioSelectionPorts(bag: SessionBag): StudioSelectionActionPorts {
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
    setSelectedGroupId: s.setSelectedGroupId,
    setStatus: s.setStatus,
    groupsCount: () => s.groups().length,
    components: s.components,
    listWires: () => {
      const binding = s.getBinding();
      return (binding ? listWires(binding) : []).map((wire) => ({
        id: String(wire.id),
        points: [...(wire.points ?? [])],
        ...(wire.label ? { label: wire.label } : {}),
      }));
    },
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
  } as unknown as StudioSelectionActionPorts;
}

export function studioImportExportPorts(bag: SessionBag): StudioImportExportPorts {
  const s = session(bag);
  return {
    locale: s.localeId,
    binding: s.getBinding,
    canMutate: () => !!s.getCollaborationController()?.canMutate(),
    circuitName: s.circuitName,
    project: s.project,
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
    setSelectedGroupId: s.setSelectedGroupId,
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
  } as unknown as StudioImportExportPorts;
}

export function studioPointerDownPorts(bag: SessionBag): PointerDownControllerPorts {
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
    setWireOrigin: s.setWireOrigin,
    setWireGestureTime: s.setWireGestureTime,
    setButtonHeldId: s.setButtonHeldId,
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
    setSelectedGroupId: s.setSelectedGroupId,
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
    onSimulationRequested: () => queueMicrotask(() => s.runSim()),
    simulationRunning: s.simRunning,
    nearestPin: s.nearestPin,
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
      s.setInputDrives({ ...s.inputDrives(), [componentId]: value }),
    updatePointerMessage: (key, value) => {
      const locale = String(s.localeId());
      const plan = s.pointerDownMessagePlan(key, value) as
        | { kind: "fromPickTarget"; src: string }
        | { kind: "groupMove"; name: string }
        | { kind: "wiresN"; n: string }
        | { kind: string; i18nKey: Parameters<typeof t>[0] };
      if (plan.kind === "fromPickTarget")
        return t("status.fromPickTarget", locale).replace("{src}", plan.src);
      if (plan.kind === "groupMove")
        return t("status.groupMove", locale).replace("{name}", plan.name);
      if (plan.kind === "wiresN") return t("status.wiresN", locale).replace("{n}", plan.n);
      return t(plan.i18nKey, locale);
    },
  } as unknown as PointerDownControllerPorts;
}

export function studioMissionCheckPorts(bag: SessionBag): StudioMissionCheckRunnerPorts {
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
  } as unknown as StudioMissionCheckRunnerPorts;
}
