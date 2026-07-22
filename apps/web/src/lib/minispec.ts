/**
 * Minispec-inspired subset: Bit#(n) functions, generate-style bit slices.
 * Teaching elaborator — not full 6.191 Minispec.
 */
import {
  elaborateExpr,
  type BooleanNetwork,
  type ElaborateInput,
  type GateNode,
} from "./implementationDepth";

export type MiniFn = {
  name: string;
  width: number;
  args: { name: string; width: number }[];
  body: string;
  /** True when body uses generate / for-loop sugar. */
  generated?: boolean;
};

export function parseMinispecFunction(src: string): MiniFn | null {
  const s = src.replace(/\r/g, "").trim();
  const header = s.match(/function\s+Bit\s*#\s*\(\s*(\d+)\s*\)\s+([A-Za-z_]\w*)\s*\(/i);
  if (!header || header.index == null) return null;
  const width = Number(header[1]);
  const name = header[2]!;
  let i = header.index + header[0].length;
  let depth = 1;
  let argsRaw = "";
  while (i < s.length && depth > 0) {
    const ch = s[i]!;
    if (ch === "(") depth++;
    else if (ch === ")") {
      depth--;
      if (depth === 0) break;
    }
    if (depth >= 1) argsRaw += ch;
    i++;
  }
  const args: MiniFn["args"] = [];
  let cur = "";
  let d = 0;
  const flushArg = (part: string) => {
    const p = part.trim();
    if (!p) return;
    const m = p.match(/Bit\s*#\s*\(\s*(\d+)\s*\)\s+([A-Za-z_]\w*)/i);
    if (m) args.push({ name: m[2]!, width: Number(m[1]) });
    else {
      const m2 = p.match(/([A-Za-z_]\w*)\s*$/);
      if (m2) args.push({ name: m2[1]!, width: 1 });
    }
  };
  for (const ch of argsRaw) {
    if (ch === "(") d++;
    if (ch === ")") d--;
    if (ch === "," && d === 0) {
      flushArg(cur);
      cur = "";
    } else cur += ch;
  }
  flushArg(cur);

  // generate Bit#(n) y = a & b;  OR  for (i=0; i<n; i=i+1) y[i] = a[i] & b[i];
  const genM = s.match(
    /for\s*\(\s*(?:Integer\s+)?(\w+)\s*=\s*0\s*;\s*\1\s*<\s*(\d+|\w+)\s*;\s*\1\s*=\s*\1\s*\+\s*1\s*\)\s*([\s\S]*?)(?:end|endfunction)/i,
  );
  if (genM) {
    const bodyLine =
      genM[3]!.match(/(\w+)\s*\[\s*\w+\s*\]\s*=\s*([^;]+);/) ||
      genM[3]!.match(/(\w+)\s*=\s*([^;]+);/);
    if (bodyLine) {
      return {
        name,
        width,
        args,
        body: bodyLine[2]!.trim(),
        generated: true,
      };
    }
  }

  const bodyM = s.match(/return\s+([^;]+);/i);
  if (!bodyM) return null;
  return { name, width, args, body: bodyM[1]!.trim(), generated: false };
}

/** Map a & b | ~a style body into ElaborateInput (scalar). */
export function bodyToElaborate(body: string, args: string[]): ElaborateInput | null {
  let e = body.toLowerCase().replace(/\s+/g, " ").trim();
  // strip bit selects a[i] -> a
  e = e.replace(/([a-z0-9_]+)\s*\[\s*[a-z0-9_]+\s*\]/g, "$1");
  e = e.replace(/~/g, "not ").replace(/!/g, "not ");
  e = e.replace(/&&/g, " and ").replace(/&/g, " and ");
  e = e.replace(/\|\|/g, " or ").replace(/\|/g, " or ");
  e = e.replace(/\^/g, " xor ");

  const up = (x: string) => {
    const a = args.find((n) => n.toLowerCase() === x.toLowerCase());
    return (a ?? x).toUpperCase();
  };

  let m = e.match(/^not\s+([a-z0-9_]+)$/);
  if (m) return { kind: "not", a: up(m[1]!) };
  m = e.match(/^([a-z0-9_]+)\s+and\s+([a-z0-9_]+)$/);
  if (m) return { kind: "and", a: up(m[1]!), b: up(m[2]!) };
  m = e.match(/^([a-z0-9_]+)\s+or\s+([a-z0-9_]+)$/);
  if (m) return { kind: "or", a: up(m[1]!), b: up(m[2]!) };
  m = e.match(/^([a-z0-9_]+)\s+xor\s+([a-z0-9_]+)$/);
  if (m) return { kind: "xor", a: up(m[1]!), b: up(m[2]!) };
    m = e.match(/^([a-z0-9_]+)\s+xnor\s+([a-z0-9_]+)$/);
    if (m) return { kind: "xnor", a: up(m[1]!), b: up(m[2]!) };
  m = e.match(/^not\s*\(\s*([a-z0-9_]+)\s+and\s+([a-z0-9_]+)\s*\)$/);
  if (m) return { kind: "nand", a: up(m[1]!), b: up(m[2]!) };
  m = e.match(/^not\s*\(\s*([a-z0-9_]+)\s+or\s+([a-z0-9_]+)\s*\)$/);
  if (m) return { kind: "nor", a: up(m[1]!), b: up(m[2]!) };
  return null;
}

/** Elaborate Bit#(n) bitwise ops into n parallel gate slices. */
export function elaborateMinispec(src: string): {
  fn: MiniFn;
  net: BooleanNetwork;
  /** Per-bit networks when width > 1 */
  slices?: BooleanNetwork[];
} | null {
  const fn = parseMinispecFunction(src);
  if (!fn) return null;
  const argNames = fn.args.map((a) => a.name);
  const input = bodyToElaborate(fn.body, argNames);
  if (!input) return null;

  const width = Math.max(1, fn.width, ...fn.args.map((a) => a.width));

  if (width === 1) {
    const net = elaborateExpr(input);
    return { fn, net: { ...net, title: fn.name, id: `ms.${fn.name}` } };
  }

  // Bit#(n): replicate scalar op per bit
  const slices: BooleanNetwork[] = [];
  const gates: GateNode[] = [];
  const inputs: string[] = [];
  const outputs: string[] = [];

  for (let b = 0; b < width; b++) {
    const bitArgs = argNames.map((n) => `${n.toUpperCase()}[${b}]`);
    let bitInput: ElaborateInput;
    if (input.kind === "not") {
      bitInput = { kind: "not", a: `${input.a}[${b}]` };
    } else {
      bitInput = {
        kind: input.kind,
        a: `${input.a}[${b}]`,
        b: `${input.b}[${b}]`,
      } as ElaborateInput;
    }
    const slice = elaborateExpr(bitInput);
    const renamed: BooleanNetwork = {
      ...slice,
      id: `ms.${fn.name}.b${b}`,
      title: `${fn.name}[${b}]`,
      inputs: bitArgs,
      outputs: [`Y[${b}]`],
      gates: slice.gates.map((g) => ({
        ...g,
        id: `${g.id}_b${b}`,
        inputs: g.inputs.map((inp) => {
          // map A -> A[b]
          const base = inp.replace(/\[\d+\]$/, "");
          if (argNames.some((a) => a.toUpperCase() === base.toUpperCase()) || /^[AB]$/.test(base)) {
            return `${base}[${b}]`;
          }
          return `${inp}_b${b}`;
        }),
        output: g.output === "Y" ? `Y[${b}]` : `${g.output}_b${b}`,
      })),
      expr: `${slice.expr} // bit ${b}`,
    };
    // fix gate inputs that reference intermediate
    renamed.gates = renamed.gates.map((g, gi) => ({
      ...g,
      inputs: slice.gates[gi]!.inputs.map((inp) => {
        if (inp === "Y") return `Y[${b}]`;
        const base = inp.replace(/\[\d+\]$/, "");
        if (argNames.some((a) => a.toUpperCase() === base) || base === "A" || base === "B") {
          return `${base}[${b}]`;
        }
        // find producing gate
        const prod = slice.gates.find((x) => x.output === inp);
        return prod ? `${prod.output}_b${b}` : `${inp}_b${b}`;
      }),
    }));
    slices.push(renamed);
    for (const inn of renamed.inputs) if (!inputs.includes(inn)) inputs.push(inn);
    for (const o of renamed.outputs) outputs.push(o);
    gates.push(...renamed.gates);
  }

  const net: BooleanNetwork = {
    id: `ms.${fn.name}.w${width}`,
    title: `${fn.name} Bit#(${width})`,
    inputs,
    outputs,
    gates,
    expr: fn.generated
      ? `generate Bit#(${width}) ${fn.body}`
      : `Bit#(${width}) bitwise ${fn.body}`,
  };
  return { fn: { ...fn, width }, net, slices };
}

/** Generate Minispec source for common patterns. */
export function generateMinispec(opts: {
  name: string;
  width: number;
  op: "not" | "and" | "or" | "xor" | "xnor" | "nand" | "nor";
  style?: "return" | "generate";
}): string {
  const w = Math.max(1, opts.width | 0);
  const style = opts.style ?? (w > 1 ? "generate" : "return");
  if (opts.op === "not") {
    if (style === "generate" && w > 1) {
      return `function Bit#(${w}) ${opts.name}(Bit#(${w}) a);
  Bit#(${w}) y = 0;
  for (Integer i = 0; i < ${w}; i = i + 1)
    y[i] = ~a[i];
  return y;
endfunction`;
    }
    return `function Bit#(${w}) ${opts.name}(Bit#(${w}) a);
  return ~a;
endfunction`;
  }
  const sym =
    opts.op === "and"
      ? "&"
      : opts.op === "or"
        ? "|"
        : opts.op === "xor"
          ? "^"
          : opts.op === "xnor"
            ? "xnor"
          : opts.op === "nand"
            ? "nand"
            : "nor";
  if (style === "generate" && w > 1) {
    const expr =
      opts.op === "nand"
        ? "~(a[i] & b[i])"
        : opts.op === "nor"
          ? "~(a[i] | b[i])"
          : opts.op === "xnor"
            ? "~(a[i] ^ b[i])"
          : `a[i] ${sym} b[i]`;
    return `function Bit#(${w}) ${opts.name}(Bit#(${w}) a, Bit#(${w}) b);
  Bit#(${w}) y = 0;
  for (Integer i = 0; i < ${w}; i = i + 1)
    y[i] = ${expr};
  return y;
endfunction`;
  }
  const ret =
    opts.op === "nand"
      ? "~(a & b)"
      : opts.op === "nor"
        ? "~(a | b)"
        : `a ${sym} b`;
  return `function Bit#(${w}) ${opts.name}(Bit#(${w}) a, Bit#(${w}) b);
  return ${ret};
endfunction`;
}

export const MINISPEC_EXAMPLES = [
  generateMinispec({ name: "myNot", width: 1, op: "not" }),
  generateMinispec({ name: "myAnd", width: 1, op: "and" }),
  generateMinispec({ name: "myOr", width: 1, op: "or" }),
  generateMinispec({ name: "vecAnd", width: 4, op: "and", style: "generate" }),
  generateMinispec({ name: "vecXor", width: 8, op: "xor", style: "generate" }),
  generateMinispec({ name: "vecXnor", width: 8, op: "xnor", style: "generate" }),
];

export type AreaDelay = {
  gateCount: number;
  area: number;
  delay: number;
  breakdown: { typeId: string; area: number; delay: number }[];
};

const AREA: Record<string, number> = {
  "C-NOT": 1,
  "C-NAND": 2,
  "C-NOR": 2,
  "C-AND": 3,
  "C-OR": 3,
  "C-XOR": 4,
    "C-XNOR": 4,
};
const DELAY: Record<string, number> = {
  "C-NOT": 1,
  "C-NAND": 1,
  "C-NOR": 1,
  "C-AND": 2,
  "C-OR": 2,
  "C-XOR": 3,
    "C-XNOR": 3,
};

export function estimateAreaDelay(net: BooleanNetwork): AreaDelay {
  const breakdown = net.gates.map((g) => ({
    typeId: g.typeId,
    area: AREA[g.typeId] ?? 2,
    delay: DELAY[g.typeId] ?? 2,
  }));
  const level = new Map<string, number>();
  for (const inp of net.inputs) level.set(inp, 0);
  let crit = 0;
  for (const g of net.gates) {
    const inn = Math.max(0, ...g.inputs.map((i) => level.get(i) ?? 0));
    const d = DELAY[g.typeId] ?? 2;
    const L = inn + d;
    level.set(g.output, L);
    crit = Math.max(crit, L);
  }
  return {
    gateCount: net.gates.length,
    area: breakdown.reduce((a, b) => a + b.area, 0),
    delay: crit || breakdown.reduce((a, b) => a + b.delay, 0),
    breakdown,
  };
}
