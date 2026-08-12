export type ErcSeverity = "error" | "warning";
export type ErcCode =
  | "floating-input"
  | "unconnected-output"
  | "multiple-drivers"
  | "width-mismatch"
  | "dangling-wire"
  | "ambiguous-legacy-wire";

export type ErcPin = Readonly<{
  id: string;
  direction: "in" | "out" | "inout";
  width: number;
  required?: boolean;
}>;

export type ErcComponent = Readonly<{ id: string; pins: readonly ErcPin[] }>;
export type ErcEndpoint = Readonly<{ componentId: string; pinId: string; role: "source" | "target" | "inout" }>;
export type ErcWire = Readonly<{
  id: string;
  bitWidth?: number;
  start?: ErcEndpoint;
  end?: ErcEndpoint;
  junctionIds?: readonly string[];
}>;
export type ErcIssue = Readonly<{
  code: ErcCode;
  severity: ErcSeverity;
  objectId?: string;
  pinId?: string;
  params?: Readonly<Record<string, string | number>>;
}>;

const keyFor = (componentId: string, pinId: string): string => `${componentId}.${pinId}`;

/** Incremental-friendly structural checks over persisted endpoint metadata. */
export function analyzeErc(
  components: readonly ErcComponent[],
  wires: readonly ErcWire[],
  legacyAmbiguousWireIds: readonly string[] = [],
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
      }
    }
  }
  return issues.sort((a, b) => `${a.code}:${a.objectId ?? ""}:${a.pinId ?? ""}`.localeCompare(`${b.code}:${b.objectId ?? ""}:${b.pinId ?? ""}`));
}
