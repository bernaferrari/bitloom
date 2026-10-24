import { LIBRARY } from "../model/library";
import { placedPins } from "../model/geometry";
import type { Circuit, Part, Project, Vec } from "../model/types";

/*
 * Circuit physics: the shared, honest facts the 2D and 3D layers draw (see DESIGN-SYSTEM.md).
 * Nothing here changes the simulation; it only observes it.
 */

/** Placed pins per part object (a part is immutable: a move makes a new object). Chips also depend on their definition. */
const pinCache = new WeakMap<Part, { circuits: Project["circuits"]; pins: ReturnType<typeof placedPins> }>();
function pinsOf(part: Part, project: Project) {
  const hit = pinCache.get(part);
  if (hit && (part.kind !== "chip" || hit.circuits === project.circuits)) return hit.pins;
  const pins = placedPins(part, project);
  pinCache.set(part, { circuits: project.circuits, pins });
  return pins;
}

/** What the physics layer needs from the engine. */
export interface PhysicsEngine {
  ticks: number;
  netAt(partId: string, pinId: string, dir: "in" | "out"): number;
  value(net: number, width: number): { v: number; u: number };
}

/** Heat halves after this long without activity. */
export const HEAT_HALF_LIFE_MS = 1200;
/** How much one output flip warms a part (heat is 0…1). */
const HEAT_PER_FLIP = 0.28;

/**
 * Switching activity per part, as heat that builds with every output flip and decays over time.
 * Dynamic power in CMOS is proportional to how often a node switches, so warm = busy = power.
 */
export class HeatMeter {
  private heat = new Map<string, number>();
  private last = new Map<string, string>();
  private at = 0;

  /** Read every part's outputs; parts whose outputs changed since the last look warm up. */
  observe(circuit: Circuit, project: Project, engine: PhysicsEngine, now: number) {
    this.cool(now);
    const seen = new Set<string>();
    for (const part of circuit.parts) {
      const def = LIBRARY[part.kind];
      if (part.kind !== "chip" && (!def || def.category === "wiring")) continue;
      let signature = "";
      for (const pin of pinsOf(part, project)) {
        if (pin.spec.dir !== "out") continue;
        const { v, u } = engine.value(engine.netAt(part.id, pin.spec.id, "out"), pin.spec.width);
        signature += `${v}:${u},`;
      }
      if (!signature) continue;
      seen.add(part.id);
      const before = this.last.get(part.id);
      this.last.set(part.id, signature);
      if (before !== undefined && before !== signature) this.heat.set(part.id, Math.min(1, (this.heat.get(part.id) ?? 0) + HEAT_PER_FLIP));
    }
    for (const id of [...this.last.keys()]) if (!seen.has(id)) {
      this.last.delete(id);
      this.heat.delete(id);
    }
  }

  /** Current heat of every warm part, cooled to `now`. */
  read(now: number): ReadonlyMap<string, number> {
    this.cool(now);
    return this.heat;
  }

  get warm() {
    return this.heat.size > 0;
  }

  private cool(now: number) {
    if (this.at && now > this.at) {
      const k = 0.5 ** ((now - this.at) / HEAT_HALF_LIFE_MS);
      for (const [id, h] of this.heat) {
        const next = h * k;
        if (next < 0.02) this.heat.delete(id);
        else this.heat.set(id, next);
      }
    }
    this.at = now;
  }
}

/** Calls `onEdge` once per rising clock edge (the moment every flip-flop samples). */
export class ClockEdges {
  private ticks: number;
  constructor(engine: PhysicsEngine) {
    this.ticks = engine.ticks;
  }
  /** True when the engine crossed at least one rising edge since the last call. */
  rose(engine: PhysicsEngine): boolean {
    const before = this.ticks;
    this.ticks = engine.ticks;
    if (this.ticks < before) return false;
    // Ticks start low: odd counts are rising edges.
    for (let t = before + 1; t <= this.ticks; t++) if (t % 2 === 1) return true;
    return false;
  }
}

/** Parts that receive the clock edge: clocks and every clocked memory. A ROM reads without a clock. */
export function clockedParts(circuit: Circuit): string[] {
  return circuit.parts
    .filter((part) => part.kind === "clock" || (LIBRARY[part.kind]?.category === "memory" && part.kind !== "rom"))
    .map((part) => part.id);
}

export interface PinSpot {
  part: string;
  pin: string;
  /** Grid position of the pin and the direction pointing out of the part. */
  pos: Vec;
  dir: Vec;
}

