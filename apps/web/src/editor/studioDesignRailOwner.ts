import type { CircuitBinding, YComponent } from "@signal-foundry/collab";
import { bringToFront, sendToBack } from "@signal-foundry/collab";
import type { Netlist } from "@signal-foundry/simulator-js";
import { getDesktopBridge } from "../lib/desktop";
import type { ImplementationLevel } from "../lib/implementationDepth";
import type { IsaFamilyId } from "../lib/isaLab";
import { pushModuleParent } from "../lib/modulePath";
import type { ImportReport } from "@signal-foundry/logisim-compat";
import type { LocaleId } from "../lib/i18n";
import type { UnlockProgress } from "../lib/unlocks";
import type { ResearchProgress } from "../lib/researchTreeMulti";
import type {
  StudioCollaborationController,
  StudioCollaborationState,
} from "./collaboration/studioCollaborationController";
import type { DesignRailTab } from "./designRailModel";
import type {
  CollaborationIdentity,
  DesignRailArchitecturePorts,
  DesignRailSharePorts,
} from "./designRailSurfaceModel";
import type { StudioDesignRailOwner } from "./designRailStudioProps";
import type { InspectorPropertiesPanelProps } from "./InspectorPropertiesPanel";
import type { ArchitecturePanelProps } from "./ProductLabsPanels";
import type { WhyPanelProps } from "./WhyPanel";
import type { ComponentCodePanelProps } from "./ComponentCodePanel";
import type { RepresentationMode } from "../lib/productLenses";
import type { ComponentCodeLang } from "@signal-foundry/hdl";
import { analyzeCombinationalNetlist } from "./combinationalAnalysis";

