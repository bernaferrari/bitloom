import type { Point } from "@signal-foundry/core";
import type { Scene } from "@signal-foundry/renderer";
import { snapToGrid } from "@signal-foundry/renderer";
import type { EditorTool } from "./tools";
import type { Logic } from "@signal-foundry/simulator-js";

export const CANVAS_GRID = 10;
export const DEFAULT_COMP_SIZE = { width: 40, height: 28 } as const;

export type Sized = Readonly<{ width: number; height: number }>;
export type CanvasComp = Readonly<{
  id: string;
  typeId: string;
  x: number;
  y: number;
  label?: string;
}>;
export type CanvasWire = Readonly<{ id: string; points: number[] }>;

export function flattenWirePoints(points: readonly number[]): Point[] {
  const pts: Point[] = [];
  for (let i = 0; i + 1 < points.length; i += 2) {
    pts.push({ x: points[i]!, y: points[i + 1]! });
  }
  return pts;
}

export function orthogonalize(a: Point, b: Point): Point[] {
  if (a.x === b.x || a.y === b.y) return [a, b];
  return [a, { x: b.x, y: a.y }, b];
}

export function hitTestComponent(
  world: Point,
  comps: readonly CanvasComp[],
  sizeOf: (typeId: string) => Sized,
): string | null {
  for (let i = comps.length - 1; i >= 0; i--) {
    const c = comps[i]!;
    const size = sizeOf(c.typeId);
    const w = size.width ?? DEFAULT_COMP_SIZE.width;
    const h = size.height ?? DEFAULT_COMP_SIZE.height;
    if (world.x >= c.x && world.x <= c.x + w && world.y >= c.y && world.y <= c.y + h) {
      return c.id;
    }
  }
  return null;
}

export function buildCircuitScene(opts: {
  gridSize: number;
  components: readonly CanvasComp[];
  wires: readonly CanvasWire[];
  selectedId: string | null;
  sizeOf: (typeId: string) => Sized;
  tool: EditorTool;
  placeType: string;
  cursorWorld: Point;
  wireDraft: Point[] | null;
}): Scene {
  const scene: Scene = {
    gridSize: opts.gridSize,
    components: opts.components.map((c) => {
      const size = opts.sizeOf(c.typeId);
      return {
        id: c.id,
        typeId: c.typeId,
        x: c.x,
        y: c.y,
        width: size.width ?? DEFAULT_COMP_SIZE.width,
        height: size.height ?? DEFAULT_COMP_SIZE.height,
        label: c.label || c.typeId.replace(/^C-/, ""),
        selected: opts.selectedId === c.id,
      };
    }),
    wires: opts.wires.map((w) => ({ id: w.id, points: flattenWirePoints(w.points) })),
  };
  if (opts.tool === "place") {
    const size = opts.sizeOf(opts.placeType);
    const p = snapToGrid(opts.cursorWorld, opts.gridSize);
    scene.preview = {
      kind: "component",
      typeId: opts.placeType,
      x: p.x,
      y: p.y,
      width: size.width ?? DEFAULT_COMP_SIZE.width,
      height: size.height ?? DEFAULT_COMP_SIZE.height,
    };
  } else if (opts.tool === "wire" && opts.wireDraft) {
    const p = snapToGrid(opts.cursorWorld, opts.gridSize);
    scene.preview = { kind: "wire", points: [...opts.wireDraft, p] };
  }
  return scene;
}

export function nextInputDrive(cur: Logic | undefined): Logic {
  return cur === "0" || cur === undefined ? "1" : "0";
}

export function canvasToolTipKey(
  tool: EditorTool,
): "canvas.tipPlace" | "canvas.tipWire" | "canvas.tipSelect" {
  if (tool === "place") return "canvas.tipPlace";
  if (tool === "wire") return "canvas.tipWire";
  return "canvas.tipSelect";
}

export type CanvasKeyAction = "undo" | "redo" | "escape" | "select" | "wire" | "place" | null;

export function canvasKeyAction(e: {
  key: string;
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
}): CanvasKeyAction {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") return e.shiftKey ? "redo" : "undo";
  if (e.key === "Escape") return "escape";
  if (e.key === "v" || e.key === "V") return "select";
  if (e.key === "w" || e.key === "W") return "wire";
  if (e.key === "p" || e.key === "P") return "place";
  return null;
}

export type PointerDownPlan =
  | { kind: "place"; world: Point }
  | { kind: "wire-start"; world: Point }
  | { kind: "wire-finish"; points: Point[] }
  | { kind: "select" };

export function peerCursorStyle(
  camera: Readonly<{ x: number; y: number; zoom: number }>,
  peer: Readonly<{ x: number; y: number; color: string }>,
): { left: string; top: string; "border-color": string; color: string } {
  return {
    left: `${(peer.x - camera.x) * camera.zoom}px`,
    top: `${(peer.y - camera.y) * camera.zoom}px`,
    "border-color": peer.color,
    color: peer.color,
  };
}

