import {
  exportLogisimProject,
  type LogisimComponent,
  type LogisimProject,
  type LogisimWire,
  type LogisimExportResult,
} from "@signal-foundry/logisim-compat";

type StudioComponent = Readonly<{
  id: unknown;
  typeId: string;
  x: number;
  y: number;
  rotation?: number;
  label?: string;
  refCircuitId?: string;
}>;

type StudioWire = Readonly<{
  id: unknown;
  points: readonly number[];
  label?: string;
  start?: { componentId: unknown; pinId: string; role: string };
  end?: { componentId: unknown; pinId: string; role: string };
}>;

const COMPONENT_NAMES: Readonly<Record<string, string>> = {
  "C-INPUT": "Pin",
  "C-OUTPUT": "Pin",
  "C-AND": "AND Gate",
  "C-OR": "OR Gate",
  "C-NOT": "NOT Gate",
  "C-XOR": "XOR Gate",
  "C-NAND": "NAND Gate",
  "C-NOR": "NOR Gate",
  "C-XNOR": "XNOR Gate",
  "C-BUF": "Buffer",
  "C-MUX2": "Multiplexer",
  "C-CLOCK": "Clock",
  "C-LED": "LED",
  "C-PROBE": "Probe",
  "C-REGISTER": "Register",
  "C-JKFF": "JK Flip-Flop",
  "C-SR": "SR Flip-Flop",
  "C-TRI": "Controlled Buffer",
  "C-DEMUX": "Demultiplexer",
  "C-COMPARATOR": "Comparator",
  "C-ADDER": "Adder",
  "C-ODDPARITY": "Odd Parity Gate",
  "C-SPLITTER": "Splitter",
  "C-BITEXTENDER": "Bit Extender",
  "C-PLA4": "PLA",
  "C-TUNNEL": "Tunnel",
  "C-COUNTER": "Counter",
  "C-SHIFTREG4": "Shift Register",
  "C-ROM4": "ROM",
  "C-RAM8": "RAM",
};

const FACING: Readonly<Record<number, string>> = {
  0: "east",
  90: "south",
  180: "west",
  270: "north",
};

function source(tag: string, ordinal: number, rawXml: string) {
  return { tag, ordinal, attributes: {}, rawXml };
}

function attribute(name: string, value: string) {
  return {
    name,
    value,
    xmlAttributes: { name, val: value },
    rawXml: `<a name="${name}" val="${value}"/>`,
  };
}

function attrsFor(component: StudioComponent): readonly ReturnType<typeof attribute>[] {
  const entries: ReturnType<typeof attribute>[] = [];
  if (component.typeId === "C-OUTPUT") entries.push(attribute("output", "true"));
  if (component.label) entries.push(attribute("label", component.label));
  const facing = FACING[component.rotation ?? 0];
  if (facing) entries.push(attribute("facing", facing));
  if (component.typeId === "C-ROM4") {
    entries.push(
      attribute("addrWidth", "2"),
      attribute("dataWidth", "1"),
      attribute("contents", "1010"),
    );
  } else if (component.typeId === "C-RAM8") {
    entries.push(attribute("addrWidth", "3"), attribute("dataWidth", "1"));
  } else if (component.typeId === "C-COUNTER") {
    entries.push(attribute("width", "2"));
  } else if (component.typeId === "C-SHIFTREG4") {
    entries.push(attribute("width", "4"), attribute("length", "4"));
  } else if (component.typeId === "C-SPLITTER") {
    entries.push(attribute("fanout", "4"), attribute("bitwidth", "4"));
  } else if (component.typeId === "C-BITEXTENDER") {
    entries.push(attribute("in_width", "4"), attribute("out_width", "8"));
  } else if (component.typeId === "C-PLA4") {
    entries.push(attribute("inputs", "2"), attribute("contents", "1010"));
  }
  return entries;
}

