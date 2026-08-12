export type CircuitLibraryEntry<TComponent> = Readonly<{
  components: TComponent[];
  wires: { id: string; points: number[] }[];
}>;

export type CircuitLibrarySource<TComponent> = Readonly<{
  circuits: readonly { id: string }[];
  activeCircuitId: string;
  active?: CircuitLibraryEntry<TComponent> | null;
  load: (circuitId: string) => Promise<CircuitLibraryEntry<TComponent> | null>;
}>;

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
  return library;
}
