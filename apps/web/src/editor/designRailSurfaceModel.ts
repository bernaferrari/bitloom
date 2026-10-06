import type { Netlist } from "@signal-foundry/simulator-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { isaFamilyCopy } from "../lib/isaCopy";
import { ISA_FAMILIES, type IsaFamilyId } from "../lib/isaLab";
import type { ImportReport } from "@signal-foundry/logisim-compat";
import type { ArchitecturePanelProps, ResearchPanelProps } from "./ProductLabsPanels";
import type { ComponentCodePanelProps } from "./ComponentCodePanel";
import type { InspectorPropertiesPanelProps } from "./InspectorPropertiesPanel";
import type { ShareCardProps } from "./ShareCard";
import type { WhyPanelProps } from "./WhyPanel";
import type { StudioCollaborationState } from "./collaboration/studioCollaborationController";
import { buildDesignRailTabs, type DesignRailTab } from "./designRailModel";
import type { StudioDesignRailSurfaceProps } from "./StudioDesignRailSurface";

export type CollaborationIdentity = Readonly<{
  displayName: string;
  getCredential: () => string | Promise<string>;
}>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

class CollaborationIdentityError extends Error {
  readonly code = "collaboration_identity_credential_invalid" as const;
  constructor() {
    super("collaboration_identity_credential_invalid");
    this.name = "CollaborationIdentityError";
  }
}

function readCredential(value: unknown): string | Promise<string> {
  if (typeof value === "string") return value;
  if (value instanceof Promise) {
    return value.then((resolved) => {
      if (typeof resolved !== "string") throw new CollaborationIdentityError();
      return resolved;
    });
  }
  throw new CollaborationIdentityError();
}

/** Parse the injected collaboration identity without trusting window shape. */
export function readCollaborationIdentity(source: unknown): CollaborationIdentity | null {
  if (!isRecord(source)) return null;
  const identity = source.signalFoundryCollaborationIdentity;
  if (!isRecord(identity)) return null;
  const displayName = identity.displayName;
  const getCredential = identity.getCredential;
  if (typeof displayName !== "string" || displayName.length === 0) return null;
  if (typeof getCredential !== "function") return null;
  return {
    displayName,
    getCredential: () => readCredential(getCredential.call(identity)),
  };
}

export type DesignRailArchitecturePorts = Readonly<{
  locale: LocaleId;
  isaFamily: IsaFamilyId;
  activeMissionId: string | null;
  openSupport: () => void;
  setIsaFamily: (family: IsaFamilyId) => void;
  saveIsaFamily: (family: IsaFamilyId) => void;
  setStatus: (message: string) => void;
  placeFsm: ArchitecturePanelProps["onPlaceFsm"];
  exportFsmBluespec: () => void;
  setCoreMetrics: ArchitecturePanelProps["onCoreMetrics"];
  markCoreLabPass: (programId: string) => void;
  grantAchievement: (id: "core_runner") => void;
  queueMissionCheck: () => void;
  placeCpuFactory: ArchitecturePanelProps["onPlaceCpuFactory"];
  exportNetlistBluespec: () => void;
  buildNetlist: () => Netlist | null;
  exportVerilogFromNetlist: (netlist: Netlist) => string | null;
  copyText: (text: string) => void;
}>;

export function createDesignRailArchitectureProps(
  ports: DesignRailArchitecturePorts,
): ArchitecturePanelProps {
  return {
    locale: ports.locale,
    isaFamily: ports.isaFamily,
    onOpenSupport: ports.openSupport,
    onIsaFamilyChange: (familyId) => {
      ports.setIsaFamily(familyId);
      ports.saveIsaFamily(familyId);
      const family = ISA_FAMILIES.find((entry) => entry.id === familyId);
      ports.setStatus(
        t("status.isa", ports.locale).replace(
          "{id}",
          family ? isaFamilyCopy(family.id, ports.locale, family).title : familyId,
        ),
      );
    },
    onPlaceFsm: ports.placeFsm,
    onExportFsmBluespec: ports.exportFsmBluespec,
    onCoreMetrics: ports.setCoreMetrics,
    onCorePass: (programId) => {
      ports.markCoreLabPass(programId);
      ports.grantAchievement("core_runner");
      ports.setStatus(t("status.coreLabPassPid", ports.locale).replace("{pid}", programId));
      if (ports.activeMissionId === "sf.rv32i-sum") ports.queueMissionCheck();
    },
    onPlaceCpuFactory: ports.placeCpuFactory,
    onExportNetlistBluespec: ports.exportNetlistBluespec,
    onExportVerilog: () => {
      const netlist = ports.buildNetlist();
      if (!netlist) {
        ports.setStatus(t("status.noNetlist", ports.locale));
        return;
      }
      const code = ports.exportVerilogFromNetlist(netlist);
      if (code === null) return;
      ports.copyText(code);
      ports.setStatus(t("status.verilogStructural", ports.locale));
    },
  };
}

