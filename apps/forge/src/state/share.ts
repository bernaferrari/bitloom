import type { Circuit, Note, Part, Project, Vec, Wire } from "../model/types";
import { LIBRARY, mask } from "../model/library";
import { isWireTag, normalizeWireLabel } from "../model/wireTags";
import { Engine } from "../sim/engine";
import { levelById, type Level, type LevelIO } from "../game/levels";
import { runLevel } from "../game/runner";
import { matchesArtGoal } from "../game/bitArtCircuit";
import { repairProject } from "./saves";
import { createStore, uid } from "./store";
import { loadIsa } from "../isa/persist";
import { readSpec, type IsaSpec } from "../isa/spec";
import { MAX_LINK_CHARS, ShareDecodeError, decodeShareBody, encodeShareBody, type CodecOptions, type DecodeFailure } from "./shareCodec";

/*
 * Share links carry a whole project (every circuit, chip and note; never the undo history) in the
 * address itself: `#/s/<body>`. There is no server, so a link is the circuit. Opening one shows it
 * read-only and running; Remix makes a copy of your own.
 *
 * Three kinds:
 * - circuit: a board to look at and remix.
 * - solution: a puzzle board plus the puzzle id ("solved by a friend"), checked again on arrival.
 * - challenge: a teacher's board with only its switches and lights (locked), and the lights'
 *   behaviour as the goal; students build the inside.
 */

export type ShareKind = "circuit" | "solution" | "challenge";

/** What the lights must do, one row per switch combination (first switch is the high bit). */
export interface ChallengeGoal {
  inputs: LevelIO[];
  outputs: LevelIO[];
  rows: number[][];
  artCode?: string;
}

export interface DecodedShare {
  kind: ShareKind;
  project: Project;
  /** Nonzero switch and number positions on the main board. */
  inputs?: Record<string, number>;
  levelId?: string;
  goal?: ChallengeGoal;
  /** The project's own instruction set (src/isa), when it is a CPU with one. */
  isa?: IsaSpec;
}

interface Payload {
  f: "forge";
  k: ShareKind;
  p: unknown;
  s?: Record<string, number>;
  l?: string;
  g?: ChallengeGoal;
  /** Optional, added later: older links simply don't have it, and older Forges ignore it. */
  i?: IsaSpec;
}

/* ---------- Limits ---------- */

const MAX_CIRCUITS = 512;
const MAX_PARTS = 20_000;
const MAX_TOTAL_PARTS = 60_000;
const MAX_INSTANCES = 200_000;
const MAX_VIA = 512;
const MAX_TEXT = 4_000;
const MAX_NAME = 200;
export const CHALLENGE_MAX_BITS = 8;

/* ---------- Packing ---------- */

/** Drop what a fresh open fills back in (ids, timestamps, defaults), so links stay short. */
function packPart(part: Part): Partial<Part> {
  const { rot, props, ...rest } = part;
  return { ...rest, ...(rot ? { rot } : {}), ...(props && Object.keys(props).length ? { props } : {}) };
}

function packProject(p: Project) {
  const circuits: Record<string, unknown> = {};
  for (const [id, c] of Object.entries(p.circuits)) {
    circuits[id] = { ...c, parts: c.parts.map(packPart) };
  }
  return { name: p.name, main: p.main, circuits };
}

/* ---------- Validation ---------- */

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const finite = (v: unknown, limit = 1e6) => typeof v === "number" && Number.isFinite(v) && Math.abs(v) <= limit;
const shortString = (v: unknown, max = MAX_NAME): v is string => typeof v === "string" && v.length <= max;

class Invalid extends Error {
  constructor(readonly reason: DecodeFailure = "malformed") {
    super(reason);
  }
}
function fail(reason: DecodeFailure = "malformed"): never {
  throw new Invalid(reason);
}

