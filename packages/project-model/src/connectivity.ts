import type { CircuitDocument, ConnectivityMetadata } from "./types";
import type { WireId } from "@signal-foundry/core";

export type ConnectivityMigrationReport = Readonly<{
  migrated: boolean;
  ambiguousWireIds: readonly string[];
  preservedWireCount: number;
}>;

/** Adds an explicit review marker to legacy point-only wires without guessing connectivity. */
export function migrateCircuitConnectivity(circuit: CircuitDocument): {
  circuit: CircuitDocument;
  report: ConnectivityMigrationReport;
} {
  if (circuit.connectivity?.version === 1) {
    return {
      circuit,
      report: {
        migrated: false,
        ambiguousWireIds: [...circuit.connectivity.legacyAmbiguousWireIds],
        preservedWireCount: circuit.wires.length,
      },
    };
  }
  const ambiguousWireIds = circuit.wires
    .filter((wire) => !wire.start || !wire.end)
    .map((wire) => String(wire.id));
  const connectivity: ConnectivityMetadata = {
    version: 1,
    legacyAmbiguousWireIds: ambiguousWireIds.map((id) => id as WireId),
  };
  return {
    circuit: { ...circuit, connectivity },
    report: {
      migrated: true,
      ambiguousWireIds,
      preservedWireCount: circuit.wires.length,
    },
  };
}
