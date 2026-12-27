import {
  assessConnection,
  resolveConnectionPort,
  samePin,
  type ConnectionAssessment,
} from "./connection";
import type { Circuit, PinRef, Project, Vec, Wire } from "./types";

export type WireEdit =
  | { kind: "connect"; a: PinRef; b: PinRef; via?: Vec[] }
  | { kind: "reconnect"; wire: string; a: PinRef; b: PinRef };

export interface WireHandle {
  wire: string;
  end: "from" | "to";
}

/**
 * Both renderers and keyboard controls submit pin identities, never a trusted
 * width, direction or hit-test object. Return the original on any no-op.
 * The caller owns history, timestamps and identifier generation.
 */
export function wireEdit(
  project: Project,
  circuit: Circuit,
  edit: WireEdit,
  nextId: () => string,
): { circuit: Circuit; assessment: ConnectionAssessment } {
  const id = edit.kind === "reconnect" ? edit.wire : undefined;
  const assessment = assessConnection(project, circuit, edit.a, edit.b, { ignoreWireId: id });
  const { from, to } = assessment;
  if (!assessment.ok || !from || !to) return { circuit, assessment };
  if (edit.kind === "reconnect") {
    const original = circuit.wires.find((wire) => wire.id === edit.wire);
    if (!original)
      return { circuit, assessment: { ...assessment, ok: false, status: "missing-port" } };
    if (samePin(original.from, from.ref) && samePin(original.to, to.ref)) {
      return { circuit, assessment: { ...assessment, status: "already-connected" } };
    }
    // Route corners belonged to the previous endpoints. Keep labels and tags.
    const { via: _previousRoute, ...attributes } = original;
    const next: Wire = { ...attributes, from: from.ref, to: to.ref };
    const wires = circuit.wires
      .filter((wire) => wire === original || !samePin(wire.to, next.to))
      .map((wire) => (wire === original ? next : wire));
    return { circuit: { ...circuit, wires }, assessment };
  }
  if (assessment.status === "already-connected") return { circuit, assessment };
  const next: Wire = assessment.existing ?? {
    id: nextId(),
    from: from.ref,
    to: to.ref,
    ...(edit.via?.length ? { via: edit.via.map(({ x, y }) => ({ x, y })) } : {}),
  };
  const wires = circuit.wires.filter((wire) => !samePin(wire.to, next.to));
  wires.push(next);
  return { circuit: { ...circuit, wires }, assessment };
}

/** A cable stays in the document until a valid drop. Both views show the same replacement warning. */
export function previewWire(
  project: Project,
  circuit: Circuit,
  from: PinRef,
  target: PinRef | null,
  handle?: WireHandle,
) {
  const assessment = target
    ? assessConnection(project, circuit, from, target, { ignoreWireId: handle?.wire })
    : null;
  const wire = handle && circuit.wires.find((candidate) => candidate.id === handle.wire);
  const held = wire && handle ? resolveConnectionPort(project, circuit, wire[handle.end]) : null;
  return {
    from: assessment?.a ?? resolveConnectionPort(project, circuit, from),
    assessment,
    replacedDrivers: (assessment?.replaces ?? []).flatMap((driver) => {
      const port = resolveConnectionPort(project, circuit, driver.from);
      return port ? [port] : [];
    }),
    reattach: handle ? { held } : undefined,
  };
}