function readProps(v: unknown): Part["props"] {
  if (v === undefined) return {};
  if (!isObject(v)) fail();
  const props: Part["props"] = {};
  for (const [key, value] of Object.entries(v as Record<string, unknown>)) {
    if (typeof value === "number" ? Number.isFinite(value) : typeof value === "boolean" || shortString(value, 65_536)) props[key] = value as number | string | boolean;
    else fail();
  }
  return props;
}

function readPart(v: unknown): Part {
  if (!isObject(v) || !shortString(v.id, 80) || !shortString(v.kind, 40)) return fail();
  if (v.kind !== "chip" && !LIBRARY[v.kind]) fail();
  if (!finite(v.x) || !finite(v.y)) fail();
  if (v.rot !== undefined && ![0, 1, 2, 3].includes(v.rot as number)) fail();
  if (v.label !== undefined && !shortString(v.label)) fail();
  return {
    id: v.id,
    kind: v.kind,
    x: v.x as number,
    y: v.y as number,
    rot: ((v.rot as number) ?? 0) as Part["rot"],
    ...(v.label !== undefined ? { label: v.label as string } : {}),
    props: readProps(v.props),
    ...(v.locked === true ? { locked: true } : {}),
  };
}

const readPin = (v: unknown) => (isObject(v) && shortString(v.part, 80) && shortString(v.pin, 80) ? { part: v.part, pin: v.pin } : fail());

function readWire(v: unknown): Wire {
  if (!isObject(v) || !shortString(v.id, 80)) return fail();
  let via: Vec[] | undefined;
  if (v.via !== undefined) {
    if (!Array.isArray(v.via) || v.via.length > MAX_VIA) fail();
    via = (v.via as unknown[]).map((p) => (isObject(p) && finite(p.x) && finite(p.y) ? { x: p.x as number, y: p.y as number } : fail()));
  }
  // Tag colour and name are optional and newer: older links have neither, and an unknown colour or a
  // malformed name is dropped rather than refusing the whole link.
  const label = typeof v.label === "string" ? normalizeWireLabel(v.label) : "";
  return {
    id: v.id,
    from: readPin(v.from),
    to: readPin(v.to),
    ...(via ? { via } : {}),
    ...(isWireTag(v.tag) ? { tag: v.tag } : {}),
    ...(label ? { label } : {}),
  };
}

function readNote(v: unknown): Note {
  if (!isObject(v) || !shortString(v.id, 80) || !finite(v.x) || !finite(v.y) || !shortString(v.text, MAX_TEXT)) return fail();
  return { id: v.id, x: v.x as number, y: v.y as number, text: v.text, color: shortString(v.color, 40) ? v.color : "#fde68a", ...(v.compact === true ? { compact: true } : {}) };
}

function readCircuit(id: string, v: unknown): Circuit {
  if (!isObject(v)) return fail();
  const list = (x: unknown, max: number) => (x === undefined ? [] : Array.isArray(x) && x.length <= max ? x : fail("tooBig"));
  const circuit: Circuit = {
    id,
    name: shortString(v.name) ? v.name : id,
    parts: list(v.parts, MAX_PARTS).map(readPart),
    wires: list(v.wires, MAX_PARTS * 4).map(readWire),
    notes: list(v.notes, 2_000).map(readNote),
  };
  if (shortString(v.color, 40)) circuit.color = v.color;
  if (v.isChip === true) circuit.isChip = true;
  if(v.face==="code"||v.face==="bank"||v.face==="math"||v.face==="memory") circuit.face=v.face;
  if (shortString(v.glyph, 12)) circuit.glyph = v.glyph;
  if(isObject(v.design)&&isObject(v.design.ports)&&shortString(v.design.symbol,64)&&/^[01]{0,64}$/.test(v.design.symbol)){
    const ports:NonNullable<Circuit["design"]>["ports"]=Object.create(null);
    for(const p of circuit.parts){
      const item=v.design.ports[p.id];
      if(isObject(item)&&["l","r","t","b"].includes(String(item.side))&&Number.isInteger(item.at)&&Number(item.at)>0&&Number(item.at)<=512)
        ports[p.id]={side:item.side as "l"|"r"|"t"|"b",at:Number(item.at),...(shortString(item.group,30)?{group:item.group}:{})};
    }
    circuit.design={ports,symbol:v.design.symbol};
  }
  if (isObject(v.pinOrder)) {
    const alive = new Set(circuit.parts.map(part => part.id));
    const order = (value: unknown): string[] => Array.isArray(value) ? [...new Set(value.filter((id): id is string => typeof id === "string" && alive.has(id)))].slice(0, circuit.parts.length) : [];
    circuit.pinOrder = { inputs: order(v.pinOrder.inputs), outputs: order(v.pinOrder.outputs) };
  }
  if (v.machineRole === "scan" || v.machineRole === "color") circuit.machineRole = v.machineRole;
  if (Array.isArray(v.versions) && v.versions.length <= 500) {
    circuit.versions = v.versions.filter((x): x is NonNullable<Circuit["versions"]>[number] => isObject(x) && [x.v, x.at, x.gates, x.ps, x.um2].every((n) => finite(n, 1e15)));
  }
  return circuit;
}

