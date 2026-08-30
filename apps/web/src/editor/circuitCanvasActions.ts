import {
  captureVersion,
  listComponents,
  listWires,
  type CircuitBinding,
  type LocalAwareness,
  type NamedVersion,
  type UndoStack,
  type YComponent,
} from "@signal-foundry/collab";
import { getComponentDef } from "@signal-foundry/components";
import { CanvasRenderer, screenToWorld, snapToGrid } from "@signal-foundry/renderer";
import type { Point } from "@signal-foundry/core";
import { uiText as t, configuredLocale } from "../lib/i18n";
import { loadProject } from "../lib/projectStore";
import type { EditorTool } from "./tools";
import type { Logic } from "@signal-foundry/simulator-js";
import {
  CANVAS_GRID,
  buildCircuitScene,
  canvasKeyAction,
  componentSizeOf,
  hitTestComponent,
  inputDriveLabel,
  nextInputDrive,
  nextVersionName,
  planPointerDown,
  pointerSelectKind,
  type PointerDownPlan,
} from "./circuitCanvasModel";
import {
  buildCircuitCanvasChrome,
  canvasKeyPatch,
  canvasSelectStatus,
  exportCircuitProject,
  persistProjectNamedVersions,
  settleCircuitSim,
} from "./circuitCanvasSession";
import type { CircuitCanvasChromeProps } from "./CircuitCanvasChrome";
import {
  dispatchEditorCommand,
  dispatchUndoableEditorCommand,
  type EditorCommandHistory,
  type EditorCommandPorts,
} from "./document/commands";

export function pointerWorld(renderer: CanvasRenderer, e: PointerEvent, snap: boolean): Point {
  const screen = renderer.clientToScreen(e.clientX, e.clientY);
  const world = screenToWorld(renderer.getCamera(), screen);
  return snap ? snapToGrid(world, CANVAS_GRID) : world;
}

export function syncCircuitScene(opts: {
  binding: CircuitBinding;
  renderer: CanvasRenderer;
  undo: UndoStack | undefined;
  selectedId: string | null;
  tool: EditorTool;
  placeType: string;
  cursorWorld: Point;
  wireDraft: Point[] | null;
  setComponents: (comps: YComponent[]) => void;
  setWireCount: (n: number) => void;
  setCanUndo: (v: boolean) => void;
  setCanRedo: (v: boolean) => void;
}): void {
  const comps = listComponents(opts.binding);
  const wires = listWires(opts.binding);
  opts.setComponents(comps);
  opts.setWireCount(wires.length);
  opts.renderer.setScene(
    buildCircuitScene({
      gridSize: CANVAS_GRID,
      components: comps,
      wires,
      selectedId: opts.selectedId,
      sizeOf: (typeId) => componentSizeOf(typeId, getComponentDef),
      tool: opts.tool,
      placeType: opts.placeType,
      cursorWorld: opts.cursorWorld,
      wireDraft: opts.wireDraft,
    }),
  );
  opts.setCanUndo(opts.undo?.canUndo() ?? false);
  opts.setCanRedo(opts.undo?.canRedo() ?? false);
}

export function applyCircuitPointerMove(opts: {
  renderer: CanvasRenderer | undefined;
  awareness: LocalAwareness | undefined;
  event: PointerEvent;
  setCursorWorld: (p: Point) => void;
}): void {
  if (!opts.renderer) return;
  const world = pointerWorld(opts.renderer, opts.event, false);
  opts.setCursorWorld(world);
  opts.awareness?.setLocalStateField("cursor", snapToGrid(world, CANVAS_GRID));
}

