/** Clean-room Logisim .circ project parser. */
import {
  mapComponentName,
  parseRom4Contents,
  type ImportClass,
  type LogisimAttribute,
  type LogisimCircuit,
  type LogisimComponent,
  type LogisimNet,
  type LogisimOpaqueElement,
  type LogisimPoint,
  type LogisimProfile,
  type LogisimProjectParseResult,
  type LogisimSource,
  type LogisimTopologyNode,
  type LogisimWire,
  type LogisimWireTopology,
  type ParseLimits,
} from "./model";
import { getXmlAttribute, parseXmlDocument, xmlAttributes, type XmlElement } from "./xml";

export const DEFAULT_PARSE_LIMITS: ParseLimits = {
  maxBytes: 2_000_000,
  maxElements: 50_000,
};

/** Reject XXE and oversized payloads before parsing. */
export function sanitizeCircXml(xml: string, limits: ParseLimits = DEFAULT_PARSE_LIMITS): string {
  if (new TextEncoder().encode(xml).byteLength > limits.maxBytes) {
    throw new Error(`circ exceeds maxBytes ${limits.maxBytes}`);
  }
  if (/<!DOCTYPE/i.test(xml) || /<!ENTITY/i.test(xml)) {
    throw new Error("DOCTYPE/ENTITY declarations are not allowed");
  }
  if (/SYSTEM\s+["']/i.test(xml)) {
    throw new Error("external SYSTEM identifiers are not allowed");
  }
  return xml;
}

function profileOf(xml: string, sourceVersion?: string): LogisimProfile {
  return xml.includes("com.cburch.logisim") ||
    xml.includes("logisim-evolution") ||
    sourceVersion?.includes("evolution")
    ? "evolution"
    : /<\s*(?:project|circuit)\b/i.test(xml)
      ? "classic"
      : "unknown";
}

function parseLocation(raw: string | undefined): LogisimPoint | undefined {
  if (!raw) return undefined;
  const match = /^\(\s*(-?\d+)\s*,\s*(-?\d+)\s*\)$/.exec(raw);
  return match ? { x: Number(match[1]), y: Number(match[2]) } : undefined;
}

function asOpaque(element: XmlElement): LogisimOpaqueElement {
  return { tag: element.name, attributes: xmlAttributes(element), rawXml: element.rawXml };
}

function asSource(element: XmlElement, ordinal: number): LogisimSource {
  return { tag: element.name, ordinal, attributes: xmlAttributes(element), rawXml: element.rawXml };
}

function attributeEntries(element: XmlElement): LogisimAttribute[] {
  return element.children
    .filter((child) => child.name.toLowerCase() === "a")
    .map((child) => ({
      name: getXmlAttribute(child, "name") ?? "",
      value: getXmlAttribute(child, "val") ?? child.text,
      xmlAttributes: xmlAttributes(child),
      rawXml: child.rawXml,
    }));
}

function attributeRecord(entries: readonly LogisimAttribute[]): Record<string, string> {
  return Object.fromEntries(
    entries.filter((entry) => entry.name).map((entry) => [entry.name, entry.value]),
  );
}

function getLogicalAttribute(
  attributes: Readonly<Record<string, string>>,
  name: string,
): string | undefined {
  const normalized = name.toLowerCase();
  return Object.entries(attributes).find(([key]) => key.toLowerCase() === normalized)?.[1];
}

function parseNonNegativeInt(
  attributes: Readonly<Record<string, string>>,
  name: string,
): number | undefined {
  const raw = getLogicalAttribute(attributes, name);
  if (raw === undefined || !/^\d+$/.test(raw)) return undefined;
  const value = Number(raw);
  return Number.isSafeInteger(value) ? value : undefined;
}

function parseBitWidth(attributes: Readonly<Record<string, string>>): number | undefined {
  for (const name of ["width", "bitwidth", "dataBits", "dataWidth"]) {
    const raw = getLogicalAttribute(attributes, name);
    if (raw && /^\d+$/.test(raw)) {
      const value = Number(raw);
      if (value > 0) return value;
    }
  }
  return undefined;
}

function parseRotation(attributes: Readonly<Record<string, string>>): number | undefined {
  for (const name of ["rotation", "rotationDegrees"]) {
    const raw = getLogicalAttribute(attributes, name);
    if (raw && /^-?\d+(?:\.\d+)?$/.test(raw)) return Number(raw);
  }
  return undefined;
}

const FACING_ROTATION: Readonly<Record<string, number>> = {
  east: 0,
  south: 90,
  west: 180,
  north: 270,
};

function pointKey(point: LogisimPoint): string {
  return `${point.x},${point.y}`;
}

function buildTopology(wires: readonly LogisimWire[]): LogisimWireTopology {
  const validWires = wires.filter(
    (wire): wire is LogisimWire & { from: LogisimPoint; to: LogisimPoint } =>
      Boolean(wire.from && wire.to),
  );
  const parent = new Map(validWires.map((wire) => [wire.id, wire.id]));
  const nodesByPoint = new Map<string, { point: LogisimPoint; wireIds: string[] }>();

  function find(id: string): string {
    const current = parent.get(id) ?? id;
    if (current === id) return id;
    const root = find(current);
    parent.set(id, root);
    return root;
  }

  function union(left: string, right: string): void {
    const leftRoot = find(left);
    const rightRoot = find(right);
    if (leftRoot !== rightRoot) parent.set(rightRoot, leftRoot);
  }

  for (const wire of validWires) {
    for (const point of [wire.from, wire.to]) {
      const key = pointKey(point);
      const node = nodesByPoint.get(key) ?? { point, wireIds: [] };
      for (const otherWireId of node.wireIds) union(wire.id, otherWireId);
      node.wireIds.push(wire.id);
      nodesByPoint.set(key, node);
    }
  }

  const nodes: LogisimTopologyNode[] = [...nodesByPoint.entries()]
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([key, node]) => ({
      id: `node:${key}`,
      point: node.point,
      wireIds: [...node.wireIds].sort(),
    }));
  const netWires = new Map<string, string[]>();
  for (const wire of validWires) {
    const root = find(wire.id);
    const ids = netWires.get(root) ?? [];
    ids.push(wire.id);
    netWires.set(root, ids);
  }
  const nets: LogisimNet[] = [...netWires.values()]
    .map((wireIds) => wireIds.sort())
    .sort((left, right) => left[0]!.localeCompare(right[0]!))
    .map((wireIds, index) => {
      const wireIdSet = new Set(wireIds);
      return {
        id: `net:${index}`,
        wireIds,
        nodeIds: nodes
          .filter((node) => node.wireIds.some((wireId) => wireIdSet.has(wireId)))
          .map((node) => node.id),
      };
    });
  return { nodes, nets };
}

