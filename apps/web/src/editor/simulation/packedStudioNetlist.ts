import type { YComponent, YJunction, YWire } from "@signal-foundry/collab";
import { isPackedArithmeticType } from "@signal-foundry/components";
import { createPackedLogicValue } from "@signal-foundry/core";
import {
  elaboratePackedNetlistV2,
  lowerPackedArithmeticPart,
  type FlatPackedNetlistV2,
  type HierarchicalPackedNetlistV2,
  type PackedGateSpecV2,
  type PackedNodeV2,
} from "@signal-foundry/simulator-js";
import { componentWorldPins, type GeometryCircuitLibrary } from "../document/componentGeometry";
import { packedMemoryInitialContents } from "../memoryContents";

const PACKED_TYPE = /^C-BUS(1|4|8)-(INPUT|OUTPUT|NOT|AND|OR|XOR)$/;
const PACKED_ADAPTERS = new Set(["C-BUS8-SPLIT4", "C-BUS8-CONCAT4"]);
const PACKED_ADVANCED = new Set([
  "C-BUS8-MUX",
  "C-BUS8-ADD",
  "C-BUS8-SUB",
  "C-BUS8-EQ",
  "C-BUS8-LT",
  "C-BUS8-REGISTER",
  "C-BUS8-COUNTER",
  "C-BUS8-RAM16",
]);
const NON_SIMULATED = new Set(["C-NOTE", "C-CONTRACT"]);

export type PackedStudioIssueCode =
  | "mixed-simulation-models"
  | "unsupported-packed-component"
  | "invalid-wire-endpoint"
  | "wire-width-mismatch"
  | "net-width-mismatch";

export type PackedStudioBuild = Readonly<{
  netlist: HierarchicalPackedNetlistV2;
  flat: FlatPackedNetlistV2;
  ports: readonly Readonly<{
    id: string;
    node: string;
    direction: "input" | "output";
    width: number;
  }>[];
  inputGateByComponent: Readonly<Record<string, string>>;
  componentByGate: Readonly<Record<string, string>>;
  nodeByComponentPin: Readonly<Record<string, string>>;
  wireNodeById: Readonly<Record<string, string>>;
}>;

export type PackedStudioBuildResult =
  | Readonly<{ ok: true; build: PackedStudioBuild }>
  | Readonly<{ ok: false; code: PackedStudioIssueCode; detail: string }>;

type Pin = Readonly<{
  key: string;
  componentId: string;
  pinId: string;
  direction: "in" | "out" | "inout";
  width: number;
  x: number;
  y: number;
  layerId: string;
}>;

class DisjointSet {
  private readonly parent = new Map<string, string>();

  add(value: string): void {
    if (!this.parent.has(value)) this.parent.set(value, value);
  }

  find(value: string): string {
    this.add(value);
    const parent = this.parent.get(value)!;
    if (parent === value) return value;
    const root = this.find(parent);
    this.parent.set(value, root);
    return root;
  }

  union(left: string, right: string): void {
    const a = this.find(left);
    const b = this.find(right);
    if (a === b) return;
    const root = a < b ? a : b;
    this.parent.set(a < b ? b : a, root);
  }
}

function pointKey(x: number, y: number, layerId: string): string {
  return `${layerId}:${x}:${y}`;
}

function isPacked(typeId: string): boolean {
  return (
    PACKED_TYPE.test(typeId) ||
    PACKED_ADAPTERS.has(typeId) ||
    PACKED_ADVANCED.has(typeId) ||
    isPackedArithmeticType(typeId)
  );
}

function packedGate(
  component: YComponent,
  id: string,
  node: (pinId: string) => string,
): PackedGateSpecV2 | null {
  const match = PACKED_TYPE.exec(component.typeId);
  if (match) {
    const width = Number(match[1]!);
    const kind = match[2]!;
    if (kind === "INPUT") {
      return {
        id,
        kind: "input",
        ports: { output: node("y") },
        config: { value: createPackedLogicValue(Array(width).fill("0")) },
      };
    }
    if (kind === "OUTPUT") return null;
    if (kind === "NOT") {
      return { id, kind: "unary", op: "not", ports: { input: node("a"), output: node("y") } };
    }
    return {
      id,
      kind: "binary",
      op: kind.toLowerCase() as "and" | "or" | "xor",
      ports: { left: node("a"), right: node("b"), output: node("y") },
    };
  }
  if (component.typeId === "C-BUS8-SPLIT4") {
    return { id, kind: "split", ports: { input: node("a"), outputs: [node("hi"), node("lo")] } };
  }
  if (component.typeId === "C-BUS8-CONCAT4") {
    return { id, kind: "concat", ports: { inputs: [node("hi"), node("lo")], output: node("y") } };
  }
  if (component.typeId === "C-BUS8-MUX") {
    return {
      id,
      kind: "mux",
      ports: { whenZero: node("a"), whenOne: node("b"), select: node("s"), output: node("y") },
    };
  }
  const binary = {
    "C-BUS8-ADD": "add",
    "C-BUS8-SUB": "sub",
    "C-BUS8-EQ": "equal",
    "C-BUS8-LT": "unsigned-less-than",
  } as const;
  if (component.typeId in binary) {
    return {
      id,
      kind: "binary",
      op: binary[component.typeId as keyof typeof binary],
      ports: { left: node("a"), right: node("b"), output: node("y") },
    };
  }
  if (component.typeId === "C-BUS8-REGISTER") {
    return {
      id,
      kind: "register",
      ports: { data: node("d"), clock: node("clk"), reset: node("reset"), output: node("q") },
    };
  }
  if (component.typeId === "C-BUS8-COUNTER") {
    return {
      id,
      kind: "counter",
      ports: {
        clock: node("clk"),
        reset: node("reset"),
        enable: node("enable"),
        output: node("q"),
      },
    };
  }
  if (component.typeId === "C-BUS8-RAM16") {
    return {
      id,
      kind: "ram",
      ports: {
        address: node("address"),
        writeData: node("writeData"),
        writeEnable: node("writeEnable"),
        clock: node("clk"),
        readData: node("readData"),
      },
      config: { addressWidth: 4, dataWidth: 8, initial: packedMemoryInitialContents(component) },
    };
  }
  return null;
}

