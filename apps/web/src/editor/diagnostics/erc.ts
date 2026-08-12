export type ErcSeverity = "error" | "warning";
export type ErcCode =
  | "floating-input"
  | "unconnected-output"
  | "multiple-drivers"
  | "unresolved-contention"
  | "width-mismatch"
  | "dangling-wire"
  | "ambiguous-legacy-wire"
  | "combinational-loop"
  | "missing-clock"
  | "missing-reset"
  | "unreachable-hierarchy-port"
  | "unsupported-simulation"
  | "unsupported-hdl"
  | "invalid-memory-parameter"
  | "invalid-bus-tap";

export type ErcPin = Readonly<{
  id: string;
  name?: string;
  direction: "in" | "out" | "inout";
  width: number;
  required?: boolean;
}>;

export type ErcComponent = Readonly<{
  id: string;
  kind?: string;
  pins: readonly ErcPin[];
  requiresClock?: boolean;
  requiresReset?: boolean;
  hierarchyPort?: boolean;
  reachable?: boolean;
  simulationSupport?: "supported" | "unsupported" | "mixed";
  hdlSupport?: "supported" | "unsupported" | "mixed";
  memory?: Readonly<{ addressWidth: number; dataWidth: number; depth: number }>;
}>;
export type ErcEndpoint = Readonly<{ componentId: string; pinId: string; role: "source" | "target" | "inout" }>;
export type ErcWire = Readonly<{
  id: string;
  bitWidth?: number;
  start?: ErcEndpoint;
  end?: ErcEndpoint;
  junctionIds?: readonly string[];
  busTap?: Readonly<{ sourceWidth: number; offset: number; width: number }>;
}>;
export type ErcWaiver = Readonly<{ reason: string; author: string }>;
export type ErcIssue = Readonly<{
  code: ErcCode;
  severity: ErcSeverity;
  objectId?: string;
  pinId?: string;
  params?: Readonly<Record<string, string | number>>;
  waiver?: ErcWaiver;
}>;

export type ErcOptions = Readonly<{
  waivers?: Readonly<Record<string, ErcWaiver>>;
}>;

const keyFor = (componentId: string, pinId: string): string => `${componentId}.${pinId}`;

