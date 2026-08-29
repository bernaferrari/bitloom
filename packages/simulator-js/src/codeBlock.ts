import type { Logic } from "./logic";

export type CodePort = {
  id: string;
  name: string;
  direction: "in" | "out";
};

export type CodeBlockModel = {
  name: string;
  inputs: CodePort[];
  outputs: CodePort[];
  /** Normalized statements assigning outputs or a single return expression. */
  body: string;
  source: string;
  error?: string;
};

const DEFAULT_SOURCE = `# Edit me — ports update live
def block(a, b) -> (y):
    y = a and b
`;

export function defaultCodeBlockSource(): string {
  return DEFAULT_SOURCE;
}

function slug(name: string, fallback: string): string {
  const s = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, "_");
  return s || fallback;
}

/** Infer ports + body from a small Starlark/Python-like function. */
export function parseCodeBlock(source: string): CodeBlockModel {
  const text = source.replace(/\r\n/g, "\n");
  const lines = text.split("\n");

  // Explicit port header: # ports: in a, in b, out y, out z
  const header = lines.find((l) => /^\s*#\s*ports\s*:/i.test(l));
  if (header) {
    const spec = header.replace(/^\s*#\s*ports\s*:/i, "");
    const inputs: CodePort[] = [];
    const outputs: CodePort[] = [];
    for (const part of spec.split(",")) {
      const m = part.trim().match(/^(in|out)\s+([A-Za-z_][\w]*)$/i);
      if (!m) continue;
      const dir = m[1]!.toLowerCase() === "out" ? "out" : "in";
      const name = m[2]!;
      const port = { id: slug(name, dir), name, direction: dir as "in" | "out" };
      (dir === "out" ? outputs : inputs).push(port);
    }
    const body = lines
      .filter((l) => !/^\s*#\s*ports\s*:/i.test(l))
      .join("\n")
      .trim();
    if (!inputs.length && !outputs.length) {
      return {
        name: "block",
        inputs: [{ id: "a", name: "a", direction: "in" }],
        outputs: [{ id: "y", name: "y", direction: "out" }],
        body,
        source: text,
        error: "port header needs entries like: in a, out y",
      };
    }
    if (!outputs.length) outputs.push({ id: "y", name: "y", direction: "out" });
    return { name: "block", inputs, outputs, body, source: text };
  }

  // def name(a, b=0, *args) -> (y, z):
  const defRe =
    /^\s*def\s+([A-Za-z_][\w]*)\s*\(([^)]*)\)\s*(?:->\s*(\([^)]+\)|[A-Za-z_][\w]*))?\s*:?\s*$/m;
  const defMatch = text.match(defRe);
  if (!defMatch) {
    // bare expression: treat free names as inputs, result as y
    const free = [...text.matchAll(/\b([A-Za-z_][\w]*)\b/g)]
      .map((m) => m[1]!)
      .filter(
        (n) =>
          !["and", "or", "not", "true", "false", "return", "def", "if", "else"].includes(
            n.toLowerCase(),
          ),
      );
    const uniq = [...new Set(free)].slice(0, 6);
    const model: CodeBlockModel = {
      name: "expr",
      inputs: uniq.map((n) => ({ id: slug(n, "in"), name: n, direction: "in" as const })),
      outputs: [{ id: "y", name: "y", direction: "out" }],
      body: `y = ${text.trim() || "0"}`,
      source: text,
    };
    if (!uniq.length) model.error = "write a def or expression";
    return model;
  }

  const name = defMatch[1] || "block";
  const argsRaw = defMatch[2] || "";
  const retRaw = (defMatch[3] || "").trim();

  const inputs: CodePort[] = [];
  for (const part of argsRaw.split(",")) {
    const bit = part.trim();
    if (!bit || bit.startsWith("*")) continue;
    const argName = bit.split("=")[0]!.trim();
    if (!argName || argName === "self") continue;
    inputs.push({ id: slug(argName, `in${inputs.length}`), name: argName, direction: "in" });
  }

  const outputs: CodePort[] = [];
  if (retRaw) {
    const inner = retRaw.startsWith("(") ? retRaw.slice(1, -1) : retRaw;
    for (const part of inner.split(",")) {
      const n = part.trim();
      if (!n) continue;
      outputs.push({ id: slug(n, `out${outputs.length}`), name: n, direction: "out" });
    }
  }

  // Body: lines after def
  const defLineIdx = lines.findIndex((l) => defRe.test(l));
  let bodyLines = lines.slice(defLineIdx + 1);
  // drop leading indent consistently
  const indents = bodyLines
    .filter((l) => l.trim().length)
    .map((l) => l.match(/^\s*/)?.[0].length ?? 0);
  const base = indents.length ? Math.min(...indents) : 0;
  bodyLines = bodyLines.map((l) => l.slice(base));
  let body = bodyLines.join("\n").trim();

  // Infer outputs from assignments / return if missing annotation
  if (!outputs.length) {
    const assigned = new Set<string>();
    for (const l of bodyLines) {
      const am = l.match(/^\s*([A-Za-z_][\w]*)\s*=/);
      if (am && !inputs.some((i) => i.name === am[1])) assigned.add(am[1]!);
    }
    const ret = body.match(/return\s+(.+)$/m);
    if (ret) {
      const parts = splitArgs(ret[1]!);
      if (parts.length === 1 && assigned.size === 0) {
        outputs.push({ id: "y", name: "y", direction: "out" });
        body = body.replace(/return\s+(.+)$/m, "y = $1");
      } else if (parts.length >= 1) {
        parts.forEach((p, i) => {
          const nm = assigned.size ? [...assigned][i] : `o${i}`;
          const id = slug(nm || `o${i}`, `o${i}`);
          outputs.push({ id, name: nm || `o${i}`, direction: "out" });
        });
        // rewrite return a,b into named assigns when names known
        if (parts.length === outputs.length) {
          const assigns = outputs.map((o, i) => `${o.name} = ${parts[i]}`).join("\n");
          body = body.replace(/return\s+(.+)$/m, assigns);
        }
      }
    } else if (assigned.size) {
      for (const n of assigned) {
        outputs.push({ id: slug(n, "y"), name: n, direction: "out" });
      }
    } else {
      outputs.push({ id: "y", name: "y", direction: "out" });
    }
  } else {
    // rewrite `return a, b` into annotated output names
    const ret = body.match(/return\s+(.+)$/m);
    if (ret) {
      const parts = splitArgs(ret[1]!);
      if (parts.length === outputs.length) {
        const assigns = outputs.map((o, i) => `${o.name} = ${parts[i]}`).join("\n");
        body = body.replace(/return\s+(.+)$/m, assigns);
      } else if (parts.length === 1 && outputs.length === 1) {
        body = body.replace(/return\s+(.+)$/m, `${outputs[0]!.name} = $1`);
      }
    }
  }

  if (!inputs.length) {
    return {
      name,
      inputs: [{ id: "a", name: "a", direction: "in" }],
      outputs: outputs.length ? outputs : [{ id: "y", name: "y", direction: "out" }],
      body,
      source: text,
      error: "add at least one input parameter",
    };
  }

  return {
    name,
    inputs,
    outputs: outputs.length ? outputs : [{ id: "y", name: "y", direction: "out" }],
    body,
    source: text,
  };
}

function splitArgs(s: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let cur = "";
  for (const ch of s) {
    if (ch === "(" || ch === "[") depth++;
    if (ch === ")" || ch === "]") depth = Math.max(0, depth - 1);
    if (ch === "," && depth === 0) {
      out.push(cur.trim());
      cur = "";
      continue;
    }
    cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

export function layoutCodeBlock(model: CodeBlockModel): {
  width: number;
  height: number;
  pins: { id: string; name: string; direction: "in" | "out"; offset: { x: number; y: number } }[];
} {
  const rows = Math.max(model.inputs.length, model.outputs.length, 1);
  const height = Math.max(56, 28 + rows * 22);
  const width = Math.max(120, 72 + Math.max(model.name.length, 8) * 7);
  const pins: {
    id: string;
    name: string;
    direction: "in" | "out";
    offset: { x: number; y: number };
  }[] = [];
  const place = (list: CodePort[], dir: "in" | "out") => {
    const n = Math.max(list.length, 1);
    list.forEach((p, i) => {
      const t = list.length === 1 ? 0.5 : i / Math.max(1, list.length - 1);
      const y = 18 + t * (height - 36);
      pins.push({
        id: p.id,
        name: p.name,
        direction: dir,
        offset: { x: dir === "in" ? 0 : width, y },
      });
    });
    void n;
  };
  place(model.inputs, "in");
  place(model.outputs, "out");
  return { width, height, pins };
}

function logicToBool(v: Logic): boolean | null {
  if (v === "1") return true;
  if (v === "0") return false;
  return null;
}

function boolToLogic(v: boolean | null): Logic {
  if (v === true) return "1";
  if (v === false) return "0";
  return "X";
}

type Tok =
  | { k: "id"; v: string }
  | { k: "num"; v: number }
  | { k: "op"; v: string }
  | { k: "lp" }
  | { k: "rp" }
  | { k: "comma" };

function tokenize(expr: string): Tok[] {
  const s = expr.trim();
  const out: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i]!;
    if (/\s/.test(c)) {
      i++;
      continue;
    }
    if (c === "(") {
      out.push({ k: "lp" });
      i++;
      continue;
    }
    if (c === ")") {
      out.push({ k: "rp" });
      i++;
      continue;
    }
    if (c === ",") {
      out.push({ k: "comma" });
      i++;
      continue;
    }
    if ("<>!=&|^".includes(c)) {
      let op = c;
      if ((c === "<" || c === ">" || c === "=" || c === "!") && s[i + 1] === "=") {
        op += "=";
        i++;
      }
      if (c === "&" && s[i + 1] === "&") {
        op = "&&";
        i++;
      }
      if (c === "|" && s[i + 1] === "|") {
        op = "||";
        i++;
      }
      out.push({ k: "op", v: op === "=" ? "==" : op });
      i++;
      continue;
    }
    if (c === "+" || c === "-" || c === "*" || c === "/" || c === "%" || c === "~") {
      out.push({ k: "op", v: c });
      i++;
      continue;
    }
    if (/[0-9]/.test(c)) {
      let j = i + 1;
      while (j < s.length && /[0-9]/.test(s[j]!)) j++;
      out.push({ k: "num", v: Number(s.slice(i, j)) });
      i = j;
      continue;
    }
    if (/[A-Za-z_]/.test(c)) {
      let j = i + 1;
      while (j < s.length && /[A-Za-z0-9_]/.test(s[j]!)) j++;
      const id = s.slice(i, j);
      const low = id.toLowerCase();
      if (low === "and") out.push({ k: "op", v: "and" });
      else if (low === "or") out.push({ k: "op", v: "or" });
      else if (low === "not") out.push({ k: "op", v: "not" });
      else if (low === "xor") out.push({ k: "op", v: "xor" });
      else if (low === "true" || low === "false") out.push({ k: "num", v: low === "true" ? 1 : 0 });
      else out.push({ k: "id", v: id });
      i = j;
      continue;
    }
    // skip unknown char
    i++;
  }
  return out;
}

/** Evaluate a boolean/bit expression with 4-state awareness (X propagates). */
export function evalBitExpr(expr: string, env: Record<string, Logic>): Logic {
  const tokens = tokenize(expr);
  let p = 0;
  const peek = () => tokens[p];
  const take = () => tokens[p++];

  const parsePrimary = (): Logic => {
    const t = take();
    if (!t) return "X";
    if (t.k === "num") return t.v ? "1" : "0";
    if (t.k === "id") {
      const key = Object.keys(env).find((k) => k === t.v || k.toLowerCase() === t.v.toLowerCase());
      return key ? env[key]! : "X";
    }
    if (t.k === "lp") {
      const v = parseOr();
      if (peek()?.k === "rp") take();
      return v;
    }
    if (t.k === "op" && (t.v === "not" || t.v === "~" || t.v === "!")) {
      const v = parsePrimary();
      if (v === "1") return "0";
      if (v === "0") return "1";
      return "X";
    }
    return "X";
  };

  const parseAnd = (): Logic => {
    let left = parsePrimary();
    while (
      (peek()?.k === "op" && (peek() as { v: string }).v === "and") ||
      (peek()?.k === "op" && (peek() as { v: string }).v === "&&") ||
      (peek()?.k === "op" && (peek() as { v: string }).v === "&")
    ) {
      take();
      const right = parsePrimary();
      const a = logicToBool(left);
      const b = logicToBool(right);
      if (a === false || b === false) left = "0";
      else if (a === true && b === true) left = "1";
      else left = "X";
    }
    return left;
  };

  // fix operator precedence with proper loops
  const parseAnd2 = (): Logic => {
    let left = parsePrimary();
    for (;;) {
      const t = peek();
      if (!(t && t.k === "op" && (t.v === "and" || t.v === "&&" || t.v === "&"))) break;
      take();
      const right = parsePrimary();
      const a = logicToBool(left);
      const b = logicToBool(right);
      if (a === false || b === false) left = "0";
      else if (a === true && b === true) left = "1";
      else left = "X";
    }
    return left;
  };

  const parseXor = (): Logic => {
    let left = parseAnd2();
    for (;;) {
      const t = peek();
      if (!(t && t.k === "op" && (t.v === "xor" || t.v === "^"))) break;
      take();
      const right = parseAnd2();
      const a = logicToBool(left);
      const b = logicToBool(right);
      if (a == null || b == null) left = "X";
      else left = boolToLogic(a !== b);
    }
    return left;
  };

  const parseOr = (): Logic => {
    let left = parseXor();
    for (;;) {
      const t = peek();
      if (!(t && t.k === "op" && (t.v === "or" || t.v === "||" || t.v === "|"))) break;
      take();
      const right = parseXor();
      const a = logicToBool(left);
      const b = logicToBool(right);
      if (a === true || b === true) left = "1";
      else if (a === false && b === false) left = "0";
      else left = "X";
    }
    return left;
  };

  // silence unused
  void parseAnd;
  return parseOr();
}

/** Execute code-block body; returns output pin id -> logic. */
export function evalCodeBlock(
  model: CodeBlockModel,
  inputs: Record<string, Logic>,
): Record<string, Logic> {
  const env: Record<string, Logic> = { ...inputs };
  // also map by port names
  for (const p of model.inputs) {
    const v = inputs[p.id] ?? inputs[p.name];
    if (v != null) {
      env[p.id] = v;
      env[p.name] = v;
    }
  }

  const lines = model.body.split("\n");
  for (const raw of lines) {
    const line = raw.replace(/#.*$/, "").trim();
    if (!line) continue;
    // ternary: y = d1 if sel else d0
    const tern = line.match(/^([A-Za-z_][\w]*)\s*=\s*(.+?)\s+if\s+(.+?)\s+else\s+(.+)$/);
    if (tern) {
      const [, lhs, a, cond, b] = tern;
      const c = evalBitExpr(cond!, env);
      const av = evalBitExpr(a!, env);
      const bv = evalBitExpr(b!, env);
      env[lhs!] = c === "1" ? av : c === "0" ? bv : "X";
      continue;
    }
    const m = line.match(/^([A-Za-z_][\w]*)\s*=\s*(.+)$/);
    if (m) {
      env[m[1]!] = evalBitExpr(m[2]!, env);
    }
  }

  const out: Record<string, Logic> = {};
  for (const p of model.outputs) {
    const v = env[p.name] ?? env[p.id] ?? "X";
    out[p.id] = v;
    out[p.name] = v;
  }
  return out;
}
