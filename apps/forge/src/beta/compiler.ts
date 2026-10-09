/**
 * A tiny C-like language compiled to Beta assembly — just enough to show how
 * expressions, assignments, if/else and while loops become instructions.
 *
 *   x = 5;  while (x > 0) { s = s + x; x = x - 1; }  if (s == 15) { ok = 1; } else { ok = 0; }
 *
 * Two strategies:  naive (every variable lives in memory, like an unoptimised compiler)
 *                  registers (variables live in registers — what an optimiser does).
 */

export interface CompileResult {
  asm: string;
  /** For each asm line, the source line it came from (1-based) or 0. */
  origin: number[];
  vars: string[];
  /** Where each variable lives: a memory label or a register number. */
  home: Record<string, { label?: string; reg?: number }>;
  error?: { line: number; message: string };
}

type Node =
  | { t: "num"; v: number }
  | { t: "var"; name: string }
  | { t: "bin"; op: string; a: Node; b: Node }
  | { t: "neg"; a: Node };

type Stmt =
  | { t: "assign"; name: string; e: Node; line: number }
  | { t: "while"; cond: Node; body: Stmt[]; line: number }
  | { t: "if"; cond: Node; then: Stmt[]; else: Stmt[]; line: number };

class CErr extends Error {
  constructor(
    public line: number,
    msg: string,
  ) {
    super(msg);
  }
}

function lex(src: string) {
  const toks: { v: string; line: number }[] = [];
  let line = 1;
  const re = /\s+|\/\/[^\n]*|(\d+)|([A-Za-z_]\w*)|(==|!=|<=|>=|&&|\|\||[-+*/%<>=(){};!&|^])|(.)/gy;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src))) {
    const s = m[0];
    if (m[4]) throw new CErr(line, `Unexpected '${m[4]}'`);
    if (m[1] || m[2] || m[3]) toks.push({ v: s, line });
    line += (s.match(/\n/g) ?? []).length;
  }
  toks.push({ v: "<eof>", line });
  return toks;
}

function parse(src: string): Stmt[] {
  const toks = lex(src);
  let i = 0;
  const peek = () => toks[i]!;
  const next = () => toks[i++]!;
  const expect = (v: string) => {
    const t = next();
    if (t.v !== v) throw new CErr(t.line, `Expected '${v}' but found '${t.v}'`);
  };
  const prec: Record<string, number> = { "||": 1, "&&": 2, "|": 3, "^": 4, "&": 5, "==": 6, "!=": 6, "<": 7, "<=": 7, ">": 7, ">=": 7, "+": 8, "-": 8, "*": 9, "/": 9, "%": 9 };
  const primary = (): Node => {
    const t = next();
    if (/^\d+$/.test(t.v)) return { t: "num", v: Number(t.v) };
    if (/^[A-Za-z_]\w*$/.test(t.v) && !["while", "if", "else"].includes(t.v)) return { t: "var", name: t.v };
    if (t.v === "(") {
      const e = expr(0);
      expect(")");
      return e;
    }
    if (t.v === "-") return { t: "neg", a: primary() };
    if (t.v === "!") return { t: "bin", op: "==", a: primary(), b: { t: "num", v: 0 } };
    throw new CErr(t.line, `Unexpected '${t.v}' in expression`);
  };
  const expr = (min: number): Node => {
    let a = primary();
    while (prec[peek().v] !== undefined && prec[peek().v]! > min) {
      const op = next().v;
      const b = expr(prec[op]!);
      a = { t: "bin", op, a, b };
    }
    return a;
  };
  const block = (): Stmt[] => {
    if (peek().v === "{") {
      next();
      const out: Stmt[] = [];
      while (peek().v !== "}") {
        if (peek().v === "<eof>") throw new CErr(peek().line, "Missing '}'");
        out.push(stmt());
      }
      next();
      return out;
    }
    return [stmt()];
  };
  const stmt = (): Stmt => {
    const t = next();
    if (t.v === "while") {
      expect("(");
      const cond = expr(0);
      expect(")");
      return { t: "while", cond, body: block(), line: t.line };
    }
    if (t.v === "if") {
      expect("(");
      const cond = expr(0);
      expect(")");
      const then = block();
      let els: Stmt[] = [];
      if (peek().v === "else") {
        next();
        els = block();
      }
      return { t: "if", cond, then, else: els, line: t.line };
    }
    if (/^[A-Za-z_]\w*$/.test(t.v)) {
      expect("=");
      const e = expr(0);
      expect(";");
      return { t: "assign", name: t.v, e, line: t.line };
    }
    throw new CErr(t.line, `A statement can't start with '${t.v}'`);
  };
  const out: Stmt[] = [];
  while (peek().v !== "<eof>") out.push(stmt());
  return out;
}

const OPC: Record<string, string> = { "+": "ADD", "-": "SUB", "*": "MUL", "/": "DIV", "&": "AND", "|": "OR", "^": "XOR", "&&": "AND", "||": "OR" };

