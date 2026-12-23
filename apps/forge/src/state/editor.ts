import { liveSessionUndo, liveSessionWritable } from "../multiplayer/active";
import { restoreLegacyGateSymbols } from "../model/gateCircuit";
import { isDuo } from "../game/duoPrograms";
import { duoTrace } from "../game/duoTrace";
import { sameElectrics } from "../sim/electrics";
import { LIBRARY, chipBoundary, partGeom } from "../model/library";
import { partBounds, placedPins } from "../model/geometry";
import type { Circuit, Part, PinRef, Project, Rot, Vec, ViewMode, Wire } from "../model/types";
import { Engine } from "../sim/engine";
import { createStore, uid } from "./store";
import { detectLocale, tx, type Locale } from "../i18n";
import { captureSelection, preparePaste, pasteWouldRecurse, type SelectionClipboard } from "./clipboard";
import { recursivePasteWarning } from "./clipboardCopy";
import { assessConnection, samePin, type ConnectionRef } from "../model/connection";
import { firstInstancePath, simulationContext } from "../model/circuitNavigation";
import { clearOffset, settleDrop, takenBoxes } from "../canvas/freeSpot";
import { signalWires, withWireTags, type WireTag } from "../model/wireTags";

export interface Camera {
  x: number;
  y: number;
  zoom: number;
}

export interface QuickAdd {
  sx: number;
  sy: number;
  wx: number;
  wy: number;
  from?: PinRef & { dir: "in" | "out" };
}

export interface Toast {
  id: string;
  text: string;
  tone?: "ok" | "warn" | "info";
}

export type Tool = "select" | "hand" | "wire";
export type BottomTab = "waves" | "table" | "verilog";

export interface EditorState {
  project: Project;
  active: string;
  trail: string[];
  /** Concrete placed chips behind the visible definition; distinguishes reused instances. */
  instanceTrail: string[];
  selection: string[];
  tool: Tool;
  view: ViewMode;
  camera: Camera;
  running: boolean;
  speed: number;
  leftTab: "parts" | "layers";
  bottom: BottomTab | null;
  quickAdd: QuickAdd | null;
  palette: boolean;
  locale: Locale;
  sound: boolean;
  toasts: Toast[];
  past: Project[];
  future: Project[];
  screen: "home" | "editor" | "course" | "research" | "journey" | "programs" | "teach" | "help" | "repair" | "machine";
  cartridge?:string;
  machineMode?: "code" | "loops" | "art" | "level" | "repair" | "play" | "test" | "programs";
  repairRun?: string;
  courseTopic: string;
  /** Programming puzzle to open on the programs screen (set by the research map). */
  programId?: string;
  /** Set when the lab was opened from a course card, so we can offer a way back. */
  fromCourse: boolean;
  levelPanel: boolean;
  shortcuts: boolean;
  slowmo: boolean;
  showCritical: boolean;
  /** "Timing" info view: parts tinted cool → warm by the step at which their output settles. */
  timingView: boolean;
  /** Workshop hotbar: the part following the cursor, waiting for a click to place it. */
  placing: Placing | null;
  /** View switching is a camera move: the view we came from (the 3D view frames itself on the 2D camera). */
  viewFrom: ViewMode;
  /** Set while the 3D view flies back to a top-down frame before handing over to the 2D canvas. */
  viewLeaving: ViewMode | null;
  /** False from the moment a 3D view is requested until it has drawn its first frame (2D stays visible). */
  view3dReady: boolean;
  /** Workshop: the full parts drawer is open (it is hidden by default there). */
  partsDrawer: boolean;
}

export interface Placing {
  /** Repeat only for the current placement session; cancelling resets it. */
  repeat?: boolean;
  kind: string;
  chip?: string;
  rot: Rot;
}

export const CHIP_COLORS = ["#7c5cff", "#ff6b9d", "#2dd4bf", "#f59e0b", "#60a5fa", "#a3e635", "#f472b6", "#fb7185"];

export function emptyCircuit(name = "Main"): Circuit {
  return { id: uid("c_"), name, parts: [], wires: [], notes: [] };
}

const UNTITLED = { en: "Untitled circuit", pt: "Circuito sem título", fr: "Circuit sans titre", hi: "बिना नाम का सर्किट", "zh-TW": "未命名電路", "zh-CN": "未命名电路" };
/** The language new circuits are named in; follows the editor once it exists. */
let namingLocale: Locale = detectLocale();

export function emptyProject(name = tx(UNTITLED, namingLocale)): Project {
  const main = emptyCircuit();
  return { id: uid("p_"), name, main: main.id, circuits: { [main.id]: main }, updatedAt: Date.now() };
}

const initial = emptyProject();

export const editor = createStore<EditorState>({
  project: initial,
  active: initial.main,
  trail: [],
  instanceTrail: [],
  selection: [],
  tool: "select",
  view: "2d",
  camera: { x: 0, y: 0, zoom: 1.6 },
  running: true,
  speed: 2,
  leftTab: "parts",
  bottom: null,
  quickAdd: null,
  palette: false,
  locale: detectLocale(),
  sound: true,
  toasts: [],
  past: [],
  future: [],
  screen: "home",
  levelPanel: true,
  shortcuts: false,
  slowmo: false,
  showCritical: false,
  timingView: false,
  placing: null,
  viewFrom: "2d",
  viewLeaving: null,
  view3dReady: false,
  partsDrawer: false,
  courseTopic: "info",
  fromCourse: false,
});

