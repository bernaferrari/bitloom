import type {
  CircuitId,
  ComponentId,
  Point,
  ProjectId,
  ProjectSchemaVersion,
  Rotation,
  WireId,
} from "@signal-foundry/core";

export type CircuitSummary = Readonly<{
  id: CircuitId;
  name: string;
}>;

export type ComponentInstance = Readonly<{
  id: ComponentId;
  typeId: string;
  position: Point;
  rotation: Rotation;
  properties: Readonly<Record<string, string | number | boolean>>;
}>;

export type WireSegment = Readonly<{
  id: WireId;
  points: readonly Point[];
  properties?: Readonly<Record<string, string | number | boolean>>;
}>;

/** Full circuit document (normalized). M0 keeps collections empty-capable. */
export type CircuitDocument = Readonly<{
  id: CircuitId;
  name: string;
  components: readonly ComponentInstance[];
  wires: readonly WireSegment[];
}>;

export type ProjectDocument = Readonly<{
  schemaVersion: ProjectSchemaVersion;
  id: ProjectId;
  name: string;
  createdAt: string;
  updatedAt: string;
  circuits: readonly CircuitSummary[];
  activeCircuitId: CircuitId | null;
  /** Full circuit bodies keyed for codec; Yjs will own live state later. */
  circuitDocuments: Readonly<Record<string, CircuitDocument>>;
  metadata: Readonly<Record<string, string>>;
}>;

export type ValidationIssue = Readonly<{
  path: string;
  message: string;
}>;