/** Placed chips inside chips multiply; a tiny link must never unfold into millions of parts. */
function instanceCount(project: Project): number {
  const memo = new Map<string, number>();
  const visit = (id: string, stack: Set<string>): number => {
    const known = memo.get(id);
    if (known !== undefined) return known;
    const c = project.circuits[id];
    if (!c || stack.has(id)) return 0;
    stack.add(id);
    let n = 0;
    for (const p of c.parts) {
      n += 1;
      if (p.kind === "chip") n += visit(String(p.props.circuit), stack);
      if (n > MAX_INSTANCES) break;
    }
    stack.delete(id);
    memo.set(id, n);
    return n;
  };
  return visit(project.main, new Set());
}

/** Any untrusted project (a link, a file) → a clean project with a fresh id, or a reason it can't open. */
export function readProject(raw: unknown): { ok: true; project: Project } | { ok: false; reason: DecodeFailure } {
  try {
    if (!isObject(raw) || !isObject(raw.circuits) || !shortString(raw.main, 80)) fail();
    const entries = Object.entries(raw.circuits as Record<string, unknown>);
    if (!entries.length) fail();
    if (entries.length > MAX_CIRCUITS) fail("tooBig");
    const circuits: Record<string, Circuit> = {};
    let total = 0;
    for (const [id, c] of entries) {
      if (id.length > 80) fail();
      const circuit = readCircuit(id, c);
      total += circuit.parts.length;
      if (total > MAX_TOTAL_PARTS) fail("tooBig");
      circuits[id] = circuit;
    }
    if (!circuits[raw.main as string]) fail();
    const name = shortString(raw.name) && raw.name.trim() ? raw.name.trim() : "Circuit";
    const project = repairProject({ id: uid("p_"), name, main: raw.main as string, circuits, updatedAt: Date.now() });
    if (instanceCount(project) > MAX_INSTANCES) fail("tooBig");
    // The real simulator is the final judge: if it can't build the board, neither can the editor.
    new Engine().compile(project, project.main);
    return { ok: true, project };
  } catch (error) {
    return { ok: false, reason: error instanceof Invalid ? error.reason : "malformed" };
  }
}

