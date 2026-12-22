import { externalCircuitTopology, externalPortsForComponent, parseLogisimProject, type LogisimComponent } from "@signal-foundry/logisim-compat";
import { supportsWordWidth, partGeom } from "../../model/library";
import type { Circuit, Part, Project } from "../../model/types";

export interface CircReport { warnings: string[]; errors: string[] }
const KINDS: Record<string, string> = { "C-INPUT": "switch", "C-OUTPUT": "led", "C-LED": "led", "C-PROBE": "probe", "C-NOT": "not", "C-BUF": "buf", "C-AND": "and", "C-OR": "or", "C-XOR": "xor", "C-XNOR": "xnor", "C-NAND": "nand", "C-NOR": "nor", "C-CLOCK": "clock", "C-MUX2": "mux", "C-ADDER": "add", "C-REGISTER": "reg" };
const logicGates = new Set(["and", "or", "xor", "xnor", "nand", "nor", "not", "buf"]);
const pinId = (part: Part, id: string) => {
  if (part.kind === "chip") return id;
  if (part.kind === "split" || part.kind === "merge") return id === "bus" ? part.kind === "split" ? "i" : "o" : id.replace("bit", "b");
  if (["led", "probe"].includes(part.kind)) return "i";
  if (logicGates.has(part.kind)) return ({ y: "o", a: "i0", b: "i1" })[id] ?? id;
  return id === "y" ? "o" : id;
};

