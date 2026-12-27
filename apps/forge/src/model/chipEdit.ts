import { chipBoundary, LIBRARY, partGeom } from "./library";
import { partBounds, placedPins } from "./geometry";
import type { Circuit, Part, PinRef, Project, Wire } from "./types";

export const CHIP_COLORS = [
  "#7c5cff",
  "#ff6b9d",
  "#2dd4bf",
  "#f59e0b",
  "#60a5fa",
  "#a3e635",
  "#f472b6",
  "#fb7185",
];

function crossingWire(original: Wire, from: PinRef, to: PinRef): Wire {
  const { via: _oldCorners, ...metadata } = original;
  return { ...metadata, from, to };
}

/**
 * Switches, buttons, clocks, lights and displays are how you drive and read a chip, so they stay on the
 * board when a selection becomes a chip: the chip gets a pin for each one and they stay wired to it.
 */
export function staysOutsideChip(part: Part) {
  return LIBRARY[part.kind]?.category === "io" && part.kind !== "const";
}

/** The new definition and its first instance always enter the document together. */
export function extractChip(
  project: Project,
  c: Circuit,
  selection: readonly string[],
  name: string,
  uid: (prefix: string) => string,
) {
  const selected = new Set(selection);
  const inside = c.parts.filter((p) => selected.has(p.id) && !p.locked && !staysOutsideChip(p));
  if (!inside.length) return null;
  const sel = new Set(inside.map((p) => p.id));
  const parts = new Map(c.parts.map((p) => [p.id, p]));
  const bounds = inside.map((p) => partBounds(p, project));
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
    const part = parts.get(r.part);
    return part ? (partGeom(part, project).pins.find((x) => x.id === r.pin)?.width ?? 1) : 1;
  };
  let inRow = 0;
  let outRow = 0;
  for (const w of c.wires) {
    const a = sel.has(w.from.part);
    const b = sel.has(w.to.part);
    if (a && b)
      innerWires.push(
        w.via ? { ...w, via: w.via.map(({ x, y }) => ({ x: x + 10 - minX, y: y + 2 - minY })) } : w,
      );
    else if (!a && b) {
      const key = `${w.from.part}:${w.from.pin}`;
      let bp = inMap.get(key);
      if (!bp) {
        const wd = width(w.from);
        const src = parts.get(w.from.part);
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
        outerWires.push(crossingWire(w, w.from, { part: instId, pin: bp.id }));
      }
      innerWires.push({ id: uid("w_"), from: { part: bp.id, pin: "o" }, to: w.to });
    } else if (a && !b) {
      const key = `${w.from.part}:${w.from.pin}`;
      let bp = outMap.get(key);
      if (!bp) {
        const wd = width(w.from);
        const dst = parts.get(w.to.part);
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
      outerWires.push(crossingWire(w, { part: instId, pin: bp.id }, w.to));
    }
  }
  // A standalone selection has no crossing wires to tell us its interface.
  // Expose its free ends, leaving internally driven and optional pins alone.
  if (!outerWires.length) {
    const occupied = new Set(
      innerWires.flatMap((w) => [w.from, w.to]).map((ref) => ref.part + ":" + ref.pin),
    );
    for (const part of inside) {
      for (const pin of partGeom(part, project).pins) {
        if (pin.pull !== undefined || occupied.has(part.id + ":" + pin.id)) continue;
        const input = pin.dir === "in";
        const row = input ? inRow++ : outRow++;
        const id = uid("n_");
        innerParts.push({
          id,
          kind: input ? (pin.width > 1 ? "number" : "switch") : pin.width > 1 ? "probe" : "led",
          label: pin.label || (input ? "in" : "out") + row,
          x: input ? 0 : maxX - minX + 18,
          y: 2 + 4 * row,
          rot: 0,
          props: pin.width > 1 ? { bits: pin.width } : {},
        });
        const end = { part: part.id, pin: pin.id };
        innerWires.push({
          id: uid("w_"),
          from: input ? { part: id, pin: "o" } : end,
          to: input ? end : { part: id, pin: "i" },
        });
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
    color:
      CHIP_COLORS[
        Object.values(project.circuits).filter((x) => x.isChip).length % CHIP_COLORS.length
      ],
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
  const parent: Circuit = {
    ...c,
    parts: [...c.parts.filter((part) => !sel.has(part.id)), inst],
    wires: [
      ...c.wires.filter((wire) => !sel.has(wire.from.part) && !sel.has(wire.to.part)),
      ...outerWires,
    ],
  };
  return {
    project: { ...project, circuits: { ...project.circuits, [chipId]: chip, [c.id]: parent } },
    chip,
    instance: inst,
  };
}

/** Only the face order changes. Every placed chip continues to address its pins by part ID. */
export function movePin(
  circuit: Circuit,
  side: "inputs" | "outputs",
  index: number,
  direction: -1 | 1,
) {
  const { inputs, outputs } = chipBoundary(circuit);
  const pinOrder = { inputs: inputs.map((p) => p.partId), outputs: outputs.map((p) => p.partId) };
  const pins = pinOrder[side];
  const target = index + direction;
  if (!Number.isInteger(index) || !pins[index] || !pins[target]) return circuit;
  [pins[index], pins[target]] = [pins[target], pins[index]];
  return { ...circuit, pinOrder };
}

/** Apply a pin-count or property change and remove only connections to pins it removed.
 * Keeping this atomic prevents observers compiling a transient dangling circuit. */
export function setPartProperty(
  project: Project,
  circuit: Circuit,
  ids: ReadonlySet<string>,
  key: string,
  value: number | string | boolean,
) {
  const edited = new Map<string, Set<string>>();
  const parts = circuit.parts.map((part) => {
    if (!ids.has(part.id) || part.props[key] === value) return part;
    const next = { ...part, props: { ...part.props, [key]: value } };
    if (part.kind === "const" && (key === "display" || key === "bits")) {
      const before = placedPins(part, project)[0]!.pos;
      const after = placedPins(next, project)[0]!.pos;
      next.x += before.x - after.x;
      next.y += before.y - after.y;
    }
    edited.set(part.id, new Set(partGeom(next, project).pins.map((pin) => pin.id)));
    return next;
  });
  if (!edited.size) return circuit;
  const keepsPin = ({ part, pin }: PinRef) => edited.get(part)?.has(pin) ?? true;
  const wires = circuit.wires.filter((wire) => keepsPin(wire.from) && keepsPin(wire.to));
  return {
    ...circuit,
    parts,
    wires: wires.length === circuit.wires.length ? circuit.wires : wires,
  };
}

/**
 * Removing or changing the direction of a chip terminal must update each
 * instance in the same history entry. Existing width mismatches remain visible
 * for correction, and unrelated (including imported) wiring is untouched.
 */
export function updateChipInterface(
  project: Project,
  before: Circuit,
  next: Circuit,
): Circuit | Project {
  if (!before.isChip || before.parts === next.parts) return next;
  const old = chipBoundary(before);
  const current = chipBoundary(next);
  const removed = (side: "inputs" | "outputs") => {
    const keep = new Set(current[side].map((pin) => pin.partId));
    return new Set(old[side].map((pin) => pin.partId).filter((id) => !keep.has(id)));
  };
  const inputs = removed("inputs");
  const outputs = removed("outputs");
  if (!inputs.size && !outputs.size) return next;
  const circuits = { ...project.circuits, [next.id]: next };
  if (next.pinOrder) {
    circuits[next.id] = {
      ...next,
      pinOrder: {
        inputs: next.pinOrder.inputs.filter((id) => !inputs.has(id)),
        outputs: next.pinOrder.outputs.filter((id) => !outputs.has(id)),
      },
    };
  }
  for (const parent of Object.values(project.circuits)) {
    if (parent.id === next.id) continue;
    const copies = new Set(
      parent.parts.filter((p) => p.kind === "chip" && p.props.circuit === next.id).map((p) => p.id),
    );
    if (!copies.size) continue;
    const wires = parent.wires.filter(
      (w) =>
        !(copies.has(w.from.part) && outputs.has(w.from.pin)) &&
        !(copies.has(w.to.part) && inputs.has(w.to.pin)),
    );
    if (wires.length !== parent.wires.length) circuits[parent.id] = { ...parent, wires };
  }
  return { ...project, circuits };
}
