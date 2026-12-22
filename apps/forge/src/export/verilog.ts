import {busFields} from "../model/datapath";
import { LIBRARY, chipBoundary, negatedInput, partGeom, propsOf } from "../model/library";
import { resolveConnectionPort } from "../model/connection";
import type { Circuit, Part, Project } from "../model/types";
import { verilogBaseName } from "../model/wireTags";

const KEYWORDS = new Set("always and assign automatic begin buf bufif0 bufif1 case casex casez cell cmos config deassign default defparam design disable edge else end endcase endconfig endfunction endgenerate endmodule endprimitive endspecify endtable endtask event for force forever fork function generate genvar highz0 highz1 if ifnone incdir include initial inout input instance integer join large liblist library localparam macromodule medium module nand negedge nmos nor noshowcancelled not notif0 notif1 or output parameter pmos posedge primitive pull0 pull1 pulldown pullup pulsestyle_onevent pulsestyle_ondetect rcmos real realtime reg release repeat rnmos rpmos rtran rtranif0 rtranif1 scalared showcancelled signed small specify specparam strong0 strong1 supply0 supply1 table task time tran tranif0 tranif1 tri tri0 tri1 triand trior trireg unsigned use vectored wait wand weak0 weak1 while wire wor xnor xor".split(" "));
const ident = (s: string) => {
  const x = s.replace(/[^A-Za-z0-9_]/g, "_").replace(/^([0-9])/, "_$1");
  return KEYWORDS.has(x) ? `n_${x}` : x || "n";
};

const range = (w: number) => (w > 1 ? `[${w - 1}:0] ` : "");

function moduleName(c: Circuit) {
  // The complete ID encoding is collision-free, independent of circuit order and display names.
  const id = Array.from(c.id).map((character) => character.codePointAt(0)!.toString(16)).join("_") || "empty";
  return `forge_${ident(c.name.replace(/\s+/g, "_")).toLowerCase()}__${id}`;
}

function nameAllocator(initial: Iterable<string> = []) {
  const used = new Set(initial);
  return (base: string) => {
    let name = ident(base);
    let suffix = 1;
    while (used.has(name)) name = `${ident(base)}_${suffix++}`;
    used.add(name);
    return name;
  };
}

function boundaryNames(c: Circuit) {
  const unique = nameAllocator();
  const names = new Map<string, string>();
  const { inputs, outputs } = chipBoundary(c);
  for (const input of inputs) names.set(input.partId, unique(input.label));
  for (const clock of c.parts.filter((p) => p.kind === "clock")) names.set(clock.id, unique(clock.label || "clk"));
  for (const output of outputs) names.set(output.partId, unique(output.label));
  return names;
}