export type DesignRailSharePorts = Readonly<{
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
  onClose?: () => void;
  onSaveSnapshot?: () => Promise<void> | void;
  onOpenSnapshot?: () => Promise<void> | void;
  onImportCirc: NonNullable<ShareCardProps["onImportCirc"]>;
  onCreateRoom: NonNullable<ShareCardProps["collaboration"]>["onCreateRoom"];
  onJoinRoom: NonNullable<ShareCardProps["collaboration"]>["onJoinRoom"];
  onReconnect: () => Promise<void>;
  onWorkOffline: () => void;
  onLeaveRoom: () => Promise<void>;
  onExportGuestRecovery: () => void;
  onRecoverGuest: (payload: string) => Promise<void>;
  onForgetGuest: () => Promise<void>;
  onCreateInvite: NonNullable<ShareCardProps["collaboration"]>["onCreateInvite"];
  onRevokeInvite: (inviteId: string) => Promise<void>;
}>;

export function createDesignRailShareProps(
  ports: DesignRailSharePorts,
): Omit<ShareCardProps, "visible"> {
  return {
    projectName: ports.projectName,
    circuitName: ports.circuitName,
    partCount: ports.partCount,
    wireCount: ports.wireCount,
    onExportPng: ports.onExportPng,
    onExportSvg: ports.onExportSvg,
    onExportGit: ports.onExportGit,
    ...(ports.onExportCirc ? { onExportCirc: ports.onExportCirc } : {}),
    onExportVhdl: ports.onExportVhdl,
    onExportVerilog: ports.onExportVerilog,
    onCopyRemix: ports.onCopyRemix,
    ...(ports.onClose ? { onClose: ports.onClose } : {}),
    ...(ports.onSaveSnapshot ? { onSaveSnapshot: ports.onSaveSnapshot } : {}),
    ...(ports.onOpenSnapshot ? { onOpenSnapshot: ports.onOpenSnapshot } : {}),
    onImportCirc: ports.onImportCirc,
    importReport: ports.importReport,
    collaboration: {
      state: ports.collaborationState,
      ...(ports.identity ? { externalDisplayName: ports.identity.displayName } : {}),
      onCreateRoom: ports.onCreateRoom,
      onJoinRoom: ports.onJoinRoom,
      onReconnect: ports.onReconnect,
      onWorkOffline: ports.onWorkOffline,
      onLeaveRoom: ports.onLeaveRoom,
      onExportGuestRecovery: ports.onExportGuestRecovery,
      onRecoverGuest: ports.onRecoverGuest,
      onForgetGuest: ports.onForgetGuest,
      onCreateInvite: ports.onCreateInvite,
      onRevokeInvite: ports.onRevokeInvite,
    },
  };
}

export type DesignRailSurfaceInput = Readonly<{
  locale: LocaleId;
  whyEnabled: boolean;
  active: DesignRailTab;
  focusClamped: boolean;
  research: ResearchPanelProps;
  architecture: ArchitecturePanelProps;
  share: Omit<ShareCardProps, "visible">;
  debug: WhyPanelProps;
  code: ComponentCodePanelProps;
  properties: InspectorPropertiesPanelProps;
  onSelect: (tab: DesignRailTab) => void;
  onCollapse: () => void;
}>;

/** Assembles design-rail chrome and panel models. Never touches Yjs. */
export function createDesignRailSurfaceProps(
  input: DesignRailSurfaceInput,
): StudioDesignRailSurfaceProps {
  return {
    tabs: buildDesignRailTabs(input.locale, input.whyEnabled),
    active: input.active,
    focusClamped: input.focusClamped,
    collapseTitle: t("chrome.collapseInspector", input.locale),
    collapseLabel: t("chrome.collapseInsp", input.locale),
    onSelect: input.onSelect,
    onCollapse: input.onCollapse,
    research: input.research,
    architecture: input.architecture,
    share: input.share,
    debug: input.debug,
    code: input.code,
    properties: input.properties,
  };
}
