import { createCamera, screenToWorld } from "@signal-foundry/renderer";
import type { ComponentId } from "@signal-foundry/core";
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
import { focusPropsLabel } from "./studioBoardActions";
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
import { resetStarterSeedGuard } from "./starterSeeds";

export type StudioOnMountEnv = {
  canvasEl: HTMLCanvasElement;
  locale: () => LocaleId;
  circuitId: string;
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
  setBinding: (binding: unknown) => void;
  getBinding: () => unknown;
  setStudioRuntime: (runtime: unknown) => void;
  getStudioRuntime: () =>
    | {
        binding: unknown;
        documentSession: unknown;
        awareness: unknown;
        collaborationController: unknown;
      }
    | undefined;
  setDocumentSession: (session: unknown) => void;
  getDocumentSession: () => { retryPersistence: () => Promise<boolean> } | undefined;
  setAwareness: (awareness: unknown) => void;
  setCollaborationController: (c: unknown) => void;
  getCollaborationController: () =>
    | {
        installLocal: () => void;
        reconnect: () => Promise<void>;
        handleOffline: () => void;
        handleOnline: () => void;
      }
    | undefined;
  setRenderer: (renderer: unknown) => void;
  getRenderer: () =>
    | {
        clientToScreen: (x: number, y: number) => { x: number; y: number };
        getCamera: () => unknown;
      }
    | undefined;
  setDisposeCanvas: (fn: (() => void) | undefined) => void;
  getDisposeCanvas: () => (() => void) | undefined;
  resetUndoForActiveBinding: () => void;
  setDocumentRevisionValue: (n: number) => void;
  getDocumentRevisionValue: () => number;
  setDocumentRevision: (n: number) => void;
  setLastRefreshedDocumentRevision: (n: number) => void;
  setComponentCount: (n: number) => void;
  scheduleDocumentRefresh: () => void;
  setPersistedRevision: (n: number) => void;
  setHydrationState: (s: unknown) => void;
  hydrationState: () => unknown;
  activeMission: () => unknown;
  setOnboard: (v: unknown) => void;
  setPersistenceError: (s: string | null) => void;
  setSelectedIds: (ids: string[] | ((ids: string[]) => string[])) => void;
  setSelectedWireIds: (ids: string[] | ((ids: string[]) => string[])) => void;
  setMeUser: (user: unknown) => void;
  setCollaborationState: (s: unknown | ((prev: { mode: string }) => unknown)) => void;
  setRole: (role: unknown) => void;
  updatePeerPresence: () => void;
  setProjectLive: (project: unknown) => void;
  role: () => string;
  components: () => unknown;
  componentSize: (c: unknown) => unknown;
  activeLayerId: () => string;
  dispatchPlace: (typeId: string, position: unknown, layerId?: string) => string | undefined;
  dispatchAddWire: (points: unknown, options: unknown) => void;
  pinWorld: (c: unknown) => unknown;
  orthogonalize: (a: unknown, b: unknown) => unknown;
  setSeededEmpty: (v: boolean) => void;
  setStatus: (s: string) => void;
  setRecentTypeIds: (fn: (prev: string[]) => string[]) => void;
  setPlaceType: (id: string) => void;
  setLastPlaceType: (id: string) => void;
  setTool: (tool: string) => void;
  connectionVerdictCopy: (v: unknown) => string;
  trackPlace: (typeId: string) => void;
  refresh: () => void;
  onCleanup: (fn: () => void) => void;
  projectLive: () => { metadata: unknown };
  researchProg: () => unknown;
  setResearchProg: (v: unknown) => void;
  unlockProg: () => unknown;
  setUnlockProg: (v: unknown) => void;
  setCompletedMissions: (v: unknown) => void;
  bumpCampaign: () => void;
  setActiveMission: (m: unknown) => void;
  setInspectorTab: (tab: string) => void;
  setRightPanelOpen: (open: boolean) => void;
  syncMissionUi: (m: unknown) => void;
  applyStarterSeed: (kind: string) => void;
  choosePlaceType: (typeId: string) => void;
  tool: () => string;
  ensureContractFrame: (m: unknown) => void;
  requiresPrediction: () => boolean;
  fitCircuitToView: () => void;
  setVersions: (v: unknown) => void;
  setBlueprints: (v: unknown) => void;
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
  selectedOne: () => { id: unknown } | null;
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
  const injected = readInjectedCollaborationIdentity(
    window as unknown as Readonly<{
      signalFoundryCollaborationIdentity?: InjectedCollaborationIdentity;
    }>,
  );
  const bootstrap = bootstrapStudioRuntime({
    platform: {
      onWasmReady: (backend) => {
        if (backend.available) {
          p.simulationController.reset();
          queueMicrotask(() => p.runSim());
        } else {
          p.setSimulationDiagnostic(wasmUnavailableDiagnostic(backend.reason));
        }
      },
      onDesktopInfo: (info) => p.setDesktopInfo(info),
      onOpenCircuit: () => void p.desktopOpenCircuit(),
      onSaveCircuit: () => void p.desktopSaveCircuit(),
    },
    runtime: {
      circuitId: p.circuitId as never,
      circuitName: p.circuitName,
      roomId: p.roomId,
      storageKey: p.storageKey,
      credentialKey: p.credentialKey,
      getFallbackSnapshot: () => {
        const fallbackCircuit = loadProject(p.projectId)?.circuitDocuments[p.circuitId];
        return fallbackCircuit ? fromProjectCircuit(fallbackCircuit) : undefined;
      },
      persistProject: (activeBinding) => {
        const storedProject = loadProject(p.projectId);
        if (!storedProject) return;
        const nextProject = {
          ...storedProject,
          updatedAt: new Date().toISOString(),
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
      onHydrationState: p.setHydrationState as never,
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
      onCollaborationState: p.setCollaborationState as never,
      onRole: p.setRole as never,
      onAwarenessChange: p.updatePeerPresence,
      ...(injected ? { getExternalIdentityCredential: () => injected.getCredential() } : {}),
    },
  });
  const platform = bootstrap.platform;
  const runtime = bootstrap.runtime;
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
      return screenToWorld(renderer.getCamera() as never, screen);
    },
    palette: listPaletteAll,
    components: p.components as never,
    componentSize: p.componentSize as never,
    activeLayerId: p.activeLayerId,
    placeComponent: (typeId, position, layerId) => p.dispatchPlace(typeId, position, layerId),
    addWire: (points, options) => p.dispatchAddWire(points, options),
    pinWorld: p.pinWorld as never,
    route: p.orthogonalize as never,
    onPlaced: () => p.setSeededEmpty(true),
    onInsertDenied: () => p.setStatus(t("banner.viewerStatus", p.locale())),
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
      queueMicrotask(() => p.canvasEl.focus({ preventScroll: true }));
    },
    onConnectionRejected: (verdict) => p.setStatus(p.connectionVerdictCopy(verdict)),
    onConnected: p.scheduleDocumentRefresh,
  });
  const disposeSemanticEvents = bindStudioEvents(
    window,
    createSemanticEventHandlers(semanticActions),
  );
  p.onCleanup(() => disposeSemanticEvents());

  void hydrateAndRestoreStudio({
    document: {
      documentSession: p.getDocumentSession() as never,
      installLocalCollaboration: () => p.getCollaborationController()?.installLocal(),
      reconnectCollaboration: () =>
        p.getCollaborationController()?.reconnect() ?? Promise.resolve(),
      hasStoredCollaborationSession: () => !!localStorage.getItem(p.storageKey),
      currentRevision: () => p.getDocumentRevisionValue(),
      hydrationState: p.hydrationState as never,
      onPersistedRevision: p.setPersistedRevision,
      onReconnectFailure: () =>
        p.setCollaborationState((state: { mode: string }) => ({
          ...state,
          mode: "error",
          reason: "reconnect-failed",
        })),
      retryPersistence: () => p.getDocumentSession()?.retryPersistence() ?? Promise.resolve(false),
    },
    mission: {
      projectId: p.projectId,
      projectMetadata: p.projectLive().metadata as never,
      sessionStorage: typeof sessionStorage === "undefined" ? undefined : sessionStorage,
      loadProgress: loadMissionProgress,
      loadCampaign,
      saveProgress: saveMissionProgress,
      patchSession,
      research: p.researchProg as never,
      setResearch: p.setResearchProg as never,
      syncResearch: syncMissionsToResearch as never,
      unlocks: p.unlockProg as never,
      setUnlocks: p.setUnlockProg as never,
      syncUnlocks: syncMissionsToUnlocks as never,
      setCompleted: p.setCompletedMissions as never,
      bumpCampaign: p.bumpCampaign,
      setActiveMission: p.setActiveMission as never,
      setActiveMissionId,
      openMissionPanel: () => {
        p.setInspectorTab("mission");
        p.setRightPanelOpen(true);
      },
      openArchitecturePanel: () => {
        p.setInspectorTab("arch");
        p.setRightPanelOpen(true);
      },
      syncMissionUi: p.syncMissionUi as never,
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
      listComponents: () => listComponents(p.getBinding() as never),
      activeMission: p.activeMission as never,
      setInspectorTab: p.setInspectorTab as never,
      setOnboard: p.setOnboard as never,
      resetStarterSeedGuard,
      applyStarterSeed: p.applyStarterSeed,
      resolveMissionSeed: (mission) => resolveMissionSeed(mission, seedForMissionId),
      recommendedPlaceType: (mission, components) => recommendedPlaceType(mission, [...components]),
      choosePlaceType: p.choosePlaceType,
      tool: p.tool,
      setTool: p.setTool,
      ensureContractFrame: p.ensureContractFrame as never,
      requiresPrediction: p.requiresPrediction,
      setSeededEmpty: p.setSeededEmpty,
      refresh: p.refresh,
      fitCircuitToView: p.fitCircuitToView,
      runSimulation: p.runSim,
      readVersions: () => localStorage.getItem(`cs.versions.${p.circuitId}`),
      setVersions: p.setVersions as never,
      queueMicrotask,
      schedule: (task, delayMs) => setTimeout(task, delayMs),
    },
    listBlueprints,
    setBlueprints: p.setBlueprints as never,
  });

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
      selectedComponent: () => selectedEventComponent(p.selectedOne() as never),
      toggleSelectedInput: p.toggleInputDrive,
      stepClock: p.stepClockEdge,
      openEditProperties: () => {
        p.setInspectorTab("props");
        p.setRightPanelOpen(true);
        p.setStatus(t("status.editProperties", p.locale()));
        queueMicrotask(focusPropsLabel);
      },
      role: p.role as never,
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
        queueMicrotask(() => p.scrollSupportFaq(topic));
      },
      setStatus: p.setStatus,
    }),
  );
  const editorMount = mountStudioEditor({
    canvas: p.canvasEl,
    focusOnMount: false,
    platform,
    runtime: runtime as never,
    camera: createCamera({ x: -20, y: -10, zoom: 0.95 }),
    gridSize: p.showGrid() ? p.grid : 0,
    theme: themeResolved,
    events: studioEventHandlers,
    onResize,
    onThemeChanged: p.refresh,
    ownerDispose: bootstrap.dispose,
  });
  p.setRenderer(editorMount.renderer);
  p.setDisposeCanvas(editorMount.dispose);
  p.refresh();
  queueMicrotask(() => p.fitCircuitToView());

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
