import { buildConnectivityNets, type ConnectivityNet } from "../wiring/connectivity";
import {
  ErcCanonicalNetsRequiredError,
  missingComponentFactFields,
  type ErcCode,
} from "./ercContract";

export { ERC_CODES, ErcCanonicalNetsRequiredError, type ErcCode } from "./ercContract";

export type ErcSeverity = "error" | "warning";

export type ErcPin = Readonly<{
  id: string;
  name?: string;
  direction: "in" | "out" | "inout";
  width: number;
  required?: boolean;
}>;

export type ErcSupport = "supported" | "unsupported" | "mixed";

export type ErcComponent = Readonly<{
  id: string;
  kind?: string;
  pins: readonly ErcPin[];
  stateful?: boolean;
  requiresClock?: boolean;
  requiresReset?: boolean;
  hierarchyPort?: boolean;
  reachable?: boolean;
  simulationSupport?: ErcSupport;
  hdlSupport?: ErcSupport;
  memory?: Readonly<{ addressWidth: number; dataWidth: number; depth: number }>;
}>;
export type ErcEndpoint = Readonly<{
  componentId: string;
  pinId: string;
  role: "source" | "target" | "inout";
}>;
export type ErcWire = Readonly<{
  id: string;
  bitWidth?: number;
  start?: ErcEndpoint;
  end?: ErcEndpoint;
  junctionIds?: readonly string[];
  busTap?: Readonly<{ sourceWidth: number; offset: number; width: number }>;
}>;
export type ErcJunction = Readonly<{ id: string; wireIds: readonly string[] }>;
export type ErcNet = ConnectivityNet;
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
  junctions?: readonly ErcJunction[];
  nets: readonly ErcNet[];
}>;

const keyFor = (componentId: string, pinId: string): string => `${componentId}.${pinId}`;

/** Stateful elements terminate combinational dependency paths. */
export function isStatefulErcKind(kind: string | undefined): boolean {
  const normalized = kind?.toUpperCase() ?? "";
  return (
    /REGISTER|COUNTER|RAM|DFF|TFF|JKFF|LATCH/.test(normalized) ||
    /(?:^|-)SR(?:-|$)/.test(normalized)
  );
}

/**
 * Builds electrical nets only from persisted pin and junction references.
 * Wire geometry is deliberately irrelevant: a visual crossing is not a join.
 */
export function buildErcNets(
  wires: readonly ErcWire[],
  junctions: readonly ErcJunction[] = [],
): ErcNet[] {
  const wiresByJunction = new Map<string, Set<string>>();
  for (const junction of junctions) {
    wiresByJunction.set(junction.id, new Set(junction.wireIds));
  }
  for (const wire of wires) {
    for (const junctionId of wire.junctionIds ?? []) {
      const members = wiresByJunction.get(junctionId) ?? new Set<string>();
      members.add(wire.id);
      wiresByJunction.set(junctionId, members);
    }
  }
  return buildConnectivityNets(
    wires,
    [...wiresByJunction]
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([id, wireIds]) => ({ id, wireIds: [...wireIds].sort() })),
  );
}

type PinRef = Readonly<{
  componentId: string;
  pinId: string;
  role: ErcEndpoint["role"];
}>;

type NetFacts = Readonly<{
  net: ErcNet;
  drivers: readonly PinRef[];
  sinks: readonly PinRef[];
}>;

function canonicalNetFacts(
  nets: readonly ErcNet[],
  pinByKey: ReadonlyMap<string, ErcPin>,
): readonly NetFacts[] {
  return nets.map((net) => {
    const drivers = new Map<string, PinRef>();
    const sinks = new Map<string, PinRef>();
    for (const endpoint of net.endpoints) {
      const key = keyFor(endpoint.componentId, endpoint.pinId);
      const pin = pinByKey.get(key);
      if (!pin) continue;
      const ref: PinRef = endpoint;
      if (pin.direction === "out" || (pin.direction === "inout" && endpoint.role !== "target")) {
        drivers.set(key, ref);
      }
      if (pin.direction === "in" || (pin.direction === "inout" && endpoint.role !== "source")) {
        sinks.set(key, ref);
      }
    }
    return {
      net,
      drivers: [...drivers.values()],
      sinks: [...sinks.values()],
    };
  });
}

