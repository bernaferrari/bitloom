import { describe, expect, it } from "vitest";
import { uiText as t } from "../lib/i18n";
import { isaFamilyCopy } from "../lib/isaCopy";
import { ISA_FAMILIES } from "../lib/isaLab";
import {
  createDesignRailArchitectureProps,
  createDesignRailShareProps,
  createDesignRailSurfaceProps,
  readCollaborationIdentity,
} from "./designRailSurfaceModel";
import { createComponentCodePanelProps, createWhyPanelProps } from "./studioPanelModels";
import { createInspectorPropertiesProps } from "./inspectorPropertiesModel";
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

describe("design rail architecture callbacks", () => {
  it("persists the ISA family and reports the localized title when the family changes", () => {
    const saved: string[] = [];
    const statuses: string[] = [];
    const riscv = ISA_FAMILIES.find((family) => family.id === "riscv");
    const props = createDesignRailArchitectureProps({
      locale: "en",
      isaFamily: "arm",
      activeMissionId: null,
      openSupport: () => undefined,
      setIsaFamily: () => undefined,
      saveIsaFamily: (id) => saved.push(id),
      setStatus: (message) => statuses.push(message),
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
    });

    props.onIsaFamilyChange("riscv");

    expect(saved).toEqual(["riscv"]);
    expect(statuses).toEqual([
      t("status.isa", "en").replace(
        "{id}",
        riscv ? isaFamilyCopy(riscv.id, "en", riscv).title : "riscv",
      ),
    ]);
  });

  it("grants core_runner and queues a mission check only for the RV32I lab", () => {
    const granted: string[] = [];
    const queued: number[] = [];
    const props = createDesignRailArchitectureProps({
      locale: "en",
      isaFamily: "riscv",
      activeMissionId: "sf.rv32i-sum",
      openSupport: () => undefined,
      setIsaFamily: () => undefined,
      saveIsaFamily: () => undefined,
      setStatus: () => undefined,
      placeFsm: () => undefined,
      exportFsmBluespec: () => undefined,
      setCoreMetrics: () => undefined,
      markCoreLabPass: () => undefined,
      grantAchievement: (id) => granted.push(id),
      queueMissionCheck: () => queued.push(1),
      placeCpuFactory: () => undefined,
      exportNetlistBluespec: () => undefined,
      buildNetlist: () => null,
      exportVerilogFromNetlist: () => null,
      copyText: () => undefined,
    });

    props.onCorePass("add");
    expect(granted).toEqual(["core_runner"]);
    expect(queued).toEqual([1]);
  });

  it("fails closed when Verilog export has no netlist", () => {
    const statuses: string[] = [];
    const copied: string[] = [];
    const props = createDesignRailArchitectureProps({
      locale: "en",
      isaFamily: "riscv",
      activeMissionId: null,
      openSupport: () => undefined,
      setIsaFamily: () => undefined,
      saveIsaFamily: () => undefined,
      setStatus: (message) => statuses.push(message),
      placeFsm: () => undefined,
      exportFsmBluespec: () => undefined,
      setCoreMetrics: () => undefined,
      markCoreLabPass: () => undefined,
      grantAchievement: () => undefined,
      queueMissionCheck: () => undefined,
      placeCpuFactory: () => undefined,
      exportNetlistBluespec: () => undefined,
      buildNetlist: () => null,
      exportVerilogFromNetlist: () => "module top; endmodule",
      copyText: (text) => copied.push(text),
    });

    props.onExportVerilog();
    expect(statuses).toEqual([t("status.noNetlist", "en")]);
    expect(copied).toEqual([]);
  });

  it("copies structural Verilog when a netlist exists", () => {
    const statuses: string[] = [];
    const copied: string[] = [];
    const props = createDesignRailArchitectureProps({
      locale: "en",
      isaFamily: "riscv",
      activeMissionId: null,
      openSupport: () => undefined,
      setIsaFamily: () => undefined,
      saveIsaFamily: () => undefined,
      setStatus: (message) => statuses.push(message),
      placeFsm: () => undefined,
      exportFsmBluespec: () => undefined,
      setCoreMetrics: () => undefined,
      markCoreLabPass: () => undefined,
      grantAchievement: () => undefined,
      queueMissionCheck: () => undefined,
      placeCpuFactory: () => undefined,
      exportNetlistBluespec: () => undefined,
      buildNetlist: () => ({ gates: [], nodes: [] }),
      exportVerilogFromNetlist: () => "module top; endmodule",
      copyText: (text) => copied.push(text),
    });

    props.onExportVerilog();
    expect(copied).toEqual(["module top; endmodule"]);
    expect(statuses).toEqual([t("status.verilogStructural", "en")]);
  });
});

