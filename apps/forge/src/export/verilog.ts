import { LIBRARY, chipBoundary, partGeom, propsOf } from "../model/library";
import type { Circuit, Part, Project } from "../model/types";

const ident = (s: string) => {
  const x = s.replace(/[^A-Za-z0-9_]/g, "_").replace(/^([0-9])/, "_$1");
  return x || "n";
};

const range = (w: number) => (w > 1 ? `[${w - 1}:0] ` : "");

function moduleName(c: Circuit) {
  return ident(c.name.replace(/\s+/g, "_")).toLowerCase();
}

function emitModule(c: Circuit, project: Project): string {
  const lines: string[] = [];
  const used = new Set<string>();
  const unique = (base: string) => {
    let n = ident(base);
    let i = 1;
    while (used.has(n)) n = `${ident(base)}_${i++}`;
    used.add(n);
    return n;
  };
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
    const name = unique(i.label);
    netName.set(`${i.partId}:o`, name);
    ports.push(`  input  wire ${range(i.width)}${name}`);
  }
  for (const p of c.parts.filter((p) => p.kind === "clock")) {
    const name = unique(p.label || "clk");
    netName.set(`${p.id}:o`, name);
    ports.push(`  input  wire ${name}`);
  }
  // Every other output pin gets its own wire.
  for (const p of c.parts) {
    if (LIBRARY[p.kind]?.boundary === "input" || p.kind === "clock") continue;
    const g = partGeom(p, project);
    for (const pin of g.pins.filter((x) => x.dir === "out")) {
      const base = `${p.label || (p.kind === "chip" ? moduleName(project.circuits[String(p.props.circuit)] ?? c) : p.kind)}_${pin.label ?? pin.id}`;
      const name = unique(base);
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
    const name = unique(o.label);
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
        const expr = ins.map((x) => inp(x.id)).join(` ${op[p.kind]} `);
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
      case "split":
        for (let i = 0; i < Number(props.bits); i++) body.push(`  assign ${out(`b${i}`)} = ${inp("i")}[${i}];`);
        break;
      case "merge":
        body.push(`  assign ${out("o")} = {${ins.map((x) => inp(x.id)).reverse().join(", ")}};`);
        break;
      case "mux": {
        const n = 1 << Number(props.sel);
        let expr = inp(`d${n - 1}`);
        for (let i = n - 2; i >= 0; i--) expr = `(${inp("s")} == ${i}) ? ${inp(`d${i}`)} : ${expr}`;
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
        const cases = words.map((w, i) => `${i}: ${out("q")}_r = ${props.bits}'h${w};`).join(" ");
        decls.push(`  reg [${Number(props.bits) - 1}:0] ${out("q")}_r;`);
        body.push(`  always @* case (${inp("a")}) ${cases} default: ${out("q")}_r = 0; endcase`);
        body.push(`  assign ${out("q")} = ${out("q")}_r;`);
        break;
      }
      case "chip": {
        const inner = project.circuits[String(p.props.circuit)];
        if (!inner) break;
        const b = chipBoundary(inner);
        const conns = [
          ...b.inputs.map((i) => `.${ident(i.label)}(${inp(i.partId)})`),
          ...b.outputs.map((o) => `.${ident(o.label)}(${out(o.partId)})`),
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

export function toVerilog(project: Project, rootId: string): string {
  const order: string[] = [];
  const visit = (id: string, stack: string[]) => {
    if (order.includes(id) || stack.includes(id)) return;
    const c = project.circuits[id];
    if (!c) return;
    for (const p of c.parts) if (p.kind === "chip") visit(String(p.props.circuit), [...stack, id]);
    order.push(id);
  };
  visit(rootId, []);
  const header = `// Generated by Forge — ${new Date().toISOString().slice(0, 10)}\n// Synthesisable Verilog-2001. Top module: ${moduleName(project.circuits[rootId]!)}\n`;
  return header + "\n" + order.map((id) => emitModule(project.circuits[id]!, project)).join("\n\n") + "\n";
}