function emitModule(c: Circuit, project: Project): string {
  const lines: string[] = [];
  const boundary = boundaryNames(c);
  const unique = nameAllocator(boundary.values());
  const parts = new Map(c.parts.map((p) => [p.id, p]));
  const incoming = new Map(c.wires.map((w) => [`${w.to.part}:${w.to.pin}`, w.from]));
  const netName = new Map<string, string>();
  const ports: string[] = [];
  const decls: string[] = [];
  const body: string[] = [];

  // Inputs and outputs of the module
  const { inputs, outputs } = chipBoundary(c);
  const hasClock = c.parts.some((p) => p.kind === "clock");
  for (const i of inputs) {
    const name = boundary.get(i.partId)!;
    netName.set(`${i.partId}:o`, name);
    ports.push(`  input  wire ${range(i.width)}${name}`);
  }
  for (const p of c.parts.filter((p) => p.kind === "clock")) {
    const name = boundary.get(p.id)!;
    netName.set(`${p.id}:o`, name);
    ports.push(`  input  wire ${name}`);
  }
  // A named wire names its signal (the first named wire leaving a pin wins); ports keep their own names.
  const wireNames = new Map<string, string>();
  for (const w of c.wires) {
    const key = `${w.from.part}:${w.from.pin}`;
    const base = w.label ? verilogBaseName(w.label) : "";
    if (base && !wireNames.has(key)) wireNames.set(key, base);
  }
  // Every other output pin gets its own wire.
  for (const p of c.parts) {
    if (LIBRARY[p.kind]?.boundary === "input" || p.kind === "clock") continue;
    const g = partGeom(p, project);
    for (const pin of g.pins.filter((x) => x.dir === "out")) {
      const base = `${p.label || (p.kind === "chip" ? moduleName(project.circuits[String(p.props.circuit)] ?? c) : p.kind)}_${pin.label ?? pin.id}`;
      const name = unique(wireNames.get(`${p.id}:${pin.id}`) ?? base);
      netName.set(`${p.id}:${pin.id}`, name);
      const isReg = ["dff", "reg", "counter"].includes(p.kind) && (pin.id === "q");
      decls.push(`  ${isReg ? "reg " : "wire"} ${range(pin.width)}${name};`);
    }
  }

  const src = (part: Part, pinId: string, width: number, pull?: number) => {
    const from = incoming.get(`${part.id}:${pinId}`);
    if (!from) return pull !== undefined ? `${width}'d${pull}` : `${width}'bx`;
    return netName.get(`${from.part}:${from.pin}`) ?? `${width}'bx`;
  };

  for (const o of outputs) {
    const part = parts.get(o.partId)!;
    const name = boundary.get(o.partId)!;
    ports.push(`  output wire ${range(o.width)}${name}`);
    body.push(`  assign ${name} = ${src(part, "i", o.width)};`);
  }

  const op: Record<string, string> = { and: "&", or: "|", xor: "^", nand: "&", nor: "|", xnor: "^" };
  for (const p of c.parts) {
    const props = propsOf(p);
    const g = partGeom(p, project);
    const ins = g.pins.filter((x) => x.dir === "in");
    const inp = (id: string) => {
      const spec = ins.find((x) => x.id === id)!;
      return src(p, id, spec.width, spec.pull);
    };
    const out = (id: string) => netName.get(`${p.id}:${id}`)!;
    switch (p.kind) {
      case "and":
      case "or":
      case "xor":
      case "nand":
      case "nor":
      case "xnor": {
        const expr = ins.map((x, i) => (negatedInput(props.negate, i) ? `~${inp(x.id)}` : inp(x.id))).join(` ${op[p.kind]} `);
        const inv = p.kind.startsWith("n") || p.kind === "xnor";
        body.push(`  assign ${out("o")} = ${inv ? `~(${expr})` : expr};`);
        break;
      }
      case "not":
        body.push(`  assign ${out("o")} = ~${inp("i0")};`);
        break;
      case "buf":
        body.push(`  assign ${out("o")} = ${inp("i0")};`);
        break;
      case "const":
        body.push(`  assign ${out("o")} = ${props.bits}'d${props.value};`);
        break;
      case "fields":
        for(const field of busFields(props))body.push("  assign "+out(field.name)+" = "+inp("i")+" >> "+field.lo+";");
        break;
      case "concat":
        body.push("  assign "+out("o")+" = {"+inp("hi")+", "+inp("lo")+"};");
        break;
      case "multiply":
        body.push("  assign {"+out("hi")+", "+out("o")+"} = "+inp("a")+" * "+inp("b")+";");
        break;
      case "divide":
        body.push("  assign "+out("o")+" = "+inp("a")+" / "+inp("b")+";","  assign "+out("hi")+" = "+inp("a")+" % "+inp("b")+";");
        break;
      case "split":
        for (let i = 0; i < Number(props.bits); i++) body.push(`  assign ${out(`b${i}`)} = ${inp("i")} >> ${i};`);
        break;
      case "merge":
        body.push(`  assign ${out("o")} = {${ins.map((x) => inp(x.id)).reverse().join(", ")}};`);
        break;
      case "mux": {
        const n = 1 << Number(props.sel);
        let expr = inp(`d${n - 1}`);
        for (let i = n - 2; i >= 0; i--) expr = `(${inp("s")} == ${i}) ? ${inp(`d${i}`)} : ${expr}`;
        if (props.enable) expr = `${inp("en")} ? (${expr}) : 0`;
        body.push(`  assign ${out("o")} = ${expr};`);
        break;
      }
      case "demux": {
        const n = 1 << Number(props.sel);
        for (let i = 0; i < n; i++) body.push(`  assign ${out(`o${i}`)} = (${inp("s")} == ${i}) ? ${inp("i")} : 0;`);
        break;
      }
      case "decoder": {
        const n = 1 << Number(props.sel);
        for (let i = 0; i < n; i++) body.push(`  assign ${out(`o${i}`)} = (${inp("s")} == ${i});`);
        break;
      }
      case "add":
        body.push(`  assign {${out("co")}, ${out("s")}} = ${inp("a")} + ${inp("b")} + ${inp("ci")};`);
        break;
      case "cmp":
        body.push(`  assign ${out("lt")} = ${inp("a")} < ${inp("b")};`);
        body.push(`  assign ${out("eq")} = ${inp("a")} == ${inp("b")};`);
        body.push(`  assign ${out("gt")} = ${inp("a")} > ${inp("b")};`);
        break;
      case "dff":
        body.push(`  always @(posedge ${inp("clk")}) ${out("q")} <= ${inp("d")};`);
        body.push(`  assign ${out("qn")} = ~${out("q")};`);
        break;
      case "reg":
      case "counter": {
        const clr = incoming.has(`${p.id}:clr`);
        const next = p.kind === "reg" ? inp("d") : `${out("q")} + 1`;
        body.push(`  always @(posedge ${inp("clk")}${clr ? ` or posedge ${inp("clr")}` : ""})`);
        body.push(`    ${clr ? `if (${inp("clr")}) ${out("q")} <= 0; else ` : ""}if (${inp("en")}) ${out("q")} <= ${next};`);
        if (p.kind === "reg") break;
        body.push(`  assign ${out("c")} = &${out("q")};`);
        break;
      }
      case "ram": {
        const mem = unique(`${p.label || "ram"}_mem`);
        decls.push(`  reg [${Number(props.bits) - 1}:0] ${mem} [0:${(1 << Number(props.addr)) - 1}];`);
        body.push(`  always @(posedge ${inp("clk")}) if (${inp("we")}) ${mem}[${inp("a")}] <= ${inp("d")};`);
        body.push(`  assign ${out("q")} = ${mem}[${inp("a")}];`);
        break;
      }
      case "rom": {
        const words = String(props.data ?? "").trim().split(/[\s,]+/).filter(Boolean);
        const storage = unique(`${out("q")}_r`);
        const cases = words.map((w, i) => `${i}: ${storage} = ${props.bits}'h${w};`).join(" ");
        decls.push(`  reg [${Number(props.bits) - 1}:0] ${storage};`);
        body.push(`  always @* case (${inp("a")}) ${cases} default: ${storage} = 0; endcase`);
        body.push(`  assign ${out("q")} = ${storage};`);
        break;
      }
      case "chip": {
        const inner = project.circuits[String(p.props.circuit)];
        if (!inner) break;
        const b = chipBoundary(inner);
        const names = boundaryNames(inner);
        const conns = [
          ...b.inputs.map((i) => `.${names.get(i.partId)}(${inp(i.partId)})`),
          ...b.outputs.map((o) => `.${names.get(o.partId)}(${out(o.partId)})`),
        ];
        body.push(`  ${moduleName(inner)} ${unique(`u_${moduleName(inner)}`)} (${conns.join(", ")});`);
        break;
      }
      case "seg7":
      case "hex": {
        // Displays become extra outputs of the module.
        for (const pin of ins) {
          const name = unique(`${p.label || p.kind}_${pin.label ?? pin.id}`);
          ports.push(`  output wire ${range(pin.width)}${name}`);
          body.push(`  assign ${name} = ${inp(pin.id)};`);
        }
        break;
      }
    }
  }
  lines.push(`module ${moduleName(c)} (`);
  lines.push(ports.join(",\n"));
  lines.push(");");
  if (hasClock) lines.push("  // clock is provided by the testbench");
  lines.push(...decls);
  if (decls.length) lines.push("");
  lines.push(...body);
  lines.push("endmodule");
  return lines.join("\n");
}