/** Resolve connectivity in the source coordinate system before giving it native Forge geometry. */
export function importCirc(xml: string): { project: Project; report: CircReport } {
  const parsed = parseLogisimProject(xml);
  if (!parsed.ok) throw new Error(parsed.errors.join("\n"));
  const report: CircReport = { warnings: [...parsed.warnings], errors: [] };
  // Classic files omit attributes that later versions default differently.
  // Resolve them before looking up terminals or building the electrical nets.
  const source = parsed.project.profile !== "classic" ? parsed.project : {
    ...parsed.project,
    circuits: parsed.project.circuits.map(circuit => {
      const endpoints = new Set(circuit.wires.flatMap(w => [w.from,w.to]).map(p => p && p.x + "," + p.y));
      return {...circuit, components: circuit.components.map(component => {
        const attributes = {...component.attributes};
        if (["register", "d flip-flop", "counter"].includes(component.name.toLowerCase())) attributes.appearance ??= "classic";
        if (component.mapping.typeId === "C-MUX2") attributes.enable ??= "true";
        // Only infer a five-input classic gate if every terminal has a wire.
        // An ambiguous connection must be reported before the project is graded.
        if (!attributes.inputs && ["C-AND","C-NAND","C-OR","C-NOR","C-XOR","C-XNOR"].includes(component.mapping.typeId ?? "")) {
          const pins = externalPortsForComponent({...component, attributes:{...attributes, inputs:"5"}});
          const wired = pins?.filter(p => p.direction === "in" && endpoints.has(p.point.x + "," + p.point.y));
          const pair = externalPortsForComponent(component);
          if (wired?.length === 5) {
            attributes.inputs = "5";
            report.warnings.push(`${circuit.name}: preserved five wired inputs on a classic ${component.name}.`);
          } else if (wired?.some(pin => !pair?.some(p =>
            p.direction === "in" && pin.point.x === p.point.x && pin.point.y === p.point.y))) {
            report.errors.push(`${circuit.name}: specify the number of inputs on ${component.name} ${component.id} before importing.`);
          }
        }
        return {...component, attributes};
      })};
    }),
  };
  const project: Project = { id: `circ-${Date.now().toString(36)}`, name: source.mainCircuit, main: "", updatedAt: Date.now(), circuits: {} };
  const acceptedByCircuit = new Map<string, LogisimComponent[]>();
  const libraries = new Map(source.metadataElements.filter(e => e.tag === "lib").map(e => [e.attributes.name, e.attributes.desc]));
  for (const original of source.circuits) {
    const circuit: Circuit = { id: original.id, name: original.name, isChip: true, parts: [], wires: [], notes: [] };
    project.circuits[circuit.id] = circuit;
    if (original.name === source.mainCircuit || original.id === source.mainCircuit) project.main = circuit.id;
  }
  for (const original of source.circuits) {
    const circuit = project.circuits[original.id]!, accepted: LogisimComponent[] = [];
    acceptedByCircuit.set(original.id, accepted);
    for (const component of original.components) {
      // Text has no terminals. Never drop an actual subcircuit or a custom library part named Text.
      if (component.name === "Text" && !component.subcircuitRef &&
        (!component.library || libraries.get(component.library) === "#Base")) {
        const text = component.attributes.text ?? "";
        if (!text.trim()) continue;
        if (text.length > 4000 || circuit.notes.length >= 2000) {
          report.errors.push(`${original.name}: annotation exceeds the project note limits.`);
          continue;
        }
        circuit.notes.push({
          id: component.id, text, color: "#fde68a", compact: true,
          x: (component.location?.x ?? 0) / 10, y: (component.location?.y ?? 0) / 10,
        });
        continue;
      }
      const type = component.mapping.typeId ?? "";
      let kind = component.subcircuitRef ? "chip" : KINDS[type];
      if (component.name === "Demultiplexer" && !component.subcircuitRef) kind = "demux";
      if (component.name.toLowerCase() === "splitter") kind = "split";
      if (component.name.toLowerCase() === "comparator") kind = "cmp";
      if (component.name.toLowerCase() === "counter") kind = "counter";
      if (component.name.toLowerCase() === "rom") kind = "rom";
      if (component.name.toLowerCase() === "ram") kind = "ram";
      const bits = ["rom", "ram"].includes(kind) ? Number(component.attributes.dataWidth ?? 8) : kind === "split" ? Number(component.attributes.incoming ?? component.attributes.bitwidth ?? 2) : component.bitWidth ?? Number(component.attributes.width ?? (["add", "reg", "counter", "cmp"].includes(kind) ? 8 : 1));
      if (component.name.toLowerCase() === "constant") kind = "const";
      if (component.name.toLowerCase() === "d flip-flop") kind = "dff";
      const fail = (reason: string) => report.errors.push(`${original.name}: ${component.name} ${component.label || component.id}: ${reason}`);
      if (type === "C-LED" && ![undefined, "true", "1"].includes(component.attributes.active)) {
        fail("active-low lamps are unsupported. Add a NOT gate before an active-high lamp.");
        continue;
      }
      if(bits>1 && kind==="switch") kind="number";
      if(bits>1 && kind==="led") kind="probe";
      if (!supportsWordWidth(type==="C-TUNNEL"?"number":kind??"",bits)) { fail(`${bits}-bit data is unsupported for this component.`); continue; }
      if (type === "C-TUNNEL" && externalPortsForComponent(component)) {
        accepted.push(component); report.warnings.push(`${original.name}: Tunnel ${component.label || component.attributes.label || ""} is resolved as a named net.`); continue;
      }
      if (!kind || !externalPortsForComponent(component, source.circuits)) { fail("this appearance or component is not supported; it was not guessed."); continue; }
      const count = Number(component.attributes.inputs ?? 2);
      if (["xor", "xnor"].includes(kind) && count > 2 && component.attributes.xor !== "odd") { fail("multi-input exactly-one XOR differs from parity; use a two-input XOR network or odd-parity mode."); continue; }
      if (logicGates.has(kind) && ![undefined, "01"].includes(component.attributes.out)) { fail("open-collector/high-impedance output mode is not supported."); continue; }
      const rot = ({ east: 0, south: 1, west: 2, north: 3 } as const)[component.facing as "east"] ?? 0;
      const part: Part = { id: component.id, kind, x: (component.location?.x ?? 0) / 10, y: (component.location?.y ?? 0) / 10, rot, props: { bits, inputs: count }, label: component.label };
      // Logisim output pins face the incoming wire. Our unrotated lamp already
      // accepts that wire on its west side. Omitted facing keeps that default.
      if (type === "C-OUTPUT" && component.facing) part.rot = ((rot + 2) % 4) as Part["rot"];
      // Horizontal gate locations denote the output centre in Logisim. Keep
      // that centre on the same grid line as the native one-bit pins.
      if (logicGates.has(kind) && rot % 2 === 0) {
        part.y += 1 - Math.floor(partGeom(part, project).h / 2);
      }
      if (kind === "chip") part.props = { circuit: source.circuits.find(child => child.name === component.subcircuitRef)!.id };
      if (logicGates.has(kind) && kind !== "buf" && kind !== "not") {
        let negate = 0;
        for (let i = 0; i < count; i++) {
          if (component.attributes[`negate${i}`] === "true") negate |= 1 << i;
        }
        if (negate) part.props.negate = negate;
      }
      if (kind === "mux" || kind === "demux") {
        part.props.sel = Number(component.attributes.select ?? 1);
        if (component.attributes.enable === "true") {
          if ((component.attributes.disabled ?? "0") !== "0") { fail("floating disabled outputs are unsupported."); continue; }
          part.props.enable = true;
        }
      }
      if (kind === "const") {
        const value = component.attributes.value ?? "0x1";
        if (!/^(?:0x)?[0-9a-f]+$/i.test(value)) { fail("invalid constant value."); continue; }
        part.props.value = Number.parseInt(value.replace(/^0x/i, ""), 16) >>> 0;
      }
      if (["rom", "ram"].includes(kind)) {
        const addr = Number(component.attributes.addrWidth ?? 8);
        if (!Number.isInteger(addr) || addr < 1 || addr > 12) { fail("memory address width must be between 1 and 12 bits."); continue; }
        part.props.addr = addr;
        if (kind === "rom") {
          const contents = component.attributes.contents ?? "";
          const body = contents.replace(/^addr\/data:\s*\d+\s+\d+\s*/i, "").trim();
          const words: string[] = [];
          let invalid = false;
          for (const token of body ? body.split(/\s+/) : []) {
            const match = /^(?:(\d+)\*)?([0-9a-f]+)$/i.exec(token);
            const count = Number(match?.[1] ?? 1);
            if (!match || !Number.isSafeInteger(count) || count < 1 || words.length + count > 2 ** addr || match[2]!.length>64 || BigInt("0x"+match[2]) >= (1n<<BigInt(bits))) { invalid = true; break; }
            words.push(...Array(count).fill(match[2]!));
          }
          if (invalid) { fail("ROM contents use unsupported addressing, out-of-range words or exceed memory capacity."); continue; }
          part.props.data = words.join(" ");
        }
        report.warnings.push(`${original.name}: ${component.label || component.name} becomes ${2 ** addr} × ${bits}-bit Forge memory; unwritten RAM starts at zero.`);
      }
      if (kind === "counter") {
        const maximum = component.attributes.max === undefined ? 2 ** bits - 1 : Number(component.attributes.max);
        if (maximum !== 2 ** bits - 1) { fail("counter maximum must cover its full bit width; custom terminal-count behavior is unsupported."); continue; }
        report.warnings.push(`${original.name}: Counter becomes a zero-initialized rising-edge up-counter; load/down controls must stay disabled.`);
      }
      if (kind === "cmp") {
        if (![undefined, "twosComplement", "unsigned"].includes(component.attributes.mode)) { fail("unrecognized comparison mode."); continue; }
        if (component.attributes.mode !== "unsigned") {
          const implementation = signedComparator(`${component.id}:signed`, bits);
          project.circuits[implementation.id] = implementation;
          part.kind = "chip"; part.props = { circuit: implementation.id };
          report.warnings.push(`${original.name}: Signed comparator becomes an editable sign-bit-bias circuit; signed comparisons are preserved.`);
        }
      }
      circuit.parts.push(part); accepted.push(component);
      if (["reg", "dff"].includes(kind)) report.warnings.push(`${original.name}: ${component.label || component.name} uses Forge's zero-initialized, rising-edge storage; connected asynchronous D-flip-flop set/reset is unsupported.`);
      if (type === "C-INPUT" || type === "C-OUTPUT") report.warnings.push(`${original.name}: ${component.label || component.name} becomes a Forge ${kind}; its logical port is preserved.`);
      if (kind === "chip") report.warnings.push(`${original.name}: ${component.name} becomes an editable Forge chip; classic left-input/right-output pin order is preserved.`);
    }
  }
  for (const original of source.circuits) {
    const circuit = project.circuits[original.id]!;
    const topology = externalCircuitTopology({ ...original, components: acceptedByCircuit.get(original.id)! }, source.circuits);
    if (!topology.ok) { report.errors.push(`${original.name}: ${topology.reason}.`); continue; }
    const parts = new Map(circuit.parts.map(part => [part.id, part]));
    for (const part of circuit.parts) if (part.kind === "split") {
      const trunk = topology.nets.find(net => net.some(pin => pin.componentId === part.id && pin.pinId === "bus"));
      part.kind = trunk?.some(pin => pin.componentId !== part.id && pin.direction === "out") ? "split" : "merge";
      report.warnings.push(`${original.name}: Splitter becomes a directional Forge ${part.kind === "split" ? "splitter" : "merger"}; bit 0 remains the least significant bit.`);
    }
    const nets = topology.nets.map(net => net.map(pin => {
      const part = parts.get(pin.componentId);
      return part && ["split", "merge"].includes(part.kind) ? { ...pin, direction: (pin.pinId === "bus" ? part.kind === "merge" : part.kind === "split") ? "out" as const : "in" as const } : pin;
    }));
    for (const net of nets) {
      const drivers = net.filter(pin => pin.direction === "out"), readers = net.filter(pin => pin.direction !== "out");
      if (drivers.length > 1) { report.errors.push(`${original.name}: a net has ${drivers.length} drivers; Forge requires one driver per net.`); continue; }
      const driver = drivers[0], driverPart = driver && parts.get(driver.componentId); if (!driver || !driverPart) continue;
      for (const reader of readers) {
        const from = { part: driver.componentId, pin: pinId(driverPart, driver.pinId) }, sink = parts.get(reader.componentId);
        if (!sink) continue;
        if (sink.kind === "counter" && reader.pinId === "loadData") continue;
        const fixed = sink.kind === "counter" && reader.pinId === "load" ? 0 : sink.kind === "counter" && reader.pinId === "up" || sink.kind === "ram" && reader.pinId === "oe" ? 1 : undefined;
        if (fixed !== undefined && driverPart.kind === "const" && Number(driverPart.props.value) === fixed) continue;
        const to = { part: reader.componentId, pin: pinId(sink, reader.pinId) };
        const fromSpec = partGeom(driverPart, project).pins.find(pin => pin.id === from.pin), toSpec = partGeom(sink, project).pins.find(pin => pin.id === to.pin);
        if (!fromSpec || !toSpec || fromSpec.width !== toSpec.width) { report.errors.push(`${original.name}: incompatible or unsupported connection to ${sink.label || sink.kind}.${to.pin}.`); continue; }
        circuit.wires.push({ id: `w${circuit.wires.length}`, from, to });
      }
    }
  }
  project.main ||= Object.keys(project.circuits)[0] ?? "";
  if (!project.main) throw new Error("The Logisim file contains no circuits.");
  // Recursive subcircuits cannot be unfolded into an executable digital machine.
  const visit = (id: string, ancestors: Set<string>): boolean => {
    if (ancestors.has(id)) return true;
    const next = new Set(ancestors); next.add(id);
    return project.circuits[id]!.parts.some(part => part.kind === "chip" && visit(String(part.props.circuit), next));
  };
  if (Object.keys(project.circuits).some(id => visit(id, new Set()))) report.errors.push("Recursive subcircuits are unsupported; remove the circular chip dependency before simulation.");
  const notes = Object.values(project.circuits).reduce((n, c) => n + c.notes.length, 0);
  if (notes) report.warnings.unshift(`Editable text annotations preserved: ${notes}. Fonts and spacing may differ.`);
  report.warnings.push("Bitloom redraws wires around components. Positions and bends may differ.");
  return { project, report };
}