/** Inputs with no wire: their value is undefined, like an unplugged cable. */
export function loosePlugs(circuit: Circuit, project: Project): PinSpot[] {
  const connected = new Set(circuit.wires.map((wire) => `${wire.to.part}:${wire.to.pin}`));
  const spots: PinSpot[] = [];
  for (const part of circuit.parts) {
    if (part.kind === "tag-recv") continue;
    for (const pin of pinsOf(part, project)) {
      if (pin.spec.dir !== "in" || pin.spec.pull !== undefined || connected.has(`${part.id}:${pin.spec.id}`)) continue;
      spots.push({ part: part.id, pin: pin.spec.id, pos: pin.pos, dir: pin.dir });
    }
  }
  return spots;
}

/**
 * Drivers fighting over one signal: two wires into one input, or two Send tags with the same name.
 * Only drivers that currently disagree spark: that is when real hardware shorts.
 */
/** Inputs with more than one driver, and Send tags sharing a name: the only places drivers can fight. */
const contested = new WeakMap<Circuit, { inputs: [string, PinRefLite[]][]; tags: string[][]; byPart: Map<string, Part> }>();
type PinRefLite = { part: string; pin: string };
function contestedOf(circuit: Circuit) {
  let hit = contested.get(circuit);
  if (hit) return hit;
  const into = new Map<string, PinRefLite[]>();
  for (const wire of circuit.wires) {
    const key = `${wire.to.part}:${wire.to.pin}`;
    const list = into.get(key);
    if (list) list.push(wire.from);
    else into.set(key, [wire.from]);
  }
  const senders = new Map<string, string[]>();
  for (const part of circuit.parts) {
    if (part.kind !== "tag-send" || !part.label) continue;
    const list = senders.get(part.label);
    if (list) list.push(part.id);
    else senders.set(part.label, [part.id]);
  }
  hit = {
    inputs: [...into].filter(([, sources]) => sources.length > 1),
    tags: [...senders.values()].filter((ids) => ids.length > 1),
    byPart: new Map(circuit.parts.map((part) => [part.id, part])),
  };
  contested.set(circuit, hit);
  return hit;
}

export function conflicts(circuit: Circuit, project: Project, engine: PhysicsEngine): PinSpot[] {
  const spots: PinSpot[] = [];
  // Most circuits have no contested input at all: nothing to look at on a clock tick.
  const { inputs, tags, byPart } = contestedOf(circuit);
  if (!inputs.length && !tags.length) return spots;
  const pinOf = (partId: string, pinId: string) => {
    const part = byPart.get(partId);
    return part ? pinsOf(part, project).find((pin) => pin.spec.id === pinId) : undefined;
  };
  const valueOf = (partId: string, pinId: string, dir: "in" | "out") => {
    const pin = pinOf(partId, pinId);
    if (!pin) return null;
    const { v, u } = engine.value(engine.netAt(partId, pinId, dir), pin.spec.width);
    return `${v}:${u}`;
  };
  for (const [key, sources] of inputs) {
    const values = new Set(sources.map((source) => valueOf(source.part, source.pin, "out")));
    if (values.size < 2) continue;
    const [partId, pinId] = key.split(":") as [string, string];
    const pin = pinOf(partId, pinId);
    if (pin) spots.push({ part: partId, pin: pinId, pos: pin.pos, dir: pin.dir });
  }
  for (const ids of tags) {
    const values = new Set(ids.map((id) => valueOf(id, "i", "in")));
    if (values.size < 2) continue;
    for (const id of ids) {
      const pin = pinOf(id, "i");
      if (pin) spots.push({ part: id, pin: "i", pos: pin.pos, dir: pin.dir });
    }
  }
  return spots;
}

/** How long one clock ring lasts at a slow clock (ms). */
export const PULSE_MS = 480;

/**
 * How long one clock ring lasts and how strong it starts, given the time since the previous edge.
 * Every edge still rings, but a fast clock's ring is shorter and fainter, so rings never stack into a
 * thick band. The 3D layer uses the same rule (src/view3d/physics3d.ts).
 */
export function pulseShape(sinceLastEdge: number) {
  const gap = Number.isFinite(sinceLastEdge) && sinceLastEdge > 0 ? sinceLastEdge : Infinity;
  const life = Math.min(PULSE_MS, Math.max(90, gap * 0.8));
  return { life, peak: 0.7 * Math.sqrt(life / PULSE_MS) };
}