function readGoal(v: unknown): ChallengeGoal | null {
  if (!isObject(v) || !Array.isArray(v.inputs) || !Array.isArray(v.outputs) || !Array.isArray(v.rows)) return null;
  const io = (x: unknown): LevelIO | null => (isObject(x) && shortString(x.label, 40) && x.label && Number.isInteger(x.bits) && (x.bits as number) >= 1 && (x.bits as number) <= CHALLENGE_MAX_BITS ? { label: x.label, bits: x.bits as number } : null);
  const inputs = v.inputs.map(io);
  const outputs = v.outputs.map(io);
  if (!inputs.length || !outputs.length || inputs.length > 16 || outputs.length > 16 || inputs.some((x) => !x) || outputs.some((x) => !x)) return null;
  const bits = (inputs as LevelIO[]).reduce((n, x) => n + (x.bits ?? 1), 0);
  if (bits > CHALLENGE_MAX_BITS || v.rows.length !== 1 << bits) return null;
  const rows = v.rows as unknown[];
  if (!rows.every((r) => Array.isArray(r) && r.length === outputs.length && r.every((n, i) => Number.isInteger(n) && n >= 0 && n < 1 << (outputs[i]!.bits ?? 1)))) return null;
  const goal: ChallengeGoal = { inputs: inputs as LevelIO[], outputs: outputs as LevelIO[], rows: rows as number[][] };
  if (shortString(v.artCode, 64) && matchesArtGoal(v.artCode, goal)) goal.artCode = v.artCode;
  return goal;
}

/* ---------- Encode / decode ---------- */

/** Only persistent input positions travel with a circuit. Momentary buttons start released. */
function inputPositions(project: Project, read: (id: string) => unknown) {
  const positions: [string, number][] = [];
  for (const part of project.circuits[project.main]!.parts) {
    if (part.kind !== "switch" && part.kind !== "number") continue;
    const value = read(part.id);
    if (typeof value !== "number" || !Number.isInteger(value) || value <= 0 || value > 0xffffffff) continue;
    const position = (value & mask(bitsOf(part))) >>> 0;
    if (position) positions.push([part.id, position]);
  }
  return positions.length ? Object.fromEntries(positions) : undefined;
}

export function shareInputs(project: Project, engine: Engine) {
  if (engine.root.circuit.id !== project.main) return;
  return inputPositions(project, (id) => engine.nodeByKey.get(id)?.state.value);
}

export function shareUrl(body: string, base: { origin: string; pathname: string } = location) {
  return `${base.origin}${base.pathname}#/s/${body}`;
}

export type LinkResult = { ok: true; body: string; url: string } | { ok: false; reason: "tooBig" | ChallengeRefusal };

export async function encodeShare(share: Omit<DecodedShare, "project"> & { project: Project }, opts: CodecOptions = {}): Promise<string> {
  const payload: Payload = { f: "forge", k: share.kind, p: packProject(share.project) };
  if (share.kind === "circuit" && share.inputs) payload.s = share.inputs;
  if (share.kind === "solution" && share.levelId) payload.l = share.levelId;
  if (share.kind === "challenge" && share.goal) payload.g = share.goal;
  if (share.isa) payload.i = share.isa;
  return encodeShareBody(payload, opts);
}

/** A ready link for the current project. Too big ⇒ the caller offers a file instead. */
export async function makeShareLink(project: Project, kind: ShareKind = project.levelId ? "solution" : "circuit", opts: CodecOptions & Pick<DecodedShare, "inputs"> = {}): Promise<LinkResult> {
  let share: DecodedShare = { kind, project, levelId: kind === "solution" ? project.levelId : undefined };
  if (kind === "challenge") {
    const challenge = challengeFrom(project);
    if (!challenge.ok) return challenge;
    share = { kind, project: challenge.project, goal: challenge.goal };
  }
  if (kind === "solution" && !share.levelId) share = { kind: "circuit", project };
  if (share.kind === "circuit" && opts.inputs) share.inputs = opts.inputs;
  const isa = loadIsa(project.id);
  if (isa) share = { ...share, isa };
  const body = await encodeShare(share, opts);
  if (body.length > MAX_LINK_CHARS) return { ok: false, reason: "tooBig" };
  return { ok: true, body, url: shareUrl(body) };
}

