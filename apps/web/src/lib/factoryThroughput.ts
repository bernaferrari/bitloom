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

/**
 * Per-output measurements: dispatch events already carry their target
 * outputId, so each sink's delivery record is the aggregate probe filtered to
 * that output. This is what exposes demand failures an aggregate number
 * hides — one busy output can mask another that ships nothing.
 */
export function measureFactoryThroughputPerOutput(
  architecture: FactoryArchitecture,
  events: readonly FactorySimEvent[],
): Readonly<Record<string, FactoryThroughput>> {
  const measurements: Record<string, FactoryThroughput> = {};
  for (const node of architecture.nodes) {
    if (node.kind !== "sink") continue;
    measurements[node.id] = measureFactoryThroughput(
      architecture,
      events.filter((event) => event.outputId === node.id),
    );
  }
  return measurements;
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

/**
 * Starvation slice: `starved-lane` gates its only output behind a second
 * source that never asserts, so the lane runs but ships nothing (sink stays
 * "0", probe reads bottleneckReason "starved"). `buffered-lane` stages the
 * same demand behind a buffer chip and keeps delivering. Same clock, same
 * demand — the difference is upstream supply, not learner effort.
 */
export function starvationFactoryArchitectures(): readonly FactoryArchitecture[] {
  return [
    {
      id: "starved-lane",
      nodes: [
        { id: "in", kind: "source", delayPs: 0 },
        { id: "feed", kind: "source", delayPs: 0 },
        { id: "gate", kind: "gate", delayPs: 30 },
        { id: "out", kind: "sink", delayPs: 0 },
      ],
      edges: [
        { from: "in", to: "gate" },
        { from: "feed", to: "gate" },
        { from: "gate", to: "out" },
      ],
    },
    {
      id: "buffered-lane",
      nodes: [
        { id: "in", kind: "source", delayPs: 0 },
        { id: "buffer", kind: "chip", delayPs: 30 },
        { id: "out", kind: "sink", delayPs: 0 },
      ],
      edges: [
        { from: "in", to: "buffer" },
        { from: "buffer", to: "out" },
      ],
    },
  ];
}

/**
 * Delay-scaling slice: `wide-burst` fans one fast driver out to two sinks —
 * it wins on rate until that driver's delayPs doubles, at which point the
 * pipelined `steady-line` overtakes it. Deterministic event model: each sink
 * receives `items` "1" events, first at its topological arrival time and then
 * once per stage cadence (the slowest gate/chip delay — the pacing stage).
 */
export function delayScalingFactoryArchitectures(): readonly FactoryArchitecture[] {
  return [
    {
      id: "wide-burst",
      nodes: [
        { id: "in", kind: "source", delayPs: 0 },
        { id: "drive", kind: "gate", delayPs: 50 },
        { id: "out-a", kind: "sink", delayPs: 0 },
        { id: "out-b", kind: "sink", delayPs: 0 },
      ],
      edges: [
        { from: "in", to: "drive" },
        { from: "drive", to: "out-a" },
        { from: "drive", to: "out-b" },
      ],
    },
    {
      id: "steady-line",
      nodes: [
        { id: "in", kind: "source", delayPs: 0 },
        { id: "stage-1", kind: "gate", delayPs: 30 },
        { id: "stage-2", kind: "gate", delayPs: 30 },
        { id: "out", kind: "sink", delayPs: 0 },
      ],
      edges: [
        { from: "in", to: "stage-1" },
        { from: "stage-1", to: "stage-2" },
        { from: "stage-2", to: "out" },
      ],
    },
  ];
}

/**
 * Demand-pressure slice: both outputs are demanded (both sinks exist), but
 * only the build decides who gets served. `funneled-demand` routes every
 * stage into out-a and leaves out-b unreachable — its dispatch trace shows
 * out-b pinned at "0", so a per-output probe reads delivered 0 with
 * bottleneckReason "starved" while the aggregate number looks healthy.
 * `split-demand` duplicates the stage per output so both demanded outputs
 * receive settled items. Same clock, same demand — the difference is
 * whether the blueprint acknowledges out-b at all.
 */
export function demandPressureArchitectures(): readonly FactoryArchitecture[] {
  return [
    {
      id: "funneled-demand",
      nodes: [
        { id: "in", kind: "source", delayPs: 0 },
        { id: "lane", kind: "chip", delayPs: 25 },
        { id: "out-a", kind: "sink", delayPs: 0 },
        { id: "out-b", kind: "sink", delayPs: 0 },
      ],
      edges: [
        { from: "in", to: "lane" },
        { from: "lane", to: "out-a" },
      ],
    },
    {
      id: "split-demand",
      nodes: [
        { id: "in", kind: "source", delayPs: 0 },
        { id: "lane-a", kind: "chip", delayPs: 25 },
        { id: "lane-b", kind: "chip", delayPs: 25 },
        { id: "out-a", kind: "sink", delayPs: 0 },
        { id: "out-b", kind: "sink", delayPs: 0 },
      ],
      edges: [
        { from: "in", to: "lane-a" },
        { from: "in", to: "lane-b" },
        { from: "lane-a", to: "out-a" },
        { from: "lane-b", to: "out-b" },
      ],
    },
  ];
}

/**
 * Deterministic trace generator for slices that need events derived from the
 * architecture itself (so editing a delayPs changes the trace): every sink
 * emits `items` settled "1" events spaced by the pacing stage's delay.
 */
export function simulateFactoryEvents(
  architecture: FactoryArchitecture,
  items: number,
): FactorySimEvent[] {
  const stageDelays = architecture.nodes
    .filter((node) => node.kind === "gate" || node.kind === "chip")
    .map((node) => node.delayPs);
  const cadencePs = stageDelays.length ? Math.max(...stageDelays) : 1;
  const delays = topoDelay(architecture);
  const events: FactorySimEvent[] = [];
  for (const sink of architecture.nodes) {
    if (sink.kind !== "sink") continue;
    const arrivalPs = delays.get(sink.id) ?? 0;
    for (let i = 0; i < items; i++) {
      events.push({ atPs: arrivalPs + i * cadencePs, outputId: sink.id, value: "1" });
    }
  }
  events.sort((a, b) => a.atPs - b.atPs || a.outputId.localeCompare(b.outputId));
  return events;
}

/** Copy of the architecture with one node's delayPs doubled (redesign pressure). */
export function withDoubledDelay(
  architecture: FactoryArchitecture,
  nodeId: string,
): FactoryArchitecture {
  return {
    ...architecture,
    nodes: architecture.nodes.map((node) =>
      node.id === nodeId ? { ...node, delayPs: node.delayPs * 2 } : node,
    ),
  };
}
