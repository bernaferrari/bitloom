export type LogisimProfile = "classic" | "evolution" | "unknown";

export type ImportClass =
  "exact" | "equivalent" | "approximated" | "opaque_preserved" | "unsupported";

export type LogisimPoint = Readonly<{ x: number; y: number }>;

export type LogisimSource = Readonly<{
  tag: string;
  ordinal: number;
  attributes: Readonly<Record<string, string>>;
  rawXml: string;
}>;

export type LogisimAttribute = Readonly<{
  name: string;
  value: string;
  xmlAttributes: Readonly<Record<string, string>>;
  rawXml: string;
}>;

export type LogisimOpaqueElement = Readonly<{
  tag: string;
  rawXml: string;
  attributes: Readonly<Record<string, string>>;
}>;

export type LogisimComponentMapping = Readonly<{
  classification: ImportClass;
  typeId?: string;
}>;

export type LogisimComponent = Readonly<{
  id: string;
  name: string;
  library?: string;
  location?: LogisimPoint;
  facing?: string;
  rotationDegrees?: number;
  bitWidth?: number;
  label?: string;
  subcircuitRef?: string;
  xmlAttributes: Readonly<Record<string, string>>;
  attributes: Readonly<Record<string, string>>;
  attributeEntries: readonly LogisimAttribute[];
  opaqueChildren: readonly LogisimOpaqueElement[];
  mapping: LogisimComponentMapping;
  source: LogisimSource;
}>;

export type LogisimWire = Readonly<{
  id: string;
  from?: LogisimPoint;
  to?: LogisimPoint;
  xmlAttributes: Readonly<Record<string, string>>;
  source: LogisimSource;
}>;

export type LogisimTopologyNode = Readonly<{
  id: string;
  point: LogisimPoint;
  wireIds: readonly string[];
}>;

export type LogisimNet = Readonly<{
  id: string;
  wireIds: readonly string[];
  nodeIds: readonly string[];
}>;

export type LogisimWireTopology = Readonly<{
  /** Connectivity is derived from explicit shared wire endpoints. */
  nodes: readonly LogisimTopologyNode[];
  nets: readonly LogisimNet[];
}>;

export type LogisimCircuit = Readonly<{
  id: string;
  name: string;
  xmlAttributes: Readonly<Record<string, string>>;
  attributes: Readonly<Record<string, string>>;
  attributeEntries: readonly LogisimAttribute[];
  components: readonly LogisimComponent[];
  wires: readonly LogisimWire[];
  topology: LogisimWireTopology;
  metadataElements: readonly LogisimOpaqueElement[];
  opaqueElements: readonly LogisimOpaqueElement[];
  source: LogisimSource;
}>;

export type LogisimProject = Readonly<{
  schemaVersion: 1;
  profile: LogisimProfile;
  sourceVersion?: string;
  fileVersion?: string;
  mainCircuit: string;
  xmlAttributes: Readonly<Record<string, string>>;
  circuits: readonly LogisimCircuit[];
  metadataElements: readonly LogisimOpaqueElement[];
  opaqueElements: readonly LogisimOpaqueElement[];
  rawXml: string;
}>;

export type ParseLimits = Readonly<{
  maxBytes: number;
  maxElements: number;
}>;

export type LogisimProjectParseResult =
  | Readonly<{
      ok: true;
      project: LogisimProject;
      warnings: readonly string[];
      errors: readonly [];
    }>
  | Readonly<{
      ok: false;
      profile: LogisimProfile;
      warnings: readonly string[];
      errors: readonly string[];
    }>;

export type ImportItem = {
  kind: string;
  name: string;
  classification: ImportClass;
  /** Stable clean-room provenance for reviewable imports. */
  source?: {
    tag: string;
    ordinal: number;
    attributes: Record<string, string>;
    rawXml?: string;
  };
  detail?: string;
  /** Owning circuit. Flat report consumers must not discard this. */
  circuitId?: string;
  circuitName?: string;
  /** Studio type id when mappable. */
  typeId?: string;
  x?: number;
  y?: number;
  label?: string;
  points?: number[];
};

export type ImportReport = {
  ok: boolean;
  profile: LogisimProfile;
  items: ImportItem[];
  warnings: string[];
  errors: string[];
  preservedUnknownXml: string[];
  /** Objects safe to place on the board from the declared main circuit only. */
  placeables: ImportItem[];
  /** Strict, ownership-preserving representation when parsing succeeds. */
  project?: LogisimProject;
};