export function buildExportCircuitDoc(opts: {
  id: string;
  name: string;
  components: readonly Readonly<{
    id: string;
    typeId: string;
    x: number;
    y: number;
    rotation?: number;
    label?: string;
  }>[];
  wires: readonly CanvasWire[];
}) {
  return {
    id: opts.id,
    name: opts.name,
    components: opts.components.map((c) => ({
      id: c.id,
      typeId: c.typeId,
      position: { x: c.x, y: c.y },
      rotation: c.rotation,
      properties: c.label ? { label: c.label } : {},
    })),
    wires: opts.wires.map((w) => ({ id: w.id, points: flattenWirePoints(w.points) })),
  };
}

export function exportDownloadName(projectName: string): string {
  return `${projectName.replace(/\s+/g, "-").toLowerCase()}-export.txt`;
}

export function planPointerDown(
  tool: EditorTool,
  world: Point,
  wireDraft: Point[] | null,
): PointerDownPlan {
  if (tool === "place") return { kind: "place", world };
  if (tool === "wire") {
    if (!wireDraft) return { kind: "wire-start", world };
    return { kind: "wire-finish", points: orthogonalize(wireDraft[0]!, world) };
  }
  return { kind: "select" };
}

export function componentSizeOf(
  typeId: string,
  getDef: (id: string) => { width?: number; height?: number } | undefined,
): Sized {
  const def = getDef(typeId);
  return {
    width: def?.width ?? DEFAULT_COMP_SIZE.width,
    height: def?.height ?? DEFAULT_COMP_SIZE.height,
  };
}

export function demoSeedSpec(): {
  components: readonly { typeId: string; pos: Point; props?: { label: string } }[];
  wires: readonly Point[][];
} {
  return {
    components: [
      { typeId: "C-INPUT", pos: { x: 80, y: 120 }, props: { label: "A" } },
      { typeId: "C-NOT", pos: { x: 180, y: 116 } },
      { typeId: "C-OUTPUT", pos: { x: 280, y: 120 }, props: { label: "Y" } },
    ],
    wires: [
      [
        { x: 108, y: 134 },
        { x: 180, y: 134 },
      ],
      [
        { x: 220, y: 130 },
        { x: 280, y: 130 },
      ],
    ],
  };
}

export function simResultNote(
  oscillation: boolean,
  deltas: number,
): { key: "canvas.simOscillation" | "canvas.simSettled"; n: string } {
  return {
    key: oscillation ? "canvas.simOscillation" : "canvas.simSettled",
    n: String(deltas),
  };
}

export function versionsAfterCapture<T>(existing: readonly T[], next: T, max = 20): T[] {
  return [next, ...existing].slice(0, max);
}

export function exportFolderText(files: readonly { path: string; content: string }[]): string {
  return files.map((f) => `--- ${f.path}\n${f.content}`).join("\n");
}

export function probeEntries(values: Record<string, Logic>, limit = 24): [string, Logic][] {
  return Object.entries(values).slice(0, limit);
}

export function nextVersionName(count: number): string {
  return `Version ${count + 1}`;
}

export function dispatchCanvasSupport(topic: "softlock"): void {
  window.dispatchEvent(new CustomEvent("cs:open-support", { detail: { topic } }));
}

export function canvasRoomId(circuitId: string): string {
  return `circuit:${circuitId}`;
}

export function shouldSeedDemo(loaded: boolean, componentCount: number): boolean {
  return !loaded && componentCount === 0;
}

export function mapCompsForNetlist(
  comps: readonly { id: string; typeId: string; x: number; y: number }[],
): { id: string; typeId: string; x: number; y: number }[] {
  return comps.map((c) => ({ id: c.id, typeId: c.typeId, x: c.x, y: c.y }));
}

export function mapWiresForNetlist(
  wires: readonly { id: string; points: number[] }[],
): { id: string; points: number[] }[] {
  return wires.map((w) => ({ id: w.id, points: w.points }));
}

export function applyInputDrives(
  setInput: (id: string, value: Logic) => void,
  gates: readonly { id: string; kind: string }[],
  drives: Record<string, Logic>,
): void {
  for (const g of gates) {
    if (g.kind === "INPUT") setInput(g.id, drives[g.id] ?? "0");
  }
}

export type PointerSelectKind = "toggle-input" | "selected" | "cleared";

export function pointerSelectKind(
  hit: string | null,
  typeId: string | undefined,
): PointerSelectKind {
  if (!hit) return "cleared";
  if (typeId === "C-INPUT") return "toggle-input";
  return "selected";
}

export function versionStorageKey(circuitId: string): string {
  return `cs.versions.${circuitId}`;
}

export function canvasAriaLabel(circuitName: string): string {
  return `Circuit canvas ${circuitName}`;
}

export function inputDriveLabel(compId: string, val: string): { idSlice: string; val: string } {
  return { idSlice: compId.slice(0, 8), val };
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
