import { LIBRARY, propsOf } from "../model/library";
import type { Circuit, Part } from "../model/types";
import type { PinDecl } from "./types";

/** A named pin on the circuit under test: a switch, Number In or Clock (in), a Light or Display (out). */
export interface CircuitPin {
  label: string;
  part: Part;
  dir: "in" | "out";
  width: number;
}

export interface BoundPin extends CircuitPin {
  /** The name the tests use (equal to `label`). */
  name: string;
}

export interface CircuitPins {
  inputs: CircuitPin[];
  outputs: CircuitPin[];
  unlabeled: { in: number; out: number };
}

export function pinWidth(part: Part, dir: "in" | "out" = LIBRARY[part.kind]?.boundary === "input" ? "in" : "out"): number {
  const def = LIBRARY[part.kind];
  const pins = def?.geom(propsOf(part)).pins ?? [];
  return pins.find((p) => p.dir === (dir === "in" ? "out" : "in"))?.width ?? 1;
}

export function circuitPins(circuit: Circuit): CircuitPins {
  const result: CircuitPins = { inputs: [], outputs: [], unlabeled: { in: 0, out: 0 } };
  const sorted = [...circuit.parts].sort((a, b) => a.y - b.y || a.x - b.x);
  for (const part of sorted) {
    const def = LIBRARY[part.kind];
    const dir = def?.boundary === "input" || part.kind === "clock" ? "in" : def?.boundary === "output" ? "out" : null;
    if (!dir) continue;
    const label = part.label?.trim();
    if (!label) {
      result.unlabeled[dir]++;
      continue;
    }
    (dir === "in" ? result.inputs : result.outputs).push({ label, part, dir, width: pinWidth(part, dir) });
  }
  return result;
}

function distance(a: string, b: string): number {
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let diag = prev[0]!;
    prev[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const up = prev[j]!;
      prev[j] = Math.min(prev[j]! + 1, prev[j - 1]! + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1));
      diag = up;
    }
  }
  return prev[b.length]!;
}

const loose = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");

/** The label a student most likely meant: same letters in another case, then a small typo. */
export function suggestLabel(name: string, labels: readonly string[]): string | null {
  const lower = name.toLowerCase();
  const byCase = labels.find((l) => l.toLowerCase() === lower);
  if (byCase) return byCase;
  const key = loose(name);
  const byShape = labels.find((l) => loose(l) === key && key);
  if (byShape) return byShape;
  let best: string | null = null;
  let bestD = Math.max(1, Math.floor(name.length / 3));
  for (const label of labels) {
    const d = distance(lower, label.toLowerCase());
    if (d <= bestD && (best === null || d < bestD)) {
      best = label;
      bestD = d;
    }
  }
  return best;
}

const partFor = (dir: "in" | "out", width: number) =>
  dir === "in" ? (width > 1 ? "a Number In" : "a Switch") : width > 1 ? "a Display" : "a Light";

const listed = (pins: CircuitPin[]) => (pins.length ? pins.map((p) => `'${p.label}'`).join(", ") : "none");

/** Match a test's pins to the circuit by label. Every problem is a sentence a student can act on. */
export function bindPins(decls: readonly PinDecl[], pins: CircuitPins): { bound: Map<string, BoundPin>; problems: string[] } {
  const bound = new Map<string, BoundPin>();
  const problems: string[] = [];
  const all = [...pins.inputs, ...pins.outputs];
  for (const decl of decls) {
    const matches = all.filter((p) => p.label === decl.name);
    const same = decl.dir ? matches.filter((p) => p.dir === decl.dir) : matches;
    if (same.length > 1) {
      problems.push(`Your circuit has ${same.length} ${same[0]!.dir === "in" ? "inputs" : "outputs"} named '${decl.name}'. Each pin needs its own name.`);
      continue;
    }
    if (matches.length > 1 && !decl.dir) {
      problems.push(`'${decl.name}' names both an input and an output in your circuit. Rename one of them.`);
      continue;
    }
    const pin = same[0];
    if (!pin) {
      const wrongWay = matches[0];
      if (wrongWay) {
        const want = decl.dir === "out" ? "output" : "input";
        problems.push(`Pin '${decl.name}' is ${wrongWay.dir === "in" ? "an input" : "an output"} in your circuit, but the tests use it as an ${want}. Use ${partFor(decl.dir!, decl.width ?? wrongWay.width)} named '${decl.name}'.`);
        continue;
      }
      const side = decl.dir === "in" ? pins.inputs : decl.dir === "out" ? pins.outputs : all;
      const guess = suggestLabel(decl.name, side.map((p) => p.label)) ?? suggestLabel(decl.name, all.map((p) => p.label));
      const kind = decl.dir === "in" ? "inputs" : decl.dir === "out" ? "outputs" : "pins";
      let message = `Pin '${decl.name}' not found.`;
      if (guess) message += ` Did you name it '${guess}'? Names must match exactly, capitals included.`;
      else message += ` Your circuit's ${kind}: ${listed(decl.dir === "in" ? pins.inputs : decl.dir === "out" ? pins.outputs : all)}.`;
      const unnamed = decl.dir === "in" ? pins.unlabeled.in : decl.dir === "out" ? pins.unlabeled.out : pins.unlabeled.in + pins.unlabeled.out;
      if (unnamed) message += ` ${unnamed} ${unnamed === 1 ? "pin has" : "pins have"} no name yet; give ${unnamed === 1 ? "it" : "each"} a label.`;
      problems.push(message);
      continue;
    }
    if (decl.width !== undefined && decl.width !== pin.width) {
      const bits = (n: number) => `${n} bit${n === 1 ? "" : "s"}`;
      const fix = pin.part.kind === "led" || pin.part.kind === "switch" || pin.part.kind === "button" || pin.part.kind === "clock"
        ? `Use ${partFor(pin.dir, decl.width)} with Bits = ${decl.width}.`
        : `Set its Bits to ${decl.width}.`;
      problems.push(`Pin '${decl.name}' is ${bits(pin.width)} wide, but the tests expect ${bits(decl.width)}. ${fix}`);
      continue;
    }
    bound.set(decl.name, { ...pin, name: decl.name });
  }
  return { bound, problems };
}
