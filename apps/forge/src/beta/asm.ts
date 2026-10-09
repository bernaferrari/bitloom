import { OP_BY_NAME, REG_ALIASES, encodeOp, encodeOpc } from "./isa";

export interface AsmError {
  line: number;
  message: string;
}

export interface Program {
  /** Byte address → 32-bit word. */
  words: Map<number, number>;
  /** Byte address → source line (1-based) that produced it. */
  lines: Map<number, number>;
  symbols: Map<string, number>;
  /** Address → label name, for disassembly. */
  labels: Map<number, string>;
  /** Number of instruction words emitted (excluding data). */
  instructions: number;
  /** Highest byte address used + 4. */
  size: number;
  errors: AsmError[];
}

/* ---------- Tokenizer ---------- */

type Tok =
  | { k: "num"; v: number }
  | { k: "id"; v: string }
  | { k: "op"; v: string }
  | { k: "nl" };

function tokenize(src: string): { toks: Tok[]; lines: number[]; errors: AsmError[] } {
  const toks: Tok[] = [];
  const lines: number[] = [];
  const errors: AsmError[] = [];
  let i = 0;
  let line = 1;
  const push = (t: Tok) => {
    toks.push(t);
    lines.push(line);
  };
  while (i < src.length) {
    const c = src[i]!;
    if (c === "\n") {
      push({ k: "nl" });
      line++;
      i++;
    } else if (c === " " || c === "\t" || c === "\r") i++;
    else if ((c === "/" && src[i + 1] === "/") || c === "|") {
      while (i < src.length && src[i] !== "\n") i++;
    } else if (c === "/" && src[i + 1] === "*") {
      i += 2;
      while (i < src.length && !(src[i] === "*" && src[i + 1] === "/")) {
        if (src[i] === "\n") line++;
        i++;
      }
      i += 2;
    } else if (/[0-9]/.test(c)) {
      const m = src.slice(i).match(/^(0x[0-9a-fA-F]+|0b[01]+|[0-9]+)/)!;
      const s = m[0];
      push({ k: "num", v: s.startsWith("0b") ? parseInt(s.slice(2), 2) : Number(s) });
      i += s.length;
    } else if (c === "'" && src[i + 2] === "'") {
      push({ k: "num", v: src.charCodeAt(i + 1) });
      i += 3;
    } else if (/[A-Za-z_.$]/.test(c)) {
      const m = src.slice(i).match(/^[A-Za-z_.$][A-Za-z0-9_.$]*/)!;
      push({ k: "id", v: m[0] });
      i += m[0].length;
    } else if (src.startsWith("<<", i) || src.startsWith(">>", i)) {
      push({ k: "op", v: src.slice(i, i + 2) });
      i += 2;
    } else if ("()+-*/%&~^,=:".includes(c)) {
      push({ k: "op", v: c });
      i++;
    } else {
      errors.push({ line, message: `Unexpected character '${c}'` });
      i++;
    }
  }
  push({ k: "nl" });
  return { toks, lines, errors };
}

/* ---------- Statements ---------- */

type Expr = Tok[];
interface Stmt {
  line: number;
  kind: "label" | "assign" | "call";
  name: string;
  args: Expr[];
  value?: Expr;
}

