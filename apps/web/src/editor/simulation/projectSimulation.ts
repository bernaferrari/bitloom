import type { YComponent, YJunction, YWire } from "@signal-foundry/collab";
import { componentSimulationCapability } from "@signal-foundry/components";
import {
  migrateCircuitConnectivity,
  type CircuitDocument,
  type ProjectDocument,
} from "@signal-foundry/project-model";
import { netlistFromCircuit, type Netlist } from "@signal-foundry/simulator-js";
import { toLibComp, type LibComp } from "../studioCircuitAdapters";
import { fromProjectCircuit } from "../workspace/projectSnapshot";

export type ScalarCircuitWire = Readonly<{
  id: string;
  points: number[] | { x: number; y: number }[];
  start?: Readonly<{
    componentId: string;
    pinId: string;
    role?: "source" | "target" | "inout";
  }>;
  end?: Readonly<{
    componentId: string;
    pinId: string;
    role?: "source" | "target" | "inout";
  }>;
  junctionIds?: readonly string[];
  layerId?: string;
}>;

export type ScalarCircuitLibraryEntry = Readonly<{
  components: readonly LibComp[];
  wires: readonly ScalarCircuitWire[];
}>;

export type ScalarCircuitLibrary = Readonly<Record<string, ScalarCircuitLibraryEntry>>;

export type ProjectSimulationSnapshot = Readonly<{
  circuitId: string;
  components: readonly YComponent[];
  wires: readonly YWire[];
  junctions: readonly YJunction[];
  circuitLibrary: ScalarCircuitLibrary;
}>;

function liveCircuit(circuit: CircuitDocument) {
  return fromProjectCircuit(migrateCircuitConnectivity(circuit).circuit);
}

function simulatorPinId(
  components: readonly Pick<YComponent, "id" | "typeId">[],
  componentId: string,
  pinId: string,
): string {
  const typeId = components.find((component) => String(component.id) === componentId)?.typeId;
  if (pinId === "out" && (typeId === "C-INPUT" || typeId === "C-NOT")) return "y";
  if (pinId === "in" && (typeId === "C-OUTPUT" || typeId === "C-NOT")) return "a";
  return pinId;
}

function netlistWires(
  components: readonly Pick<YComponent, "id" | "typeId">[],
  wires: readonly YWire[],
): ScalarCircuitWire[] {
  const endpoint = (value: NonNullable<YWire["start"]>) => ({
    componentId: String(value.componentId),
    pinId: simulatorPinId(components, String(value.componentId), value.pinId),
    role: value.role,
  });
  return wires.map((wire) => ({
    id: String(wire.id),
    points: wire.points,
    ...(wire.layerId ? { layerId: wire.layerId } : {}),
    ...(wire.start ? { start: endpoint(wire.start) } : {}),
    ...(wire.end ? { end: endpoint(wire.end) } : {}),
    ...(wire.junctionIds ? { junctionIds: wire.junctionIds.map(String) } : {}),
  }));
}

function libraryEntry(components: readonly YComponent[], wires: readonly YWire[]) {
  return {
    components: components.map(toLibComp),
    wires: netlistWires(components, wires),
  } satisfies ScalarCircuitLibraryEntry;
}

/**
 * Adapts the canonical project document into the same live circuit snapshot
 * consumed by Studio simulation. All reusable circuit bodies travel with the
 * active sheet so hierarchy elaboration never depends on a second store.
 */
export function simulationSnapshotFromProject(
  project: ProjectDocument,
): ProjectSimulationSnapshot | null {
  const circuitId = project.activeCircuitId ?? project.circuits[0]?.id;
  if (!circuitId) return null;

  const snapshots = Object.fromEntries(
    Object.entries(project.circuitDocuments).map(([id, circuit]) => [id, liveCircuit(circuit)]),
  );
  const active = snapshots[circuitId];
  if (!active) return null;

  const circuitLibrary: Record<string, ScalarCircuitLibraryEntry> = {};
  for (const [id, snapshot] of Object.entries(snapshots)) {
    circuitLibrary[id] = libraryEntry(snapshot.components, snapshot.wires);
  }
  return {
    circuitId,
    components: active.components,
    wires: active.wires,
    junctions: active.junctions ?? [],
    circuitLibrary,
  };
}

/** One scalar elaboration seam for Studio's live sheet and persisted projects. */
export function buildScalarCircuitNetlist(
  input: Readonly<{
    circuitId: string;
    components: readonly YComponent[];
    wires: readonly YWire[];
    circuitLibrary: ScalarCircuitLibrary;
  }>,
): Netlist {
  const library: Record<string, ScalarCircuitLibraryEntry> = {
    ...input.circuitLibrary,
    [input.circuitId]: libraryEntry(input.components, input.wires),
  };
  return netlistFromCircuit(
    input.components.map(toLibComp),
    netlistWires(input.components, input.wires),
    library,
  );
}

export function unsupportedScalarComponent(
  components: readonly Pick<YComponent, "typeId" | "refCircuitId">[],
  circuitLibrary: ScalarCircuitLibrary,
): string | null {
  return (
    components.find(
      (component) =>
        componentSimulationCapability(component.typeId) === "unsupported" &&
        !(
          component.typeId === "C-SUBCIRCUIT" &&
          component.refCircuitId &&
          circuitLibrary[component.refCircuitId]
        ),
    )?.typeId ?? null
  );
}