editor.subscribe(() => {
  namingLocale = editor.get().locale;
});

import {Timeline} from "../sim/timeline";
export const timeline=new Timeline();
export const engine = new Engine(timeline);

/* ---------- Engine sync ---------- */

let compiledFor: { project: Project | null; active: string; root: string; instances: readonly string[] } = { project: null, active: "", root: "", instances: [] };
editor.subscribe(() => {
  const s = editor.get();
  if (s.project !== compiledFor.project || s.active !== compiledFor.active || s.instanceTrail !== compiledFor.instances) {
    const context = simulationContext(s.project, s.active, s.trail, s.instanceTrail);
    // moving or re-routing things doesn't change what the circuit computes: skip the recompile
    const same = s.project.id === compiledFor.project?.id && context.root === compiledFor.root && sameElectrics(compiledFor.project, s.project);
    compiledFor = { project: s.project, active: s.active, root: context.root, instances: s.instanceTrail };
    if (!same) {
      engine.compile(s.project, context.root);
      // The concurrency trace is a replay from reset. Retaining RAM or
      // registers across ROM edits (including undo) mixes two different runs.
      if (context.root === s.project.main && isDuo(s.project)) {
        engine.reset();
        engine.runEdges(duoTrace(s.project).first * 2 - 1);
      }
    }
    engine.setViewPath(context.path);
    engine.notify();
  }
  if (engine.slowmo !== s.slowmo) engine.setSlowmo(s.slowmo);
});
engine.compile(initial, initial.main);

/* ---------- Document helpers ---------- */

export const activeCircuit = (s: EditorState = editor.get()) => s.project.circuits[s.active]!;

function withCircuit(p: Project, id: string, fn: (c: Circuit) => Circuit): Project {
  const c = p.circuits[id];
  if (!c) return p;
  return { ...p, circuits: { ...p.circuits, [id]: fn(c) }, updatedAt: Date.now() };
}

const HISTORY = 200;

/** Apply a document change as one undoable step. */
export function commit(fn: (c: Circuit, p: Project) => Circuit | Project, opts: { selection?: string[] } = {}) {
  if (!liveSessionWritable()) return;
  const s = editor.get();
  const res = fn(s.project.circuits[s.active]!, s.project);
  const next = "circuits" in res ? { ...res, updatedAt: Date.now() } : withCircuit(s.project, s.active, () => res);
  if (next === s.project) return;
  editor.set({
    project: next,
    past: [...s.past.slice(-HISTORY), s.project],
    future: [],
    ...(opts.selection ? { selection: opts.selection } : {}),
  });
}

let gestureBase: { project: Project; active: string; past: Project[]; future: Project[] } | null = null;
/** Live updates during a drag; the whole gesture becomes one undo step. */
export function beginGesture() {
  if (!liveSessionWritable()) return;
  const s = editor.get();
  gestureBase = { project: s.project, active: s.active, past: s.past, future: s.future };
}
export function live(fn: (c: Circuit) => Circuit) {
  if (!liveSessionWritable()) return;
  const s = editor.get();
  editor.set({ project: withCircuit(s.project, s.active, fn) });
}
export function endGesture() {
  const s = editor.get();
  if (gestureBase && gestureBase.project !== s.project) {
    settleDroppedParts(gestureBase.project);
    editor.set({ past: [...s.past.slice(-HISTORY), gestureBase.project], future: [] });
  }
  gestureBase = null;
}

/** A part let go right on top of another slides to the nearest clear spot, inside the same undo step. */
function settleDroppedParts(base: Project) {
  const s = editor.get();
  const before = base.circuits[s.active];
  const after = s.project.circuits[s.active];
  if (!before || !after || before === after) return;
  const drop = settleDrop(before, after, s.project);
  if (!drop) return;
  const { ids, notes, dx, dy } = drop;
  live((c) => ({
    ...c,
    parts: c.parts.map((p) => (ids.has(p.id) ? { ...p, x: p.x + dx, y: p.y + dy } : p)),
    notes: c.notes.map((n) => (notes.has(n.id) ? { ...n, x: n.x + dx, y: n.y + dy } : n)),
    wires: c.wires.map((w) => (w.via && ids.has(w.from.part) && ids.has(w.to.part) ? { ...w, via: shiftVia(w.via, dx, dy) } : w)),
  }));
}

/** Abandon only the live gesture. A later commit, undo, or project switch always wins. */
export function cancelGesture(): boolean {
  const base = gestureBase;
  gestureBase = null;
  if (!base) return false;
  const s = editor.get();
  if (s.active !== base.active || s.project.id !== base.project.id || s.past !== base.past || s.future !== base.future) return false;
  if (s.project !== base.project) editor.set({ project: base.project });
  return true;
}

/**
 * The latest history step, for feedback layers that show what an undo or redo changed. Bumped just
 * before the change lands, so the render that shows the new project can read it.
 */
export const historyEvent = { seq: 0, kind: null as "undo" | "redo" | null };

export function undo() {
  if (liveSessionUndo()) return;
  const s = editor.get();
  const prev = s.past[s.past.length - 1];
  if (!prev) return;
  historyEvent.seq++;
  historyEvent.kind = "undo";
  editor.set({
    project: prev,
    past: s.past.slice(0, -1),
    future: [s.project, ...s.future],
    ...historyNavigation(s, prev),
  });
}

