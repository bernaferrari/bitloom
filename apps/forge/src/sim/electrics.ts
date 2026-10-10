import type { Circuit, Project } from "../model/types";

const sameProps = (a: Record<string, unknown> | undefined, b: Record<string, unknown> | undefined) => {
  if (a === b) return true;
  if (!a || !b) return false;
  const ka = Object.keys(a);
  if (ka.length !== Object.keys(b).length) return false;
  return ka.every((k) => a[k] === b[k]);
};

function sameCircuit(a: Circuit, b: Circuit) {
  if (a === b) return true;
  if (a.parts.length !== b.parts.length || a.wires.length !== b.wires.length) return false;
  for (let i = 0; i < a.parts.length; i++) {
    const p = a.parts[i]!;
    const q = b.parts[i]!;
    if (p === q) continue;
    // position and rotation don't change what a circuit computes; everything else might
    if (p.id !== q.id || p.kind !== q.kind || p.label !== q.label || !sameProps(p.props, q.props)) return false;
  }
  if (a.wires !== b.wires)
    for (let i = 0; i < a.wires.length; i++) {
      const w = a.wires[i]!;
      const v = b.wires[i]!;
      if (w === v) continue;
      // a re-routed wire (new waypoints) still connects the same pins
      if (w.from.part !== v.from.part || w.from.pin !== v.from.pin || w.to.part !== v.to.part || w.to.pin !== v.to.pin) return false;
    }
  return true;
}

/**
 * True when two project versions compute exactly the same thing: only positions, rotations,
 * wire routes, notes or names changed. The engine can then skip a recompile — dragging a part
 * stays instant on huge circuits, and registers keep their values while you tidy up.
 */
export function sameElectrics(a: Project | null, b: Project): boolean {
  if (!a) return false;
  if (a === b) return true;
  const ka = Object.keys(a.circuits);
  if (ka.length !== Object.keys(b.circuits).length) return false;
  for (const id of ka) {
    const ca = a.circuits[id];
    const cb = b.circuits[id];
    if (!ca || !cb || !sameCircuit(ca, cb)) return false;
  }
  return true;
}
