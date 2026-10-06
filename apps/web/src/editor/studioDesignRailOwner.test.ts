import { describe, expect, it, vi } from "vitest";
import {
  createCircuitDoc,
  createUndoStack,
  listComponents,
  LocalAwareness,
  placeComponent,
  snapshotCircuit,
} from "@signal-foundry/collab";
import { createCircuitId } from "@signal-foundry/core";
import {
  createStudioDesignRailOwner,
  type StudioDesignRailOwnerPorts,
} from "./studioDesignRailOwner";
import type {
  StudioCollaborationController,
  StudioCollaborationState,
} from "./collaboration/studioCollaborationController";
import { buildStudioDesignRailSurface } from "./designRailStudioProps";
import { createStudioCollaborationController } from "./collaboration/studioCollaborationController";

const localCollab: StudioCollaborationState = {
  mode: "local",
  roomId: null,
  role: null,
  peerCount: 0,
  peers: [],
  identityKind: null,
  displayName: null,
  reason: null,
};

function collaboration(canMutate: () => boolean): StudioCollaborationController {
  return {
    installLocal: () => undefined,
    createRoom: async () => undefined,
    joinRoom: async () => undefined,
    reconnect: async () => undefined,
    workOffline: () => undefined,
    leaveRoom: async () => undefined,
    exportGuestRecovery: () => "{}",
    recoverGuest: async () => undefined,
    forgetGuest: async () => undefined,
    createInvite: async () => ({ token: "t", inviteId: "i" }),
    revokeInvite: async () => undefined,
    handleOffline: () => undefined,
    handleOnline: () => undefined,
    canMutate,
    destroy: () => undefined,
  };
}

function stubPorts(
  overrides: Partial<StudioDesignRailOwnerPorts> = {},
): StudioDesignRailOwnerPorts {
  return {
    locale: "en",
    whyEnabled: true,
    active: "props",
    focusClamped: false,
    onSelect: () => undefined,
    onCollapse: () => undefined,
    openSupport: () => undefined,
    setStatus: () => undefined,
    setInspectorTab: () => undefined,
    setRightPanelOpen: () => undefined,
    setSelectedIds: () => undefined,
    unlocks: { crystallized: [] },
    research: { unlocked: [], researched: [] },
    onCrystallize: () => undefined,
    onResearch: () => undefined,
    isaFamily: "riscv",
    activeMissionId: null,
    setIsaFamily: () => undefined,
    saveIsaFamily: () => undefined,
    placeFsm: () => undefined,
    exportFsmBluespec: () => undefined,
    setCoreMetrics: () => undefined,
    markCoreLabPass: () => undefined,
    grantAchievement: () => undefined,
    queueMissionCheck: () => undefined,
    placeCpuFactory: () => undefined,
    exportNetlistBluespec: () => undefined,
    buildNetlist: () => null,
    exportVerilogFromNetlist: () => null,
    copyText: () => undefined,
    projectName: "demo",
    circuitName: "top",
    partCount: 2,
    wireCount: 1,
    importReport: null,
    collaborationState: localCollab,
    identity: null,
    onExportPng: () => undefined,
    onExportSvg: () => undefined,
    onExportGit: () => undefined,
    onExportVhdl: () => undefined,
    onExportVerilog: () => undefined,
    onCopyRemix: () => undefined,
    onImportCirc: async () => undefined,
    collaboration: null,
    selected: null,
    selectedCount: 0,
    components: [],
    simRunning: false,
    probes: [],
    implementationLevel: "gate",
    inputDrives: {},
    packedInputDrives: {},
    hasSelection: false,
    simStats: null,
    explanation: null,
    signalNames: {},
    hasMissionFailure: false,
    hasLastFailure: false,
    getProbes: () => [],
    runSimulation: () => undefined,
    askWhyOnFail: () => undefined,
    askWhy: () => undefined,
    inspectNode: () => undefined,
    representationMode: "schematic",
    language: "verilog",
    code: "",
    onRepresentationModeChange: () => undefined,
    onLanguageChange: () => undefined,
    selectedCode: () => "",
    exportStarlark: () => undefined,
    runStarlark: () => undefined,
    onAlign: () => undefined,
    onDistribute: () => undefined,
    onGroup: () => undefined,
    onUngroup: () => undefined,
    onRotate: () => undefined,
    onFlip: () => undefined,
    onSnapToGrid: () => undefined,
    binding: () => null,
    selectedIds: () => [],
    refresh: () => undefined,
    dispatchDocumentCommand: () => undefined,
    onElaboratePlace: () => undefined,
    onMinispecPlace: () => undefined,
    onCodeToCircuit: () => undefined,
    onAluBitPlace: () => undefined,
    onToggleInput: () => undefined,
    setSimRunning: () => undefined,
    setImplementationLevel: () => undefined,
    projectId: "p1",
    circuitId: "c1",
    onSelectCircuit: () => undefined,
    setModuleStack: () => undefined,
    markCmosOpened: () => undefined,
    ...overrides,
  };
}