export function redo() {
  if (liveSessionUndo(true)) return;
  const s = editor.get();
  const next = s.future[0];
  if (!next) return;
  historyEvent.seq++;
  historyEvent.kind = "redo";
  editor.set({
    project: next,
    future: s.future.slice(1),
    past: [...s.past, s.project],
    ...historyNavigation(s, next),
  });
}

/** Undo can remove the chip being inspected, or the placement that led into it. */
function historyNavigation(s: EditorState, project: Project) {
  const active = project.circuits[s.active] ? s.active : project.main;
  if (active === project.main) return { active, trail: [], instanceTrail: [] };
  const context = simulationContext(project, active, s.trail, s.instanceTrail);
  if (!s.instanceTrail.length || context.path.length === s.instanceTrail.length) return { active };
  const path = firstInstancePath(project, active);
  return { active, trail: path?.circuits ?? [project.main], instanceTrail: path?.instances ?? [] };
}

/* ---------- Toasts ---------- */

export function toast(text: string, tone: Toast["tone"] = "info") {
  const t = { id: uid(), text, tone };
  editor.set((s) => ({ toasts: [...s.toasts.slice(-2), t] }));
  setTimeout(() => editor.set((s) => ({ toasts: s.toasts.filter((x) => x.id !== t.id) })), 2600);
}

/* ---------- Parts & wires ---------- */

// The control-unit lesson feeds one four-bit opcode into the decoder.
// Keep this override local to new placements on that board, including previews.
const opcodeDecoder = { sel: 4 };
export function placementDefaults(kind: string, state = editor.get()): Part["props"] | undefined {
  return kind === "decoder" && state.project.levelId === "decode" && state.active === state.project.main
    ? opcodeDecoder
    : undefined;
}

function createPart(kind: string, x: number, y: number, props: Part["props"], rot: Rot, circuit: Circuit): Part {
  const id = uid("n_");
  const def = LIBRARY[kind];
  const part: Part = { id, kind, x: Math.round(x), y: Math.round(y), rot, props: def ? { ...placementDefaults(kind), ...props } : props };
  const label = autoLabel(kind, circuit);
  if (label) part.label = label;
  return part;
}

export function addPart(kind: string, x: number, y: number, props: Part["props"] = {}, rot: Rot = 0): string {
  const part = createPart(kind, x, y, props, rot, activeCircuit());
  commit((c) => ({ ...c, parts: [...c.parts, part] }), { selection: [part.id] });
  return part.id;
}

/** A picker choice creates its part and optional wire atomically, with a single Undo/Redo. */
export function addPartConnected(kind: string, x: number, y: number, props: Part["props"], connection: { from: ConnectionRef; pin: string; via?: Vec[]; rot?: Rot }) {
  const state = editor.get();
  const circuit = activeCircuit(state);
  const part = createPart(kind, x, y, props, connection.rot ?? 0, circuit);
  let next = { ...circuit, parts: [...circuit.parts, part] };
  const assessment = assessConnection(state.project, next, connection.from, { part: part.id, pin: connection.pin });
  if (assessment.ok && assessment.from && assessment.to) {
    const wire: Wire = { id: uid("w_"), from: assessment.from.ref, to: assessment.to.ref, ...(connection.via ? { via: connection.via } : {}) };
    next = { ...next, wires: [...next.wires.filter((existing) => !samePin(existing.to, wire.to)), wire] };
  }
  commit(() => next, { selection: [part.id] });
  return { part, assessment };
}

/**
 * The next free pin name for a new input (A, B, C…) or output (Y, Z, W…). Picks the first name no part in the
 * circuit uses, so deleting "Y" and adding a light never produces two "Y"s or "Z" next to a gap.
 */
export function autoLabel(kind: string, c: Circuit): string | undefined {
  // tags: a new Send gets a fresh name; a new Receive listens to the latest Send that has no Receive yet
  if (kind === "tag-send") {
    const used = new Set(c.parts.filter((p) => p.kind === "tag-send").map((p) => p.label));
    for (const name of ["bus", "data", "clk", "sum", "carry", "sel", "out", "in"]) if (!used.has(name)) return name;
    for (let n = 1; ; n++) if (!used.has(`tag${n}`)) return `tag${n}`;
  }
  if (kind === "tag-recv") {
    const sends = c.parts.filter((p) => p.kind === "tag-send" && p.label);
    const heard = new Set(c.parts.filter((p) => p.kind === "tag-recv").map((p) => p.label));
    return (sends.reverse().find((p) => !heard.has(p.label)) ?? sends[0])?.label ?? "bus";
  }
  if (kind !== "switch" && kind !== "led" && kind !== "number" && kind !== "probe") return undefined;
  const used = new Set(c.parts.map((p) => p.label).filter(Boolean));
  const base = kind === "switch" || kind === "number" ? "ABCDEFGHIJKLMNOP" : "YZWVUTSRQ";
  for (const ch of base) if (!used.has(ch)) return ch;
  for (let n = 0; ; n++) if (!used.has(`${kind}${n}`)) return `${kind}${n}`;
}

/**
 * Change a part's type in place (DESIGN.md): it keeps its position, rotation and the wires whose pins still exist
 * (same id and direction). Props carry over where the new type has the same setting. The label is kept only when
 * it still means the same thing — an input stays an input, an output an output, a gate a gate — otherwise dropped.
 */