/** Signed comparison is unsigned comparison after flipping the sign bit of both operands. */
function signedComparator(id: string, bits: number): Circuit {
  const parts: Part[] = [
    { id: "a", kind: "number", label: "A", x: 0, y: 0, rot: 0, props: { bits } },
    { id: "b", kind: "number", label: "B", x: 0, y: 6, rot: 0, props: { bits } },
    { id: "mask", kind: "const", x: 0, y: 12, rot: 0, props: { bits, value: 2 ** (bits - 1) } },
    { id: "xa", kind: "xor", x: 8, y: 0, rot: 0, props: { bits } },
    { id: "xb", kind: "xor", x: 8, y: 6, rot: 0, props: { bits } },
    { id: "compare", kind: "cmp", x: 16, y: 3, rot: 0, props: { bits } },
    ...["lt", "eq", "gt"].map((id, i): Part => ({ id, kind: "led", label: id, x: 24, y: i * 4, rot: 0, props: {} })),
  ];
  const wires: Circuit["wires"] = [];
  const connect = (from: string, pin: string, to: string, input: string) => wires.push({ id: `w${wires.length}`, from: { part: from, pin }, to: { part: to, pin: input } });
  for (const operand of ["a", "b"]) { connect(operand, "o", `x${operand}`, "i0"); connect("mask", "o", `x${operand}`, "i1"); connect(`x${operand}`, "o", "compare", operand); }
  for (const output of ["lt", "eq", "gt"]) connect("compare", output, output, "i");
  return { id, name: `Signed ${bits}-bit comparator`, isChip: true, parts, wires, notes: [] };
}