describe("createStudioDesignRailOwner", () => {
  it("passes Share dismissal through to panel collapse without clearing the selection", () => {
    const collapse = vi.fn();
    const selected = vi.fn();
    const owner = createStudioDesignRailOwner(
      stubPorts({ onCollapse: collapse, setSelectedIds: selected }),
    );
    const surface = buildStudioDesignRailSurface(owner);
    surface.share.onClose?.();
    expect(collapse).toHaveBeenCalledOnce();
    expect(selected).not.toHaveBeenCalled();
  });

  it("opens debug by selecting the debug tab", () => {
    const tabs: string[] = [];
    const owner = createStudioDesignRailOwner(
      stubPorts({
        setInspectorTab: (tab) => tabs.push(String(tab)),
        setRightPanelOpen: (open) => tabs.push(open ? "open" : "closed"),
      }),
    );
    owner.debug.openDebug();
    expect(tabs).toEqual(["debug", "open"]);
  });

  it("starts simulation from the properties rail when idle", () => {
    const events: string[] = [];
    const owner = createStudioDesignRailOwner(
      stubPorts({
        simRunning: false,
        setSimRunning: () => events.push("start"),
        runSimulation: () => events.push("run"),
      }),
    );
    owner.properties.onRunSimulation();
    expect(events).toEqual(["start", "run"]);
  });

  it("fails closed when guest recovery has no desktop saveFile", () => {
    const owner = createStudioDesignRailOwner(
      stubPorts({
        collaboration: {
          installLocal: () => undefined,
          createRoom: async () => undefined,
          joinRoom: async () => undefined,
          reconnect: async () => undefined,
          workOffline: () => undefined,
          leaveRoom: async () => undefined,
          exportGuestRecovery: () => "{}",
          recoverGuest: async () => undefined,
          forgetGuest: async () => undefined,
          createInvite: async () => ({ token: "t", inviteId: "i" }),
          revokeInvite: async () => undefined,
          handleOffline: () => undefined,
          handleOnline: () => undefined,
          canMutate: () => true,
          destroy: () => undefined,
        },
      }),
    );
    expect(() => owner.share.onExportGuestRecovery()).toThrow(
      "collaboration_recovery_export_unavailable",
    );
  });

  it("does not mutate the document when no binding is mounted", () => {
    const refresh = vi.fn();
    const dispatch = vi.fn();
    const owner = createStudioDesignRailOwner(
      stubPorts({ binding: () => null, refresh, dispatchDocumentCommand: dispatch }),
    );
    owner.properties.onBringToFront();
    owner.properties.updateComponent("c1" as never, { label: "x" });
    expect(refresh).not.toHaveBeenCalled();
    expect(dispatch).not.toHaveBeenCalled();
  });

  it("propagates selection and readonly policy and rechecks permissions at every edit", () => {
    const binding = createCircuitDoc(createCircuitId());
    placeComponent(binding, "C-NOT", { x: 24, y: 48 });
    const selected = listComponents(binding)[0]!;
    let writable = true;
    const controller = createStudioCollaborationController({
      localRoomId: "inspector-permissions",
      storageKey: "inspector-room",
      credentialKey: "inspector-credential",
      awareness: new LocalAwareness(),
      getDocument: () => binding.doc,
      replaceDocument: vi.fn(),
      onState: vi.fn(),
      onRole: vi.fn(),
      onAwarenessChange: vi.fn(),
      getLocalRole: () => (writable ? "editor" : "viewer"),
    });
    const dispatch = vi.fn();
    const refresh = vi.fn();
    const ports = stubPorts({
      binding: () => binding,
      collaboration: controller,
      selected,
      selectedCount: 1,
      components: [selected],
      selectedIds: () => [selected.id],
      refresh,
      dispatchDocumentCommand: dispatch,
    });
    const owner = createStudioDesignRailOwner(ports);
    expect(owner.properties.state.selectedIds).toEqual([selected.id]);
    expect(owner.properties.state.readOnly).toBe(false);
    const before = snapshotCircuit(binding);
    writable = false;
    owner.properties.onBringToFront();
    owner.properties.onSendToBack();
    owner.properties.updateComponent(selected.id, { label: "Unauthorized" });
    owner.properties.moveComponent(selected.id, { x: 99, y: 99 });
    expect(dispatch).not.toHaveBeenCalled();
    expect(refresh).not.toHaveBeenCalled();
    expect(snapshotCircuit(binding)).toEqual(before);
    expect(createStudioDesignRailOwner(ports).properties.state.readOnly).toBe(true);
    controller.destroy();
    binding.doc.destroy();
  });

  it("preserves locked parts when ordering a mixed selection and retains real undo", () => {
    const binding = createCircuitDoc(createCircuitId());
    placeComponent(binding, "C-NOT", { x: 0, y: 0 }, { locked: true, zIndex: 10 });
    placeComponent(binding, "C-NOT", { x: 40, y: 0 }, { zIndex: 1 });
    const components = listComponents(binding);
    const locked = components.find((part) => part.locked)!;
    const editable = components.find((part) => !part.locked)!;
    const history = createUndoStack(binding);
    const dispatch = vi.fn();
    const owner = createStudioDesignRailOwner(
      stubPorts({
        binding: () => binding,
        collaboration: collaboration(() => true),
        components,
        selectedIds: () => components.map((part) => part.id),
        dispatchDocumentCommand: dispatch,
      }),
    );
    owner.properties.updateComponent(locked.id, { label: "Changed" });
    owner.properties.moveComponent(locked.id, { x: 99, y: 99 });
    expect(dispatch).not.toHaveBeenCalled();
    const before = snapshotCircuit(binding);
    owner.properties.onBringToFront();
    expect(listComponents(binding).find((part) => part.id === locked.id)).toEqual(locked);
    expect(listComponents(binding).find((part) => part.id === editable.id)?.zIndex).toBeGreaterThan(
      locked.zIndex!,
    );
    history.undo();
    expect(snapshotCircuit(binding)).toEqual(before);
    owner.properties.updateComponent(locked.id, { locked: false });
    expect(dispatch).toHaveBeenCalledExactlyOnceWith({
      type: "component.update",
      id: locked.id,
      fields: { locked: false },
    });
    history.destroy();
    binding.doc.destroy();
  });
});
