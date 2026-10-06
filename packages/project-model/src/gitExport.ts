import { canonicalizeProject, serializeCanonical } from "./codec";
import type { ProjectDocument } from "./types";
import type { CircuitDocument } from "./types";

export type ExportedFile = {
  path: string;
  content: string;
};

/**
 * Deterministic Git folder layout:
 * project/circuit-project.json
 * project/circuits/<id>.json
 */
export function exportProjectFolder(
  project: ProjectDocument,
  circuitBodies?: Record<string, CircuitDocument>,
): ExportedFile[] {
  const canonical = canonicalizeProject(project);
  const files: ExportedFile[] = [];

  const root = {
    schemaVersion: canonical.schemaVersion,
    id: canonical.id,
    name: canonical.name,
    createdAt: canonical.createdAt,
    updatedAt: canonical.updatedAt,
    circuits: canonical.circuits,
    activeCircuitId: canonical.activeCircuitId,
    metadata: canonical.metadata,
    ...(canonical.boards ? { boards: canonical.boards } : {}),
  };
  files.push({
    path: "circuit-project.json",
    content: `${JSON.stringify(sortKeys(root), null, 2)}\n`,
  });

  const bodies = circuitBodies ?? canonical.circuitDocuments;
  for (const summary of canonical.circuits) {
    const body = bodies[summary.id] ?? {
      id: summary.id,
      name: summary.name,
      components: [],
      wires: [],
    };
    const sortedBody = {
      id: body.id,
      name: body.name,
      components: [...body.components].sort((a, b) => a.id.localeCompare(b.id)),
      wires: [...body.wires].sort((a, b) => a.id.localeCompare(b.id)),
    };
    files.push({
      path: `circuits/${summary.id}.json`,
      content: `${JSON.stringify(sortKeys(sortedBody), null, 2)}\n`,
    });
  }

  files.push({
    path: "README.md",
    content: `# ${canonical.name}\n\nExported from Circuit Studio.\n`,
  });

  return files.sort((a, b) => a.path.localeCompare(b.path));
}

function sortKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (value && typeof value === "object") {
    const o = value as Record<string, unknown>;
    const out: Record<string, unknown> = {};
    for (const k of Object.keys(o).sort()) out[k] = sortKeys(o[k]);
    return out;
  }
  return value;
}

/** Zero-diff helper for root project file using existing codec. */
export function exportRootCanonical(project: ProjectDocument): string {
  return serializeCanonical(canonicalizeProject(project));
}
