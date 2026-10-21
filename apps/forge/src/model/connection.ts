import { partGeom, partName, type PinDir, type PinSpec } from "./library";
import type { Circuit, Part, PinRef, Project, Wire } from "./types";

/** Caller direction is optional presentation metadata; the circuit's current pin is authoritative. */
export type ConnectionRef = PinRef & { dir?: PinDir };
export type ConnectionPin = PinRef & { dir: PinDir; width: number };
export interface ConnectionPort {
  ref: PinRef;
  part: Part;
  pin: PinSpec;
  partName: string;
  pinName: string;
}
export type ConnectionStatus =
  | "connect"
  | "replace"
  | "already-connected"
  | "missing-port"
  | "same-pin"
  | "same-direction"
  | "width-mismatch";
export interface ConnectionAssessment {
  ok: boolean;
  status: ConnectionStatus;
  a: ConnectionPort | null;
  b: ConnectionPort | null;
  from: ConnectionPort | null;
  to: ConnectionPort | null;
  existing: Wire | null;
  replaces: Wire[];
}

export function resolveConnectionPort(
  project: Project,
  circuit: Circuit,
  ref: PinRef,
): ConnectionPort | null {
  const part = circuit.parts.find((candidate) => candidate.id === ref.part);
  const pin = part && partGeom(part, project).pins.find((candidate) => candidate.id === ref.pin);
  return part && pin
    ? {
        ref: { part: part.id, pin: pin.id },
        part,
        pin,
        partName: part.label || partName(part, project),
        pinName: pin.label || pin.id,
      }
    : null;
}

export const samePin = (a: PinRef, b: PinRef) => a.part === b.part && a.pin === b.pin;

/** Constant-time policy for already-resolved scene pins; safe to use for every halo in a frame. */
export function connectionCompatibility(
  a: ConnectionPin,
  b: ConnectionPin,
): "connect" | "same-pin" | "same-direction" | "width-mismatch" {
  if (samePin(a, b)) return "same-pin";
  if (a.dir === b.dir) return "same-direction";
  return a.width === b.width ? "connect" : "width-mismatch";
}

/**
 * Assess a proposed edit against live definitions without changing a document.
 * Imported wiring is not validated or rewritten here. A same-component feedback connection is valid
 * when its distinct ports have opposite directions and matching widths.
 */
export function assessConnection(
  project: Project,
  circuit: Circuit,
  a: ConnectionRef,
  b: ConnectionRef,
  options: { ignoreWireId?: string } = {},
): ConnectionAssessment {
  const first = resolveConnectionPort(project, circuit, a);
  const second = resolveConnectionPort(project, circuit, b);
  const result: ConnectionAssessment = {
    ok: false,
    status: "missing-port",
    a: first,
    b: second,
    from: null,
    to: null,
    existing: null,
    replaces: [],
  };
  if (!first || !second) return result;
  const compatibility = connectionCompatibility(
    { ...first.ref, dir: first.pin.dir, width: first.pin.width },
    { ...second.ref, dir: second.pin.dir, width: second.pin.width },
  );
  if (compatibility === "same-pin" || compatibility === "same-direction")
    return { ...result, status: compatibility };
  const from = first.pin.dir === "out" ? first : second;
  const to = first.pin.dir === "out" ? second : first;
  const drivers = circuit.wires.filter(
    (wire) => wire.id !== options.ignoreWireId && samePin(wire.to, to.ref),
  );
  const existing = drivers.find((wire) => samePin(wire.from, from.ref)) ?? null;
  const replaces = drivers.filter((wire) => wire !== existing);
  const resolved = { ...result, from, to, existing, replaces };
  if (compatibility === "width-mismatch") return { ...resolved, status: compatibility };
  return {
    ...resolved,
    ok: true,
    status: replaces.length ? "replace" : existing ? "already-connected" : "connect",
  };
}
