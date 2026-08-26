import type { LocaleId } from "../lib/i18n";
import {
  applyRunStarlarkSource,
  applyExportStarlark,
  applyExportBlif,
  applyExportSvg,
} from "./studioExportPlaceHost";
import { applyStarterSeed } from "./starterSeeds";
import { evaluateStarlarkSource, netlistToBlif } from "@signal-foundry/hdl";
import type { CircuitBinding } from "@signal-foundry/collab";
import type { Netlist } from "@signal-foundry/simulator-js";
import type { Scene } from "@signal-foundry/renderer";
import type { BatchEditorCommand } from "./document/commands";

export type StudioExportWrapperPorts = Readonly<{
  locale: () => LocaleId;
  projectName: string;
  circuitName: string;
  binding: () => CircuitBinding | undefined;
  role: () => "owner" | "editor" | "viewer";
  canMutate: () => boolean;
  setStatus: (status: string) => void;
  track: (event: never) => void;
  listComponents: () => readonly unknown[];
  listWires: () => readonly unknown[];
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
    next:
      | Record<string, string>
      | ((prev: Record<string, string>) => Record<string, string>),
  ) => void;
  inputDrives: () => Record<string, string>;
  setInspectorTab: (tab: string) => void;
  setSelectedIds: (ids: string[]) => void;
  setRightPanelOpen: (open: boolean) => void;
  seedDemo: () => void;
}>;

export interface StudioExportWrappers {
  runStarlarkSource(source: string, label?: string): Promise<void>;
  exportStarlark(): Promise<void>;
  exportBlif(): Promise<void>;
  exportSvg(): void;
  applyStarterSeed(kind: string): void;
}

/** Inline export/seed wrapper bodies lifted verbatim out of the app closure. */
export function createStudioExportWrappers(
  p: StudioExportWrapperPorts,
): StudioExportWrappers {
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
      track: p.track as never,
      writeClipboard: (text) => navigator.clipboard.writeText(text),
      listComponents: p.listComponents,
      listWires: p.listWires,
    });
  }
  async function exportBlif() {
    await applyExportBlif({
      locale: p.locale,
      setStatus: p.setStatus,
      track: p.track as never,
      writeClipboard: (text: string) => navigator.clipboard.writeText(text),
      circuitName: p.circuitName,
      buildNetlist: p.buildNetlist,
      netlistToBlif: (name, nl) =>
        netlistToBlif(name, nl as Parameters<typeof netlistToBlif>[1]),
    });
  }
  function exportSvg() {
    applyExportSvg({
      locale: p.locale,
      projectName: p.projectName,
      rendererScene: p.rendererScene,
      downloadBlob: p.downloadBlob,
      setStatus: p.setStatus,
      track: p.track as never,
    });
  }

  function applyStarterSeedToBinding(kind: string) {
    const bound = p.binding();
    if (!bound) return;
    applyStarterSeed(
      {
        binding: bound,
        setStatus: p.setStatus,
        setSeededEmpty: p.setSeededEmpty,
        fitCircuitToView: p.fitCircuitToView,
        refresh: p.refresh,
        runSim: p.runSim,
        armPlaceType: (typeId: string) => p.choosePlaceType(typeId),
        setInputDrives: p.setInputDrives as never,
        inputDrives: p.inputDrives as never,
        track: p.track as never,
        setInspectorTab: p.setInspectorTab as never,
        setSelectedIds: p.setSelectedIds as never,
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
