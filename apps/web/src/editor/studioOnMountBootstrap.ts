import { createCamera, screenToWorld } from "@signal-foundry/renderer";
import type { Camera, CanvasRenderer } from "@signal-foundry/renderer";
import type { CircuitId, Point } from "@signal-foundry/core";
import type { CircuitBinding, YComponent } from "@signal-foundry/collab";
import type { DocumentSessionState, EditorDocumentSession } from "./document/session";
import { installDocumentExitCheckpoint } from "./document/sessionPageExit";
import type { StudioCollaborationState } from "./collaboration/studioCollaborationController";
import type { CollaborationRole } from "@signal-foundry/collab";
import { t, type LocaleId } from "../lib/i18n";
import { componentCopy } from "../lib/componentCopy";
import { recommendedPlaceType } from "../lib/firstHour";
import { bootstrapStudioRuntime } from "./workspace/studioRuntimeBootstrap";
import {
  createSemanticStudioActions,
  persistRecentParts,
  placeArmedStatus,
  rememberRecentPart,
} from "./workspace/semanticStudioActions";
import { bindStudioEvents } from "./workspace/eventBindings";
import { createSemanticEventHandlers } from "./workspace/semanticEvents";
import {
  blankOrFreePlayStatus,
  hydrateAndRestoreStudio,
  resolveMissionSeed,
} from "./workspace/studioMountHydration";
import {
  createStudioEventActions,
  readLocalCollaborationRole,
  selectedEventComponent,
} from "./workspace/studioEventActions";
import { createStudioEventHandlers } from "./workspace/studioEvents";
import { mountStudioEditor } from "./workspace/studioEditorMount";
import { fromProjectCircuit, toProjectCircuit } from "./workspace/projectSnapshot";
import { listPaletteAll } from "@signal-foundry/components";
import {
  readInjectedCollaborationIdentity,
  wasmUnavailableDiagnostic,
  type InjectedCollaborationIdentity,
} from "./studioOnMountModel";
import { cancelPropsLabelFocus, focusPropsLabel } from "./studioBoardActions";
import { themeResolved } from "../lib/theme";
import { loadProject, saveProject } from "../lib/projectStore";
import { snapshotCircuit, listComponents } from "@signal-foundry/collab";
import { loadMissionProgress, saveMissionProgress } from "../lib/missions";
import { loadCampaign } from "../lib/campaignPaths";
import { syncMissionsToResearch } from "../lib/researchTreeMulti";
import { syncMissionsToUnlocks } from "../lib/unlocks";
import { patchSession } from "../lib/studioSession";
import { setActiveMissionId } from "../lib/predGate";
import { listBlueprints } from "../lib/blueprints";
import { seedForMissionId } from "../lib/missionSeed";
import { loadProjectVersions } from "./studioVersionStorage";
import type { Mission } from "../lib/missions";
import type { ProjectDocument } from "@signal-foundry/project-model";
import type { ResearchProgress } from "../lib/researchTree";
import type { UnlockProgress } from "../lib/unlocks";
import type { OnboardState } from "../lib/onboardingChecklist";
import type { SemanticConnectionPin } from "./workspace/semanticConnection";
import type { PlacementOptions } from "./workspace/placement";
import type { Blueprint } from "../lib/blueprints";
import type { NamedVersion } from "@signal-foundry/collab";
import { workspacePolicyFromMetadata } from "../lib/experience";

declare global {
  interface Window {
    signalFoundryCollaborationIdentity?: InjectedCollaborationIdentity;
  }
}