function parse(toks: Tok[], lines: number[], errors: AsmError[]): Stmt[] {
  const out: Stmt[] = [];
  let i = 0;
  const peek = (o = 0) => toks[i + o];
  while (i < toks.length) {
    const t = peek()!;
    const line = lines[i]!;
    if (t.k === "nl") {
      i++;
      continue;
    }
    if (t.k === "id" && peek(1)?.k === "op" && (peek(1) as { v: string }).v === ":") {
      out.push({ line, kind: "label", name: t.v, args: [] });
      i += 2;
      continue;
    }
    if (t.k === "id" && peek(1)?.k === "op" && (peek(1) as { v: string }).v === "=") {
      i += 2;
      const value: Expr = [];
      while (i < toks.length && toks[i]!.k !== "nl") value.push(toks[i++]!);
      out.push({ line, kind: "assign", name: t.v, args: [], value });
      continue;
    }
    if (t.k === "id" && peek(1)?.k === "op" && (peek(1) as { v: string }).v === "(") {
      i += 2;
      const args: Expr[] = [];
      let cur: Expr = [];
      let depth = 0;
      while (i < toks.length) {
        const x = toks[i]!;
        if (x.k === "nl") {
          errors.push({ line, message: `Missing ')' after ${t.v}(` });
          break;
        }
        i++;
        if (x.k === "op" && x.v === "(") depth++;
        if (x.k === "op" && x.v === ")") {
          if (depth === 0) break;
          depth--;
        }
        if (x.k === "op" && x.v === "," && depth === 0) {
          args.push(cur);
          cur = [];
          continue;
        }
        cur.push(x);
      }
      if (cur.length || args.length) args.push(cur);
      out.push({ line, kind: "call", name: t.v.toUpperCase(), args });
      continue;
    }
    // bare expression → emits a byte is legacy UASM; we treat it as an error to keep things clear
    errors.push({ line, message: t.k === "id" ? `Unknown statement '${t.v}' — did you forget '(' or ':'?` : "Unexpected value" });
    while (i < toks.length && toks[i]!.k !== "nl") i++;
  }
  return out;
}

/* ---------- Expressions ---------- */

class ExprError extends Error {}

function evalExpr(e: Expr, sym: (name: string) => number | undefined, dot: number): number {
  let i = 0;
  const next = () => e[i++];
  const peek = () => e[i];
  const isOp = (v: string) => {
    const t = peek();
    return t?.k === "op" && t.v === v;
  };
  const primary = (): number => {
    const t = next();
    if (!t) throw new ExprError("Missing value");
    if (t.k === "num") return t.v;
    if (t.k === "id") {
      if (t.v === ".") return dot;
      const up = t.v.toUpperCase();
      const r = up.match(/^R(\d+)$/);
      if (r && Number(r[1]) < 32) return Number(r[1]);
      if (up in REG_ALIASES) return REG_ALIASES[up]!;
      const v = sym(t.v);
      if (v === undefined) throw new ExprError(`Unknown symbol '${t.v}'`);
      return v;
    }
    if (t.k === "op" && t.v === "(") {
      const v = or();
      if (!isOp(")")) throw new ExprError("Missing ')'");
      next();
      return v;
    }
    if (t.k === "op" && t.v === "-") return -primary();
    if (t.k === "op" && t.v === "~") return ~primary();
    if (t.k === "op" && t.v === "+") return primary();
    throw new ExprError("Unexpected token in expression");
  };
  const mul = (): number => {
    let v = primary();
    while (isOp("*") || isOp("/") || isOp("%")) {
      const o = (next() as { v: string }).v;
      const r = primary();
      v = o === "*" ? Math.imul(v, r) : o === "/" ? Math.trunc(v / r) : v % r;
    }
    return v;
  };
  const add = (): number => {
    let v = mul();
    while (isOp("+") || isOp("-")) {
      const o = (next() as { v: string }).v;
      v = o === "+" ? (v + mul()) | 0 : (v - mul()) | 0;
    }
    return v;
  };
  const shift = (): number => {
    let v = add();
    while (isOp("<<") || isOp(">>")) {
      const o = (next() as { v: string }).v;
      v = o === "<<" ? v << add() : v >> add();
    }
    return v;
  };
  const and = (): number => {
    let v = shift();
    while (isOp("&")) {
      next();
      v &= shift();
    }
    return v;
  };
  const or = (): number => {
    let v = and();
    while (isOp("^") || (peek()?.k === "op" && (peek() as { v: string }).v === "|")) {
      const o = (next() as { v: string }).v;
      v = o === "^" ? v ^ and() : v | and();
    }
    return v;
  };
  const v = or();
  if (i < e.length) throw new ExprError("Unexpected extra tokens");
  return v;
}

