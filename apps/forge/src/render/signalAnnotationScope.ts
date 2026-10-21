import { partGeom } from "../model/library";
import type { Circuit, Part, Project, Wire } from "../model/types";
import type { SignalDetail } from "./signalPresentation";

export const SIGNAL_ANNOTATION_PART_CAP = 32;

/** Null ports mean the whole selected component; a set means only those endpoints. */
export interface SignalAnnotationScope {
  parts: ReadonlyMap<string, ReadonlySet<string> | null>;
  rules: ReadonlySet<string>;
}

interface ScopeIndex {
  parts: Map<string, Part>;
  wires: Map<string, Wire>;
  outgoing: Map<string, Wire[]>;
  selections: WeakMap<readonly string[], SignalAnnotationScope | null>;
}

const indexes = new WeakMap<Project, WeakMap<Circuit, ScopeIndex>>();
const inputSources = new Set(["switch", "button", "number", "clock"]);
const logicGates = new Set(["and", "nand", "or", "nor", "xor", "xnor", "not", "buf"]);

function indexOf(project: Project, circuit: Circuit) {
  let circuits = indexes.get(project);
  if (!circuits) indexes.set(project, (circuits = new WeakMap()));
  let index = circuits.get(circuit);
  if (!index) {
    index = {
      parts: new Map(circuit.parts.map((part) => [part.id, part])),
      wires: new Map(circuit.wires.map((wire) => [wire.id, wire])),
      outgoing: new Map(),
      selections: new WeakMap(),
    };
    for (const wire of circuit.wires) {
      const outgoing = index.outgoing.get(wire.from.part);
      if (outgoing) outgoing.push(wire);
      else index.outgoing.set(wire.from.part, [wire]);
    }
    circuits.set(circuit, index);
  }
  return index;
}

/**
 * Selection explains one component or an exact wire, independently of transport focus.
 * An operated input also exposes receiving pins and immediate gate results, never a
 * receiver's other inputs or a splitter's unrelated outputs. Null delegates to the
 * explicit detail/focus policy; stale or note-only selections never create extra context.
 */
export function signalAnnotationScope(project: Project, circuitId: string, selected: readonly string[], detail: SignalDetail = "contextual"): SignalAnnotationScope | null {
  const circuit = project.circuits[circuitId];
  if (!circuit || detail === "all" || !selected.length) return null;
  const index = indexOf(project, circuit);
  if (index.selections.has(selected)) return index.selections.get(selected)!;
  const parts = new Map<string, Set<string> | null>();
  const rules = new Set<string>();
  const addPort = (part: string, pin: string) => {
    if (!index.parts.has(part)) return;
    if (parts.has(part)) { parts.get(part)?.add(pin); return; }
    if (parts.size < SIGNAL_ANNOTATION_PART_CAP) parts.set(part, new Set([pin]));
  };
  // Reserve selected components before adding any connection context.
  for (const id of selected) {
    if (index.parts.has(id) && parts.size < SIGNAL_ANNOTATION_PART_CAP) {
      parts.set(id, null);
      rules.add(id);
    }
  }
  for (const id of selected) {
    const wire = index.wires.get(id);
    if (wire) { addPort(wire.from.part, wire.from.pin); addPort(wire.to.part, wire.to.pin); }
  }
  // Only original selections seed consequences. Newly visible rules never seed another hop.
  for (const id of selected) {
    const source = index.parts.get(id);
    if (!source || !rules.has(id) || !inputSources.has(source.kind)) continue;
    for (const wire of index.outgoing.get(id) ?? []) {
      addPort(wire.to.part, wire.to.pin);
      const receiver = index.parts.get(wire.to.part);
      if (receiver && logicGates.has(receiver.kind) && parts.has(receiver.id)) {
        for (const pin of partGeom(receiver, project).pins) if (pin.dir === "out") addPort(receiver.id, pin.id);
        rules.add(receiver.id);
      }
    }
  }
  const scope = parts.size ? { parts, rules } : null;
  index.selections.set(selected, scope);
  return scope;
}

export function signalPortInScope(scope: SignalAnnotationScope | null, part: string, pin: string) {
  if (!scope) return true;
  const ports = scope.parts.get(part);
  return ports === null || !!ports?.has(pin);
}

export function signalRuleInScope(scope: SignalAnnotationScope | null, part: string) {
  return !scope || scope.rules.has(part);
}