export type StudioOnMountEnv = {
  canvasEl: HTMLCanvasElement;
  locale: () => LocaleId;
  circuitId: CircuitId;
  circuitName: string;
  projectId: string;
  roomId: string;
  storageKey: string;
  credentialKey: string;
  grid: number;
  showGrid: () => boolean;
  focusOnMount: boolean;
  simulationController: { reset: () => void; dispose: () => void };
  runSim: () => void;
  setSimulationDiagnostic: (d: { backend: "js"; limitations: readonly []; reason: string }) => void;
  setDesktopInfo: (info: unknown) => void;
  desktopOpenCircuit: () => void | Promise<void>;
  desktopSaveCircuit: () => void | Promise<void>;
  setBinding: (binding: CircuitBinding) => void;
  getBinding: () => CircuitBinding | undefined;
  setStudioRuntime: (runtime: object | undefined) => void;
  getStudioRuntime: () =>
    | {
        binding: unknown;
        documentSession: unknown;
        awareness: unknown;
        collaborationController: unknown;
      }
    | undefined;
  setDocumentSession: (session: EditorDocumentSession | undefined) => void;
  getDocumentSession: () =>
    | (EditorDocumentSession & { retryPersistence: () => Promise<boolean> })
    | undefined;
  setAwareness: (awareness: object | undefined) => void;
  setCollaborationController: (c: object | undefined) => void;
  getCollaborationController: () =>
    | {
        installLocal: () => void;
        reconnect: () => Promise<void>;
        handleOffline: () => void;
        handleOnline: () => void;
      }
    | undefined;
  setRenderer: (renderer: CanvasRenderer) => void;
  getRenderer: () =>
    | {
        clientToScreen: (x: number, y: number) => { x: number; y: number };
        getCamera: () => unknown;
      }
    | undefined;
  setDisposeCanvas: (fn: (() => void) | undefined) => void;
  onCanvasPointerMove: (event: PointerEvent) => void;
  getDisposeCanvas: () => (() => void) | undefined;
  resetUndoForActiveBinding: () => void;
  setDocumentRevisionValue: (n: number) => void;
  getDocumentRevisionValue: () => number;
  setDocumentRevision: (n: number) => void;
  setLastRefreshedDocumentRevision: (n: number) => void;
  setComponentCount: (n: number) => void;
  scheduleDocumentRefresh: () => void;
  setPersistedRevision: (n: number) => void;
  setHydrationState: (s: DocumentSessionState) => void;
  hydrationState: () => DocumentSessionState;
  activeMission: () => Mission | null;
  setOnboard: (v: OnboardState) => void;
  setPersistenceError: (s: string | null) => void;
  setSelectedIds: (ids: string[] | ((ids: string[]) => string[])) => void;
  setSelectedWireIds: (ids: string[] | ((ids: string[]) => string[])) => void;
  setMeUser: (user: object) => void;
  setCollaborationState: (
    s: StudioCollaborationState | ((prev: StudioCollaborationState) => StudioCollaborationState),
  ) => void;
  setRole: (role: CollaborationRole) => void;
  updatePeerPresence: () => void;
  setProjectLive: (project: ProjectDocument) => void;
  role: () => CollaborationRole;
  components: () => readonly YComponent[];
  componentSize: (c: YComponent) => Readonly<{ w: number; h: number }>;
  activeLayerId: () => string;
  dispatchPlace: (typeId: string, position: Point, layerId?: string) => string | undefined;
  dispatchAddWire: (
    points: readonly Point[],
    options: Readonly<{
      start: { componentId: string; pinId?: string };
      end: { componentId: string; pinId?: string };
      bitWidth?: number;
    }>,
  ) => void;
  pinWorld: (c: YComponent) => readonly SemanticConnectionPin[];
  orthogonalize: (a: Point, b: Point) => readonly Point[];
  setSeededEmpty: (v: boolean) => void;
  setStatus: (s: string) => void;
  setRecentTypeIds: (fn: (prev: string[]) => string[]) => void;
  setPlaceType: (id: string) => void;
  setLastPlaceType: (id: string) => void;
  setTool: (tool: string) => void;
  connectionVerdictCopy: (v: import("./wiring/connection").ConnectionVerdict) => string;
  trackPlace: (typeId: string) => void;
  refresh: () => void;
  onCleanup: (fn: () => void) => void;
  projectLive: () => ProjectDocument;
  researchProg: () => ResearchProgress;
  setResearchProg: (v: ResearchProgress) => void;
  unlockProg: () => UnlockProgress;
  setUnlockProg: (v: UnlockProgress) => void;
  setCompletedMissions: (v: string[]) => void;
  bumpCampaign: () => void;
  setActiveMission: (m: Mission | null) => void;
  setInspectorTab: (tab: string) => void;
  setRightPanelOpen: (open: boolean) => void;
  syncMissionUi: (m: Mission) => void;
  applyStarterSeed: (kind: string) => void;
  choosePlaceType: (typeId: string) => void;
  tool: () => string;
  ensureContractFrame: (m: Mission) => void;
  requiresPrediction: () => boolean;
  fitCircuitToView: () => void;
  setVersions: (v: NamedVersion[]) => void;
  setBlueprints: (v: ReturnType<typeof listBlueprints>) => void;
  setCameraRevision: (fn: (n: number) => number) => void;
  exportVhdl: () => void;
  exportVerilog: () => void;
  setOnline: (v: boolean) => void;
  collaborationState: () => { mode: string };
  setLeftPanel: (panel: string) => void;
  setLeftPanelOpen: (open: boolean) => void;
  missionAssist: () => { aiEnabled: boolean };
  setAgentOpen: (open: boolean) => void;
  setDebugOpen: (open: boolean) => void;
  simRunning: () => boolean;
  fitSelection: () => void;
  setShowGrid: (fn: (v: boolean) => boolean) => void;
  setTreeFocusRequest: (fn: (n: number) => number) => void;
  selectedOne: () => YComponent | null;
  toggleInputDrive: (id: string) => void;
  stepClockEdge: () => void;
  foldModule: () => Promise<unknown> | unknown;
  enterModule: (c: unknown) => void;
  moduleStack: () => unknown[];
  leaveParentModule: () => void;
  setSettingsSupportOpen: (v: boolean) => void;
  setSettingsOpen: (v: boolean) => void;
  scrollSupportFaq: (topic: string) => void;
  setImportOpen: (v: boolean) => void;
  cancelDocumentRefresh: () => void;
  clearPlaceReadyTimer: () => void;
  destroyUndo: () => void;
  destroyBinding: () => void;
};

