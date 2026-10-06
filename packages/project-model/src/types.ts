import type {
  CircuitId,
  ComponentId,
  Point,
  ProjectId,
  ProjectSchemaVersion,
  Rotation,
  WireId,
  JunctionId,
} from "@signal-foundry/core";
import type { BoardDocument } from "./boardTypes";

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
  start?: WireEndpoint;
  end?: WireEndpoint;
  junctionIds?: readonly JunctionId[];
  busTap?: BusTap;
  properties?: Readonly<Record<string, string | number | boolean>>;
}>;

export type BusTap = Readonly<{
  sourceWidth: number;
  offset: number;
  width: number;
}>;

export type WireEndpoint = Readonly<{
  componentId: ComponentId;
  pinId: string;
  role: "source" | "target" | "inout";
}>;

export type Junction = Readonly<{
  id: JunctionId;
  position: Point;
  wireIds: readonly WireId[];
}>;

export type ConnectivityMetadata = Readonly<{
  version: 1;
  /** Legacy point-only wires are retained but must be reviewed before simulation. */
  legacyAmbiguousWireIds: readonly WireId[];
}>;

/** Full circuit document (normalized). M0 keeps collections empty-capable. */
export type CircuitDocument = Readonly<{
  id: CircuitId;
  name: string;
  components: readonly ComponentInstance[];
  wires: readonly WireSegment[];
  junctions?: readonly Junction[];
  connectivity?: ConnectivityMetadata;
  /** Editor layers travel with a circuit, including reusable module definitions. */
  layers?: readonly Readonly<{
    id: string;
    name: string;
    visible: boolean;
    locked: boolean;
    color?: string;
    z?: number;
  }>[];
  activeLayerId?: string;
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
  /** Physical boards are independent of circuit layout and editor organizational floors. */
  boards?: readonly BoardDocument[];
}>;

export type ValidationIssue = Readonly<{
  path: string;
  message: string;
}>;