export type StudioDesignRailOwnerPorts = Readonly<{
  locale: LocaleId;
  whyEnabled: boolean;
  active: DesignRailTab;
  focusClamped: boolean;
  onSelect: (tab: DesignRailTab) => void;
  onCollapse: () => void;
  openSupport: (topic: string) => void;
  setStatus: (message: string) => void;
  setInspectorTab: (tab: DesignRailTab | string) => void;
  setRightPanelOpen: (open: boolean) => void;
  setSelectedIds: (ids: string[]) => void;
  unlocks: UnlockProgress;
  research: ResearchProgress;
  onCrystallize: (unlockId: string) => void;
  onResearch: (nodeId: string) => void;
  isaFamily: IsaFamilyId;
  activeMissionId: string | null;
  setIsaFamily: (family: IsaFamilyId) => void;
  saveIsaFamily: (family: IsaFamilyId) => void;
  placeFsm: ArchitecturePanelProps["onPlaceFsm"];
  exportFsmBluespec: () => void;
  setCoreMetrics: ArchitecturePanelProps["onCoreMetrics"];
  markCoreLabPass: (programId: string) => void;
  grantAchievement: (id: "core_runner" | "cmos_opened") => void;
  queueMissionCheck: () => void;
  placeCpuFactory: ArchitecturePanelProps["onPlaceCpuFactory"];
  exportNetlistBluespec: () => void;
  buildNetlist: () => Netlist | null;
  exportVerilogFromNetlist: (netlist: Netlist) => string | null;
  copyText: (text: string) => void;
  projectName: string;
  circuitName: string;
  partCount: number;
  wireCount: number;
  importReport: ImportReport | null;
  collaborationState: StudioCollaborationState;
  identity: CollaborationIdentity | null;
  onExportPng: () => void;
  onExportSvg: () => void;
  onExportGit: () => void;
  onExportCirc?: (format?: "native" | "standard") => string | void;
  onExportVhdl: () => void;
  onExportVerilog: () => void;
  onCopyRemix: () => Promise<void> | void;
  onSaveSnapshot?: () => Promise<void> | void;
  onOpenSnapshot?: () => Promise<void> | void;
  onImportCirc: DesignRailSharePorts["onImportCirc"];
  collaboration: StudioCollaborationController | null;
  selected: YComponent | null;
  selectedCount: number;
  components: readonly YComponent[];
  simRunning: boolean;
  probes: WhyPanelProps["probes"];
  implementationLevel: ImplementationLevel;
  inputDrives: InspectorPropertiesPanelProps["inputDrives"];
  packedInputDrives: InspectorPropertiesPanelProps["packedInputDrives"];
  hasSelection: boolean;
  simStats: WhyPanelProps["stats"];
  explanation: WhyPanelProps["explanation"];
  signalNames: WhyPanelProps["signalNames"];
  hasMissionFailure: boolean;
  hasLastFailure: boolean;
  getProbes: () => WhyPanelProps["probes"];
  runSimulation: () => void;
  askWhyOnFail: () => void;
  askWhy: () => void;
  inspectNode: (node: string) => void;
  representationMode: RepresentationMode;
  language: ComponentCodeLang;
  code: string;
  onRepresentationModeChange: ComponentCodePanelProps["onRepresentationModeChange"];
  onLanguageChange: ComponentCodePanelProps["onLanguageChange"];
  selectedCode: () => string;
  exportStarlark: () => void;
  runStarlark: (example: "inverter" | "half_adder") => void;
  onAlign: InspectorPropertiesPanelProps["onAlign"];
  onDistribute: InspectorPropertiesPanelProps["onDistribute"];
  onGroup: () => void;
  onUngroup: () => void;
  onRotate: InspectorPropertiesPanelProps["onRotate"];
  onFlip: InspectorPropertiesPanelProps["onFlip"];
  onSnapToGrid: () => void;
  /** Live binding accessor; hydration may replace the initial document. */
  binding: () => CircuitBinding | null;
  selectedIds: () => readonly string[];
  refresh: () => void;
  dispatchDocumentCommand: {
    (
      command: Extract<
        import("./document/commands").EditorCommand,
        { type: "component.update" | "component.move" }
      >,
    ): unknown;
  };
  onElaboratePlace: InspectorPropertiesPanelProps["onElaboratePlace"];
  onMinispecPlace: InspectorPropertiesPanelProps["onMinispecPlace"];
  onCodeToCircuit: InspectorPropertiesPanelProps["onCodeToCircuit"];
  onAluBitPlace: () => void;
  onToggleInput: InspectorPropertiesPanelProps["onToggleInput"];
  setSimRunning: (running: boolean) => void;
  setImplementationLevel: (level: ImplementationLevel) => void;
  projectId: string;
  circuitId: string;
  onSelectCircuit: (id: string) => void;
  setModuleStack: (stack: ReturnType<typeof pushModuleParent>) => void;
  markCmosOpened: () => void;
}>;

function requireCollaboration(
  controller: StudioCollaborationController | null,
): StudioCollaborationController {
  if (!controller) throw new Error("collaboration_controller_unavailable");
  return controller;
}