export function changeKind(partId: string, kind: string) {
  const s = editor.get();
  const part = activeCircuit(s).parts.find((p) => p.id === partId);
  const def = LIBRARY[kind];
  const oldDef = part ? LIBRARY[part.kind] : undefined;
  if (!part || !def || !oldDef || part.locked || part.kind === kind || part.kind === "chip" || kind === "chip") return false;
  const props: Part["props"] = { ...def.defaults };
  for (const spec of def.props) {
    const v = part.props[spec.key];
    if (v === undefined) continue;
    if (spec.type === "int" && typeof v === "number") props[spec.key] = Math.min(spec.max, Math.max(spec.min, v));
    else if (spec.type === "select" && spec.options.some((o) => o.value === v)) props[spec.key] = v;
    else if (spec.type !== "int" && spec.type !== "select" && typeof v === "string") props[spec.key] = v;
  }
  // A light has no width setting but a display does: size the new part to the signal it was wired to.
  if (def.props.some((p) => p.key === "bits") && part.props.bits === undefined) {
    const spec = def.props.find((p) => p.key === "bits");
    const w = Math.max(1, ...partGeom(part, s.project).pins.map((p) => p.width));
    if (spec?.type === "int") props.bits = Math.min(spec.max, Math.max(spec.min, w));
  }
  const keepLabel = (oldDef.boundary ?? "") === (def.boundary ?? "");
  const { label: _old, ...rest } = part;
  const next: Part = { ...rest, kind, props, ...(keepLabel && part.label ? { label: part.label } : {}) };
  if (!keepLabel) {
    const fresh = autoLabel(kind, { ...activeCircuit(s), parts: activeCircuit(s).parts.filter((p) => p.id !== partId) });
    if (fresh) next.label = fresh;
  }
  // Old pin → new pin: the same id and direction first, then the k-th remaining input / output in order.
  const oldPins = partGeom(part, s.project).pins;
  const newPins = partGeom(next, s.project).pins;
  const map = new Map<string, string>();
  const taken = new Set<string>();
  for (const op of oldPins) {
    const np = newPins.find((p) => p.id === op.id && p.dir === op.dir);
    if (np) {
      map.set(op.id, np.id);
      taken.add(np.id);
    }
  }
  for (const dir of ["in", "out"] as const) {
    const free = newPins.filter((p) => p.dir === dir && !taken.has(p.id));
    for (const op of oldPins) if (op.dir === dir && !map.has(op.id) && free.length) map.set(op.id, free.shift()!.id);
  }
  const remap = (r: PinRef): PinRef | null => (r.part !== partId ? r : map.has(r.pin) ? { part: r.part, pin: map.get(r.pin)! } : null);
  const wires: Wire[] = [];
  for (const w of activeCircuit(s).wires) {
    const from = remap(w.from);
    const to = remap(w.to);
    if (!from || !to) continue;
    wires.push(from === w.from && to === w.to ? w : withVia({ ...w, from, to }, undefined));
  }
  commit((c) => ({ ...c, parts: c.parts.map((p) => (p.id === partId ? next : p)), wires }));
  return true;
}

export function addChip(circuitId: string, x: number, y: number) {
  return addPart("chip", x, y, { circuit: circuitId });
}

/** Connect two pins; direction is normalised so wires always run output → input. */
export function connect(a: PinRef & { dir: "in" | "out" }, b: PinRef & { dir: "in" | "out" }) {
  const s = editor.get();
  const assessment = assessConnection(s.project, activeCircuit(s), a, b);
  const { from, to, existing } = assessment;
  if (!assessment.ok || !from || !to) return false;
  if (assessment.status === "already-connected") return true;
  const wire: Wire = existing ?? { id: uid("w_"), from: from.ref, to: to.ref };
  commit((c) => ({
    ...c,
    wires: [...c.wires.filter((w) => !samePin(w.to, to.ref)), wire],
  }));
  return true;
}

/** Add an input to an existing signal without replacing its other destinations. */
export function connectWireBranch(wireId: string, input: PinRef, via: Vec[]) {
  const s = editor.get(), circuit = activeCircuit(s);
  const source = circuit.wires.find((wire) => wire.id === wireId);
  if (!source) return false;
  const assessment = assessConnection(s.project, circuit, source.from, input);
  if (!assessment.ok || assessment.to?.ref.part !== input.part || assessment.to.ref.pin !== input.pin) return false;
  if (assessment.status === "already-connected") return true;
  const wire: Wire = { id: uid("w_"), from: { ...source.from }, to: { ...input }, via: via.map((point) => ({ ...point })) };
  commit((c) => ({ ...c, wires: [...c.wires.filter((existing) => !samePin(existing.to, input)), wire] }));
  return true;
}

/** Store (or clear, with undefined) a wire's manual route as one undo step. */
export function setWireVia(id: string, via: Wire["via"]) {
  commit((c) => {
    const w = c.wires.find((x) => x.id === id);
    if (!w || (!via && !w.via)) return c;
    return { ...c, wires: c.wires.map((x) => (x.id === id ? withVia(x, via) : x)) };
  });
}

/**
 * Give wires a tag colour and/or a name (null clears it) as one undo step. With `wholeSignal`, every
 * wire leaving the same output pin as each listed wire gets it too (one signal, one name).
 */
export function setWireTags(ids: readonly string[], patch: { tag?: WireTag | null; label?: string | null }, opts: { wholeSignal?: boolean } = {}) {
  commit((c) => {
    const set = new Set(ids);
    if (opts.wholeSignal) for (const id of ids) for (const w of signalWires(c, id)) set.add(w.id);
    return withWireTags(c, set, patch);
  });
}

