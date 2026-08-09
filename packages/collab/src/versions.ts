import * as Y from "yjs";
import type { CircuitBinding } from "./circuitDoc";
import { snapshotCircuit } from "./circuitDoc";

export type NamedVersion = {
  id: string;
  name: string;
  createdAt: string;
  /** Encoded Yjs update from empty → snapshot */
  update: number[];
  summary: { components: number; wires: number };
  kind: "named" | "auto";
  snapshot: ReturnType<typeof snapshotCircuit>;
};

export function captureVersion(
  binding: CircuitBinding,
  name: string,
  kind: "named" | "auto" = "named",
): NamedVersion {
  const snap = snapshotCircuit(binding);
  const update = Array.from(Y.encodeStateAsUpdate(binding.doc));
  return {
    id: `ver_${Date.now().toString(36)}`,
    name,
    createdAt: new Date().toISOString(),
    update,
    kind,
    snapshot: snap,
    summary: {
      components: snap.components.length,
      wires: snap.wires.length,
    },
  };
}

/** Restore version into a fresh doc binding (caller swaps binding). */
export function applyVersionUpdate(doc: Y.Doc, update: number[]): void {
  Y.applyUpdate(doc, new Uint8Array(update), "version-restore");
}