export interface VerilogDiagnostic {
  severity: "error" | "warning";
  code: "missing-circuit" | "recursive-chip" | "unsupported-part" | "nested-clock" | "invalid-wire" | "invalid-rom" | "storage-semantics";
  message: string;
  circuitId: string;
  partId?: string;
  wireId?: string;
}

export interface VerilogExport {
  source: string | null;
  topModule: string | null;
  diagnostics: VerilogDiagnostic[];
  coverage: { circuits: number; components: number; supportedComponents: number };
}

const SUPPORTED = new Set(["switch", "button", "number", "clock", "led", "probe", "seg7", "hex", "const", "not", "buf", "and", "or", "xor", "nand", "nor", "xnor", "fields", "concat", "multiply", "divide", "split", "merge", "mux", "demux", "decoder", "add", "cmp", "dff", "reg", "counter", "ram", "rom", "chip"]);

/** Exports only fully covered hierarchies; diagnostics explain every rejected component. */
export function exportVerilog(project: Project, rootId: string): VerilogExport {
  const order: string[] = [];
  const diagnostics: VerilogDiagnostic[] = [];
  const coverage = { circuits: 0, components: 0, supportedComponents: 0 };
  const visit = (id: string, stack: string[], instance?: { circuitId: string; part: Part }) => {
    const location = instance ? { circuitId: instance.circuitId, partId: instance.part.id } : { circuitId: id };
    if (stack.includes(id)) {
      diagnostics.push({ ...location, severity: "error", code: "recursive-chip", message: `Recursive chip ${instance?.part.label || instance?.part.id || id} cannot be exported. Remove the recursive instance.` });
      return;
    }
    const c = project.circuits[id];
    if (!c) {
      diagnostics.push({ ...location, severity: "error", code: "missing-circuit", message: `Circuit ${id} is missing. Restore the circuit or remove its chip instance.` });
      return;
    }
    if (instance) for (const clock of c.parts.filter((p) => p.kind === "clock")) diagnostics.push({ circuitId: id, partId: clock.id, severity: "error", code: "nested-clock", message: `${c.name}: expose ${clock.label || "clock"} as a chip input and drive it from the parent before exporting.` });
    if (order.includes(id)) return;
    coverage.circuits++;
    for (const p of c.parts) {
      coverage.components++;
      if (!SUPPORTED.has(p.kind)) diagnostics.push({ circuitId: id, partId: p.id, severity: "error", code: "unsupported-part", message: `${c.name} / ${p.label || LIBRARY[p.kind]?.name || p.kind}: ${p.kind} has no Verilog implementation yet. Export a supported circuit sheet or replace this component.` });
      else coverage.supportedComponents++;
      if (p.kind === "chip") visit(String(p.props.circuit), [...stack, id], { circuitId: id, part: p });
      if (p.kind === "rom" && String(propsOf(p).data).trim().split(/[\s,]+/).filter(Boolean).some((word) => !/^[\da-f]+$/i.test(word))) diagnostics.push({ circuitId: id, partId: p.id, severity: "error", code: "invalid-rom", message: `${c.name} / ${p.label || "ROM"}: contents must be hexadecimal words before export.` });
    }
    const driven = new Set<string>();
    for (const wire of c.wires) {
      const from = resolveConnectionPort(project, c, wire.from);
      const to = resolveConnectionPort(project, c, wire.to);
      const target = `${wire.to.part}:${wire.to.pin}`;
      if (!from || !to || from.pin.dir !== "out" || to.pin.dir !== "in" || from.pin.width !== to.pin.width || driven.has(target)) diagnostics.push({ circuitId: id, wireId: wire.id, severity: "error", code: "invalid-wire", message: `${c.name}: wire ${wire.id} has a missing port, incompatible width/direction, or multiple drivers. Repair it before export.` });
      driven.add(target);
    }
    order.push(id);
  };
  visit(rootId, []);
  const storage = order.some((id) => project.circuits[id]!.parts.some((p) => ["dff", "reg", "counter", "ram"].includes(p.kind)));
  if (storage) diagnostics.push({ circuitId: rootId, severity: "warning", code: "storage-semantics", message: "Forge initializes storage to zero. Exported Verilog leaves it uninitialized: provide a reset or testbench initialization. Unknown clock/control behavior can differ; verify binary synchronous behavior independently before hardware use." });
  const topModule = project.circuits[rootId] ? moduleName(project.circuits[rootId]!) : null;
  if (diagnostics.some((d) => d.severity === "error")) return { source: null, topModule, diagnostics, coverage };
  const header = `// Generated by Forge — ${new Date().toISOString().slice(0, 10)}\n// Verilog-2001 export. Top module: ${topModule}\n// Validate with your simulator and target synthesis tool before hardware use.\n${diagnostics.map((d) => `// ${d.message}`).join("\n")}\n`;
  return { source: header + "\n" + order.map((id) => emitModule(project.circuits[id]!, project)).join("\n\n") + "\n", topModule, diagnostics, coverage };
}

/** Compatibility API for callers requiring source. Never returns partially implemented HDL. */
export function toVerilog(project: Project, rootId: string): string {
  const result = exportVerilog(project, rootId);
  if (result.source === null) throw new Error(result.diagnostics.filter((d) => d.severity === "error").map((d) => d.message).join("\n"));
  return result.source;
}
