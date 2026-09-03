import { describe, expect, it, vi } from "vitest";
import {
  createStudioDesignRailOwner,
  type StudioDesignRailOwnerPorts,
} from "./studioDesignRailOwner";
import type { StudioCollaborationState } from "./collaboration/studioCollaborationController";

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
});