/** Builds the design-rail owner object from compact editor ports. */
export function createStudioDesignRailOwner(p: StudioDesignRailOwnerPorts): StudioDesignRailOwner {
  const collab = p.collaboration;
  const architecture: DesignRailArchitecturePorts = {
    locale: p.locale,
    isaFamily: p.isaFamily,
    activeMissionId: p.activeMissionId,
    openSupport: () => p.openSupport("pathChoice"),
    setIsaFamily: p.setIsaFamily,
    saveIsaFamily: p.saveIsaFamily,
    setStatus: p.setStatus,
    placeFsm: p.placeFsm,
    exportFsmBluespec: p.exportFsmBluespec,
    setCoreMetrics: p.setCoreMetrics,
    markCoreLabPass: p.markCoreLabPass,
    grantAchievement: (id) => p.grantAchievement(id),
    queueMissionCheck: p.queueMissionCheck,
    placeCpuFactory: p.placeCpuFactory,
    exportNetlistBluespec: p.exportNetlistBluespec,
    buildNetlist: p.buildNetlist,
    exportVerilogFromNetlist: p.exportVerilogFromNetlist,
    copyText: p.copyText,
  };
  return {
    locale: p.locale,
    whyEnabled: p.whyEnabled,
    active: p.active,
    focusClamped: p.focusClamped,
    onSelect: p.onSelect,
    onCollapse: p.onCollapse,
    research: {
      locale: p.locale,
      unlocks: p.unlocks,
      research: p.research,
      onOpenSupport: () => p.openSupport("progress"),
      onCrystallize: p.onCrystallize,
      onResearch: p.onResearch,
    },
    architecture,
    share: {
      projectName: p.projectName,
      circuitName: p.circuitName,
      partCount: p.partCount,
      wireCount: p.wireCount,
      importReport: p.importReport,
      collaborationState: p.collaborationState,
      identity: p.identity,
      onExportPng: p.onExportPng,
      onExportSvg: p.onExportSvg,
      onExportGit: p.onExportGit,
      ...(p.onExportCirc ? { onExportCirc: p.onExportCirc } : {}),
      onExportVhdl: p.onExportVhdl,
      onExportVerilog: p.onExportVerilog,
      onCopyRemix: p.onCopyRemix,
      onClose: p.onCollapse,
      ...(p.onSaveSnapshot ? { onSaveSnapshot: p.onSaveSnapshot } : {}),
      ...(p.onOpenSnapshot ? { onOpenSnapshot: p.onOpenSnapshot } : {}),
      onImportCirc: p.onImportCirc,
      onCreateRoom: (serverUrl, displayName) =>
        requireCollaboration(collab).createRoom(serverUrl, displayName),
      onJoinRoom: (serverUrl, displayName, invite) =>
        requireCollaboration(collab).joinRoom(serverUrl, displayName, invite),
      onReconnect: () => requireCollaboration(collab).reconnect(),
      onWorkOffline: () => collab?.workOffline(),
      onLeaveRoom: () => requireCollaboration(collab).leaveRoom(),
      onExportGuestRecovery: () => {
        const payload = requireCollaboration(collab).exportGuestRecovery();
        const bridge = getDesktopBridge();
        if (!bridge?.saveFile) throw new Error("collaboration_recovery_export_unavailable");
        void bridge.saveFile({
          name: `signal-foundry-guest-recovery-${Date.now()}.json`,
          data: payload,
          mime: "application/json",
        });
      },
      onRecoverGuest: (payload) => requireCollaboration(collab).recoverGuest(payload),
      onForgetGuest: () => requireCollaboration(collab).forgetGuest(),
      onCreateInvite: (inviteRole) => requireCollaboration(collab).createInvite(inviteRole),
      onRevokeInvite: (inviteId) => requireCollaboration(collab).revokeInvite(inviteId),
    },
    debug: {
      locale: p.locale,
      state: {
        hasSelection: p.hasSelection,
        stats: p.simStats,
        probes: p.probes,
        explanation: p.explanation,
        signalNames: p.signalNames,
      },
      hasMissionFailure: p.hasMissionFailure,
      hasLastFailure: p.hasLastFailure,
      getProbes: p.getProbes,
      runSimulation: p.runSimulation,
      askWhyOnFail: p.askWhyOnFail,
      askWhy: p.askWhy,
      openDebug: () => {
        p.setInspectorTab("debug");
        p.setRightPanelOpen(true);
      },
      inspectNode: p.inspectNode,
      openSupport: () => p.openSupport("testStructure"),
      probes: p.getProbes,
      setStatus: p.setStatus,
      selectComponent: (id) => p.setSelectedIds([id]),
    },
    code: {
      locale: p.locale,
      representationMode: p.representationMode,
      selected: p.selected,
      components: p.components,
      language: p.language,
      code: p.code,
      onRepresentationModeChange: p.onRepresentationModeChange,
      onOpenSupport: () => p.openSupport("testStructure"),
      onLanguageChange: p.onLanguageChange,
      selectedCode: p.selectedCode,
      setStatus: p.setStatus,
      selectComponent: (component) => p.setSelectedIds([String(component.id)]),
      openShare: () => {
        p.setInspectorTab("share");
        p.setRightPanelOpen(true);
      },
      exportVerilog: p.onExportVerilog,
      exportStarlark: p.exportStarlark,
      exportVhdl: p.onExportVhdl,
      runStarlark: p.runStarlark,
      copyText: p.copyText,
    },
    properties: {
      locale: p.locale,
      state: {
        selected: p.selected,
        selectedCount: p.selectedCount,
        selectedIds: p.selectedIds(),
        readOnly: !collab?.canMutate(),
        components: p.components,
        wireCount: p.wireCount,
        simRunning: p.simRunning,
        probes: p.probes,
        implementationLevel: p.implementationLevel,
        inputDrives: p.inputDrives,
        packedInputDrives: p.packedInputDrives,
      },
      onOpenSupport: () => p.openSupport("softlock"),
      onAnalyzeCircuit: () => analyzeCombinationalNetlist(p.buildNetlist(), p.components),
      onAlign: p.onAlign,
      onDistribute: p.onDistribute,
      onGroup: p.onGroup,
      onUngroup: p.onUngroup,
      onRotate: p.onRotate,
      onFlip: p.onFlip,
      onSnapToGrid: p.onSnapToGrid,
      onBringToFront: () => {
        const binding = p.binding();
        if (!binding || !collab?.canMutate()) return;
        const ids = p
          .selectedIds()
          .filter((id) => binding.components.has(id) && !binding.components.get(id)?.get("locked"));
        if (!ids.length) return;
        bringToFront(binding, ids);
        p.refresh();
      },
      onSendToBack: () => {
        const binding = p.binding();
        if (!binding || !collab?.canMutate()) return;
        const ids = p
          .selectedIds()
          .filter((id) => binding.components.has(id) && !binding.components.get(id)?.get("locked"));
        if (!ids.length) return;
        sendToBack(binding, ids);
        p.refresh();
      },
      updateComponent: (id, fields) => {
        const component = p.binding()?.components.get(String(id));
        if (
          !component ||
          !collab?.canMutate() ||
          (component.get("locked") && !("locked" in fields))
        )
          return;
        p.dispatchDocumentCommand({ type: "component.update", id, fields });
        p.refresh();
      },
      moveComponent: (id, position) => {
        const component = p.binding()?.components.get(String(id));
        if (!component || !collab?.canMutate() || component.get("locked")) return;
        p.dispatchDocumentCommand({ type: "component.move", id, position });
        p.refresh();
      },
      onElaboratePlace: p.onElaboratePlace,
      onMinispecPlace: p.onMinispecPlace,
      onCodeToCircuit: p.onCodeToCircuit,
      onAluBitPlace: p.onAluBitPlace,
      onToggleInput: p.onToggleInput,
      onRunSimulation: () => {
        if (!p.simRunning) p.setSimRunning(true);
        p.runSimulation();
      },
      setStatus: p.setStatus,
      setImplementationLevel: p.setImplementationLevel,
      selectComponent: (component) => p.setSelectedIds([String(component.id)]),
      openQuest: () => {
        p.setInspectorTab("mission");
        p.setRightPanelOpen(true);
      },
      openCode: () => p.setInspectorTab("code"),
      openSubcircuit: (component) => {
        if (!component.refCircuitId) return;
        p.setModuleStack(pushModuleParent(p.projectId, p.circuitId));
        p.onSelectCircuit(component.refCircuitId);
      },
      markCmosOpened: p.markCmosOpened,
      grantCmosAchievement: () => p.grantAchievement("cmos_opened"),
    },
  };
}
