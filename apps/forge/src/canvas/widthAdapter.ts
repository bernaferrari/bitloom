import { partBounds, placedPins } from "../model/geometry";
import type { Circuit, Part, PinRef, Project, Wire } from "../model/types";
import { uid } from "../state/store";

export interface AdapterPin extends PinRef {
  dir: "in" | "out";
}

export interface AdapterPlan {
  kind: "split" | "merge";
  circuit: Circuit;
  part: string;
}

/**
 * One-click repair for "8 → 1 won't fit": put a splitter (cable → strands) or a merger
 * (strands → cable) between an output and an input of different widths, wired through bit 0.
 * Returns null when the ends are not exactly one cable and one single wire.
 */
export function insertWidthAdapter(circuit: Circuit, project: Project, a: AdapterPin, b: AdapterPin): AdapterPlan | null {
  const [out, inp] = a.dir === "out" ? [a, b] : [b, a];
  if (out.dir !== "out" || inp.dir !== "in") return null;
  const outPart = circuit.parts.find((p) => p.id === out.part);
  const inPart = circuit.parts.find((p) => p.id === inp.part);
  if (!outPart || !inPart) return null;
  const source = placedPins(outPart, project).find((p) => p.spec.id === out.pin);
  const target = placedPins(inPart, project).find((p) => p.spec.id === inp.pin);
  if (!source || !target) return null;
  const from = source.spec.width;
  const to = target.spec.width;
  if (from === to || (from > 1 && to > 1)) return null;
  const kind = from > 1 ? "split" : "merge";
  const bits = Math.max(from, to);
  const id = uid("n_");
  // The adapter's bit-0 strand (or its cable end) lines up with the input, two cells before it.
  let x = Math.round(target.pos.x) - 4;
  const y = Math.round(target.pos.y) - 1;
  const fits = (px: number) => {
    const box = { x: px - 1, y: y - 1, w: 4, h: bits + 3 };
    return circuit.parts.every((p) => {
      const r = partBounds(p, project);
      return r.x + r.w <= box.x || r.x >= box.x + box.w || r.y + r.h <= box.y || r.y >= box.y + box.h;
    });
  };
  for (let step = 0; step < 6 && !fits(x); step++) x -= 2;
  const adapter: Part = { id, kind, x, y, rot: 0, props: { bits } };
  const wires: Wire[] = kind === "split"
    ? [
        { id: uid("w_"), from: { part: out.part, pin: out.pin }, to: { part: id, pin: "i" } },
        { id: uid("w_"), from: { part: id, pin: "b0" }, to: { part: inp.part, pin: inp.pin } },
      ]
    : [
        { id: uid("w_"), from: { part: out.part, pin: out.pin }, to: { part: id, pin: "b0" } },
        { id: uid("w_"), from: { part: id, pin: "o" }, to: { part: inp.part, pin: inp.pin } },
      ];
  // An input has one driver: the adapter replaces whatever fed it before.
  const kept = circuit.wires.filter((w) => !(w.to.part === inp.part && w.to.pin === inp.pin));
  return { kind, part: id, circuit: { ...circuit, parts: [...circuit.parts, adapter], wires: [...kept, ...wires] } };
}
