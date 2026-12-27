import type { Part, Project, Wire } from "../model/types";
import { LIBRARY, partGeom } from "../model/library";

/** The one thing a picture hint asks for next: put this part down, or draw this wire. */
export type HintStep = { kind: "part"; part: Part } | { kind: "wire"; wire: Wire };

const last = (p: Part) => LIBRARY[p.kind]?.boundary === "output";
/** Left to right, top to bottom, the puzzle's own outputs at the end. */
export const buildOrder = (a: Part, b: Part) => Number(last(a)) - Number(last(b)) || a.x - b.x || a.y - b.y;

/**
 * Walks the missing pieces left to right, the way the signal travels: put a part down, connect what
 * already exists to it, go on. A feedback wire waits until the part it comes from is on the board.
 */
export function nextHintStep(board: readonly Part[], parts: readonly Part[], wires: readonly Wire[]): HintStep | null {
  const real = new Set(board.map((p) => p.id));
  const at = new Map([...board, ...parts].map((p) => [p.id, p]));
  const inputs = new Map<string, Wire[]>();
  for (const wire of wires) if (at.has(wire.from.part) && at.has(wire.to.part)) inputs.set(wire.to.part, [...(inputs.get(wire.to.part) ?? []), wire]);
  const ids = new Set([...parts.map((p) => p.id), ...inputs.keys()]);
  const targets = [...ids].map((id) => at.get(id)!).sort(buildOrder);
  for (const target of targets) {
    if (!real.has(target.id)) return { kind: "part", part: target };
    const ready = (inputs.get(target.id) ?? []).find((wire) => real.has(wire.from.part));
    if (ready) return { kind: "wire", wire: ready };
  }
  return null;
}

/** How a wire's end reads in a sentence: "RST", "ALU8 · Y", or just "XOR" where the pins are alike. */
export function pinName(end: Wire["from"], parts: readonly Part[], project: Project, partName: (part: Part) => string): string {
  const part = parts.find((p) => p.id === end.part);
  if (!part) return "";
  const def = LIBRARY[part.kind];
  if (def?.boundary) return part.label || partName(part);
  const pin = partGeom(part, project).pins.find((p) => p.id === end.pin);
  return def?.isGate || !pin?.label ? partName(part) : `${partName(part)} · ${pin.label}`;
}