export const COMPONENT_MAPPINGS: Readonly<Record<string, LogisimComponentMapping>> = {
  pin: { typeId: "C-INPUT", classification: "equivalent" },
  "input pin": { typeId: "C-INPUT", classification: "equivalent" },
  "output pin": { typeId: "C-OUTPUT", classification: "equivalent" },
  "and gate": { typeId: "C-AND", classification: "equivalent" },
  and: { typeId: "C-AND", classification: "equivalent" },
  "or gate": { typeId: "C-OR", classification: "equivalent" },
  or: { typeId: "C-OR", classification: "equivalent" },
  "not gate": { typeId: "C-NOT", classification: "equivalent" },
  not: { typeId: "C-NOT", classification: "equivalent" },
  inverter: { typeId: "C-NOT", classification: "equivalent" },
  buffer: { typeId: "C-BUF", classification: "equivalent" },
  "xor gate": { typeId: "C-XOR", classification: "equivalent" },
  xor: { typeId: "C-XOR", classification: "equivalent" },
  "nand gate": { typeId: "C-NAND", classification: "equivalent" },
  nand: { typeId: "C-NAND", classification: "equivalent" },
  "nor gate": { typeId: "C-NOR", classification: "equivalent" },
  nor: { typeId: "C-NOR", classification: "equivalent" },
  "xnor gate": { typeId: "C-XNOR", classification: "equivalent" },
  xnor: { typeId: "C-XNOR", classification: "equivalent" },
  clock: { typeId: "C-CLOCK", classification: "equivalent" },
  led: { typeId: "C-LED", classification: "equivalent" },
  probe: { typeId: "C-PROBE", classification: "equivalent" },
  register: { typeId: "C-REGISTER", classification: "equivalent" },
  multiplexer: { typeId: "C-MUX2", classification: "equivalent" },
  mux: { typeId: "C-MUX2", classification: "equivalent" },
  "2-to-1 multiplexer": { typeId: "C-MUX2", classification: "equivalent" },
  constant: { typeId: "C-INPUT", classification: "approximated" },
  "d flip-flop": { typeId: "C-REGISTER", classification: "approximated" },
  // Scalar flip-flop subsets the engines interpret natively: edge JK
  // (J,K,CLK) and level SR (S,R; async pins unmapped). parseCircuit keeps
  // both unmapped for any fixture that needs the async pins.
  button: { typeId: "C-INPUT", classification: "equivalent" },
  "jk flip-flop": { typeId: "C-JKFF", classification: "equivalent" },
  "sr flip-flop": { typeId: "C-SR", classification: "equivalent" },
  // Pure sinks and wiring aliases: a Hex Digit Display drives nothing
  // (presentation stays out of the netlist), and a Tunnel is a label-based
  // net alias resolved at truth-runner level. parseCircuit gates Tunnel on
  // a non-empty label and per-label width agreement.
  "hex digit display": { typeId: "C-OUTPUT", classification: "equivalent" },
  // Tri-state buffer maps onto the studio's native tri-state primitive in
  // the scalar two-input subset (a, en): EN=1 passes A, EN=0 is Z, EN=X is X.
  "controlled buffer": { typeId: "C-TRI", classification: "equivalent" },
  tunnel: { typeId: "C-TUNNEL", classification: "equivalent" },
  adder: { typeId: "C-ADDER", classification: "equivalent" },
  "odd parity gate": { typeId: "C-ODDPARITY", classification: "equivalent" },
  oddparity: { typeId: "C-ODDPARITY", classification: "equivalent" },
  demultiplexer: { typeId: "C-DEMUX", classification: "equivalent" },
  "1-to-2 demultiplexer": { typeId: "C-DEMUX", classification: "equivalent" },
  comparator: { typeId: "C-COMPARATOR", classification: "equivalent" },
  // Splitter/Bit Extender map only for the common cases the scalar subset
  // interprets (even split; zero/sign extension). parseCircuit re-gates these
  // on the component's attributes and keeps anything else fail-closed.
  splitter: { typeId: "C-SPLITTER", classification: "equivalent" },
  "bit extender": { typeId: "C-BITEXTENDER", classification: "equivalent" },
  // Memory/sequential kinds map only for the scalar subsets the engines
  // interpret (ROM 4-word, RAM 8x1, 2-bit counter, 4-bit shift register);
  // parseCircuit re-gates each on the component's width attributes and
  // keeps anything else fail-closed unsupported.
  rom: { typeId: "C-ROM4", classification: "equivalent" },
  ram: { typeId: "C-RAM8", classification: "equivalent" },
  counter: { typeId: "C-COUNTER", classification: "equivalent" },
  "shift register": { typeId: "C-SHIFTREG4", classification: "equivalent" },
  // Scalar PLA subset: exactly two input bits and one output bit, where the
  // programmed table IS the semantics (a four-word programmable truth table,
  // same lookup contract as ROM4). parseCircuit re-gates on the inputs/
  // outputs/contents attributes; exotic widths stay fail-closed unsupported.
  pla: { typeId: "C-PLA4", classification: "equivalent" },
};

/// Parse a Logisim ROM `contents` attribute into the ROM4 4-word table.
/// Clean-room contract: a "simple 4-entry list" is exactly four 0/1 entries,
/// optionally separated by spaces or commas ("0110", "0 1 1 0", "0,1,1,0").
/// Word i is entry i (LSB-address first). An absent attribute yields the
/// documented 1010 default table. Anything else is `undefined` — the caller
/// must fail the mapping closed rather than guess contents.
export function parseRom4Contents(raw: string | undefined): string | undefined {
  if (raw === undefined) return "1010";
  const stripped = raw.trim().replaceAll(",", " ").split(/\s+/).join("");
  return /^[01]{4}$/.test(stripped) ? stripped : undefined;
}

export function mapComponentName(name: string): LogisimComponentMapping | undefined {
  return COMPONENT_MAPPINGS[name.trim().toLowerCase()];
}