export async function decodeShare(body: string, opts: CodecOptions = {}): Promise<{ ok: true; share: DecodedShare } | { ok: false; reason: DecodeFailure }> {
  let decoded: unknown;
  try {
    decoded = await decodeShareBody(body, opts);
  } catch (error) {
    return { ok: false, reason: error instanceof ShareDecodeError ? error.reason : "malformed" };
  }
  const raw = decoded;
  if (!isObject(raw) || raw.f !== "forge" || !["circuit", "solution", "challenge"].includes(raw.k as string)) return { ok: false, reason: "malformed" };
  const read = readProject(raw.p);
  if (!read.ok) return read;
  const project = read.project;
  // a broken instruction set never blocks the board it came with
  const isa = raw.i === undefined ? null : readSpec(raw.i);
  const withIsa = <T extends DecodedShare>(share: T): T => (isa ? { ...share, isa } : share);
  if (raw.k === "solution") {
    const level = typeof raw.l === "string" ? levelById(raw.l) : undefined;
    // A puzzle this version doesn't know is still a circuit worth looking at.
    return { ok: true, share: withIsa(level ? { kind: "solution", project, levelId: level.id } : { kind: "circuit", project }) };
  }
  if (raw.k === "challenge") {
    const goal = readGoal(raw.g);
    if (!goal) return { ok: false, reason: "malformed" };
    return { ok: true, share: withIsa({ kind: "challenge", project, goal }) };
  }
  const positions = raw.s;
  const inputs = isObject(positions) ? inputPositions(project, (id) => positions[id]) : undefined;
  return { ok: true, share: withIsa({ kind: "circuit", project, ...(inputs ? { inputs } : {}) }) };
}

/* ---------- Challenges ---------- */

export type ChallengeRefusal = "noSwitches" | "noLights" | "clocked" | "tooWide" | "unplugged";

const INPUT_KINDS = new Set(["switch", "button", "number"]);
const OUTPUT_KINDS = new Set(["led", "probe"]);
const bitsOf = (p: Part) => (p.kind === "number" || p.kind === "probe" ? Math.max(1, Math.min(32, Number(p.props.bits ?? 4) || 1)) : 1);
const byPlace = (a: Part, b: Part) => a.y - b.y || a.x - b.x;

function usesTime(project: Project, id: string, seen = new Set<string>()): boolean {
  const c = project.circuits[id];
  if (!c || seen.has(id)) return false;
  seen.add(id);
  return c.parts.some((p) => p.kind === "clock" || LIBRARY[p.kind]?.category === "memory" || (p.kind === "chip" && usesTime(project, String(p.props.circuit), seen)));
}

/** Give every switch and light a unique name, so the goal can refer to it. */
function nameBoundary(parts: Part[], fallback: string[]): Part[] {
  const used = new Set<string>();
  return parts.map((p, i) => {
    let label = p.label?.trim();
    if (!label || used.has(label)) {
      label = fallback.find((name) => !used.has(name)) ?? `${fallback[0]}${i + 1}`;
    }
    used.add(label);
    return label === p.label ? p : { ...p, label };
  });
}

/** Row order of `runLevel`: every combination, the first input as the highest bits. */
export function challengeRows(inputs: LevelIO[]): number[][] {
  const total = inputs.reduce((n, io) => n + (io.bits ?? 1), 0);
  const rows: number[][] = [];
  for (let n = 0; n < 1 << total; n++) {
    let shift = total;
    rows.push(inputs.map((io) => {
      shift -= io.bits ?? 1;
      return (n >> shift) & ((1 << (io.bits ?? 1)) - 1);
    }));
  }
  return rows;
}

