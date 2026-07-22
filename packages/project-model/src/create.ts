import {
  PROJECT_SCHEMA_VERSION,
  createCircuitId,
  createProjectId,
} from "@circuit-studio/core";
import type { CircuitDocument, ProjectDocument } from "./types";

export type CreateProjectOptions = Readonly<{
  name?: string;
  defaultCircuitName?: string;
  now?: () => Date;
  random?: () => number;
}>;

export function createEmptyProject(options: CreateProjectOptions = {}): ProjectDocument {
  const nowFn = options.now ?? (() => new Date());
  const iso = nowFn().toISOString();
  const projectId = createProjectId(options.random);
  const circuitId = createCircuitId(options.random);
  const circuitName = options.defaultCircuitName ?? "Main";

  const circuit: CircuitDocument = {
    id: circuitId,
    name: circuitName,
    components: [],
    wires: [],
  };

  return {
    schemaVersion: PROJECT_SCHEMA_VERSION,
    id: projectId,
    name: options.name ?? "Untitled Project",
    createdAt: iso,
    updatedAt: iso,
    circuits: [{ id: circuitId, name: circuitName }],
    activeCircuitId: circuitId,
    circuitDocuments: { [circuitId]: circuit },
    metadata: {},
  };
}
