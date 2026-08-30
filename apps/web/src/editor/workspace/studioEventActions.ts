import { uiText as t, type LocaleId } from "../../lib/i18n";
import type { StudioEventActions, StudioEventStatusKey } from "./studioEvents";

export type StudioEventActionPorts = Readonly<{
  locale: LocaleId;
  resize: () => void;
  setTool: (tool: string) => void;
  runSimulation: () => void;
  openImport: () => void;
  exportVhdl: () => void;
  exportVerilog: () => void;
  setOnline: (online: boolean) => void;
  handleOffline: () => void;
  handleOnline: () => void;
  syncLocalRole: () => void;
  showAchievements: () => void;
  aiEnabled: () => boolean;
  openAgent: () => void;
  openDebug: () => void;
  openShare: () => void;
  openParts: () => void;
  openInspector: () => void;
  frameSelection: () => void;
  toggleGrid: () => void;
  openLayers: () => void;
  selectedComponent: StudioEventActions["selectedComponent"];
  toggleSelectedInput: (componentId: string) => void;
  stepClock: () => void;
  openEditProperties: () => void;
  role: () => "owner" | "editor" | "viewer";
  makeChip: () => void;
  enterModule: StudioEventActions["enterModule"];
  moduleDepth: () => number;
  exitModule: () => void;
  openSupport: (topic: string) => void;
  setStatus: (message: string) => void;
}>;

const STATUS_KEYS: Readonly<
  Record<
    StudioEventStatusKey,
    | "status.aiDisabledHardline"
    | "status.selectPartFirst"
    | "status.editProperties"
    | "banner.viewerStatus"
    | "status.selectModuleFirst"
    | "status.alreadyAtRoot"
    | "status.achievements"
  >
> = {
  aiDisabledHardline: "status.aiDisabledHardline",
  selectPartFirst: "status.selectPartFirst",
  editProperties: "status.editProperties",
  viewerStatus: "banner.viewerStatus",
  selectModuleFirst: "status.selectModuleFirst",
  alreadyAtRoot: "status.alreadyAtRoot",
  achievements: "status.achievements",
};

export function readLocalCollaborationRole(): "owner" | "editor" | "viewer" | null {
  const localRole = localStorage.getItem("cs.role");
  return localRole === "owner" || localRole === "editor" || localRole === "viewer"
    ? localRole
    : null;
}

export function selectedEventComponent(
  component: { id: string | number; typeId: string; refCircuitId?: string } | null,
): { id: string; typeId: string; refCircuitId?: string } | null {
  if (!component) return null;
  return {
    id: String(component.id),
    typeId: component.typeId,
    ...(component.refCircuitId ? { refCircuitId: component.refCircuitId } : {}),
  };
}

export function scrollSupportFaq(topic: string): void {
  document
    .querySelector<HTMLElement>("[data-settings-support]")
    ?.scrollIntoView({ block: "nearest" });
  document
    .querySelector<HTMLElement>(`[data-support-faq="${topic}"]`)
    ?.scrollIntoView({ block: "nearest" });
}

export function createStudioEventActions(p: StudioEventActionPorts): StudioEventActions {
  return {
    resize: p.resize,
    setTool: p.setTool,
    runSimulation: p.runSimulation,
    openImport: p.openImport,
    exportVhdl: p.exportVhdl,
    exportVerilog: p.exportVerilog,
    setOnline: p.setOnline,
    handleOffline: p.handleOffline,
    handleOnline: p.handleOnline,
    syncSettingsRole: p.syncLocalRole,
    showAchievements: p.showAchievements,
    openAgent: () => {
      if (!p.aiEnabled()) {
        p.setStatus(t("status.aiDisabledHardline", p.locale));
        return;
      }
      p.openAgent();
    },
    openDebug: p.openDebug,
    openShare: p.openShare,
    openParts: p.openParts,
    openInspector: p.openInspector,
    frameSelection: p.frameSelection,
    toggleGrid: p.toggleGrid,
    openLayers: p.openLayers,
    selectedComponent: p.selectedComponent,
    toggleSelectedInput: p.toggleSelectedInput,
    stepClock: p.stepClock,
    openEditProperties: p.openEditProperties,
    role: p.role,
    makeChip: p.makeChip,
    enterModule: p.enterModule,
    moduleDepth: p.moduleDepth,
    exitModule: p.exitModule,
    openSupport: p.openSupport,
    status: (key) => p.setStatus(t(STATUS_KEYS[key], p.locale)),
  };
}