function combinationalCycleNodes(
  components: readonly ErcComponent[],
  facts: readonly NetFacts[],
): ReadonlySet<string> {
  const stateful = new Set(
    components
      .filter((component) => component.stateful ?? isStatefulErcKind(component.kind))
      .map((component) => component.id),
  );
  const nodes = components
    .map((component) => component.id)
    .filter((id) => !stateful.has(id))
    .sort();
  const graph = new Map(nodes.map((id) => [id, new Set<string>()]));
  const reverse = new Map(nodes.map((id) => [id, new Set<string>()]));
  for (const fact of facts) {
    for (const driver of fact.drivers) {
      if (stateful.has(driver.componentId)) continue;
      for (const sink of fact.sinks) {
        if (stateful.has(sink.componentId)) continue;
        graph.get(driver.componentId)?.add(sink.componentId);
        reverse.get(sink.componentId)?.add(driver.componentId);
      }
    }
  }

  // Iterative Kosaraju keeps large designs stack-safe and identifies exact SCCs.
  const visited = new Set<string>();
  const finishOrder: string[] = [];
  for (const start of nodes) {
    if (visited.has(start)) continue;
    visited.add(start);
    const stack: { node: string; next: string[]; index: number }[] = [
      { node: start, next: [...(graph.get(start) ?? [])].sort(), index: 0 },
    ];
    while (stack.length) {
      const frame = stack[stack.length - 1]!;
      const next = frame.next[frame.index++];
      if (next === undefined) {
        finishOrder.push(frame.node);
        stack.pop();
      } else if (!visited.has(next)) {
        visited.add(next);
        stack.push({ node: next, next: [...(graph.get(next) ?? [])].sort(), index: 0 });
      }
    }
  }

  const cycleNodes = new Set<string>();
  const assigned = new Set<string>();
  for (let index = finishOrder.length - 1; index >= 0; index -= 1) {
    const start = finishOrder[index]!;
    if (assigned.has(start)) continue;
    const members: string[] = [];
    const stack = [start];
    assigned.add(start);
    while (stack.length) {
      const node = stack.pop()!;
      members.push(node);
      for (const previous of reverse.get(node) ?? []) {
        if (assigned.has(previous)) continue;
        assigned.add(previous);
        stack.push(previous);
      }
    }
    if (members.length > 1 || graph.get(start)?.has(start)) {
      for (const member of members) cycleNodes.add(member);
    }
  }
  return cycleNodes;
}

