import { circuitGates } from "../canvas/partDelay";
import { LIBRARY, partGeom } from "../model/library";
import { partBounds } from "../model/geometry";
import type { Circuit, ChipVersion, Part, Project, Wire } from "../model/types";
import { circuitArea } from "../sim/area";
import { circuitTiming } from "../sim/timing";
import { chipLoopText } from "./chipLoopCopy";
import { activeCircuit, commit, editor, makeChipFromSelection, staysOutsideChip, toast } from "./editor";
import { uid } from "./store";
import { revealRegion } from "../canvas/place";

/*
 * The reusable-block loop, like a factory game: build something once, make it a chip in one
 * gesture, reuse it everywhere, improve it once and every copy upgrades, stamp it out in bulk.
 */

/** What a chip costs right now: gates, slowest path and silicon area. */
export function chipMetrics(circuit: Circuit, project: Project): Omit<ChipVersion, "v" | "at"> {
  return {
    gates: circuitGates(circuit, project),
    ps: Math.round(circuitTiming(circuit, project).slowestPs),
    um2: Math.round(circuitArea(circuit, project) * 10) / 10,
  };
}

/** How many placed copies of a chip exist anywhere in the project. */
export function chipUses(project: Project, chipId: string) {
  let n = 0;
  for (const circuit of Object.values(project.circuits)) for (const part of circuit.parts) if (part.kind === "chip" && part.props.circuit === chipId) n++;
  return n;
}

/** A name from what the chip produces ("Sum + Carry"), so making a chip never stops to ask. */
export function autoChipName(circuit: Circuit, selected: ReadonlySet<string>, project: Project, locale: Parameters<typeof chipLoopText>[0]) {
  const labels: string[] = [];
  for (const wire of circuit.wires) {
    if (!selected.has(wire.from.part) || selected.has(wire.to.part)) continue;
    const label = circuit.parts.find((part) => part.id === wire.to.part)?.label;
    if (label && !labels.includes(label)) labels.push(label);
  }
  // A selection that holds its own lights is named after them, top to bottom ("S + Cout").
  if (!labels.length)
    for (const part of [...circuit.parts].sort((a, b) => a.y - b.y || a.x - b.x))
      if (selected.has(part.id) && LIBRARY[part.kind]?.boundary === "output" && part.label && !labels.includes(part.label)) labels.push(part.label);
  if (labels.length) return labels.slice(0, 2).join(" + ") + (labels.length > 2 ? " …" : "");
  const count = Object.values(project.circuits).filter((c) => c.isChip).length + 1;
  return `${chipLoopText(locale, "chip")} ${count}`;
}

/** The word on a chip's face: a short name whole ("ALU", "COUNTER"), a longer one by its initials ("Full adder" → "FA"). */
export function chipGlyph(name: string) {
  const clean = name.trim();
  if (clean.length <= 8) return clean.toUpperCase();
  const words = clean.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  return (words.length > 1 ? words.map((word) => [...word][0]).join("") : [...clean].slice(0, 4).join("")).slice(0, 4).toUpperCase();
}

/** The chip whose name field should take the keyboard next, so a new chip can be named by just typing. */
let renameNext: string | null = null;
export function takeChipRename(chipId: string) {
  if (renameNext !== chipId) return false;
  renameNext = null;
  return true;
}

/** One gesture: the selection becomes a chip named after its outputs, recorded as version 1. */
export function makeChipNow(): string | null {
  const s = editor.get();
  const circuit = activeCircuit(s);
  const movable = circuit.parts.filter((part) => s.selection.includes(part.id) && !part.locked);
  if (!movable.length) return null;
  // Switches and lights stay on the board as the chip's pins; a selection of only those has no inside.
  const selected = new Set(movable.filter((part) => !staysOutsideChip(part)).map((part) => part.id));
  if (!selected.size) {
    toast(chipLoopText(s.locale, "onlyIo"), "warn");
    return null;
  }
  const name = autoChipName(circuit, selected, s.project, s.locale);
  const chipId = makeChipFromSelection(name);
  if (!chipId) return null;
  const project = editor.get().project;
  const chip = project.circuits[chipId]!;
  editor.set({ project: { ...project, circuits: { ...project.circuits, [chipId]: { ...chip, glyph: chipGlyph(name), versions: [{ v: 1, at: Date.now(), ...chipMetrics(chip, project) }] } } } });
  renameNext = chipId;
  toast(chipLoopText(s.locale, "made", { name }), "ok");
  return chipId;
}

/** "18% faster · 6% smaller" between two versions; unchanged costs say nothing. */
export function versionDelta(before: Omit<ChipVersion, "v" | "at">, after: Omit<ChipVersion, "v" | "at">, locale: Parameters<typeof chipLoopText>[0]) {
  const parts: string[] = [];
  const pct = (a: number, b: number) => (a > 0 ? Math.round((Math.abs(b - a) / a) * 100) : 0);
  const speed = pct(before.ps, after.ps);
  if (speed) parts.push(chipLoopText(locale, after.ps < before.ps ? "faster" : "slower", { n: speed }));
  const size = pct(before.um2, after.um2);
  if (size) parts.push(chipLoopText(locale, after.um2 < before.um2 ? "smaller" : "larger", { n: size }));
  return parts;
}

let entered = new Map<string, Circuit>();
let previousActive = "";