export function buildPackedStudioNetlist(
  components: readonly YComponent[],
  wires: readonly YWire[],
  library: GeometryCircuitLibrary = {},
  junctions: readonly Pick<YJunction, "wireIds">[] = [],
): PackedStudioBuildResult | null {
  const packedComponents = components.filter((component) => isPacked(component.typeId));
  if (!packedComponents.length) return null;
  const unsupportedBus = components.find(
    (component) => component.typeId.startsWith("C-BUS") && !isPacked(component.typeId),
  );
  if (unsupportedBus) {
    return { ok: false, code: "unsupported-packed-component", detail: unsupportedBus.typeId };
  }
  const scalar = components.find(
    (component) => !isPacked(component.typeId) && !NON_SIMULATED.has(component.typeId),
  );
  if (scalar) {
    return { ok: false, code: "mixed-simulation-models", detail: scalar.typeId };
  }

  const sets = new DisjointSet();
  const pins: Pin[] = packedComponents.flatMap((component) =>
    componentWorldPins(component, library).map((pin) => {
      const key = `pin:${component.id}:${pin.id}`;
      sets.add(key);
      return {
        key,
        componentId: String(component.id),
        pinId: pin.id,
        direction: pin.dir,
        width: pin.width,
        x: pin.x,
        y: pin.y,
        layerId: component.layerId ?? "L0",
      };
    }),
  );
  const pinsAt = new Map<string, Pin[]>();
  const pinByKey = new Map(pins.map((pin) => [pin.key, pin]));
  const referencedPins = new Set(
    wires.flatMap((wire) =>
      [wire.start, wire.end].flatMap((endpoint) =>
        endpoint ? [`pin:${endpoint.componentId}:${endpoint.pinId}`] : [],
      ),
    ),
  );
  for (const pin of pins)
    pinsAt.set(pointKey(pin.x, pin.y, pin.layerId), [
      ...(pinsAt.get(pointKey(pin.x, pin.y, pin.layerId)) ?? []),
      pin,
    ]);
  for (const colocated of pinsAt.values()) {
    const legacy = colocated.filter((pin) => !referencedPins.has(pin.key));
    for (const pin of legacy.slice(1)) sets.union(legacy[0]!.key, pin.key);
  }

  const wireKeys = new Map<string, string>();
  const wiresAt = new Map<string, string[]>();
  for (const wire of wires) {
    const key = `wire:${wire.id}`;
    sets.add(key);
    wireKeys.set(String(wire.id), key);
    if (wire.start || wire.end) {
      for (const endpoint of [wire.start, wire.end]) {
        if (!endpoint) continue;
        const pin = pinByKey.get(`pin:${endpoint.componentId}:${endpoint.pinId}`);
        if (!pin)
          return {
            ok: false,
            code: "invalid-wire-endpoint",
            detail: `${wire.id}: ${endpoint.componentId}.${endpoint.pinId}`,
          };
        sets.union(key, pin.key);
      }
      continue;
    }
    // Legacy routes can meet at terminals; a coincident bend is still a crossing.
    for (const index of new Set([0, wire.points.length - 2])) {
      if (index < 0 || index + 1 >= wire.points.length) continue;
      const position = pointKey(wire.points[index]!, wire.points[index + 1]!, wire.layerId ?? "L0");
      wiresAt.set(position, [...(wiresAt.get(position) ?? []), key]);
      for (const pin of pinsAt.get(position) ?? []) {
        sets.union(key, pin.key);
      }
    }
  }
  for (const colocated of wiresAt.values()) {
    for (const key of colocated.slice(1)) sets.union(colocated[0]!, key);
  }
  // Only persisted junction references join otherwise independent wire nets.
  // Geometric crossings remain separate unless they share a routed endpoint.
  for (const junction of junctions) {
    const keys = junction.wireIds
      .map((wireId) => wireKeys.get(String(wireId)))
      .filter((key): key is string => key !== undefined);
    for (const key of keys.slice(1)) sets.union(keys[0]!, key);
  }

  const widths = new Map<string, Set<number>>();
  const addWidth = (key: string, width: number) => {
    const root = sets.find(key);
    widths.set(root, new Set([...(widths.get(root) ?? []), width]));
  };
  for (const pin of pins) addWidth(pin.key, pin.width);
  for (const wire of wires) addWidth(wireKeys.get(String(wire.id))!, wire.bitWidth ?? 1);
  for (const values of widths.values()) {
    if (values.size > 1) {
      return {
        ok: false,
        code: "net-width-mismatch",
        detail: [...values].sort((a, b) => a - b).join(" vs "),
      };
    }
  }
  for (const wire of wires) {
    const root = sets.find(wireKeys.get(String(wire.id))!);
    const expected = [...(widths.get(root) ?? [1])][0]!;
    if ((wire.bitWidth ?? 1) !== expected) {
      return {
        ok: false,
        code: "wire-width-mismatch",
        detail: `${wire.id}: ${wire.bitWidth ?? 1} vs ${expected}`,
      };
    }
  }

  const roots = [
    ...new Set([
      ...pins.map((pin) => sets.find(pin.key)),
      ...[...wireKeys.values()].map((key) => sets.find(key)),
    ]),
  ].sort();
  const nodeByRoot = new Map(roots.map((root, index) => [root, `n_${index}`]));
  const localNode = (componentId: string, pinId: string) => {
    const pin = pins.find(
      (candidate) => candidate.componentId === componentId && candidate.pinId === pinId,
    );
    if (!pin) throw new Error(`missing packed pin ${componentId}.${pinId}`);
    return nodeByRoot.get(sets.find(pin.key))!;
  };
  const gateIdByComponent = new Map(
    [...packedComponents]
      .sort((left, right) => String(left.id).localeCompare(String(right.id)))
      .map((component, index) => [String(component.id), `g_${index}`]),
  );
  const gates: PackedGateSpecV2[] = [];
  const internalNodes: PackedNodeV2[] = [];
  const componentByGate: Record<string, string> = {};
  for (const component of packedComponents) {
    const id = gateIdByComponent.get(String(component.id))!;
    const pin = (pinId: string) => localNode(String(component.id), pinId);
    const lowered = lowerPackedArithmeticPart(component.typeId, id, pin);
    const regular = lowered ? null : packedGate(component, id, pin);
    const componentGates = lowered?.gates ?? (regular ? [regular] : []);
    internalNodes.push(...(lowered?.nodes ?? []));
    gates.push(...componentGates);
    for (const gate of componentGates) componentByGate[`main/${gate.id}`] = String(component.id);
  }
  const module = {
    nodes: [
      ...roots.map((root) => ({ id: nodeByRoot.get(root)!, width: [...widths.get(root)!][0]! })),
      ...internalNodes,
    ],
    gates,
  };
  const netlist: HierarchicalPackedNetlistV2 = {
    version: "packed-netlist-v2",
    top: "main",
    modules: { main: module },
  };
  const flat = elaboratePackedNetlistV2(netlist);
  const nodeByComponentPin = Object.fromEntries(
    pins.map((pin) => [
      `${pin.componentId}.${pin.pinId}`,
      `main.${localNode(pin.componentId, pin.pinId)}`,
    ]),
  );
  const portNames = new Map<string, number>();
  const ports = [...packedComponents]
    .filter((component) => /^C-BUS(1|4|8)-(INPUT|OUTPUT)$/.test(component.typeId))
    .sort(
      (left, right) =>
        left.x - right.x || left.y - right.y || String(left.id).localeCompare(String(right.id)),
    )
    .map((component) => {
      const match = /^C-BUS(1|4|8)-(INPUT|OUTPUT)$/.exec(component.typeId)!;
      const direction = match[2] === "INPUT" ? ("input" as const) : ("output" as const);
      const pinId = direction === "input" ? "y" : "a";
      const base = component.label.trim() || direction;
      const next = (portNames.get(base.toLowerCase()) ?? 0) + 1;
      portNames.set(base.toLowerCase(), next);
      return {
        id: next === 1 ? base : `${base}_${next}`,
        node: nodeByComponentPin[`${component.id}.${pinId}`]!,
        direction,
        width: Number(match[1]),
      };
    });
  return {
    ok: true,
    build: {
      netlist,
      flat,
      ports,
      inputGateByComponent: Object.fromEntries(
        packedComponents
          .filter((component) => component.typeId.endsWith("-INPUT"))
          .map((component) => [
            String(component.id),
            `main/${gateIdByComponent.get(String(component.id))}`,
          ]),
      ),
      componentByGate,
      nodeByComponentPin,
      wireNodeById: Object.fromEntries(
        wires.map((wire) => [
          String(wire.id),
          `main.${nodeByRoot.get(sets.find(wireKeys.get(String(wire.id))!))}`,
        ]),
      ),
    },
  };
}
