import type { LocaleId } from "../lib/i18n";
import {
  applyRunStarlarkSource,
  applyExportStarlark,
  applyExportBlif,
  applyExportSvg,
} from "./studioExportPlaceHost";
import { applyStarterSeed } from "./starterSeedRuntime";
import { evaluateStarlarkSource, netlistToBlif } from "@signal-foundry/hdl";
import type { CircuitBinding, YComponent, YWire } from "@signal-foundry/collab";
import type { Netlist } from "@signal-foundry/simulator-js";
import type { Scene } from "@signal-foundry/renderer";
import type { BatchEditorCommand } from "./document/commands";
import type { Logic } from "@signal-foundry/simulator-js";
import type { AnalyticsEvent } from "../lib/analytics";
import type { DesignRailTab } from "./designRailModel";

function isNetlist(value: unknown): value is Netlist {
  return (
    typeof value === "object" && value !== null && "gates" in value && Array.isArray(value.gates)
  );
}

export type StudioExportWrapperPorts = Readonly<{
  locale: () => LocaleId;
  projectName: string;
  circuitName: string;
  binding: () => CircuitBinding | undefined;
  role: () => "owner" | "editor" | "viewer";
  canMutate: () => boolean;
  setStatus: (status: string) => void;
  track: (event: AnalyticsEvent) => void;
  listComponents: () => readonly YComponent[];
  listWires: () => readonly YWire[];
  dispatchGenerated: (command: BatchEditorCommand) => void;
  refresh: () => void;
  fitCircuitToView: () => void;
  runSim: () => void;
  buildNetlist: () => Netlist | null;
  rendererScene: () => Scene | null | undefined;
  downloadBlob: (blob: Blob, name: string) => void;
  writeClipboard: (text: string) => Promise<void>;
  // starter seed host
  setSeededEmpty: (v: boolean) => void;
  choosePlaceType: (typeId: string) => void;
  setInputDrives: (
    next: Record<string, Logic> | ((prev: Record<string, Logic>) => Record<string, Logic>),
  ) => void;
  inputDrives: () => Record<string, Logic>;
  setInspectorTab: (tab: DesignRailTab) => void;
  setSelectedIds: (ids: string[]) => void;
  setRightPanelOpen: (open: boolean) => void;
  seedDemo: () => void;
}>;

export interface StudioExportWrappers {
  runStarlarkSource(source: string, label?: string): Promise<void>;
  exportStarlark(): Promise<void>;
  exportBlif(): Promise<void>;
  exportSvg(): void;
  applyStarterSeed(kind: string): Promise<void>;
}

/** Inline export/seed wrapper bodies lifted verbatim out of the app closure. */
export function createStudioExportWrappers(p: StudioExportWrapperPorts): StudioExportWrappers {
  function runStarlarkSource(source: string, label = "generator") {
    return applyRunStarlarkSource(
      {
        locale: p.locale,
        binding: p.binding,
        role: p.role,
        canMutate: p.canMutate,
        setStatus: p.setStatus,
        evaluateStarlark: evaluateStarlarkSource,
        dispatchGenerated: p.dispatchGenerated,
        refresh: p.refresh,
        fitCircuitToView: p.fitCircuitToView,
        runSim: p.runSim,
      },
      source,
      label,
    );
  }
  async function exportStarlark() {
    await applyExportStarlark({
      locale: p.locale,
      binding: p.binding,
      setStatus: p.setStatus,
      track: p.track,
      writeClipboard: (text) => navigator.clipboard.writeText(text),
      listComponents: p.listComponents,
      listWires: p.listWires,
    });
  }
  async function exportBlif() {
    await applyExportBlif({
      locale: p.locale,
      setStatus: p.setStatus,
      track: p.track,
      writeClipboard: (text: string) => navigator.clipboard.writeText(text),
      circuitName: p.circuitName,
      buildNetlist: p.buildNetlist,
      netlistToBlif: (name, value) => (isNetlist(value) ? netlistToBlif(name, value) : ""),
    });
  }
  function exportSvg() {
    applyExportSvg({
      locale: p.locale,
      projectName: p.projectName,
      rendererScene: p.rendererScene,
      downloadBlob: p.downloadBlob,
      setStatus: p.setStatus,
      track: p.track,
    });
  }

  async function applyStarterSeedToBinding(kind: string): Promise<void> {
    const bound = p.binding();
    if (!bound) return;
    await applyStarterSeed(
      {
        binding: bound,
        setStatus: p.setStatus,
        setSeededEmpty: p.setSeededEmpty,
        fitCircuitToView: p.fitCircuitToView,
        refresh: p.refresh,
        runSim: p.runSim,
        armPlaceType: (typeId: string) => p.choosePlaceType(typeId),
        setInputDrives: p.setInputDrives,
        inputDrives: p.inputDrives,
        track: p.track,
        setInspectorTab: p.setInspectorTab,
        setSelectedIds: p.setSelectedIds,
        setRightPanelOpen: p.setRightPanelOpen,
        seedDemo: p.seedDemo,
      },
      kind,
    );
  }

  return {
    runStarlarkSource,
    exportStarlark,
    exportBlif,
    exportSvg,
    applyStarterSeed: applyStarterSeedToBinding,
  };
}