/* ---------- Assembly ---------- */

const MACROS: Record<string, number> = {
  BR: 1,
  BT: 1,
  BF: 1,
  CALL: 1,
  RTN: 1,
  JMP: 1,
  MOVE: 1,
  CMOVE: 1,
  PUSH: 2,
  POP: 2,
  ALLOCATE: 1,
  DEALLOCATE: 1,
  HALT: 1,
  NOP: 1,
  LONG: 1,
  WORD: 1,
};

/** How many words a statement occupies (needed in pass 1 before labels are known). */
function sizeOf(s: Stmt, sym: (n: string) => number | undefined, dot: number): number {
  if (s.name === "STORAGE") return 4 * Math.max(0, evalExpr(s.args[0] ?? [], sym, dot));
  if (OP_BY_NAME.has(s.name)) return 4;
  if (s.name === "LONG" || s.name === "WORD") return 4 * Math.max(1, s.args.length);
  if (s.name in MACROS) return 4 * MACROS[s.name]!;
  return 0;
}

export function assemble(src: string): Program {
  const { toks, lines, errors } = tokenize(src);
  const stmts = parse(toks, lines, errors);
  const symbols = new Map<string, number>();
  const labels = new Map<number, string>();
  const sym = (n: string) => symbols.get(n);

  // Pass 1: lay out addresses.
  let dot = 0;
  for (const s of stmts) {
    try {
      if (s.kind === "label") {
        if (symbols.has(s.name)) errors.push({ line: s.line, message: `Label '${s.name}' defined twice` });
        symbols.set(s.name, dot);
        labels.set(dot, s.name);
      } else if (s.kind === "assign") {
        const v = evalExpr(s.value!, sym, dot);
        if (s.name === ".") dot = v;
        else symbols.set(s.name, v);
      } else {
        if (!OP_BY_NAME.has(s.name) && !(s.name in MACROS) && s.name !== "STORAGE") errors.push({ line: s.line, message: `Unknown instruction '${s.name}'` });
        dot += sizeOf(s, sym, dot);
      }
    } catch (e) {
      // forward references in '=' are resolved in pass 2
      if (s.kind !== "assign") errors.push({ line: s.line, message: (e as Error).message });
    }
  }

  // Pass 2: encode.
  const words = new Map<number, number>();
  const lineOf = new Map<number, number>();
  let instructions = 0;
  let size = 0;
  dot = 0;
  for (const s of stmts) {
    if (s.kind === "label") continue;
    if (s.kind === "assign") {
      try {
        const v = evalExpr(s.value!, sym, dot);
        if (s.name === ".") dot = v;
        else symbols.set(s.name, v);
      } catch (e) {
        errors.push({ line: s.line, message: (e as Error).message });
      }
      continue;
    }
    const emit = (w: number, isInstr = true) => {
      words.set(dot, w >>> 0);
      lineOf.set(dot, s.line);
      if (isInstr) instructions++;
      dot += 4;
      size = Math.max(size, dot);
    };
    try {
      const a = (k: number) => {
        const e = s.args[k];
        if (!e || !e.length) throw new ExprError(`${s.name} needs more arguments`);
        return evalExpr(e, sym, dot);
      };
      const reg = (k: number) => {
        const v = a(k);
        if (v < 0 || v > 31) throw new ExprError(`'${v}' is not a register (R0–R31)`);
        return v;
      };
      const lit = (v: number) => {
        if (v < -32768 || v > 32767) throw new ExprError(`Constant ${v} doesn't fit in 16 bits`);
        return v;
      };
      const branchLit = (target: number) => {
        const off = (target - (dot + 4)) / 4;
        if (!Number.isInteger(off)) throw new ExprError("Branch target is not word aligned");
        return lit(off);
      };
      const want = (n: number) => {
        if (s.args.length !== n) throw new ExprError(`${s.name} takes ${n} argument${n === 1 ? "" : "s"}, got ${s.args.length}`);
      };
      const op = OP_BY_NAME.get(s.name);
      if (op && s.name !== "JMP") {
        switch (op.format) {
          case "op":
            want(3);
            emit(encodeOp(op.opcode, reg(2), reg(0), reg(1)));
            break;
          case "opc":
          case "ld":
            want(3);
            emit(encodeOpc(op.opcode, reg(2), reg(0), lit(a(1))));
            break;
          case "st":
            // ST(Rc, literal, Ra)  — note the operand order
            if (s.args.length === 2) emit(encodeOpc(op.opcode, reg(0), 31, lit(a(1))));
            else {
              want(3);
              emit(encodeOpc(op.opcode, reg(0), reg(2), lit(a(1))));
            }
            break;
          case "br":
            if (s.args.length === 2) emit(encodeOpc(op.opcode, 31, reg(0), branchLit(a(1))));
            else {
              want(3);
              emit(encodeOpc(op.opcode, reg(2), reg(0), branchLit(a(1))));
            }
            break;
          case "ldr":
            want(2);
            emit(encodeOpc(op.opcode, reg(1), 0, branchLit(a(0))));
            break;
        }
        continue;
      }
      const sp = 29;
      switch (s.name) {
        case "JMP":
          emit(encodeOpc(0x1b, s.args.length > 1 ? reg(1) : 31, reg(0), 0));
          break;
        case "BR":
          emit(encodeOpc(0x1c, s.args.length > 1 ? reg(1) : 31, 31, branchLit(a(0))));
          break;
        case "BT":
          emit(encodeOpc(0x1d, s.args.length > 2 ? reg(2) : 31, reg(0), branchLit(a(1))));
          break;
        case "BF":
          emit(encodeOpc(0x1c, s.args.length > 2 ? reg(2) : 31, reg(0), branchLit(a(1))));
          break;
        case "CALL":
          emit(encodeOpc(0x1c, 28, 31, branchLit(a(0))));
          break;
        case "RTN":
          emit(encodeOpc(0x1b, 31, 28, 0));
          break;
        case "MOVE":
          want(2);
          emit(encodeOp(0x20, reg(1), reg(0), 31));
          break;
        case "CMOVE":
          want(2);
          emit(encodeOpc(0x30, reg(1), 31, lit(a(0))));
          break;
        case "PUSH":
          want(1);
          emit(encodeOpc(0x30, sp, sp, 4));
          emit(encodeOpc(0x19, reg(0), sp, -4));
          break;
        case "POP":
          want(1);
          emit(encodeOpc(0x18, reg(0), sp, -4));
          emit(encodeOpc(0x31, sp, sp, 4));
          break;
        case "ALLOCATE":
          emit(encodeOpc(0x30, sp, sp, lit(4 * a(0))));
          break;
        case "DEALLOCATE":
          emit(encodeOpc(0x31, sp, sp, lit(4 * a(0))));
          break;
        case "HALT":
          emit(0);
          break;
        case "NOP":
          emit(encodeOp(0x20, 31, 31, 31));
          break;
        case "LONG":
        case "WORD":
          for (let k = 0; k < Math.max(1, s.args.length); k++) emit(a(k), false);
          break;
        case "STORAGE": {
          const n = a(0);
          for (let k = 0; k < n; k++) emit(0, false);
          break;
        }
      }
    } catch (e) {
      errors.push({ line: s.line, message: (e as Error).message });
      dot += sizeOf(s, sym, dot) || 4;
    }
  }
  errors.sort((x, y) => x.line - y.line);
  return { words, lines: lineOf, symbols, labels, instructions, size, errors };
}
