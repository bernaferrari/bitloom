export type FactorySimEvent = Readonly<{
  atPs: number;
  outputId: string;
  value: "0" | "1" | "X" | "Z";
}>;

export type FactoryNode = Readonly<{
  id: string;
  kind: "source" | "gate" | "chip" | "sink";
  delayPs: number;
}>;

export type FactoryEdge = Readonly<{
  from: string;
  to: string;
}>;

export type FactoryArchitecture = Readonly<{
  id: string;
  nodes: readonly FactoryNode[];
  edges: readonly FactoryEdge[];
}>;

export type FactoryThroughput = Readonly<{
  architectureId: string;
  delivered: number;
  windowPs: number;
  itemsPerNs: number;
  bottleneckNodeId: string | null;
  bottleneckReason: "critical-path" | "contention" | "starved" | "none";
}>;

function topoDelay(architecture: FactoryArchitecture): Map<string, number> {
  const incoming = new Map<string, string[]>();
  for (const node of architecture.nodes) incoming.set(node.id, []);
  for (const edge of architecture.edges) {
    incoming.get(edge.to)?.push(edge.from);
  }
  const delay = new Map<string, number>();
  const visit = (id: string): number => {
    const cached = delay.get(id);
    if (cached !== undefined) return cached;
    const node = architecture.nodes.find((candidate) => candidate.id === id);
    const parents = incoming.get(id) ?? [];
    const parentDelay = parents.reduce((max, parent) => Math.max(max, visit(parent)), 0);
    const next = parentDelay + (node?.delayPs ?? 0);
    delay.set(id, next);
    return next;
  };
  for (const node of architecture.nodes) visit(node.id);
  return delay;
}

export function measureFactoryThroughput(
  architecture: FactoryArchitecture,
  events: readonly FactorySimEvent[],
): FactoryThroughput {
  const sinks = architecture.nodes.filter((node) => node.kind === "sink").map((node) => node.id);
  const sinkSet = new Set(sinks);
  const deliveredEvents = events.filter(
    (event) => sinkSet.has(event.outputId) && event.value === "1",
  );
  const start = events[0]?.atPs ?? 0;
  const end = events.at(-1)?.atPs ?? start;
  const windowPs = Math.max(1, end - start);
  const delays = topoDelay(architecture);
  let bottleneckNodeId: string | null = null;
  let bottleneckDelay = -1;
  for (const [id, delay] of delays) {
    if (delay > bottleneckDelay) {
      bottleneckDelay = delay;
      bottleneckNodeId = id;
    }
  }
  const contended = events.some((event) => event.value === "X" || event.value === "Z");
  const starved = deliveredEvents.length === 0 && events.length > 0;
  return {
    architectureId: architecture.id,
    delivered: deliveredEvents.length,
    windowPs,
    itemsPerNs: deliveredEvents.length / (windowPs / 1000),
    bottleneckNodeId,
    bottleneckReason: contended
      ? "contention"
      : starved
        ? "starved"
        : bottleneckNodeId
          ? "critical-path"
          : "none",
  };
}

export function compareFactoryArchitectures(
  architectures: readonly FactoryArchitecture[],
  eventsByArchitecture: Readonly<Record<string, readonly FactorySimEvent[]>>,
): { winnerId: string; measurements: readonly FactoryThroughput[] } {
  const measurements = architectures.map((architecture) =>
    measureFactoryThroughput(architecture, eventsByArchitecture[architecture.id] ?? []),
  );
  const winner = measurements.reduce((best, current) =>
    current.itemsPerNs > best.itemsPerNs ? current : best,
  );
  return { winnerId: winner.architectureId, measurements };
}

/** Wide stamp vs deep reuse: both legal, different bottlenecks. */
export function inverterFactoryArchitectures(): readonly FactoryArchitecture[] {
  return [
    {
      id: "wide-stamp",
      nodes: [
        { id: "in", kind: "source", delayPs: 0 },
        { id: "chip-a", kind: "chip", delayPs: 40 },
        { id: "chip-b", kind: "chip", delayPs: 40 },
        { id: "out-a", kind: "sink", delayPs: 0 },
        { id: "out-b", kind: "sink", delayPs: 0 },
      ],
      edges: [
        { from: "in", to: "chip-a" },
        { from: "in", to: "chip-b" },
        { from: "chip-a", to: "out-a" },
        { from: "chip-b", to: "out-b" },
      ],
    },
    {
      id: "deep-reuse",
      nodes: [
        { id: "in", kind: "source", delayPs: 0 },
        { id: "chip-1", kind: "chip", delayPs: 40 },
        { id: "chip-2", kind: "chip", delayPs: 40 },
        { id: "out", kind: "sink", delayPs: 0 },
      ],
      edges: [
        { from: "in", to: "chip-1" },
        { from: "chip-1", to: "chip-2" },
        { from: "chip-2", to: "out" },
      ],
    },
  ];
}
// APPEND to end of apps/web/src/lib/factoryThroughput.ts
// (after inverterFactoryArchitectures, line 132 at snapshot #5222)

/**
 * Contention tradeoff slice: two architectures chasing the same demand.
 * `contended-hub` funnels both stamp lanes through ONE shared-node arbiter
 * chip; drivers fight on its net (X/Z on the shared sink) so the probe reads
 * bottleneckReason "contention". `rerouted-lanes` duplicates the arbiter per
 * lane — same parts count as the hub plus one, but no shared net. Both are
 * legal builds; the reroute simply ships more because it never collides.
 */
export function contentionFactoryArchitectures(): readonly FactoryArchitecture[] {
  return [
    {
      id: "contended-hub",
      nodes: [
        { id: "in", kind: "source", delayPs: 0 },
        { id: "lane-a", kind: "chip", delayPs: 20 },
        { id: "lane-b", kind: "chip", delayPs: 20 },
        { id: "hub", kind: "chip", delayPs: 30 },
        { id: "out", kind: "sink", delayPs: 0 },
      ],
      edges: [
        { from: "in", to: "lane-a" },
        { from: "in", to: "lane-b" },
        { from: "lane-a", to: "hub" },
        { from: "lane-b", to: "hub" },
        { from: "hub", to: "out" },
      ],
    },
    {
      id: "rerouted-lanes",
      nodes: [
        { id: "in", kind: "source", delayPs: 0 },
        { id: "lane-a", kind: "chip", delayPs: 20 },
        { id: "lane-b", kind: "chip", delayPs: 20 },
        { id: "arbiter-a", kind: "chip", delayPs: 30 },
        { id: "arbiter-b", kind: "chip", delayPs: 30 },
        { id: "out-a", kind: "sink", delayPs: 0 },
        { id: "out-b", kind: "sink", delayPs: 0 },
      ],
      edges: [
        { from: "in", to: "lane-a" },
        { from: "in", to: "lane-b" },
        { from: "lane-a", to: "arbiter-a" },
        { from: "lane-b", to: "arbiter-b" },
        { from: "arbiter-a", to: "out-a" },
        { from: "arbiter-b", to: "out-b" },
      ],
    },
  ];
}