/** Live (mid-drag) variant of setWireVia: call between beginGesture() and endGesture(). */
export function setWireViaLive(id: string, via: Wire["via"]) {
  live((c) => ({ ...c, wires: c.wires.map((x) => (x.id === id ? withVia(x, via) : x)) }));
}

function withVia(w: Wire, via: Wire["via"]): Wire {
  if (via && via.length) return { ...w, via };
  if (!w.via) return w;
  const { via: _drop, ...rest } = w;
  return rest;
}

/**
 * Move one end of an existing wire to another pin (drag a wire end, FigJam / Logisim style).
 * The manual route is dropped (it belonged to the old pins). An input keeps a single driver.
 */
export function reattachWire(id: string, end: "from" | "to", pin: PinRef) {
  const w = activeCircuit().wires.find(x => x.id === id);
  return !!w && reconnectWire(id, end === "from" ? pin : w.from, end === "to" ? pin : w.to);
}

/** Reconnect either or both ends atomically, retaining the wire's identity and one Undo step. */
export function reconnectWire(id: string, from: PinRef, to: PinRef) {
  const s = editor.get(), c = activeCircuit(s), w = c.wires.find(x => x.id === id);
  if (!w || (samePin(w.from, from) && samePin(w.to, to))) return false;
  const assessment = assessConnection(s.project, c, from, to, { ignoreWireId: id });
  if (!assessment.ok || !assessment.from || !assessment.to) return false;
  const next: Wire = withVia({ ...w, from: assessment.from.ref, to: assessment.to.ref }, undefined);
  commit(c => ({ ...c, wires: c.wires.filter(x => x.id === id || !samePin(x.to, next.to)).map(x => x.id === id ? next : x) }));
  return true;
}

const shiftVia = (via: Wire["via"], dx: number, dy: number) => via?.map((p) => ({ x: p.x + dx, y: p.y + dy }));

/** Move the selection by whole grid cells (arrow keys). Wires with both ends inside keep their shape. */
export function nudgeSelection(dx: number, dy: number) {
  const s = editor.get();
  const sel = new Set(s.selection);
  if (!sel.size) return;
  commit((c) => {
    const moved = new Set(c.parts.filter((p) => sel.has(p.id) && !p.locked).map((p) => p.id));
    return {
      ...c,
      parts: c.parts.map((p) => (moved.has(p.id) ? { ...p, x: p.x + dx, y: p.y + dy } : p)),
      notes: c.notes.map((n) => (sel.has(n.id) ? { ...n, x: n.x + dx, y: n.y + dy } : n)),
      wires: c.wires.map((w) => (w.via && moved.has(w.from.part) && moved.has(w.to.part) ? { ...w, via: shiftVia(w.via, dx, dy) } : w)),
    };
  });
}

export function deleteSelection() {
  const s = editor.get();
  const sel = new Set(s.selection);
  if (!sel.size) return;
  const c = activeCircuit(s);
  const locked = new Set(c.parts.filter((p) => p.locked).map((p) => p.id));
  commit(
    (c) => ({
      ...c,
      parts: c.parts.filter((p) => !sel.has(p.id) || locked.has(p.id)),
      notes: c.notes.filter((n) => !sel.has(n.id)),
      wires: c.wires.filter((w) => !sel.has(w.id) && !((sel.has(w.from.part) && !locked.has(w.from.part)) || (sel.has(w.to.part) && !locked.has(w.to.part)))),
    }),
    { selection: [] },
  );
}

export function rotateSelection(dir: 1 | -1 = 1) {
  const s = editor.get();
  const sel = new Set(s.selection);
  commit((c) => ({
    ...c,
    parts: c.parts.map((p) => {
      if (!sel.has(p.id) || p.locked) return p;
      const g = partGeom(p, s.project);
      const before = partBounds(p, s.project);
      const rot = (((p.rot + dir) % 4) + 4) % 4 as Rot;
      const after = { w: rot % 2 ? g.h : g.w, h: rot % 2 ? g.w : g.h };
      // rotate around the body centre
      return { ...p, rot, x: Math.round(p.x + (before.w - after.w) / 2), y: Math.round(p.y + (before.h - after.h) / 2) };
    }),
  }));
}

export function setProp(partId: string, key: string, value: number | string | boolean) {
  commit((c, project) => ({
    ...c,
    parts: c.parts.map((p) => {
      if (p.id !== partId) return p;
      const next = { ...p, props: { ...p.props, [key]: value } };
      // Resize a switch bank around its contact, keeping the wire and
      // manual waypoints in place even on a rotated part.
      if (p.kind === "const" && (key === "display" || key === "bits")) {
        const before = placedPins(p, project)[0]!.pos;
        const after = placedPins(next, project)[0]!.pos;
        next.x += before.x - after.x;
        next.y += before.y - after.y;
      }
      return next;
    }),
  }));
  pruneDanglingWires();
}

export function setLabel(partId: string, label: string) {
  commit((c) => ({ ...c, parts: c.parts.map((p) => (p.id === partId ? { ...p, label } : p)) }));
}

export function pruneDanglingWires() {
  const s = editor.get();
  const c = activeCircuit(s);
  const pins = new Map(c.parts.map((p) => [p.id, new Set(partGeom(p, s.project).pins.map((x) => x.id))]));
  const ok = (r: PinRef) => pins.get(r.part)?.has(r.pin);
  const wires = c.wires.filter((w) => ok(w.from) && ok(w.to));
  if (wires.length !== c.wires.length) {
    editor.set({ project: withCircuit(s.project, s.active, (c) => ({ ...c, wires })) });
  }
}