/**
 * Upgrade-everywhere: every copy of a chip already uses its one definition. When you leave a chip
 * whose inside changed, record the new version and say what every copy just gained.
 */
export function installChipVersions() {
  previousActive = editor.get().active;
  editor.subscribe(() => {
    const s = editor.get();
    if (s.active === previousActive) return;
    const left = previousActive;
    previousActive = s.active;
    const arriving = s.project.circuits[s.active];
    if (arriving?.isChip) entered.set(s.active, arriving);
    const before = entered.get(left);
    const now = s.project.circuits[left];
    entered.delete(left);
    if (!before || !now?.isChip || now === before) return;
    const metrics = chipMetrics(now, s.project);
    const history = now.versions ?? [{ v: 1, at: Date.now(), ...chipMetrics(before, s.project) }];
    const last = history[history.length - 1]!;
    if (last.gates === metrics.gates && last.ps === metrics.ps && last.um2 === metrics.um2) return;
    const version: ChipVersion = { v: last.v + 1, at: Date.now(), ...metrics };
    editor.set({ project: { ...s.project, circuits: { ...s.project.circuits, [left]: { ...now, versions: [...history, version] } } } });
    const uses = chipUses(s.project, left);
    const pieces = [chipLoopText(s.locale, "upgraded", { name: now.name, v: version.v }), ...versionDelta(last, metrics, s.locale)];
    if (uses) pieces.push(uses === 1 ? chipLoopText(s.locale, "usedOnce") : chipLoopText(s.locale, "usedIn", { n: uses }));
    toast(pieces.join(" · "), "ok");
  });
}

/** Output → input pin pairs that chain copies like a real array (carry, data, generic in/out). */
const CHAIN: readonly [string, string][] = [
  ["cout", "cin"],
  ["co", "ci"],
  ["carry", "carry in"],
  ["q", "d"],
  ["out", "in"],
  ["y", "a"],
];

/** Which output of one copy feeds which input of the next, by pin label. */
export function chainPins(part: Part, project: Project): { from: string; to: string; fromLabel: string; toLabel: string }[] {
  const pins = partGeom(part, project).pins;
  const label = (pin: (typeof pins)[number]) => (pin.label ?? pin.id).toLowerCase();
  const links: { from: string; to: string; fromLabel: string; toLabel: string }[] = [];
  for (const out of pins.filter((pin) => pin.dir === "out")) {
    const name = label(out);
    const partner = CHAIN.find(([o]) => o === name)?.[1];
    const into = pins.find((pin) => pin.dir === "in" && pin.width === out.width && (label(pin) === partner || (!partner && label(pin) === name)));
    if (into) links.push({ from: out.id, to: into.id, fromLabel: out.label ?? out.id, toLabel: into.label ?? into.id });
  }
  return links;
}

/**
 * The repeat stamp: N copies stacked under the selected part, each one's carry/data output wired to
 * the next one's input, as one undoable step. Returns how many copies were added.
 */
export function repeatPart(partId: string, total: number): number {
  const s = editor.get();
  const circuit = activeCircuit(s);
  const part = circuit.parts.find((candidate) => candidate.id === partId);
  if (!part || part.locked || total < 2) return 0;
  const g = partGeom(part, s.project);
  // Room under each copy for its caption ("5 gates · 69 ps") and a clear lane for the chain wire.
  const step = (part.rot % 2 === 0 ? g.h : g.w) + 4;
  const links = chainPins(part, s.project);
  const copies: Part[] = [];
  const wires: Wire[] = [];
  // Stack under the original; if that column is taken (parts or notes), use the first free one to the right.
  const width = part.rot % 2 === 0 ? g.w : g.h;
  const taken = [
    ...circuit.parts.filter((other) => other.id !== part.id).map((other) => partBounds(other, s.project)),
    ...circuit.notes.map((note) => ({ x: note.x, y: note.y, w: 14, h: 10 })),
  ];
  const free = (x: number) => {
    for (let i = 1; i < total; i++) {
      const y = part.y + step * i;
      if (taken.some((b) => x < b.x + b.w + 1 && b.x < x + width + 1 && y < b.y + b.h + 1 && b.y < y + step - 1)) return false;
    }
    return true;
  };
  let column = part.x;
  for (let tries = 0; tries < 60 && !free(column); tries++) column += width + 2;
  let previous = part;
  for (let i = 1; i < total; i++) {
    const copy: Part = { ...part, id: uid("n_"), x: column, y: part.y + step * i, label: part.label ? `${part.label}${i}` : undefined };
    copies.push(copy);
    for (const link of links) wires.push({ id: uid("w_"), from: { part: previous.id, pin: link.from }, to: { part: copy.id, pin: link.to } });
    previous = copy;
  }
  commit((c) => ({ ...c, parts: [...c.parts, ...copies], wires: [...c.wires, ...wires] }), { selection: [part.id, ...copies.map((copy) => copy.id)] });
  const last = copies[copies.length - 1];
  if (last) revealRegion({ x0: column - 2, y0: part.y - 1, x1: column + width + 2, y1: last.y + step });
  const chain = links[0] ? chipLoopText(s.locale, "chained", { from: links[0].fromLabel, to: links[0].toLabel }) : "";
  toast(chipLoopText(s.locale, "repeated", { n: copies.length, chain }), "ok");
  return copies.length;
}