export function runStudioOnMount(p: StudioOnMountEnv): void {
  let mountActive = true;
  const scheduleIfActive = (task: () => void) =>
    queueMicrotask(() => {
      if (mountActive) task();
    });
  p.onCleanup(() => {
    mountActive = false;
    cancelPropsLabelFocus();
  });
  const injected = readInjectedCollaborationIdentity(window);
  const bootstrap = bootstrapStudioRuntime({
    platform: {
      onWasmReady: (backend) => {
        if (backend.available) {
          p.simulationController.reset();
          scheduleIfActive(() => p.runSim());
        } else {
          p.setSimulationDiagnostic(wasmUnavailableDiagnostic(backend.reason));
        }
      },
      onDesktopInfo: (info) => p.setDesktopInfo(info),
      onOpenCircuit: () => void p.desktopOpenCircuit(),
      onSaveCircuit: () => void p.desktopSaveCircuit(),
    },
    runtime: {
      circuitId: p.circuitId,
      circuitName: p.circuitName,
      roomId: p.roomId,
      storageKey: p.storageKey,
      credentialKey: p.credentialKey,
      getFallbackSnapshot: () => {
        const fallbackCircuit = loadProject(p.projectId)?.circuitDocuments[p.circuitId];
        return fallbackCircuit ? fromProjectCircuit(fallbackCircuit) : undefined;
      },
      preferFallbackSnapshot: () =>
        loadProject(p.projectId)?.metadata[`pendingCircuitCheckpoint:${p.circuitId}`] === "1",
      persistProject: (activeBinding, pendingDurableWrite) => {
        const storedProject = loadProject(p.projectId);
        if (!storedProject) return;
        const nextProject = {
          ...storedProject,
          updatedAt: new Date().toISOString(),
          metadata: {
            ...storedProject.metadata,
            [`pendingCircuitCheckpoint:${p.circuitId}`]: pendingDurableWrite ? "1" : "0",
          },
          circuitDocuments: {
            ...storedProject.circuitDocuments,
            [p.circuitId]: toProjectCircuit(snapshotCircuit(activeBinding)),
          },
        };
        saveProject(nextProject);
        p.setProjectLive(nextProject);
      },
      onRevision: (revision, activeBinding) => {
        p.setDocumentRevisionValue(revision);
        p.setDocumentRevision(revision);
        p.setComponentCount(activeBinding.components.size);
        p.scheduleDocumentRefresh();
      },
      onPersisted: (revision) => p.setPersistedRevision(revision),
      onHydrationState: p.setHydrationState,
      onPersistenceError: (error) => p.setPersistenceError(error?.message ?? null),
      onBindingReplaced: (activeBinding) => {
        p.setBinding(activeBinding);
        p.resetUndoForActiveBinding();
        p.setLastRefreshedDocumentRevision(-1);
        p.setComponentCount(activeBinding.components.size);
      },
      onSelectionPrune: (componentIds, wireIds) => {
        p.setSelectedIds((ids) => ids.filter((id) => componentIds.has(id)));
        p.setSelectedWireIds((ids) => ids.filter((id) => wireIds.has(id)));
      },
      onRefresh: p.refresh,
      onUser: p.setMeUser,
      onCollaborationState: p.setCollaborationState,
      onRole: p.setRole,
      onAwarenessChange: p.updatePeerPresence,
      ...(injected ? { getExternalIdentityCredential: () => injected.getCredential() } : {}),
    },
  });
  const platform = bootstrap.platform;
  const runtime = bootstrap.runtime;
  p.onCleanup(installDocumentExitCheckpoint(runtime.documentSession, window));
  p.setStudioRuntime(runtime);
  p.setBinding(runtime.binding);
  p.setDocumentSession(runtime.documentSession);
  p.setAwareness(runtime.awareness);
  p.setCollaborationController(runtime.collaborationController);
  p.resetUndoForActiveBinding();

  const semanticActions = createSemanticStudioActions({
    canInsert: () => !!p.getBinding() && p.role() !== "viewer",
    insertionCenter: () => {
      const renderer = p.getRenderer();
      if (!renderer) return null;
      const rect = p.canvasEl.getBoundingClientRect();
      const screen = renderer.clientToScreen(
        rect.left + rect.width / 2,
        rect.top + rect.height / 2,
      );
      return screenToWorld(renderer.getCamera() as Camera, screen);
    },
    palette: () => {
      const catalog = listPaletteAll();
      const allowed = workspacePolicyFromMetadata(p.projectLive().metadata).allowedComponentTypes;
      return allowed ? catalog.filter((item) => allowed.includes(item.typeId)) : catalog;
    },
    components: p.components,
    componentSize: p.componentSize,
    activeLayerId: p.activeLayerId,
    placeComponent: (typeId, position, layerId) => p.dispatchPlace(typeId, position, layerId),
    addWire: (points, options) => p.dispatchAddWire(points, options),
    pinWorld: p.pinWorld,
    route: p.orthogonalize,
    onPlaced: () => p.setSeededEmpty(true),
    onInsertDenied: (reason) =>
      p.setStatus(
        t(reason === "read-only" ? "banner.viewerStatus" : "classroom.partUnavailable", p.locale()),
      ),
    onInserted: ({ typeId, id }) => {
      p.setRecentTypeIds((previous) => {
        const next = rememberRecentPart(previous, typeId);
        persistRecentParts(next);
        return next;
      });
      p.setPlaceType(typeId);
      p.setLastPlaceType(typeId);
      p.setSelectedIds([id]);
      p.setSelectedWireIds([]);
      p.setTool("select");
      p.setSeededEmpty(true);
      p.setStatus(
        placeArmedStatus(
          p.locale(),
          typeId,
          componentCopy(typeId, p.locale(), { name: typeId.replace(/^C-/, "") }).name,
        ),
      );
      p.trackPlace(typeId);
      p.refresh();
      scheduleIfActive(() => p.canvasEl.focus({ preventScroll: true }));
    },
    onConnectionRejected: (verdict) => p.setStatus(p.connectionVerdictCopy(verdict)),
    onConnected: p.scheduleDocumentRefresh,
  });
  const disposeSemanticEvents = bindStudioEvents(
    window,
    createSemanticEventHandlers(semanticActions),
  );
  p.onCleanup(() => disposeSemanticEvents());

  const hydration = hydrateAndRestoreStudio({
    isActive: () => mountActive,
    document: {
      documentSession: p.getDocumentSession()!,
      installLocalCollaboration: () => p.getCollaborationController()?.installLocal(),
      reconnectCollaboration: () =>
        p.getCollaborationController()?.reconnect() ?? Promise.resolve(),
      hasStoredCollaborationSession: () => !!localStorage.getItem(p.storageKey),
      currentRevision: () => p.getDocumentRevisionValue(),
      hydrationState: p.hydrationState,
      onPersistedRevision: p.setPersistedRevision,
      onReconnectFailure: () =>
        p.setCollaborationState((state) => ({
          ...state,
          mode: "error",
          reason: "reconnect-failed",
        })),
      retryPersistence: () => p.getDocumentSession()?.retryPersistence() ?? Promise.resolve(false),
    },
    mission: {
      projectId: p.projectId,
      circuitId: p.circuitId,
      projectMetadata: p.projectLive().metadata,
      sessionStorage: typeof sessionStorage === "undefined" ? undefined : sessionStorage,
      loadProgress: loadMissionProgress,
      loadCampaign,
      saveProgress: saveMissionProgress,
      patchSession,
      research: p.researchProg,
      setResearch: p.setResearchProg,
      syncResearch: syncMissionsToResearch,
      unlocks: p.unlockProg,
      setUnlocks: p.setUnlockProg,
      syncUnlocks: syncMissionsToUnlocks,
      setCompleted: p.setCompletedMissions,
      bumpCampaign: p.bumpCampaign,
      setActiveMission: p.setActiveMission,
      setActiveMissionId,
      openMissionPanel: () => {
        p.setInspectorTab("mission");
      },
      openArchitecturePanel: () => {
        p.setInspectorTab("arch");
      },
      syncMissionUi: p.syncMissionUi,
      setStatus: p.setStatus,
      statusText: (key) =>
        blankOrFreePlayStatus(
          key,
          t("status.blankCanvas", p.locale()),
          t("status.freePlay", p.locale()),
        ),
      loadMissions: () => import("../lib/missions"),
    },
    restore: {
      projectId: p.projectId,
      circuitId: p.circuitId,
      sessionStorage: typeof sessionStorage === "undefined" ? undefined : sessionStorage,
      listComponents: () => {
        const binding = p.getBinding();
        return binding ? listComponents(binding) : [];
      },
      activeMission: p.activeMission,
      setInspectorTab: (tab) => p.setInspectorTab(tab),
      setOnboard: p.setOnboard,
      applyStarterSeed: p.applyStarterSeed,
      resolveMissionSeed: (mission) => resolveMissionSeed(mission, seedForMissionId),
      recommendedPlaceType: (mission, components) => recommendedPlaceType(mission, [...components]),
      choosePlaceType: p.choosePlaceType,
      tool: p.tool,
      setTool: p.setTool,
      ensureContractFrame: p.ensureContractFrame,
      requiresPrediction: p.requiresPrediction,
      setSeededEmpty: p.setSeededEmpty,
      refresh: p.refresh,
      fitCircuitToView: p.fitCircuitToView,
      runSimulation: p.runSim,
      readVersions: () =>
        JSON.stringify(loadProjectVersions(localStorage, p.projectId, p.circuitId)),
      setVersions: p.setVersions,
      queueMicrotask: queueMicrotask.bind(globalThis),
      schedule: (task, delayMs) => setTimeout(task, delayMs),
    },
    listBlueprints,
    setBlueprints: p.setBlueprints,
  });
  void hydration.then(() =>
    scheduleIfActive(() => {
      p.refresh();
      p.fitCircuitToView();
    }),
  );

  const onResize = () => {
    p.setCameraRevision((revision) => revision + 1);
    p.refresh();
  };
  const studioEventHandlers = createStudioEventHandlers(
    createStudioEventActions({
      locale: p.locale(),
      resize: onResize,
      setTool: p.setTool,
      runSimulation: p.runSim,
      openImport: () => p.setImportOpen(true),
      exportVhdl: p.exportVhdl,
      exportVerilog: p.exportVerilog,
      setOnline: p.setOnline,
      handleOffline: () => p.getCollaborationController()?.handleOffline(),
      handleOnline: () => p.getCollaborationController()?.handleOnline(),
      syncLocalRole: () => {
        if (p.collaborationState().mode !== "local" && p.collaborationState().mode !== "error")
          return;
        const localRole = readLocalCollaborationRole();
        if (localRole) p.setRole(localRole);
      },
      showAchievements: () => {
        p.setLeftPanel("layers");
        p.setStatus(t("status.achievements", p.locale()));
      },
      aiEnabled: () => p.missionAssist().aiEnabled,
      openAgent: () => p.setAgentOpen(true),
      openDebug: () => {
        p.setDebugOpen(true);
        p.setInspectorTab("debug");
        if (!p.simRunning()) p.runSim();
      },
      openShare: () => {
        p.setRightPanelOpen(true);
        p.setInspectorTab("share");
      },
      openParts: () => {
        p.setLeftPanel("assets");
        p.setLeftPanelOpen(true);
      },
      openInspector: () => p.setRightPanelOpen(true),
      frameSelection: p.fitSelection,
      toggleGrid: () => {
        p.setShowGrid((visible) => !visible);
        p.refresh();
      },
      openLayers: () => {
        p.setLeftPanel("layers");
        p.setLeftPanelOpen(true);
        p.setTreeFocusRequest((request) => request + 1);
      },
      selectedComponent: () => selectedEventComponent(p.selectedOne()),
      toggleSelectedInput: p.toggleInputDrive,
      stepClock: p.stepClockEdge,
      openEditProperties: () => {
        p.setInspectorTab("props");
        p.setRightPanelOpen(true);
        p.setStatus(t("status.editProperties", p.locale()));
        scheduleIfActive(focusPropsLabel);
      },
      role: p.role,
      makeChip: () => {
        void p.foldModule();
      },
      enterModule: (component) => {
        const current = p.selectedOne();
        if (current && String(current.id) === component.id) p.enterModule(current);
      },
      moduleDepth: () => p.moduleStack().length,
      exitModule: p.leaveParentModule,
      openSupport: (topic) => {
        p.setSettingsSupportOpen(true);
        p.setSettingsOpen(true);
        p.setStatus(t("status.openSupportFaq", p.locale()));
        scheduleIfActive(() => p.scrollSupportFaq(topic));
      },
      setStatus: p.setStatus,
    }),
  );
  const editorMount = mountStudioEditor({
    canvas: p.canvasEl,
    focusOnMount: false,
    platform,
    runtime,
    camera: createCamera({ x: -20, y: -10, zoom: 0.95 }),
    gridSize: p.showGrid() ? p.grid : 0,
    theme: themeResolved,
    events: studioEventHandlers,
    onPointerMove: p.onCanvasPointerMove,
    onResize,
    onThemeChanged: p.refresh,
    ownerDispose: bootstrap.dispose,
  });
  p.setRenderer(editorMount.renderer);
  p.setDisposeCanvas(editorMount.dispose);
  p.refresh();

  p.onCleanup(() => {
    p.getDisposeCanvas()?.();
    p.setDisposeCanvas(undefined);
    p.cancelDocumentRefresh();
    p.clearPlaceReadyTimer();
    p.setStudioRuntime(undefined);
    p.setDocumentSession(undefined);
    p.setCollaborationController(undefined);
    p.destroyUndo();
    p.simulationController.dispose();
    p.destroyBinding();
  });
}