/* ---------- Clipboard ---------- */

let clipboard: SelectionClipboard | null = null;

export function copySelection() {
  const s = editor.get();
  const next = captureSelection(s.project, activeCircuit(s), s.selection);
  if (!next) return 0;
  clipboard = next;
  return next.parts.length + next.notes.length;
}

export interface GridBox { x0: number; y0: number; x1: number; y1: number }
/** Where a paste lands: given the pasted bounds (grid units), how far to move it. */
export type PastePlacement = (bounds: GridBox) => { dx: number; dy: number };

export function paste(offset = 2, place?: PastePlacement) {
  if (!clipboard) return false;
  const next = applyPaste(clipboard, offset, place);
  if (next) clipboard = next;
  return !!next;
}

/** What Copy holds in this window (the system clipboard mirrors it for other tabs). */
export const clipboardContents = () => clipboard;

/** Paste a copy that came from elsewhere (another tab or window); it becomes this window's clipboard. */
export function pasteFrom(source: SelectionClipboard, offset = 2, place?: PastePlacement) {
  clipboard = source;
  return paste(offset, place);
}

/** Move a prepared paste as one block (parts, notes and manual wire routes), e.g. into view. */
function placePaste(next: SelectionClipboard, project: Project, place: PastePlacement): SelectionClipboard {
  const lookup = { ...project, circuits: { ...project.circuits, ...next.circuits } };
  const boxes = [...next.parts.map((part) => partBounds(part, lookup)), ...next.notes.map((note) => ({ x: note.x, y: note.y, w: 14, h: 6 }))];
  if (!boxes.length) return next;
  const { dx, dy } = place({
    x0: Math.min(...boxes.map((b) => b.x)),
    y0: Math.min(...boxes.map((b) => b.y)),
    x1: Math.max(...boxes.map((b) => b.x + b.w)),
    y1: Math.max(...boxes.map((b) => b.y + b.h)),
  });
  return shiftPaste(next, dx, dy);
}

function shiftPaste(next: SelectionClipboard, dx: number, dy: number): SelectionClipboard {
  if (!dx && !dy) return next;
  return {
    ...next,
    parts: next.parts.map((part) => ({ ...part, x: part.x + dx, y: part.y + dy })),
    notes: next.notes.map((note) => ({ ...note, x: note.x + dx, y: note.y + dy })),
    wires: next.wires.map((wire) => (wire.via ? { ...wire, via: shiftVia(wire.via, dx, dy) } : wire)),
  };
}

/** New parts never land on top of old ones: the pasted block slides, as one, to the nearest clear spot. */
function clearPaste(next: SelectionClipboard, project: Project, circuit: Circuit): SelectionClipboard {
  const lookup = { ...project, circuits: { ...project.circuits, ...next.circuits } };
  const { dx, dy } = clearOffset(next.parts.map((part) => partBounds(part, lookup)), takenBoxes(circuit.parts, project));
  return shiftPaste(next, dx, dy);
}

function applyPaste(source: SelectionClipboard, offset: number, place?: PastePlacement): SelectionClipboard | null {
  const s = editor.get();
  const prepared = preparePaste(source, s.project, offset);
  const placed = place ? placePaste(prepared, s.project, place) : prepared;
  // An Alt-drag copy (offset 0) is positioned by the hand; every other paste and duplicate is nudged clear.
  const next = offset ? clearPaste(placed, s.project, activeCircuit(s)) : placed;
  if (pasteWouldRecurse(next, s.project, s.active)) {
    toast(recursivePasteWarning(s.locale), "warn");
    return null;
  }
  const { parts, wires, notes } = next;
  commit((c, p) => ({
    ...p,
    circuits: {
      ...p.circuits,
      ...next.circuits,
      [c.id]: { ...c, parts: [...c.parts, ...parts], wires: [...c.wires, ...wires], notes: [...c.notes, ...notes] },
    },
  }), { selection: [...parts.map((part) => part.id), ...notes.map((note) => note.id)] });
  return next;
}

export function duplicateSelection(offset = 2) {
  const s = editor.get();
  const source = captureSelection(s.project, activeCircuit(s), s.selection);
  if (source) applyPaste(source, offset);
}

export function selectAll() {
  const c = activeCircuit();
  editor.set({ selection: [...c.parts.map((p) => p.id), ...c.notes.map((n) => n.id)] });
}

/* ---------- Notes ---------- */

export function addNote(x: number, y: number) {
  const id = uid("t_");
  commit((c) => ({ ...c, notes: [...c.notes, { id, x: Math.round(x), y: Math.round(y), text: "", color: "#fde68a" }] }), { selection: [id] });
  return id;
}

export function setNoteText(id: string, text: string) {
  commit((c) => ({ ...c, notes: c.notes.map((n) => (n.id === id ? { ...n, text } : n)) }));
}

/* ---------- Chips ---------- */

/**
 * Switches, buttons, clocks, lights and displays are how you drive and read a chip, so they stay on the
 * board when a selection becomes a chip: the chip gets a pin for each one and they stay wired to it.
 */
export function staysOutsideChip(part: Part) {
  return LIBRARY[part.kind]?.category === "io" && part.kind !== "const";
}