function studioComponentToLogisim(component: StudioComponent, ordinal: number): LogisimComponent {
  const name = COMPONENT_NAMES[component.typeId] ?? component.typeId;
  const entries = attrsFor(component);
  const rawXml = `<comp lib="0" loc="(${component.x},${component.y})" name="${name}"/>`;
  const facing = FACING[component.rotation ?? 0];
  return {
    id: `studio:${String(component.id)}`,
    name,
    library: "0",
    location: { x: component.x, y: component.y },
    ...(facing ? { facing } : {}),
    rotationDegrees: component.rotation ?? 0,
    ...(component.label ? { label: component.label } : {}),
    ...(component.refCircuitId ? { subcircuitRef: component.refCircuitId } : {}),
    xmlAttributes: {
      lib: "0",
      loc: `(${component.x},${component.y})`,
      name,
      "signal-foundry-id": String(component.id),
    },
    attributes: Object.fromEntries(entries.map((entry) => [entry.name, entry.value])),
    attributeEntries: entries,
    opaqueChildren: [],
    mapping: {
      classification: COMPONENT_NAMES[component.typeId] ? "equivalent" : "unsupported",
      typeId: component.typeId,
    },
    source: source("comp", ordinal, rawXml),
  };
}

function studioWiresToLogisim(wires: readonly StudioWire[]): LogisimWire[] {
  const result: LogisimWire[] = [];
  for (const wire of wires) {
    if (wire.points.length < 4 || wire.points.length % 2 !== 0) {
      result.push({
        id: `studio:${String(wire.id)}`,
        xmlAttributes: {},
        source: source("wire", result.length, "<wire/>"),
      });
      continue;
    }
    // Logisim's wire element is a segment. Emitting one segment per pair
    // preserves orthogonal bends without inventing a different topology.
    for (let index = 0; index + 3 < wire.points.length; index += 2) {
      const from = { x: wire.points[index]!, y: wire.points[index + 1]! };
      const to = { x: wire.points[index + 2]!, y: wire.points[index + 3]! };
      result.push({
        id: `studio:${String(wire.id)}:${index / 2}`,
        from,
        to,
        xmlAttributes: {
          "signal-foundry-wire": String(wire.id),
          ...(index === 0
            ? {
                "signal-foundry-points": JSON.stringify(wire.points),
                ...(wire.start ? { "signal-foundry-start": JSON.stringify(wire.start) } : {}),
                ...(wire.end ? { "signal-foundry-end": JSON.stringify(wire.end) } : {}),
                ...(wire.label ? { label: wire.label } : {}),
              }
            : {}),
        },
        source: source(
          "wire",
          result.length,
          `<wire from="(${from.x},${from.y})" to="(${to.x},${to.y})"/>`,
        ),
      });
    }
  }
  return result;
}

/** Build a strict native Logisim project from the live editor's scalar subset. */
export function exportStudioCircuitAsLogisim(
  name: string,
  circuitName: string,
  components: readonly StudioComponent[],
  wires: readonly StudioWire[],
): LogisimExportResult {
  const project: LogisimProject = {
    schemaVersion: 1,
    profile: "classic",
    sourceVersion: "2.7.1",
    fileVersion: "1.0",
    mainCircuit: circuitName,
    xmlAttributes: { "signal-foundry-geometry": "native-v1" },
    metadataElements: [],
    opaqueElements: [],
    rawXml: "",
    circuits: [
      {
        id: `studio:circuit:${circuitName}`,
        name: circuitName,
        xmlAttributes: {},
        attributes: {},
        attributeEntries: [],
        components: components.map(studioComponentToLogisim),
        wires: studioWiresToLogisim(wires),
        topology: { nodes: [], nets: [] },
        metadataElements: [],
        opaqueElements: [],
        source: source("circuit", 0, `<circuit name="${circuitName}"/>`),
      },
    ],
  };
  void name;
  return exportLogisimProject(project);
}