export function compile(src: string, mode: "naive" | "registers" = "naive"): CompileResult {
  let stmts: Stmt[];
  try {
    stmts = parse(src);
  } catch (e) {
    const ce = e as CErr;
    return { asm: "", origin: [], vars: [], home: {}, error: { line: ce.line ?? 1, message: ce.message } };
  }
  const vars: string[] = [];
  const see = (n: string) => {
    if (!vars.includes(n)) vars.push(n);
  };
  const walk = (ss: Stmt[]) =>
    ss.forEach((s) => {
      const visit = (n: Node): void => {
        if (n.t === "var") see(n.name);
        if (n.t === "bin") {
          visit(n.a);
          visit(n.b);
        }
        if (n.t === "neg") visit(n.a);
      };
      if (s.t === "assign") {
        see(s.name);
        visit(s.e);
      } else {
        visit(s.cond);
        walk(s.t === "while" ? s.body : [...s.then, ...s.else]);
      }
    });
  walk(stmts);
  const home: CompileResult["home"] = {};
  // registers mode keeps variables in R10.. ; temporaries use R1..R9
  vars.forEach((v, i) => (home[v] = mode === "registers" && i < 16 ? { reg: 10 + i } : { label: `v_${v}` }));

  const lines: string[] = [];
  const origin: number[] = [];
  let curLine = 0;
  let lab = 0;
  const emit = (s: string) => {
    lines.push(s);
    origin.push(curLine);
  };
  const newLabel = (base: string) => `${base}_${lab++}`;

  // Code generation. operand() returns the register holding a value (a variable's own register
  // when it lives in one), gen() computes into a chosen destination. Temporaries count up from `tmp`.
  const operand = (n: Node, tmp: number): number => {
    if (n.t === "var" && home[n.name]!.reg !== undefined) return home[n.name]!.reg!;
    gen(n, tmp, tmp + 1);
    return tmp;
  };
  const gen = (n: Node, dest: number, tmp: number): void => {
    if (tmp > 9) throw new CErr(curLine, "Expression too complex");
    switch (n.t) {
      case "num":
        if (n.v > 32767) {
          emit(`  CMOVE(${n.v >> 16}, R${dest})`);
          emit(`  SHLC(R${dest}, 16, R${dest})`);
          emit(`  ORC(R${dest}, ${n.v & 0xffff}, R${dest})`);
        } else emit(`  CMOVE(${n.v}, R${dest})`);
        return;
      case "var": {
        const h = home[n.name]!;
        if (h.reg !== undefined) {
          if (h.reg !== dest) emit(`  MOVE(R${h.reg}, R${dest})`);
        } else emit(`  LD(R31, ${h.label}, R${dest})       | ${n.name}`);
        return;
      }
      case "neg": {
        const a = operand(n.a, tmp);
        emit(`  SUB(R31, R${a}, R${dest})`);
        return;
      }
      case "bin": {
        const op = n.op;
        const k = n.b.t === "num" && n.b.v <= 32767 ? n.b.v : null;
        const a = operand(n.a, tmp);
        const t2 = a === tmp ? tmp + 1 : tmp;
        // these need both operands in registers
        const needReg = op === ">" || op === ">=" || op === "%";
        let b: number | null = null;
        if (k === null) b = operand(n.b, t2);
        else if (needReg) {
          emit(`  CMOVE(${k}, R${t2})`);
          b = t2;
        }
        const B = b === null ? String(k) : `R${b}`;
        const C = b === null ? "C" : "";
        const A = `R${a}`;
        const D = `R${dest}`;
        if (OPC[op]) emit(`  ${OPC[op]}${C}(${A}, ${B}, ${D})`);
        else if (op === "==") emit(`  CMPEQ${C}(${A}, ${B}, ${D})`);
        else if (op === "!=") {
          emit(`  CMPEQ${C}(${A}, ${B}, ${D})`);
          emit(`  XORC(${D}, 1, ${D})`);
        } else if (op === "<") emit(`  CMPLT${C}(${A}, ${B}, ${D})`);
        else if (op === "<=") emit(`  CMPLE${C}(${A}, ${B}, ${D})`);
        else if (op === ">") emit(`  CMPLT(${B}, ${A}, ${D})`);
        else if (op === ">=") emit(`  CMPLE(${B}, ${A}, ${D})`);
        else if (op === "%") {
          const q = Math.max(a, b!, tmp, t2) + 1;
          if (q > 9) throw new CErr(curLine, "Expression too complex");
          emit(`  DIV(${A}, ${B}, R${q})`);
          emit(`  MUL(R${q}, ${B}, R${q})`);
          emit(`  SUB(${A}, R${q}, ${D})`);
        }
        return;
      }
    }
  };

  const block = (ss: Stmt[]) => {
    for (const s of ss) {
      curLine = s.line;
      if (s.t === "assign") {
        const h = home[s.name]!;
        if (h.reg !== undefined) gen(s.e, h.reg, 1);
        else {
          const r = operand(s.e, 1);
          emit(`  ST(R${r}, ${h.label}, R31)       | ${s.name} = …`);
        }
      } else if (s.t === "while") {
        const top = newLabel("loop");
        const end = newLabel("endloop");
        emit(`${top}:`);
        gen(s.cond, 1, 2);
        emit(`  BF(R1, ${end})`);
        block(s.body);
        curLine = s.line;
        emit(`  BR(${top})`);
        emit(`${end}:`);
      } else {
        const els = newLabel("else");
        const end = newLabel("endif");
        gen(s.cond, 1, 2);
        emit(`  BF(R1, ${s.else.length ? els : end})`);
        block(s.then);
        if (s.else.length) {
          curLine = s.line;
          emit(`  BR(${end})`);
          emit(`${els}:`);
          block(s.else);
        }
        curLine = s.line;
        emit(`${end}:`);
      }
    }
  };
  try {
    block(stmts);
  } catch (e) {
    const ce = e as CErr;
    return { asm: "", origin: [], vars, home, error: { line: ce.line, message: ce.message } };
  }
  curLine = 0;
  emit("  HALT()");
  const mem = vars.filter((v) => home[v]!.label);
  if (mem.length) {
    emit("");
    emit("| variables live in memory:");
    for (const v of mem) emit(`v_${v}: LONG(0)`);
  }
  return { asm: lines.join("\n"), origin, vars, home };
}