/** Figma-style "create component": turn the selection into a reusable chip. */
export function makeChipFromSelection(name: string) {
  const s = editor.get();
  const c = activeCircuit(s);
  const sel = new Set(s.selection.filter((id) => c.parts.some((p) => p.id === id && !p.locked && !staysOutsideChip(p))));
  if (!sel.size) return null;
  const inside = c.parts.filter((p) => sel.has(p.id));
  const bounds = inside.map((p) => partBounds(p, s.project));
  const minX = Math.min(...bounds.map((b) => b.x));
  const maxX = Math.max(...bounds.map((b) => b.x + b.w));
  const minY = Math.min(...bounds.map((b) => b.y));
  const maxY = Math.max(...bounds.map((b) => b.y + b.h));

  const chipId = uid("c_");
  const instId = uid("n_");
  const innerParts: Part[] = inside.map((p) => ({ ...p, x: p.x - minX + 10, y: p.y - minY + 2 }));
  const innerWires: Wire[] = [];
  const outerWires: Wire[] = [];
  const inMap = new Map<string, Part>();
  const outMap = new Map<string, Part>();
  const width = (r: PinRef) => {
    const part = c.parts.find((p) => p.id === r.part);
    return part ? (partGeom(part, s.project).pins.find((x) => x.id === r.pin)?.width ?? 1) : 1;
  };
  let inRow = 0;
  let outRow = 0;
  for (const w of c.wires) {
    const a = sel.has(w.from.part);
    const b = sel.has(w.to.part);
    if (a && b) innerWires.push(w.via ? { ...w, via: shiftVia(w.via, 10 - minX, 2 - minY) } : w);
    else if (!a && b) {
      const key = `${w.from.part}:${w.from.pin}`;
      let bp = inMap.get(key);
      if (!bp) {
        const wd = width(w.from);
        const src = c.parts.find((p) => p.id === w.from.part);
        bp = {
          id: uid("n_"),
          kind: wd > 1 ? "number" : "switch",
          x: 0,
          y: 2 + inRow * 3,
          rot: 0,
          props: wd > 1 ? { bits: wd } : {},
          label: src?.label || `in${inRow}`,
        };
        inRow++;
        inMap.set(key, bp);
        innerParts.push(bp);
        outerWires.push({ id: uid("w_"), from: w.from, to: { part: instId, pin: bp.id } });
      }
      innerWires.push({ id: uid("w_"), from: { part: bp.id, pin: "o" }, to: w.to });
    } else if (a && !b) {
      const key = `${w.from.part}:${w.from.pin}`;
      let bp = outMap.get(key);
      if (!bp) {
        const wd = width(w.from);
        const dst = c.parts.find((p) => p.id === w.to.part);
        bp = {
          id: uid("n_"),
          kind: wd > 1 ? "probe" : "led",
          x: maxX - minX + 18,
          y: 2 + outRow * 3,
          rot: 0,
          props: wd > 1 ? { bits: wd } : {},
          label: dst?.label || `out${outRow}`,
        };
        outRow++;
        outMap.set(key, bp);
        innerParts.push(bp);
        innerWires.push({ id: uid("w_"), from: w.from, to: { part: bp.id, pin: "i" } });
      }
      outerWires.push({ id: uid("w_"), from: { part: instId, pin: bp.id }, to: w.to });
    }
  }
  // A standalone selection has no crossing wires to tell us its interface.
  // Expose its free ends, leaving internally driven and optional pins alone.
  if (!outerWires.length) {
    const occupied = new Set(innerWires.flatMap(w=>[w.from,w.to]).map(ref=>ref.part+":"+ref.pin));
    for (const part of inside) {
      for (const pin of partGeom(part,s.project).pins) {
        if (pin.pull !== undefined || occupied.has(part.id+":"+pin.id)) continue;
        const input=pin.dir==="in";
        const row=input?inRow++:outRow++;
        const id=uid("n_");
        innerParts.push({
          id,kind: input?(pin.width>1?"number":"switch"):(pin.width>1?"probe":"led"),
          label:pin.label || (input?"in":"out")+row,
          x:input?0:maxX-minX+18, y:2+4*row,rot:0,props:pin.width>1?{bits:pin.width}:{}
        });
        const end={part:part.id,pin:pin.id};
        innerWires.push({id:uid("w_"),from:input?{part:id,pin:"o"}:end,to:input?end:{part:id,pin:"i"}});
      }
    }
  }
  const chip: Circuit = {
    id: chipId,
    name,
    parts: innerParts,
    wires: innerWires,
    notes: [],
    isChip: true,
    color: CHIP_COLORS[Object.values(s.project.circuits).filter((x) => x.isChip).length % CHIP_COLORS.length],
    glyph: name.slice(0, 4).toUpperCase(),
  };
  const inst: Part = {
    id: instId,
    kind: "chip",
    x: Math.round((minX + maxX) / 2 - 3),
    y: Math.round((minY + maxY) / 2 - 2),
    rot: 0,
    props: { circuit: chipId },
  };
  commit(
    (cur, p) => ({
      ...p,
      circuits: {
        ...p.circuits,
        [chipId]: chip,
        [cur.id]: {
          ...cur,
          parts: [...cur.parts.filter((x) => !sel.has(x.id)), inst],
          wires: [...cur.wires.filter((w) => !sel.has(w.from.part) && !sel.has(w.to.part)), ...outerWires],
        },
      },
    }),
    { selection: [instId] },
  );
  return chipId;
}

