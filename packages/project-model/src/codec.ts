import { err, ok, type Result } from "@signal-foundry/core";
import type { ProjectDocument, ValidationIssue } from "./types";
import { validateProject } from "./validate";
import { canonicalizeBoard } from "./boardCodec";

/** Recursively sort object keys for deterministic JSON. Arrays keep order. */
export function sortKeysDeep(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sortKeysDeep);
  }
  if (value !== null && typeof value === "object") {
    const obj = value as Record<string, unknown>;
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(obj).sort()) {
      sorted[key] = sortKeysDeep(obj[key]);
    }
    return sorted;
  }
  return value;
}

/**
 * Canonical project JSON: sorted keys, 2-space indent, trailing newline.
 * Zero-diff: serializeCanonical(parse(serializeCanonical(p))) is stable.
 */
export function serializeCanonical(project: ProjectDocument): string {
  const sorted = sortKeysDeep(project);
  return `${JSON.stringify(sorted, null, 2)}\n`;
}

export function parseProject(text: string): Result<ProjectDocument, ValidationIssue[]> {
  let data: unknown;
  try {
    data = JSON.parse(text) as unknown;
  } catch (e) {
    const message = e instanceof Error ? e.message : "JSON parse error";
    return err([{ path: "", message }]);
  }
  return validateProject(data);
}

/** Sort circuits and components by id for stable array order in exports. */
export function canonicalizeProject(project: ProjectDocument): ProjectDocument {
  const circuits = [...project.circuits].sort((a, b) => a.id.localeCompare(b.id));
  const circuitDocuments: Record<string, ProjectDocument["circuitDocuments"][string]> = {};
  for (const key of Object.keys(project.circuitDocuments).sort()) {
    const doc = project.circuitDocuments[key]!;
    circuitDocuments[key] = {
      ...doc,
      components: [...doc.components].sort((a, b) => a.id.localeCompare(b.id)),
      wires: [...doc.wires].sort((a, b) => a.id.localeCompare(b.id)),
      ...(doc.junctions
        ? { junctions: [...doc.junctions].sort((a, b) => a.id.localeCompare(b.id)) }
        : {}),
    };
  }
  return {
    ...project,
    circuits,
    circuitDocuments,
    ...(project.boards ? { boards: [...project.boards].sort((a, b) => a.id.localeCompare(b.id)).map(canonicalizeBoard) } : {}),
  };
}
