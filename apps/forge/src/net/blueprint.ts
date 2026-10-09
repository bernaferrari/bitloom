/* Pure helpers for sharing chips: gather a chip with its nested chips, and re-key on import. */
import type { Circuit, Project } from "../model/types";

/** Same limits as the server (apps/forge-server, FORGE_MAX_PARTS / FORGE_MAX_CIRCUIT_BYTES defaults). */
export const MAX_BLUEPRINT_PARTS = 400;
export const MAX_BLUEPRINT_BYTES = 200_000;

export interface BlueprintBundle {
  root: string;
  circuits: Record<string, Circuit>;
}

/** The chip plus every circuit it (transitively) instantiates via `kind: "chip"` parts. */
export function collectChip(
  project: Pick<Project, "circuits">,
  chipId: string,
): BlueprintBundle | null {
  if (!project.circuits[chipId]) return null;
  const out: Record<string, Circuit> = {};
  const stack = [chipId];
  while (stack.length) {
    const id = stack.pop()!;
    if (out[id]) continue;
    const c = project.circuits[id];
    if (!c) continue; // a missing nested chip: the server will reject the dangling reference
    out[id] = c;
    for (const p of c.parts) if (p.kind === "chip") stack.push(String(p.props.circuit));
  }
  return { root: chipId, circuits: out };
}

export interface BundleCheck {
  parts: number;
  wires: number;
  circuits: number;
  bytes: number;
  tooManyParts: boolean;
  tooLarge: boolean;
  /** A nested chip references a circuit that is not in the project. */
  missing: string[];
}

export function checkBundle(b: BlueprintBundle): BundleCheck {
  let parts = 0;
  let wires = 0;
  const missing: string[] = [];
  for (const c of Object.values(b.circuits)) {
    parts += c.parts.length;
    wires += c.wires.length;
    for (const p of c.parts)
      if (p.kind === "chip" && !b.circuits[String(p.props.circuit)])
        missing.push(String(p.props.circuit));
  }
  const bytes = JSON.stringify(b.circuits).length;
  return {
    parts,
    wires,
    circuits: Object.keys(b.circuits).length,
    bytes,
    tooManyParts: parts > MAX_BLUEPRINT_PARTS,
    tooLarge: bytes > MAX_BLUEPRINT_BYTES,
    missing,
  };
}

const rnd = () => Math.random().toString(36).slice(2, 9);

/**
 * Give every circuit a fresh id (and rewrite chip references) so an imported blueprint can be
 * merged into a project without colliding with existing chips. Imported circuits are marked as
 * chips; parts lose `locked`.
 */
export function rekeyBundle(
  b: BlueprintBundle,
  makeId: (old: string) => string = () => `c_${rnd()}`,
): BlueprintBundle {
  const map = new Map<string, string>();
  for (const id of Object.keys(b.circuits)) map.set(id, makeId(id));
  const circuits: Record<string, Circuit> = {};
  for (const [old, c] of Object.entries(b.circuits)) {
    const id = map.get(old)!;
    circuits[id] = {
      ...c,
      id,
      isChip: true,
      notes: Array.isArray(c.notes) ? c.notes : [],
      parts: c.parts.map((p) => {
        const { locked: _locked, ...rest } = p;
        const props =
          p.kind === "chip" && map.has(String(p.props?.circuit))
            ? { ...p.props, circuit: map.get(String(p.props.circuit))! }
            : { ...p.props };
        return { ...rest, rot: p.rot ?? 0, props };
      }),
    };
  }
  return { root: map.get(b.root) ?? b.root, circuits };
}
