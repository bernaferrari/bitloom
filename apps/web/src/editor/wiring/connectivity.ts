export type ConnectivityEndpoint = Readonly<{
  componentId: string;
  pinId: string;
  role: "source" | "target" | "inout";
}>;

export type ConnectivityWire = Readonly<{
  id: string;
  start?: ConnectivityEndpoint;
  end?: ConnectivityEndpoint;
  junctionIds?: readonly string[];
}>;

export type ConnectivityJunction = Readonly<{
  id: string;
  wireIds: readonly string[];
}>;

export type ConnectivityNet = Readonly<{
  id: string;
  endpoints: readonly ConnectivityEndpoint[];
  wireIds: readonly string[];
  junctionIds: readonly string[];
}>;

/** Builds electrical nets only from persisted endpoint/junction references.
 * Geometric crossings are intentionally absent from this algorithm. */
export function buildConnectivityNets(
  wires: readonly ConnectivityWire[],
  junctions: readonly ConnectivityJunction[] = [],
): ConnectivityNet[] {
  const wireById = new Map(wires.map((wire) => [wire.id, wire]));
  const parent = new Map<string, string>();
  const find = (key: string): string => {
    const current = parent.get(key);
    if (!current) {
      parent.set(key, key);
      return key;
    }
    if (current === key) return key;
    const root = find(current);
    parent.set(key, root);
    return root;
  };
  const union = (a: string, b: string): void => {
    const left = find(a);
    const right = find(b);
    if (left !== right) parent.set(right, left);
  };
  const endpointKey = (endpoint: ConnectivityEndpoint): string =>
    `pin:${endpoint.componentId}:${endpoint.pinId}`;
  for (const wire of wires) {
    const wireKey = `wire:${wire.id}`;
    find(wireKey);
    for (const endpoint of [wire.start, wire.end]) {
      if (endpoint) union(wireKey, endpointKey(endpoint));
    }
  }
  for (const junction of junctions) {
    const junctionKey = `junction:${junction.id}`;
    find(junctionKey);
    for (const wireId of junction.wireIds) {
      if (wireById.has(wireId)) union(junctionKey, `wire:${wireId}`);
    }
  }
  const grouped = new Map<
    string,
    { wireIds: Set<string>; junctionIds: Set<string>; endpoints: Map<string, ConnectivityEndpoint> }
  >();
  for (const wire of wires) {
    const group = grouped.get(find(`wire:${wire.id}`)) ?? {
      wireIds: new Set(),
      junctionIds: new Set(),
      endpoints: new Map(),
    };
    group.wireIds.add(wire.id);
    for (const endpoint of [wire.start, wire.end])
      if (endpoint) group.endpoints.set(endpointKey(endpoint), endpoint);
    for (const junction of junctions)
      if (junction.wireIds.includes(wire.id)) group.junctionIds.add(junction.id);
    grouped.set(find(`wire:${wire.id}`), group);
  }
  return [...grouped.entries()]
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([root, group], index) => ({
      id: `net-${index + 1}-${root.replace(/[^A-Za-z0-9_-]/g, "_")}`,
      endpoints: [...group.endpoints.values()].sort((a, b) =>
        endpointKey(a).localeCompare(endpointKey(b)),
      ),
      wireIds: [...group.wireIds].sort(),
      junctionIds: [...group.junctionIds].sort(),
    }));
}