/** Incremental-friendly structural checks over persisted endpoint metadata. */
export function analyzeErc(
  components: readonly ErcComponent[],
  wires: readonly ErcWire[],
  legacyAmbiguousWireIds: readonly string[] = [],
  options: ErcOptions = {},
): ErcIssue[] {
  const issues: ErcIssue[] = [];
  const componentById = new Map(components.map((component) => [component.id, component]));
  const pinByKey = new Map<string, ErcPin>();
  for (const component of components) {
    for (const pin of component.pins) pinByKey.set(keyFor(component.id, pin.id), pin);
  }
  const incoming = new Map<string, ErcEndpoint[]>();
  const outgoing = new Map<string, ErcEndpoint[]>();
  const markEndpoint = (endpoint: ErcEndpoint | undefined, wire: ErcWire): void => {
    if (!endpoint) return;
    const component = componentById.get(endpoint.componentId);
    const pin = pinByKey.get(keyFor(endpoint.componentId, endpoint.pinId));
    if (!component || !pin) {
      issues.push({ code: "dangling-wire", severity: "error", objectId: wire.id, pinId: endpoint.pinId });
      return;
    }
    const map = endpoint.role === "source" ? outgoing : incoming;
    map.set(keyFor(endpoint.componentId, endpoint.pinId), [...(map.get(keyFor(endpoint.componentId, endpoint.pinId)) ?? []), endpoint]);
    if (wire.bitWidth !== undefined && wire.bitWidth !== pin.width) {
      issues.push({ code: "width-mismatch", severity: "error", objectId: wire.id, pinId: endpoint.pinId, params: { wireWidth: wire.bitWidth, pinWidth: pin.width } });
    }
  };
  for (const wire of wires) {
    markEndpoint(wire.start, wire);
    markEndpoint(wire.end, wire);
    if ((wire.start && !wire.end) || (!wire.start && wire.end)) {
      issues.push({ code: "dangling-wire", severity: "error", objectId: wire.id });
    }
    if (wire.busTap) {
      const { sourceWidth, offset, width } = wire.busTap;
      if (![sourceWidth, offset, width].every(Number.isSafeInteger)
        || sourceWidth <= 0 || width <= 0 || offset < 0 || offset + width > sourceWidth) {
        issues.push({
          code: "invalid-bus-tap",
          severity: "error",
          objectId: wire.id,
          params: { sourceWidth, offset, width },
        });
      }
    }
    if (!wire.start && !wire.end && legacyAmbiguousWireIds.includes(wire.id)) {
      issues.push({ code: "ambiguous-legacy-wire", severity: "warning", objectId: wire.id });
    }
  }
  for (const component of components) {
    for (const pin of component.pins) {
      const key = keyFor(component.id, pin.id);
      const sources = outgoing.get(key) ?? [];
      const receivers = incoming.get(key) ?? [];
      if (pin.direction === "in" && receivers.length === 0 && (pin.required ?? true)) {
        issues.push({ code: "floating-input", severity: "error", objectId: component.id, pinId: pin.id });
      }
      if (pin.direction === "out" && sources.length === 0) {
        issues.push({ code: "unconnected-output", severity: "warning", objectId: component.id, pinId: pin.id });
      }
      if (receivers.length > 1) {
        issues.push({ code: "multiple-drivers", severity: "error", objectId: component.id, pinId: pin.id, params: { drivers: receivers.length } });
        issues.push({ code: "unresolved-contention", severity: "error", objectId: component.id, pinId: pin.id, params: { drivers: receivers.length } });
      }
    }
    const kind = component.kind?.toUpperCase() ?? "";
    const clockPin = component.pins.find((candidate) => /^(clk|clock|tck)$/i.test(candidate.id) || /clock/i.test(candidate.name ?? ""));
    const resetPin = component.pins.find((candidate) => /^(reset|rst|clear|clr)$/i.test(candidate.id) || /reset|clear/i.test(candidate.name ?? ""));
    if ((component.requiresClock || /DFF|REGISTER|COUNTER|RAM|LATCH/.test(kind))
      && clockPin && (incoming.get(keyFor(component.id, clockPin.id))?.length ?? 0) === 0) {
      issues.push({ code: "missing-clock", severity: "error", objectId: component.id, pinId: clockPin.id });
    }
    if ((component.requiresReset || /DFF|REGISTER|COUNTER/.test(kind))
      && resetPin && (incoming.get(keyFor(component.id, resetPin.id))?.length ?? 0) === 0) {
      issues.push({ code: "missing-reset", severity: "warning", objectId: component.id, pinId: resetPin.id });
    }
    if (component.hierarchyPort && component.reachable === false) {
      issues.push({ code: "unreachable-hierarchy-port", severity: "error", objectId: component.id });
    }
    if (component.simulationSupport && component.simulationSupport !== "supported") {
      issues.push({ code: "unsupported-simulation", severity: "error", objectId: component.id });
    }
    if (component.hdlSupport && component.hdlSupport !== "supported") {
      issues.push({ code: "unsupported-hdl", severity: "warning", objectId: component.id });
    }
    if (component.memory) {
      const { addressWidth, dataWidth, depth } = component.memory;
      if (![addressWidth, dataWidth, depth].every(Number.isSafeInteger)
        || addressWidth <= 0 || dataWidth <= 0 || depth <= 0 || depth > 2 ** Math.min(addressWidth, 30)) {
        issues.push({ code: "invalid-memory-parameter", severity: "error", objectId: component.id });
      }
    }
  }
  const graph = new Map<string, Set<string>>();
  for (const wire of wires) {
    if (!wire.start || !wire.end || wire.start.role !== "source" || wire.end.role !== "target") continue;
    const next = graph.get(wire.start.componentId) ?? new Set<string>();
    next.add(wire.end.componentId);
    graph.set(wire.start.componentId, next);
  }
  const visiting = new Set<string>();
  const visited = new Set<string>();
  const cycleNodes = new Set<string>();
  type CycleFrame = { node: string; next: string[]; index: number };
  for (const component of components) {
    if (visited.has(component.id)) continue;
    const stack: CycleFrame[] = [{ node: component.id, next: [...(graph.get(component.id) ?? [])], index: 0 }];
    visiting.add(component.id);
    while (stack.length) {
      const frame = stack[stack.length - 1]!;
      const next = frame.next[frame.index++];
      if (next === undefined) {
        visiting.delete(frame.node);
        visited.add(frame.node);
        stack.pop();
        continue;
      }
      if (visiting.has(next)) {
        const cycleStart = stack.findIndex((candidate) => candidate.node === next);
        if (cycleStart >= 0) {
          for (let index = cycleStart; index < stack.length; index += 1) {
            cycleNodes.add(stack[index]!.node);
          }
        }
        continue;
      }
      if (visited.has(next)) {
        if (cycleNodes.has(next)) cycleNodes.add(frame.node);
        continue;
      }
      visiting.add(next);
      stack.push({ node: next, next: [...(graph.get(next) ?? [])], index: 0 });
    }
  }
  for (const componentId of cycleNodes) {
    issues.push({ code: "combinational-loop", severity: "error", objectId: componentId });
  }
  return issues
    .sort((a, b) => `${a.code}:${a.objectId ?? ""}:${a.pinId ?? ""}`.localeCompare(`${b.code}:${b.objectId ?? ""}:${b.pinId ?? ""}`))
    .map((issue) => {
      const waiver = options.waivers?.[`${issue.code}:${issue.objectId ?? ""}:${issue.pinId ?? ""}`]
        ?? options.waivers?.[`${issue.code}:${issue.objectId ?? ""}`];
      return waiver ? { ...issue, waiver } : issue;
    });
}

export function countUnwaivedErc(issues: readonly ErcIssue[]): number {
  return issues.filter((issue) => issue.severity === "error" && !issue.waiver).length;
}
