import type { Circuit, Note, Part, Project, Wire } from "../model/types";
import { collectChip, rekeyBundle } from "../net/blueprint";
import { dependsOn } from "../model/chipDependencies";
import { uid } from "./store";

/** A copy owns its chip definitions, so it remains usable after changing projects. */
export interface SelectionClipboard {
  project: string;
  parts: Part[];
  wires: Wire[];
  notes: Note[];
  circuits: Record<string, Circuit>;
}

export function captureSelection(project: Project, circuit: Circuit, selection: string[]): SelectionClipboard | null {
  const selected = new Set(selection);
  const parts = circuit.parts.filter((part) => selected.has(part.id));
  const notes = circuit.notes.filter((note) => selected.has(note.id));
  if (!parts.length && !notes.length) return null;
  const ids = new Set(parts.map((part) => part.id));
  const circuits: Record<string, Circuit> = {};
  for (const part of parts) {
    if (part.kind !== "chip") continue;
    const bundle = collectChip(project, String(part.props.circuit));
    if (bundle) Object.assign(circuits, bundle.circuits);
  }
  return structuredClone({
    project: project.id,
    parts,
    wires: circuit.wires.filter((wire) => ids.has(wire.from.part) && ids.has(wire.to.part)),
    notes,
    circuits,
  });
}

/** Prepare one complete paste. Internal boundary-part IDs stay scoped to their chip definition. */
export function preparePaste(source: SelectionClipboard, project: Project, offset: number): SelectionClipboard {
  const sameProject = source.project === project.id;
  const reusable: Record<string, Circuit> = {};
  const imported: Record<string, Circuit> = {};
  const visited = new Set<string>();
  const pending = source.parts.filter((part) => part.kind === "chip").map((part) => String(part.props.circuit));
  while (pending.length) {
    const id = pending.pop()!;
    if (visited.has(id)) continue;
    visited.add(id);
    const local = sameProject ? project.circuits[id] : undefined;
    const definition = local ?? source.circuits[id];
    if (!definition) continue;
    (local ? reusable : imported)[id] = definition;
    // A live definition owns its current dependencies, including removals since Copy.
    for (const part of definition.parts) if (part.kind === "chip") pending.push(String(part.props.circuit));
  }
  const circuitIds = new Map<string, string>();
  const bundle = rekeyBundle({ root: "", circuits: imported }, (old) => {
    const id = uid("c_");
    circuitIds.set(old, id);
    return id;
  });
  const ids = new Map<string, string>();
  const parts = source.parts.map((part) => {
    const id = uid("n_");
    ids.set(part.id, id);
    const circuit = part.kind === "chip" ? circuitIds.get(String(part.props.circuit)) : undefined;
    return {
      ...part,
      id,
      x: part.x + offset,
      y: part.y + offset,
      locked: false,
      props: { ...part.props, ...(circuit ? { circuit } : {}) },
    };
  });
  const wires = source.wires.map((wire): Wire => ({
    ...wire,
    id: uid("w_"),
    from: { part: ids.get(wire.from.part)!, pin: wire.from.pin },
    to: { part: ids.get(wire.to.part)!, pin: wire.to.pin },
    ...(wire.via ? { via: wire.via.map((point) => ({ x: point.x + offset, y: point.y + offset })) } : {}),
  }));
  const notes = source.notes.map((note) => ({ ...note, id: uid("t_"), x: note.x + offset, y: note.y + offset }));
  // Subsequent pastes reuse the definitions already imported into this destination.
  const circuits = { ...reusable, ...bundle.circuits };
  return { project: project.id, parts, wires, notes, circuits };
}

/** Check the effective, already re-keyed graph, so unrelated IDs in other projects remain safe. */
export function pasteWouldRecurse(prepared: SelectionClipboard, project: Project, active: string): boolean {
  const circuits = { ...project.circuits, ...prepared.circuits };
  return prepared.parts.some((part) => part.kind === "chip" && dependsOn(circuits, String(part.props.circuit), active));
}