export function applyCircuitPointerPlan(opts: {
  plan: PointerDownPlan;
  world: Point;
  placeType: string;
  commandPorts: EditorCommandPorts | null;
  canMutate?: boolean;
  history?: EditorCommandHistory;
  awareness: LocalAwareness | undefined;
  components: YComponent[];
  setSelectedId: (id: string | null) => void;
  setWireDraft: (pts: Point[] | null) => void;
  setStatus: (s: string) => void;
  refresh: () => void;
  toggleInputDrive: (id: string) => void;
}): void {
  const canMutate = opts.canMutate !== false;
  if (
    (opts.plan.kind === "place" ||
      opts.plan.kind === "wire-start" ||
      opts.plan.kind === "wire-finish") &&
    (!canMutate || !opts.commandPorts)
  ) {
    opts.setStatus(t("banner.viewerStatus", configuredLocale()));
    return;
  }
  if (opts.plan.kind === "place") {
    const command = {
      type: "component.place" as const,
      typeId: opts.placeType,
      position: opts.plan.world,
    };
    const id = opts.history
      ? dispatchUndoableEditorCommand(command, opts.commandPorts!, opts.history)
      : dispatchEditorCommand(command, opts.commandPorts!);
    opts.setSelectedId(id);
    opts.setStatus(t("canvas.placedType", configuredLocale()).replace("{name}", opts.placeType));
    opts.refresh();
    return;
  }
  if (opts.plan.kind === "wire-start") {
    opts.setWireDraft([opts.plan.world]);
    opts.setStatus(t("canvas.wireEndpoint", configuredLocale()));
    return;
  }
  if (opts.plan.kind === "wire-finish") {
    const command = { type: "wire.add" as const, points: opts.plan.points };
    if (opts.history) dispatchUndoableEditorCommand(command, opts.commandPorts!, opts.history);
    else dispatchEditorCommand(command, opts.commandPorts!);
    opts.setWireDraft(null);
    opts.setStatus(t("canvas.wireAdded", configuredLocale()));
    opts.refresh();
    return;
  }
  const hit = hitTestComponent(opts.world, opts.components, (typeId) =>
    componentSizeOf(typeId, getComponentDef),
  );
  opts.setSelectedId(hit);
  opts.awareness?.setLocalStateField("selection", hit ? [hit] : []);
  opts.awareness?.setLocalStateField("softLock", hit);
  const kind = pointerSelectKind(hit, opts.components.find((c) => c.id === hit)?.typeId);
  if (kind === "toggle-input" && hit) {
    opts.toggleInputDrive(hit);
    return;
  }
  const sel = canvasSelectStatus(kind, hit);
  opts.setStatus(t(sel.key, configuredLocale()).replace("{name}", sel.name ?? ""));
}

export function applyCircuitPointerDown(opts: {
  renderer: CanvasRenderer;
  awareness: LocalAwareness | undefined;
  event: PointerEvent;
  tool: EditorTool;
  placeType: string;
  wireDraft: Point[] | null;
  components: YComponent[];
  commandPorts: EditorCommandPorts | null;
  canMutate?: boolean;
  history?: EditorCommandHistory;
  setSelectedId: (id: string | null) => void;
  setWireDraft: (pts: Point[] | null) => void;
  setStatus: (s: string) => void;
  refresh: () => void;
  toggleInputDrive: (id: string) => void;
}): void {
  const world = pointerWorld(opts.renderer, opts.event, true);
  applyCircuitPointerPlan({
    plan: planPointerDown(opts.tool, world, opts.wireDraft),
    world,
    placeType: opts.placeType,
    commandPorts: opts.commandPorts,
    awareness: opts.awareness,
    components: opts.components,
    setSelectedId: opts.setSelectedId,
    setWireDraft: opts.setWireDraft,
    setStatus: opts.setStatus,
    refresh: opts.refresh,
    toggleInputDrive: opts.toggleInputDrive,
    ...(opts.canMutate === undefined ? {} : { canMutate: opts.canMutate }),
    ...(opts.history ? { history: opts.history } : {}),
  });
}

