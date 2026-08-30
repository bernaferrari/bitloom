import type { NamedVersion } from "@signal-foundry/collab";
import { JsEngine, netlistFromCircuit, type Logic } from "@signal-foundry/simulator-js";
import { exportProjectFolder } from "@signal-foundry/project-model";
import type { EditorTool } from "./tools";
import {
  applyInputDrives,
  type CanvasKeyAction,
  exportDownloadName,
  exportFolderText,
  mapCompsForNetlist,
  mapWiresForNetlist,
  type PointerSelectKind,
  simResultNote,
  triggerBlobDownload,
  versionsAfterCapture,
  versionStorageKey,
  buildExportCircuitDoc,
} from "./circuitCanvasModel";
import type { CircuitCanvasChromeProps } from "./CircuitCanvasChrome";
import { persistProjectVersions } from "./studioVersionStorage";

export type CanvasKeyPatch = {
  preventDefault: boolean;
  undo?: boolean;
  redo?: boolean;
  escape?: boolean;
  tool?: EditorTool;
  statusKey?: "canvas.redo" | "canvas.undo" | "canvas.selectTool";
};

export function canvasKeyPatch(action: CanvasKeyAction): CanvasKeyPatch | null {
  if (action === "undo") return { preventDefault: true, undo: true, statusKey: "canvas.undo" };
  if (action === "redo") return { preventDefault: true, redo: true, statusKey: "canvas.redo" };
  if (action === "escape") {
    return { preventDefault: false, escape: true, tool: "select", statusKey: "canvas.selectTool" };
  }
  if (action === "select") return { preventDefault: false, tool: "select" };
  if (action === "wire") return { preventDefault: false, tool: "wire" };
  if (action === "place") return { preventDefault: false, tool: "place" };
  return null;
}

export function canvasSelectStatus(
  kind: PointerSelectKind,
  hit: string | null,
): { key: "status.selectedName" | "canvas.selectionCleared"; name?: string } {
  if (kind === "selected" && hit) return { key: "status.selectedName", name: hit };
  return { key: "canvas.selectionCleared" };
}

export function persistNamedVersions(
  storage: { setItem(key: string, value: string): void },
  circuitId: string,
  existing: readonly NamedVersion[],
  captured: NamedVersion,
): NamedVersion[] {
  const next = versionsAfterCapture(existing, captured);
  try {
    storage.setItem(versionStorageKey(circuitId), JSON.stringify(next));
  } catch {
    /* ignore quota / private mode */
  }
  return next;
}

export function persistProjectNamedVersions(
  storage: { getItem: (key: string) => string | null; setItem(key: string, value: string): void },
  projectId: string,
  circuitId: string,
  existing: readonly NamedVersion[],
  captured: NamedVersion,
): NamedVersion[] {
  return persistProjectVersions(storage, projectId, circuitId, existing, captured);
}

export function settleCircuitSim(opts: {
  components: readonly { id: string; typeId: string; x: number; y: number }[];
  wires: readonly { id: string; points: number[] }[];
  drives: Record<string, Logic>;
}): { values: Record<string, Logic>; note: ReturnType<typeof simResultNote>; nodeCount: number } {
  const nl = netlistFromCircuit(
    mapCompsForNetlist(opts.components),
    mapWiresForNetlist(opts.wires),
  );
  const eng = new JsEngine(nl);
  applyInputDrives((id, v) => eng.setInput(id, v), nl.gates, opts.drives);
  const result = eng.settle();
  return {
    values: result.values,
    note: simResultNote(result.oscillation, result.deltas),
    nodeCount: Object.keys(result.values).length,
  };
}

export function exportCircuitProject(opts: {
  project: { name: string } | null;
  circuitId: string;
  circuitName: string;
  components: readonly {
    id: string;
    typeId: string;
    x: number;
    y: number;
    rotation?: number;
    label?: string;
  }[];
  wires: readonly { id: string; points: number[] }[];
}): { ok: false; statusKey: "canvas.exportNeedsProject" } | { ok: true; fileCount: number } {
  if (!opts.project) return { ok: false, statusKey: "canvas.exportNeedsProject" };
  const circuitDoc = buildExportCircuitDoc({
    id: opts.circuitId,
    name: opts.circuitName,
    components: opts.components,
    wires: opts.wires,
  });
  const files = exportProjectFolder(opts.project as never, {
    [opts.circuitId]: circuitDoc as never,
  });
  triggerBlobDownload(
    new Blob([exportFolderText(files)], { type: "text/plain" }),
    exportDownloadName(opts.project.name),
  );
  return { ok: true, fileCount: files.length };
}

export function buildCircuitCanvasChrome(
  props: CircuitCanvasChromeProps,
): CircuitCanvasChromeProps {
  return props;
}

export type CircuitCanvasProps = {
  circuitId: string;
  circuitName: string;
  projectId?: string;
};

export function circuitCanvasDefaults(): {
  tool: EditorTool;
  placeType: string;
  selectHintKey: "canvas.selectToolHint";
  simIdleKey: "status.simIdle";
} {
  return {
    tool: "select",
    placeType: "C-AND",
    selectHintKey: "canvas.selectToolHint",
    simIdleKey: "status.simIdle",
  };
}

export function circuitCanvasEmpty(partCount: number): boolean {
  return partCount === 0;
}

export function canvasUndoStatusKey(): "canvas.undo" {
  return "canvas.undo";
}

export function canvasRedoStatusKey(): "canvas.redo" {
  return "canvas.redo";
}

export function canvasPlaceStatusKey(): "status.place" {
  return "status.place";
}