describe("design rail share identity", () => {
  it("parses a collaboration identity and attaches the display name", () => {
    const identity = readCollaborationIdentity({
      signalFoundryCollaborationIdentity: {
        displayName: "Ada",
        getCredential: () => "cred",
      },
    });
    expect(identity?.displayName).toBe("Ada");
    expect(identity?.getCredential()).toBe("cred");

    const share = createDesignRailShareProps({
      projectName: "Demo",
      circuitName: "top",
      partCount: 3,
      wireCount: 2,
      importReport: null,
      collaborationState: localCollab,
      identity,
      onExportPng: () => undefined,
      onExportSvg: () => undefined,
      onExportGit: () => undefined,
      onExportVhdl: () => undefined,
      onExportVerilog: () => undefined,
      onCopyRemix: () => undefined,
      onImportCirc: async () => null,
      onCreateRoom: async () => undefined,
      onJoinRoom: async () => undefined,
      onReconnect: async () => undefined,
      onWorkOffline: () => undefined,
      onLeaveRoom: async () => undefined,
      onExportGuestRecovery: () => undefined,
      onRecoverGuest: async () => undefined,
      onForgetGuest: async () => undefined,
      onCreateInvite: async () => ({ token: "t", inviteId: "i" }),
      onRevokeInvite: async () => undefined,
    });

    expect(share.collaboration?.externalDisplayName).toBe("Ada");
  });

  it("omits the external display name when identity is absent", () => {
    expect(readCollaborationIdentity({})).toBeNull();
    const share = createDesignRailShareProps({
      projectName: "Demo",
      circuitName: "top",
      partCount: 0,
      wireCount: 0,
      importReport: null,
      collaborationState: localCollab,
      identity: null,
      onExportPng: () => undefined,
      onExportSvg: () => undefined,
      onExportGit: () => undefined,
      onExportVhdl: () => undefined,
      onExportVerilog: () => undefined,
      onCopyRemix: () => undefined,
      onImportCirc: async () => null,
      onCreateRoom: async () => undefined,
      onJoinRoom: async () => undefined,
      onReconnect: async () => undefined,
      onWorkOffline: () => undefined,
      onLeaveRoom: async () => undefined,
      onExportGuestRecovery: () => undefined,
      onRecoverGuest: async () => undefined,
      onForgetGuest: async () => undefined,
      onCreateInvite: async () => ({ token: "t", inviteId: "i" }),
      onRevokeInvite: async () => undefined,
    });
    expect(share.collaboration?.externalDisplayName).toBeUndefined();
  });
});

describe("design rail surface composition", () => {
  it("clamps chrome and wires panel factories without reaching into document state", () => {
    const props = createDesignRailSurfaceProps({
      locale: "en",
      whyEnabled: true,
      active: "arch",
      focusClamped: false,
      research: {
        locale: "en",
        unlocks: { crystallized: [] },
        research: { unlocked: [], researched: [] },
        onOpenSupport: () => undefined,
        onCrystallize: () => undefined,
        onResearch: () => undefined,
      },
      architecture: createDesignRailArchitectureProps({
        locale: "en",
        isaFamily: "riscv",
        activeMissionId: null,
        openSupport: () => undefined,
        setIsaFamily: () => undefined,
        saveIsaFamily: () => undefined,
        setStatus: () => undefined,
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
      }),
      share: createDesignRailShareProps({
        projectName: "Demo",
        circuitName: "top",
        partCount: 1,
        wireCount: 0,
        importReport: null,
        collaborationState: localCollab,
        identity: null,
        onExportPng: () => undefined,
        onExportSvg: () => undefined,
        onExportGit: () => undefined,
        onExportVhdl: () => undefined,
        onExportVerilog: () => undefined,
        onCopyRemix: () => undefined,
        onImportCirc: async () => null,
        onCreateRoom: async () => undefined,
        onJoinRoom: async () => undefined,
        onReconnect: async () => undefined,
        onWorkOffline: () => undefined,
        onLeaveRoom: async () => undefined,
        onExportGuestRecovery: () => undefined,
        onRecoverGuest: async () => undefined,
        onForgetGuest: async () => undefined,
        onCreateInvite: async () => ({ token: "t", inviteId: "i" }),
        onRevokeInvite: async () => undefined,
      }),
      debug: createWhyPanelProps({
        locale: "en",
        state: { hasSelection: false, stats: null, probes: [], explanation: null, signalNames: {} },
        hasMissionFailure: false,
        hasLastFailure: false,
        getProbes: () => [],
        runSimulation: () => undefined,
        askWhyOnFail: () => undefined,
        askWhy: () => undefined,
        openDebug: () => undefined,
        inspectNode: () => undefined,
        openSupport: () => undefined,
        onInspectValue: () => undefined,
        onSelectDriver: () => undefined,
      }),
      code: createComponentCodePanelProps({
        locale: "en",
        representationMode: "structured_native",
        selected: null,
        components: [],
        language: "verilog",
        code: "",
        onRepresentationModeChange: () => undefined,
        onOpenSupport: () => undefined,
        onSelectComponent: () => undefined,
        onOpenShare: () => undefined,
        onCopy: () => undefined,
        onLanguageChange: () => undefined,
        onExport: () => undefined,
        onRunStarlarkExample: () => undefined,
      }),
      properties: createInspectorPropertiesProps({
        locale: "en",
        state: {
          selected: null,
          selectedCount: 0,
          components: [],
          wireCount: 0,
          simRunning: false,
          probes: [],
          implementationLevel: "gate",
          inputDrives: {},
          packedInputDrives: {},
        },
        onOpenSupport: () => undefined,
        onSelectComponent: () => undefined,
        onOpenQuest: () => undefined,
        onAlign: () => undefined,
        onDistribute: () => undefined,
        onGroup: () => undefined,
        onUngroup: () => undefined,
        onRotate: () => undefined,
        onFlip: () => undefined,
        onSnapToGrid: () => undefined,
        onBringToFront: () => undefined,
        onSendToBack: () => undefined,
        updateComponent: () => undefined,
        moveComponent: () => undefined,
        onImplementationLevelChange: () => undefined,
        onElaboratePlace: () => undefined,
        onMinispecPlace: () => undefined,
        onCodeToCircuit: () => undefined,
        onAluBitPlace: () => undefined,
        onToggleInput: () => undefined,
        onRunSimulation: () => undefined,
        onOpenSubcircuit: () => undefined,
        onOpenCode: () => undefined,
        setStatus: () => undefined,
      }),
      onSelect: () => undefined,
      onCollapse: () => undefined,
    });

    expect(props.active).toBe("arch");
    expect(props.tabs.map((tab) => tab.id)).toContain("debug");
    expect(props.architecture.isaFamily).toBe("riscv");
    expect(props.share.projectName).toBe("Demo");
  });
});