/** Save the current circuit as a reusable chip (copy), keeping your workspace. */
export function saveCircuitAsChip(name: string) {
  const s = editor.get();
  const c = activeCircuit(s);
  const { inputs, outputs } = chipBoundary(c);
  if (!inputs.length && !outputs.length) return null;
  const id = uid("c_");
  const chip: Circuit = {
    ...structuredClone(c),
    id,
    name,
    isChip: true,
    color: CHIP_COLORS[Object.values(s.project.circuits).filter((x) => x.isChip).length % CHIP_COLORS.length],
    glyph: name.slice(0, 4).toUpperCase(),
  };
  chip.parts = chip.parts.map((p) => ({ ...p, locked: false }));
  commit((_c, p) => ({ ...p, circuits: { ...p.circuits, [id]: chip } }));
  return id;
}

/** Where you were looking in each circuit you stepped into a chip from: coming back puts you there again. */
const returnCameras = new Map<string, Camera>();

export function enterChip(partId: string) {
  const s = editor.get();
  const part = activeCircuit(s).parts.find((p) => p.id === partId);
  if (!part || part.kind !== "chip") return;
  const cid = String(part.props.circuit);
  if (!s.project.circuits[cid]) return;
  returnCameras.set(s.active, s.camera);
  editor.set({ active: cid, trail: [...s.trail, s.active], instanceTrail: [...s.instanceTrail, partId], selection: [] });
  requestFit();
}

export function openCircuit(id: string) {
  const s = editor.get();
  if (!s.project.circuits[id] || id === s.active) return;
  const ancestor = s.trail.indexOf(id);
  const path = firstInstancePath(s.project, id);
  const camera = ancestor >= 0 ? returnCameras.get(id) : undefined;
  editor.set({ active: id, trail: ancestor >= 0 ? s.trail.slice(0, ancestor) : path?.circuits ?? [s.project.main], instanceTrail: ancestor >= 0 ? s.instanceTrail.slice(0, Math.max(0, s.instanceTrail.length - (s.trail.length - ancestor))) : path?.instances ?? [], selection: [], ...(camera ? { camera } : {}) });
  if (!camera) requestFit();
}

export function exitChip() {
  const s = editor.get();
  const back = s.trail[s.trail.length - 1];
  if (!back) return;
  const camera = returnCameras.get(back);
  editor.set({ active: back, trail: s.trail.slice(0, -1), instanceTrail: s.instanceTrail.slice(0, -1), selection: [], ...(camera ? { camera } : {}) });
  if (!camera) requestFit();
}

export function updateChipMeta(id: string, patch: Partial<Pick<Circuit, "name" | "color" | "glyph">>) {
  commit((_c, p) => ({ ...p, circuits: { ...p.circuits, [id]: { ...p.circuits[id]!, ...patch } } }));
}

export function deleteChipDefinition(id: string) {
  const s = editor.get();
  const used = Object.values(s.project.circuits).some((c) => c.parts.some((p) => p.kind === "chip" && p.props.circuit === id));
  if (used) return false;
  commit((_c, p) => {
    const circuits = { ...p.circuits };
    delete circuits[id];
    return { ...p, circuits };
  });
  return true;
}

/* ---------- Camera ---------- */

let fitRequested = 0;
export const fitSignal = { get: () => fitRequested };
export function requestFit() {
  fitRequested++;
  editor.set({});
}

let viewFallback: ReturnType<typeof setTimeout> | undefined;

export function setView(view: ViewMode) {
  const s = editor.get();
  if (view === (s.viewLeaving ?? s.view)) return;
  clearTimeout(viewFallback);
  // 3D → 2D: let the 3D view fly to a top-down frame first, then swap (see finishView)
  const animated = typeof matchMedia === "function" && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (view === "2d" && (s.view === "iso" || s.view === "3d") && animated && s.view3dReady) {
    editor.set({ viewLeaving: view, quickAdd: null });
    // safety net: if no 3D view answers, switch anyway
    viewFallback = setTimeout(() => {
      if (editor.get().viewLeaving === view) finishView();
    }, 1600);
    return;
  }
  editor.set({ view, viewLeaving: null, viewFrom: s.view, quickAdd: null, ...(view === "pcb" ? { placing: null } : {}), ...(view !== "2d" && view !== s.view ? { view3dReady: false } : {}) });
}

/** Complete a pending view switch (called by the 3D view once its camera reached the top-down frame). */
export function finishView(camera?: Camera) {
  const s = editor.get();
  const to = s.viewLeaving;
  if (!to) return;
  clearTimeout(viewFallback);
  editor.set({ view: to, viewFrom: s.view, viewLeaving: null, quickAdd: null, view3dReady: false, ...(camera ? { camera } : {}) });
}

/** Advance to the next rising clock edge, so one Step is one whole visible clock cycle. */
export function stepClock() {
  engine.tick();
  if (engine.ticks % 2 === 0) engine.tick();
}

/** Rising edges since the last reset: the cycle number people see. */
export const clockCycles = () => Math.ceil(engine.ticks / 2);

export function loadProject(project: Project, opts: { fit?: boolean; view?: ViewMode; machine?: boolean } = {}) {
  const restored = restoreLegacyGateSymbols(project);
  const view = opts.view ?? "2d";
  editor.set({
    project: restored,
    active: project.main,
    trail: [],
    instanceTrail: [],
    selection: [],
    past: restored === project ? [] : [project],
    future: [],
    screen: "editor",
    machineMode: opts.machine ? "level" : undefined,
    quickAdd: null,
    view,
    placing: null,
    partsDrawer: false,
    viewFrom: view,
    view3dReady: false,
    viewLeaving: null,
  });
  if (opts.fit !== false) requestFit();
}