export function applyCircuitKeyDown(opts: {
  event: KeyboardEvent;
  undo: UndoStack | undefined;
  setWireDraft: (pts: Point[] | null) => void;
  setTool: (tool: EditorTool) => void;
  setStatus: (s: string) => void;
  refresh: () => void;
}): void {
  const patch = canvasKeyPatch(canvasKeyAction(opts.event));
  if (!patch) return;
  if (patch.preventDefault) opts.event.preventDefault();
  if (patch.undo) opts.undo?.undo();
  if (patch.redo) opts.undo?.redo();
  if (patch.escape) opts.setWireDraft(null);
  if (patch.tool) opts.setTool(patch.tool);
  if (patch.statusKey) opts.setStatus(t(patch.statusKey, configuredLocale()));
  if (patch.undo || patch.redo) opts.refresh();
}

export function runCircuitSimAction(opts: {
  binding: CircuitBinding | undefined;
  drives: Record<string, Logic>;
  setSimValues: (v: Record<string, Logic>) => void;
  setSimRunning: (v: boolean) => void;
  setSimNote: (s: string) => void;
  setStatus: (s: string) => void;
  refresh: () => void;
}): void {
  if (!opts.binding) return;
  const result = settleCircuitSim({
    components: listComponents(opts.binding),
    wires: listWires(opts.binding),
    drives: opts.drives,
  });
  opts.setSimValues(result.values);
  opts.setSimRunning(true);
  opts.setSimNote(t(result.note.key, configuredLocale()).replace("{n}", result.note.n));
  opts.setStatus(t("canvas.simNodes", configuredLocale()).replace("{n}", String(result.nodeCount)));
  opts.refresh();
}

export function toggleCircuitInputDrive(opts: {
  compId: string;
  drives: Record<string, Logic>;
  simRunning: boolean;
  setInputDrives: (d: Record<string, Logic>) => void;
  setStatus: (s: string) => void;
  runSim: () => void;
}): void {
  const next = nextInputDrive(opts.drives[opts.compId] ?? "0");
  opts.setInputDrives({ ...opts.drives, [opts.compId]: next });
  const drive = inputDriveLabel(opts.compId, next);
  opts.setStatus(
    t("canvas.inputDrive", configuredLocale())
      .replace("{id}", drive.idSlice)
      .replace("{val}", drive.val),
  );
  if (opts.simRunning) queueMicrotask(opts.runSim);
}

export function saveCircuitVersionAction(opts: {
  binding: CircuitBinding | undefined;
  circuitId: string;
  versions: NamedVersion[];
  setVersions: (v: NamedVersion[]) => void;
  setStatus: (s: string) => void;
  projectId?: string;
}): void {
  if (!opts.binding) return;
  const next = persistProjectNamedVersions(
    localStorage,
    opts.projectId ?? "standalone",
    opts.circuitId,
    opts.versions,
    captureVersion(opts.binding, nextVersionName(opts.versions.length)),
  );
  opts.setVersions(next);
  opts.setStatus(t("status.savedNamed", configuredLocale()).replace("{name}", next[0]!.name));
}

export function exportCircuitGitAction(opts: {
  projectId: string | undefined;
  binding: CircuitBinding | undefined;
  circuitName: string;
  setStatus: (s: string) => void;
}): void {
  const result = exportCircuitProject({
    project: opts.projectId ? loadProject(opts.projectId) : null,
    circuitId: opts.binding ? String(opts.binding.circuitId) : "",
    circuitName: opts.circuitName,
    components: opts.binding ? listComponents(opts.binding) : [],
    wires: opts.binding ? listWires(opts.binding) : [],
  });
  if (!result.ok) {
    opts.setStatus(t(result.statusKey, configuredLocale()));
    return;
  }
  opts.setStatus(
    t("status.exportedFiles", configuredLocale()).replace("{n}", String(result.fileCount)),
  );
}

export function circuitChromeFromState(opts: CircuitCanvasChromeProps): CircuitCanvasChromeProps {
  return buildCircuitCanvasChrome(opts);
}