function parseCircuit(element: XmlElement, circuitOrdinal: number): LogisimCircuit {
  const name =
    getXmlAttribute(element, "name") ??
    (circuitOrdinal === 0 ? "main" : `circuit-${circuitOrdinal}`);
  const circuitId = `circuit:${circuitOrdinal}:${name}`;
  const entries = attributeEntries(element);
  const attributes = attributeRecord(entries);
  const components: LogisimComponent[] = [];
  const wires: LogisimWire[] = [];
  const metadataElements: LogisimOpaqueElement[] = [];
  const opaqueElements: LogisimOpaqueElement[] = [];

  for (const child of element.children) {
    const tag = child.name.toLowerCase();
    if (tag === "comp" || tag === "component") {
      const ordinal = components.length;
      const componentAttributes = attributeEntries(child);
      const logicalAttributes = attributeRecord(componentAttributes);
      const name = getXmlAttribute(child, "name") ?? "comp";
      const library = getXmlAttribute(child, "lib");
      const location = parseLocation(getXmlAttribute(child, "loc"));
      const allComponentAttributes = { ...xmlAttributes(child), ...logicalAttributes };
      const facing =
        getLogicalAttribute(logicalAttributes, "facing") ?? getXmlAttribute(child, "facing");
      const explicitRotation = parseRotation(allComponentAttributes);
      const bitWidth = parseBitWidth(allComponentAttributes);
      const label =
        getLogicalAttribute(logicalAttributes, "label") ?? getXmlAttribute(child, "label");
      let mapping = mapComponentName(name) ?? { classification: "unsupported" as ImportClass };
      const pinOutput = getLogicalAttribute(logicalAttributes, "output")?.toLowerCase();
      if (name.trim().toLowerCase() === "pin") {
        const pinType = getLogicalAttribute(logicalAttributes, "type")?.toLowerCase();
        const legacyOutput = pinOutput === "true" || pinOutput === "1";
        const conflicting =
          pinType !== undefined &&
          pinOutput !== undefined &&
          legacyOutput !== (pinType === "output");
        if (conflicting || (pinType !== undefined && pinType !== "input" && pinType !== "output")) {
          mapping = { classification: "unsupported" };
        } else if (pinType === "output" || legacyOutput) {
          mapping = { typeId: "C-OUTPUT", classification: "equivalent" };
        }
      }
      const normalizedName = name.trim().toLowerCase();
      if (normalizedName === "splitter") {
        // Common even-split case only: fanout >= 1, bitwidth divisible by
        const fanout = parseNonNegativeInt(logicalAttributes, "fanout");
        const bitWidth =
          parseNonNegativeInt(logicalAttributes, "bitwidth") ??
          parseNonNegativeInt(logicalAttributes, "bit width");
        // per-bit distribution overrides (bit0.. attributes in evolution
        // files). Appearance attributes (appear/spacing) are geometry only
        // and stay preserved verbatim for round-trip without affecting the
        // split. Anything else remains fail-closed unsupported.
        const hasBitOverrides = Object.keys(logicalAttributes).some((key) => /^bit\d+$/i.test(key));
        mapping =
          fanout !== undefined &&
          bitWidth !== undefined &&
          fanout >= 1 &&
          bitWidth >= fanout &&
          bitWidth % fanout === 0 &&
          !hasBitOverrides
            ? { typeId: "C-SPLITTER", classification: "equivalent" }
            : { classification: "unsupported" as ImportClass };
      }
      if (normalizedName === "bit extender") {
        // Zero- and sign-extension only: in_width/out_width present and
        // widening (out >= in >= 1), extend type zero (default) or sign.
        // One-fill extension stays fail-closed unsupported.
        const inWidth = parseNonNegativeInt(logicalAttributes, "in_width");
        const outWidth = parseNonNegativeInt(logicalAttributes, "out_width");
        const extend = (
          getLogicalAttribute(logicalAttributes, "extend_type") ?? "zero"
        ).toLowerCase();
        mapping =
          inWidth !== undefined &&
          outWidth !== undefined &&
          inWidth >= 1 &&
          outWidth >= inWidth &&
          (extend === "zero" || extend === "sign")
            ? { typeId: "C-BITEXTENDER", classification: "equivalent" }
            : { classification: "unsupported" as ImportClass };
      }
      if (normalizedName === "rom") {
        // Scalar ROM4 subset only: 2-bit address, 1-bit data, and contents
        // that parse as a simple 4-entry list (or are absent → documented
        // 1010 default). Exotic widths or opaque program data stay
        // fail-closed unsupported.
        const addrWidth = parseNonNegativeInt(logicalAttributes, "addrWidth");
        const dataWidth = parseNonNegativeInt(logicalAttributes, "dataWidth");
        const contents = parseRom4Contents(logicalAttributes["contents"]);
        mapping =
          addrWidth === 2 && dataWidth === 1 && contents !== undefined
            ? { typeId: "C-ROM4", classification: "equivalent" }
            : { classification: "unsupported" as ImportClass };
      }
      if (normalizedName === "ram") {
        // Scalar RAM8 subset only: 3-bit address, 1-bit data. Wider or
        // multi-bit RAMs have no scalar mapping and stay fail-closed.
        const addrWidth = parseNonNegativeInt(logicalAttributes, "addrWidth");
        const dataWidth = parseNonNegativeInt(logicalAttributes, "dataWidth");
        mapping =
          addrWidth === 3 && dataWidth === 1
            ? { typeId: "C-RAM8", classification: "equivalent" }
            : { classification: "unsupported" as ImportClass };
      }
      if (normalizedName === "counter") {
        // Scalar 2-bit counter subset only; wider counters stay fail-closed.
        const width = parseNonNegativeInt(logicalAttributes, "width");
        mapping =
          width === 2
            ? { typeId: "C-COUNTER", classification: "equivalent" }
            : { classification: "unsupported" as ImportClass };
      }
      if (normalizedName === "shift register") {
        // Scalar 4-bit shift register subset only (width 4, four stages);
        // other lengths stay fail-closed.
        const width = parseNonNegativeInt(logicalAttributes, "width");
        const length = parseNonNegativeInt(logicalAttributes, "length");
        mapping =
          width === 4 && (length === undefined || length === 4)
            ? { typeId: "C-SHIFTREG4", classification: "equivalent" }
            : { classification: "unsupported" as ImportClass };
      }
      if (normalizedName === "pla") {
        // Scalar PLA subset only: exactly two input bits (2-bit address), a
        // declared output width of 1 (or none declared — scalar), and a
        // program table that parses as a simple 4-entry list (or is absent →
        // documented 1010 default, the same contract as ROM4; the programmed
        // table is the PLA's entire semantics here). Exotic input counts,
        // multi-bit outputs, or opaque program data stay fail-closed
        // unsupported rather than approximating the wider AND-OR plane.
        const inputs = parseNonNegativeInt(logicalAttributes, "inputs");
        const outputs = parseNonNegativeInt(logicalAttributes, "outputs");
        const contents = parseRom4Contents(logicalAttributes["contents"]);
        mapping =
          inputs === 2 && (outputs === undefined || outputs === 1) && contents !== undefined
            ? { typeId: "C-PLA4", classification: "equivalent" }
            : { classification: "unsupported" as ImportClass };
      }
      if (normalizedName === "tunnel") {
        // Label-based net alias: only tunnels with a non-empty label map; an
        // unlabeled tunnel connects to nothing and stays fail-closed. Width
        // agreement across each same-label group is enforced after the
        // circuit's components are collected (see below), because a group
        // with mismatched widths would silently drop bits.
        mapping =
          label !== undefined && label.trim() !== ""
            ? { typeId: "C-TUNNEL", classification: "equivalent" }
            : { classification: "unsupported" as ImportClass };
      }
      const component: LogisimComponent = {
        id: `${circuitId}:component:${ordinal}`,
        name,
        ...(library !== undefined ? { library } : {}),
        ...(location ? { location } : {}),
        ...(facing ? { facing } : {}),
        ...(explicitRotation !== undefined
          ? { rotationDegrees: explicitRotation }
          : facing && FACING_ROTATION[facing.toLowerCase()] !== undefined
            ? { rotationDegrees: FACING_ROTATION[facing.toLowerCase()] }
            : {}),
        ...(bitWidth !== undefined ? { bitWidth } : {}),
        ...(label !== undefined ? { label } : {}),
        xmlAttributes: xmlAttributes(child),
        attributes: logicalAttributes,
        attributeEntries: componentAttributes,
        opaqueChildren: child.children
          .filter((nested) => nested.name.toLowerCase() !== "a")
          .map(asOpaque),
        mapping,
        source: asSource(child, ordinal),
      };
      components.push(component);
    } else if (tag === "wire") {
      const ordinal = wires.length;
      const from = parseLocation(getXmlAttribute(child, "from"));
      const to = parseLocation(getXmlAttribute(child, "to"));
      wires.push({
        id: `${circuitId}:wire:${ordinal}`,
        ...(from ? { from } : {}),
        ...(to ? { to } : {}),
        xmlAttributes: xmlAttributes(child),
        source: asSource(child, ordinal),
      });
    } else if (tag === "a") {
      // Already represented as a typed circuit attribute.
    } else if (tag === "appear" || tag === "bounds") {
      metadataElements.push(asOpaque(child));
    } else {
      opaqueElements.push(asOpaque(child));
    }
  }
  // Tunnel width agreement: all same-label tunnels in a circuit must declare
  // the same width (absent = scalar 1). A mismatched group would alias nets
  // of different bit widths, so every member of the group is demoted to
  // unsupported and preserved verbatim instead.
  const tunnelWidths = new Map<string, number | undefined>();
  const mismatchedTunnels = new Set<number>();
  components.forEach((component, index) => {
    if (component.mapping.typeId !== "C-TUNNEL") return;
    const groupLabel = component.label ?? "";
    const width = parseNonNegativeInt(component.attributes, "width");
    if (!tunnelWidths.has(groupLabel)) {
      tunnelWidths.set(groupLabel, width);
      return;
    }
    if (tunnelWidths.get(groupLabel) !== width) {
      mismatchedTunnels.add(index);
    }
  });
  if (mismatchedTunnels.size > 0) {
    for (const [groupLabel] of tunnelWidths) {
      const groupIndexes = components
        .map((component, index) => ({ component, index }))
        .filter(
          ({ component }) =>
            component.mapping.typeId === "C-TUNNEL" && (component.label ?? "") === groupLabel,
        )
        .map(({ index }) => index);
      if (!groupIndexes.some((index) => mismatchedTunnels.has(index))) continue;
      for (const index of groupIndexes) {
        components[index] = {
          ...components[index]!,
          mapping: { classification: "unsupported" as ImportClass },
        };
      }
    }
  }
  return {
    id: circuitId,
    name,
    xmlAttributes: xmlAttributes(element),
    attributes,
    attributeEntries: entries,
    components,
    wires,
    topology: buildTopology(wires),
    metadataElements,
    opaqueElements,
    source: asSource(element, circuitOrdinal),
  };
}