/** Incremental-friendly structural checks over canonical persisted connectivity. */
export function analyzeErc(
  components: readonly ErcComponent[],
  wires: readonly ErcWire[],
  legacyAmbiguousWireIds: readonly string[] = [],
  options?: Partial<ErcOptions> & { readonly nets?: readonly ErcNet[] },
): ErcIssue[] {
  if (!options?.nets) throw new ErcCanonicalNetsRequiredError();
  const issues: ErcIssue[] = [];
  const componentById = new Map(components.map((component) => [component.id, component]));
  const pinByKey = new Map<string, ErcPin>();
  for (const component of components) {
    for (const pin of component.pins) pinByKey.set(keyFor(component.id, pin.id), pin);
  }

  const markEndpoint = (endpoint: ErcEndpoint | undefined, wire: ErcWire): void => {
    if (!endpoint) return;
    const component = componentById.get(endpoint.componentId);
    const pin = pinByKey.get(keyFor(endpoint.componentId, endpoint.pinId));
    if (!component || !pin) {
      issues.push({
        code: "dangling-wire",
        severity: "error",
        objectId: wire.id,
        pinId: endpoint.pinId,
      });
      return;
    }
    if (wire.bitWidth !== undefined && wire.bitWidth !== pin.width) {
      issues.push({
        code: "width-mismatch",
        severity: "error",
        objectId: wire.id,
        pinId: endpoint.pinId,
        params: { wireWidth: wire.bitWidth, pinWidth: pin.width },
      });
    }
  };
  for (const wire of wires) {
    markEndpoint(wire.start, wire);
    markEndpoint(wire.end, wire);
    if (wire.busTap) {
      const { sourceWidth, offset, width } = wire.busTap;
      if (
        ![sourceWidth, offset, width].every(Number.isSafeInteger) ||
        sourceWidth <= 0 ||
        width <= 0 ||
        offset < 0 ||
        offset + width > sourceWidth
      ) {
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

  const nets = options.nets;
  const facts = canonicalNetFacts(nets, pinByKey);
  const factsByPin = new Map<string, NetFacts>();
  for (const fact of facts) {
    for (const endpoint of fact.net.endpoints) {
      factsByPin.set(keyFor(endpoint.componentId, endpoint.pinId), fact);
    }
    if (fact.net.endpoints.length === 1 && fact.net.wireIds.length > 0) {
      issues.push({ code: "dangling-wire", severity: "error", objectId: fact.net.wireIds[0]! });
    }
    if (fact.drivers.length > 1) {
      const anchor = fact.sinks[0] ?? fact.drivers[0];
      const objectId = anchor?.componentId ?? fact.net.wireIds[0];
      const pinId = anchor?.pinId;
      const params = { drivers: fact.drivers.length, sinks: fact.sinks.length };
      issues.push({
        code: "multiple-drivers",
        severity: "error",
        ...(objectId ? { objectId } : {}),
        ...(pinId ? { pinId } : {}),
        params,
      });
      issues.push({
        code: "unresolved-contention",
        severity: "error",
        ...(objectId ? { objectId } : {}),
        ...(pinId ? { pinId } : {}),
        params,
      });
    }
  }

  const pinHasDriver = (componentId: string, pinId: string): boolean =>
    (factsByPin.get(keyFor(componentId, pinId))?.drivers.length ?? 0) > 0;
  const pinHasSink = (componentId: string, pinId: string): boolean =>
    (factsByPin.get(keyFor(componentId, pinId))?.sinks.length ?? 0) > 0;

  for (const component of components) {
    for (const pin of component.pins) {
      if (pin.direction === "in" && !pinHasDriver(component.id, pin.id) && (pin.required ?? true)) {
        issues.push({
          code: "floating-input",
          severity: "error",
          objectId: component.id,
          pinId: pin.id,
        });
      }
      if (pin.direction === "out" && !pinHasSink(component.id, pin.id)) {
        issues.push({
          code: "unconnected-output",
          severity: "warning",
          objectId: component.id,
          pinId: pin.id,
        });
      }
    }
    const kind = component.kind?.toUpperCase() ?? "";
    const clockPin = component.pins.find(
      (candidate) => /^(clk|clock|tck)$/i.test(candidate.id) || /clock/i.test(candidate.name ?? ""),
    );
    const resetPin = component.pins.find(
      (candidate) =>
        /^(reset|rst|clear|clr)$/i.test(candidate.id) || /reset|clear/i.test(candidate.name ?? ""),
    );
    if (
      (component.requiresClock || /DFF|REGISTER|COUNTER|RAM|LATCH/.test(kind)) &&
      clockPin &&
      !pinHasDriver(component.id, clockPin.id)
    ) {
      issues.push({
        code: "missing-clock",
        severity: "error",
        objectId: component.id,
        pinId: clockPin.id,
      });
    }
    if (
      (component.requiresReset || /DFF|REGISTER|COUNTER/.test(kind)) &&
      resetPin &&
      !pinHasDriver(component.id, resetPin.id)
    ) {
      issues.push({
        code: "missing-reset",
        severity: "warning",
        objectId: component.id,
        pinId: resetPin.id,
      });
    }
    const missingFacts = missingComponentFactFields(component);
    if (missingFacts.length > 0) {
      issues.push({
        code: "missing-component-facts",
        severity: "error",
        objectId: component.id,
        params: { missing: missingFacts.join(",") },
      });
    }
    if (component.hierarchyPort && component.reachable === false) {
      issues.push({
        code: "unreachable-hierarchy-port",
        severity: "error",
        objectId: component.id,
      });
    }
    if (component.simulationSupport && component.simulationSupport !== "supported") {
      issues.push({
        code: "unsupported-simulation",
        severity: "error",
        objectId: component.id,
        params: { support: component.simulationSupport },
      });
    }
    if (component.hdlSupport && component.hdlSupport !== "supported") {
      issues.push({
        code: "unsupported-hdl",
        severity: "warning",
        objectId: component.id,
        params: { support: component.hdlSupport },
      });
    }
    if (component.memory) {
      const { addressWidth, dataWidth, depth } = component.memory;
      if (
        ![addressWidth, dataWidth, depth].every(Number.isSafeInteger) ||
        addressWidth <= 0 ||
        dataWidth <= 0 ||
        depth <= 0 ||
        depth > 2 ** Math.min(addressWidth, 30)
      ) {
        issues.push({
          code: "invalid-memory-parameter",
          severity: "error",
          objectId: component.id,
        });
      }
    }
  }
  for (const componentId of combinationalCycleNodes(components, facts)) {
    issues.push({ code: "combinational-loop", severity: "error", objectId: componentId });
  }
  return issues
    .sort((a, b) =>
      `${a.code}:${a.objectId ?? ""}:${a.pinId ?? ""}`.localeCompare(
        `${b.code}:${b.objectId ?? ""}:${b.pinId ?? ""}`,
      ),
    )
    .map((issue) => {
      const waiver =
        options.waivers?.[`${issue.code}:${issue.objectId ?? ""}:${issue.pinId ?? ""}`] ??
        options.waivers?.[`${issue.code}:${issue.objectId ?? ""}`];
      return waiver ? { ...issue, waiver } : issue;
    });
}

export function countUnwaivedErc(issues: readonly ErcIssue[]): number {
  return issues.filter((issue) => issue.severity === "error" && !issue.waiver).length;
}
