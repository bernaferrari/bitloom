import type { CircuitLayer, YJunction, YWire } from "@signal-foundry/collab";

export type CircuitLibraryEntry<TComponent> = Readonly<{
  components: TComponent[];
  wires: (Omit<YWire, "id"> & { id: string })[];
  junctions?: YJunction[];
  layers?: CircuitLayer[];
  activeLayerId?: string;
}>;

export type CircuitLibrarySource<TComponent> = Readonly<{
  circuits: readonly { id: string }[];
  /** Child bodies referenced by the live sheet, including newly sealed chips
   * whose project index has not propagated back through the shell yet. */
  referencedCircuitIds?: readonly string[];
  /** Already-loaded bodies stay authoritative for live references while
   * asynchronous persistence catches up. */
  retained?: Readonly<Record<string, CircuitLibraryEntry<TComponent>>>;
  activeCircuitId: string;
  active?: CircuitLibraryEntry<TComponent> | null;
  load: (circuitId: string) => Promise<CircuitLibraryEntry<TComponent> | null>;
}>;

/** Keep live referenced bodies when an older async refresh commits after a
 * newly sealed chip was registered. Unreferenced stale entries still drop. */
export function retainReferencedCircuitEntries<TComponent>(
  loaded: Readonly<Record<string, CircuitLibraryEntry<TComponent>>>,
  current: Readonly<Record<string, CircuitLibraryEntry<TComponent>>>,
  referencedCircuitIds: readonly string[],
): Record<string, CircuitLibraryEntry<TComponent>> {
  const next = { ...loaded };
  for (const circuitId of referencedCircuitIds) {
    if (!next[circuitId] && current[circuitId]) next[circuitId] = current[circuitId];
  }
  return next;
}

/** Load all reusable circuit snapshots without coupling the editor to storage. */
export async function loadCircuitLibrary<TComponent>(
  source: CircuitLibrarySource<TComponent>,
): Promise<Record<string, CircuitLibraryEntry<TComponent>>> {
  const library: Record<string, CircuitLibraryEntry<TComponent>> = {};
  for (const circuit of source.circuits) {
    if (circuit.id === source.activeCircuitId) {
      if (source.active) library[circuit.id] = source.active;
      continue;
    }
    const snapshot = await source.load(circuit.id);
    if (snapshot) library[circuit.id] = snapshot;
  }
  for (const circuitId of new Set(source.referencedCircuitIds ?? [])) {
    if (circuitId === source.activeCircuitId || library[circuitId]) continue;
    const snapshot = await source.load(circuitId);
    if (snapshot) library[circuitId] = snapshot;
    else if (source.retained?.[circuitId]) library[circuitId] = source.retained[circuitId];
  }
  return library;
}
