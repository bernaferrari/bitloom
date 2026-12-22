import { expandFields } from "../../model/expandFields";
import { externalPortsForComponent, type LogisimCircuit, type LogisimComponent } from "@signal-foundry/logisim-compat";
import { supportsWordWidth, negatedInput, partGeom, propsOf } from "../../model/library";
import type { Project } from "../../model/types";
import type { CircReport } from "./import";

const NAMES: Record<string, string> = { switch: "Pin", number: "Pin", led: "Pin", probe: "Pin", const: "Constant", and: "AND Gate", or: "OR Gate", xor: "XOR Gate", xnor: "XNOR Gate", nand: "NAND Gate", nor: "NOR Gate", not: "NOT Gate", buf: "Buffer", mux: "Multiplexer", demux: "Demultiplexer", add: "Adder", reg: "Register", dff: "D Flip-Flop", clock: "Clock", split: "Splitter", merge: "Splitter", cmp: "Comparator", counter: "Counter", rom: "ROM", ram: "RAM" };
const escape = (s: string) => s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("\n", "&#10;").replaceAll("\r", "&#13;").replaceAll("\t", "&#9;");

/** Export only verified component appearances. Refuse partial output rather than silently dropping logic. */
export function exportCirc(project: Project): { xml: string; report: CircReport } {
  const report: CircReport = { warnings: ["Forge wire routes are redrawn for Logisim's component geometry."], errors: [] };
  const circuits: string[] = [];
  // References use circuit IDs here but names in .circ. Allocate once, before
  // emitting definitions or instances, without renaming the editable project.
  const used = new Set<string>();
  const definitionsById = { ...project.circuits };
  for (const circuit of Object.values(project.circuits)) {
    let name = circuit.name;
    for (let i = 2; used.has(name); i++) name = circuit.name + " " + i;
    used.add(name);
    const expanded = circuit.parts.filter(p=>p.kind==="fields").reduce(expandFields,circuit);
    // Classic splitters place their branches above the anchor. Keep the
    // entire fan-out on the page, even for circuits drawn at negative x/y.
    let dx = 0, dy = 0;
    for (const part of [...expanded.parts, ...expanded.notes]) {
      const fanout = "kind" in part && (part.kind === "split" || part.kind === "merge")
        ? Number(propsOf(part).bits) * 10 : 0;
      dx = Math.max(dx, -part.x);
      dy = Math.max(dy, Math.ceil(fanout / 20) - part.y);
    }
    const offset = <T extends {x:number;y:number}>(p:T) => ({...p, x:p.x + dx, y:p.y + dy});
    definitionsById[circuit.id] = { ...expanded, name, parts:expanded.parts.map(offset), notes:expanded.notes.map(offset) };
    if (name !== circuit.name) {
      report.warnings.push("Exported " + circuit.name + " as " + name + " to keep circuit names unique.");
    }
  }
  project = { ...project, circuits: definitionsById };
  const anchor = (part: { x: number; y: number }) => ({ x: 150 + Math.round(part.x * 20), y: 150 + Math.round(part.y * 20) });
  const definitions = Object.values(project.circuits).map(circuit => ({ id: circuit.id, name: circuit.name, attributes: { appearance: "classic" }, opaqueElements: [], metadataElements: [], components: circuit.parts.filter(part => ["switch", "number", "led", "probe"].includes(part.kind)).map(part => ({ id: part.id, name: "Pin", location: anchor(part), facing: ["led", "probe"].includes(part.kind) ? "west" : "east", mapping: { typeId: ["led", "probe"].includes(part.kind) ? "C-OUTPUT" : "C-INPUT" } })) })) as unknown as LogisimCircuit[];
  // Some classic-file readers select the first definition even with <main>.
  const ordered = Object.values(project.circuits).sort((a,b) =>
    Number(b.id === project.main) - Number(a.id === project.main));
  for (const circuit of ordered) {
    const rows: string[] = [];
    const pins = new Map<string, { x: number; y: number }>();
    for (let i = 0; i < circuit.parts.length; i++) {
      const part = circuit.parts[i]!;
      if(!supportsWordWidth(part.kind,Number(part.props.bits??1))) { report.errors.push(circuit.name+" cannot represent "+part.kind+" at this width."); continue; }
      const name = part.kind === "chip" ? project.circuits[String(part.props.circuit)]?.name : NAMES[part.kind];
      if (!name || (["reg", "dff"].includes(part.kind) && part.rot !== 0)) {
        report.errors.push(`${circuit.name}: ${part.label || part.kind} cannot yet be exported to a verified Logisim appearance.`); continue;
      }
      const output = ["led", "probe"].includes(part.kind);
      const facing = name === "Pin" ? output ? "west" : "east" : ["east", "south", "west", "north"][part.rot]!;
      // Separate component anchors; logical connectivity is resolved before these routes are drawn.
      const location = anchor(part);
      const attributes: Record<string, string> = { facing, width: String(propsOf(part).bits ?? 1) };
      if (part.label) attributes.label = part.label;
      if (["and", "or", "xor", "xnor", "nand", "nor"].includes(part.kind)) {
        attributes.inputs = String(part.props.inputs ?? 2);
        for (let input = 0; input < Math.min(8, Number(attributes.inputs)); input++) {
          if (negatedInput(part.props.negate, input)) attributes[`negate${input}`] = "true";
        }
      }
      if (["xor", "xnor"].includes(part.kind) && Number(part.props.inputs ?? 2) > 2) attributes.xor = "odd";
      if (["split", "merge"].includes(part.kind)) { attributes.incoming = String(propsOf(part).bits); attributes.fanout = String(propsOf(part).bits); }
      if (part.kind === "cmp") attributes.mode = "unsigned";
      if (part.kind === "counter") { attributes.appearance = "classic"; attributes.trigger = "rising"; attributes.max = `0x${(2 ** Number(propsOf(part).bits) - 1).toString(16)}`; attributes.ongoal = "wrap"; }
      if (["rom", "ram"].includes(part.kind)) {
        attributes.addrWidth = String(propsOf(part).addr); attributes.dataWidth = String(propsOf(part).bits); attributes.appearance = "classic";
        if (part.kind === "rom") attributes.contents = `addr/data: ${attributes.addrWidth} ${attributes.dataWidth}\n${propsOf(part).data ?? ""}`;
        else { attributes.asyncread = "true"; attributes.databus = "bibus"; attributes.trigger = "rising"; }
      }
      if (part.kind === "mux" || part.kind === "demux") { attributes.select = String(part.props.sel ?? 1); attributes.enable = String(part.props.enable === true || part.props.enable === 1); }
      if (["reg", "dff"].includes(part.kind)) { attributes.appearance = "classic"; attributes.trigger = "rising"; }
      if (name === "Pin") attributes.output = String(output);
      if (part.kind === "const") attributes.value = `0x${(Number(part.props.value ?? 0) >>> 0).toString(16)}`;
      const typeId = name === "Pin" ? output ? "C-OUTPUT" : "C-INPUT" : part.kind === "const" ? "C-INPUT" : ({ mux: "C-MUX2", add: "C-ADDER", reg: "C-REGISTER", dff: "C-REGISTER" } as Record<string, string>)[part.kind] ?? `C-${part.kind.toUpperCase()}`;
      const component = { name, location, facing, attributes, ...(part.kind === "chip" ? { subcircuitRef: name } : {}), mapping: { typeId } } as unknown as LogisimComponent;
      const ports = externalPortsForComponent(component, definitions);
      if (!ports) { report.errors.push(`${circuit.name}: unverified ${part.kind} geometry.`); continue; }
      for (const port of ports) {
        const id = part.kind === "chip" ? port.id : ["split", "merge"].includes(part.kind) ? port.id === "bus" ? part.kind === "split" ? "i" : "o" : port.id.replace("bit", "b") : output ? "i" : (["and", "or", "xor", "xnor", "nand", "nor", "not", "buf"].includes(part.kind) ? ({ y: "o", a: "i0", b: "i1" } as Record<string, string>)[port.id] : port.id === "y" ? "o" : port.id) ?? port.id;
        pins.set(`${part.id}:${id}`, port.point);
      }
      rows.push(`<comp ${part.kind === "chip" ? "" : `lib="${["and", "or", "xor", "xnor", "nand", "nor", "not", "buf"].includes(part.kind) ? 1 : ["mux", "demux"].includes(part.kind) ? 2 : ["add", "cmp"].includes(part.kind) ? 3 : ["reg", "dff", "counter", "rom", "ram"].includes(part.kind) ? 4 : 0}"`} name="${escape(name)}" loc="(${location.x},${location.y})">${Object.entries(attributes).map(([key, value]) => `<a name="${key}" val="${escape(value)}"/>`).join("")}</comp>`);
    }
    for (const note of circuit.notes) {
      const { x, y } = anchor(note);
      const text = escape(note.text);
      rows.push(`<comp lib="6" name="Text" loc="(${x},${y})"><a name="text" val="${text}"/></comp>`);
    }
    const emitted = new Set<string>();
    for (const wire of circuit.wires) {
      const a = pins.get(`${wire.from.part}:${wire.from.pin}`), b = pins.get(`${wire.to.part}:${wire.to.pin}`);
      if (!a || !b) { report.errors.push(`${circuit.name}: wire ${wire.id} has an unsupported terminal.`); continue; }
      // Named tunnels avoid accidental joins at imported/exported wire intersections.
      const label = `forge_${wire.from.part}_${wire.from.pin}`;
      for (const point of [a, b]) {
        const key = JSON.stringify([label, point.x, point.y]);
        if (emitted.has(key)) continue;
        emitted.add(key);
        rows.push(`<comp lib="0" name="Tunnel" loc="(${point.x},${point.y})"><a name="label" val="${escape(label)}"/><a name="width" val="${partGeom(circuit.parts.find(p => p.id === wire.from.part)!, project).pins.find(pin => pin.id === wire.from.pin)?.width ?? 1}"/></comp>`);
      }
    }
    circuits.push(`<circuit name="${escape(circuit.name)}"><a name="appearance" val="classic"/>${rows.join("\n")}</circuit>`);
  }
  if (report.errors.length) return { xml: "", report };
  return { xml: `<?xml version="1.0" encoding="UTF-8"?>\n<project source="2.7.1" version="1.0"><lib name="0" desc="#Wiring"/><lib name="1" desc="#Gates"/><lib name="2" desc="#Plexers"/><lib name="3" desc="#Arithmetic"/><lib name="4" desc="#Memory"/><lib name="6" desc="#Base"/><main name="${escape(project.circuits[project.main]?.name ?? "main")}"/>\n${circuits.join("\n")}\n</project>`, report };
}