/** Teacher's board → the students' empty board (switches and lights locked) and what the lights must do. */
export function challengeFrom(project: Project): { ok: true; project: Project; goal: ChallengeGoal } | { ok: false; reason: ChallengeRefusal } {
  const main = project.circuits[project.main];
  if (!main) return { ok: false, reason: "noSwitches" };
  const ins = nameBoundary(main.parts.filter((p) => INPUT_KINDS.has(p.kind)).sort(byPlace), ["A", "B", "C", "D", "E", "F", "G", "H"]);
  const outs = nameBoundary(main.parts.filter((p) => OUTPUT_KINDS.has(p.kind)).sort(byPlace), ["Y", "Z", "W", "V", "U", "T", "S", "R"]);
  if (!ins.length) return { ok: false, reason: "noSwitches" };
  if (!outs.length) return { ok: false, reason: "noLights" };
  if (usesTime(project, project.main)) return { ok: false, reason: "clocked" };
  const inputs = ins.map((p) => ({ label: p.label!, bits: bitsOf(p) }));
  const outputs = outs.map((p) => ({ label: p.label!, bits: Math.min(CHALLENGE_MAX_BITS, bitsOf(p)) }));
  if (inputs.reduce((n, io) => n + io.bits, 0) > CHALLENGE_MAX_BITS) return { ok: false, reason: "tooWide" };

  const renamed = new Map([...ins, ...outs].map((p) => [p.id, p]));
  const teacherMain: Circuit = { ...main, parts: main.parts.map((p) => renamed.get(p.id) ?? p) };
  const teacher: Project = { ...project, circuits: { ...project.circuits, [main.id]: teacherMain } };
  const engine = new Engine();
  engine.compile(teacher, teacher.main);
  const rows: number[][] = [];
  for (const row of challengeRows(inputs)) {
    ins.forEach((p, i) => engine.setInput(p.id, row[i]!));
    const out: number[] = [];
    for (const [i, p] of outs.entries()) {
      const width = outputs[i]!.bits;
      const { v, u } = engine.value(engine.netAt(p.id, "i", "in"), width);
      if (u) return { ok: false, reason: "unplugged" };
      out.push(v & ((1 << width) - 1));
    }
    rows.push(out);
  }

  const board: Circuit = {
    id: main.id,
    name: main.name,
    parts: [...ins, ...outs].map((p) => ({ ...p, locked: true })),
    wires: [],
    notes: main.notes,
  };
  return {
    ok: true,
    project: { id: uid("p_"), name: project.name, main: board.id, circuits: { [board.id]: board }, updatedAt: Date.now() },
    goal: { inputs, outputs, rows },
  };
}

/** The goal as a puzzle the existing checker understands. */
export function challengeLevel(goal: ChallengeGoal, name = "Challenge"): Level {
  const table = new Map(challengeRows(goal.inputs).map((row, i) => [row.join(","), goal.rows[i]!]));
  return {
    id: "shared-challenge",
    title: { en: name },
    story: { en: name },
    inputs: goal.inputs,
    outputs: goal.outputs,
    allowed: [],
    chips: [],
    fn: (row) => table.get(row.join(",")) ?? goal.outputs.map(() => 0),
    par: 1,
    chapter: 0,
  };
}

export function checkChallenge(goal: ChallengeGoal, project: Project) {
  return runLevel(challengeLevel(goal, project.name), project);
}

/* ---------- Challenges you started, remembered per project ---------- */

const CHALLENGE_KEY = (projectId: string) => `forge:challenge:${projectId}`;

export function rememberChallenge(projectId: string, goal: ChallengeGoal) {
  try {
    localStorage.setItem(CHALLENGE_KEY(projectId), JSON.stringify(goal));
  } catch {
    /* the card simply won't come back after a reload */
  }
  challengeCache.set(projectId, goal);
}

const challengeCache = new Map<string, ChallengeGoal | null>();
export function storedChallenge(projectId: string): ChallengeGoal | null {
  if (challengeCache.has(projectId)) return challengeCache.get(projectId)!;
  let goal: ChallengeGoal | null = null;
  try {
    const raw = localStorage.getItem(CHALLENGE_KEY(projectId));
    goal = raw ? readGoal(JSON.parse(raw)) : null;
  } catch {
    goal = null;
  }
  challengeCache.set(projectId, goal);
  return goal;
}

/* ---------- Viewing state ---------- */

export interface SharedView extends DecodedShare {
  body: string;
  /** Solutions are checked again on arrival: a board that doesn't solve the puzzle doesn't say it does. */
  solved?: boolean;
}

export const shareView = createStore<{ view: SharedView | null; opening: string | null; notice: DecodeFailure | null }>({ view: null, opening: null, notice: null });