function resolveSubcircuits(circuits: readonly LogisimCircuit[]): LogisimCircuit[] {
  const names = new Set(circuits.map((circuit) => circuit.name));
  return circuits.map((circuit) => ({
    ...circuit,
    components: circuit.components.map((component) => {
      const explicit =
        getLogicalAttribute(component.attributes, "circuit") ??
        getLogicalAttribute(component.xmlAttributes, "circuit");
      const reference =
        explicit && names.has(explicit)
          ? explicit
          : !component.library && names.has(component.name)
            ? component.name
            : undefined;
      if (!reference) return component;
      return {
        ...component,
        subcircuitRef: reference,
        mapping: { classification: "exact" },
      };
    }),
  }));
}

export function parseLogisimProject(
  xml: string,
  limits: ParseLimits = DEFAULT_PARSE_LIMITS,
): LogisimProjectParseResult {
  let safe: string;
  try {
    safe = sanitizeCircXml(xml, limits);
  } catch (error) {
    return {
      ok: false,
      profile: "unknown",
      warnings: [],
      errors: [error instanceof Error ? error.message : String(error)],
    };
  }

  const sourceMatch = /\bsource\s*=\s*["']([^"']+)["']/i.exec(safe);
  const preliminaryProfile = profileOf(safe, sourceMatch?.[1]);
  try {
    const root = parseXmlDocument(safe, limits);
    const rootTag = root.name.toLowerCase();
    if (rootTag !== "project" && rootTag !== "circuit") {
      throw new Error("missing project/circuit root");
    }
    const circuitElements =
      rootTag === "circuit"
        ? [root]
        : root.children.filter((child) => child.name.toLowerCase() === "circuit");
    if (circuitElements.length === 0) throw new Error("project contains no circuits");
    const circuits = resolveSubcircuits(circuitElements.map(parseCircuit));
    const mainElement =
      rootTag === "project"
        ? root.children.find((child) => child.name.toLowerCase() === "main")
        : undefined;
    const requestedMain = mainElement ? getXmlAttribute(mainElement, "name") : undefined;
    const mainCircuit =
      requestedMain && circuits.some((circuit) => circuit.name === requestedMain)
        ? requestedMain
        : circuits[0]!.name;
    const metadataElements: LogisimOpaqueElement[] = [];
    const opaqueElements: LogisimOpaqueElement[] = [];
    if (rootTag === "project") {
      for (const child of root.children) {
        const tag = child.name.toLowerCase();
        if (tag === "circuit" || tag === "main") continue;
        if (["lib", "options", "mappings", "toolbar", "a"].includes(tag))
          metadataElements.push(asOpaque(child));
        else opaqueElements.push(asOpaque(child));
      }
    }
    const warnings: string[] = [];
    if (requestedMain && requestedMain !== mainCircuit)
      warnings.push(`declared main circuit ${requestedMain} was not found; using ${mainCircuit}`);
    for (const circuit of circuits) {
      for (const wire of circuit.wires) {
        if (!wire.from || !wire.to)
          warnings.push(`${circuit.name}: wire ${wire.id} has invalid endpoints`);
      }
    }
    const sourceVersion = getXmlAttribute(root, "source");
    const fileVersion = getXmlAttribute(root, "version");
    return {
      ok: true,
      project: {
        schemaVersion: 1,
        profile: profileOf(safe, sourceVersion),
        ...(sourceVersion !== undefined ? { sourceVersion } : {}),
        ...(fileVersion !== undefined ? { fileVersion } : {}),
        mainCircuit,
        xmlAttributes: xmlAttributes(root),
        circuits,
        metadataElements,
        opaqueElements,
        rawXml: safe,
      },
      warnings,
      errors: [],
    };
  } catch (error) {
    return {
      ok: false,
      profile: preliminaryProfile,
      warnings: [],
      errors: [error instanceof Error ? error.message : String(error)],
    };
  }
}
