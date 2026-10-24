import { bitsOf, fieldByName, getBits, maxWords, parseNumber, putBits, stride, type IsaField, type IsaOp, type IsaSpec } from "./spec";

/**
 * The assembler for any instruction set: text in, words out, following the spec exactly.
 *
 *   loop:  ADD R1, R2, R3     ; comments after ; // or |
 *          ADD(R1, R2, R3)    the Beta's parentheses work too
 *          ADD R1 R2 R3       and so do spaces, like Turing Complete
 *          .word 0x1234       a raw word
 *
 * Numbers: 12, -3, 0x1f, 0b101, #7, 'A'. A label is its address; `.` is this instruction's address.
 * Every error says, in plain words, what is wrong, with the line and column it starts at.
 */

export type AsmErrorCode =
  | "syntax"
  | "noOps"
  | "unknownOp"
  | "argCount"
  | "badReg"
  | "badNum"
  | "unknownLabel"
  | "range"
  | "dupLabel"
  | "tooLong"
  | "brokenOp";

export interface IsaAsmError {
  line: number;
  /** 1-based column where the problem starts. */
  col: number;
  code: AsmErrorCode;
  vars: Record<string, string | number>;
}

/** One field of one encoded instruction, for colouring bits. */
export interface Segment {
  field: string;
  /** Index of the field in the spec (its colour). */
  index: number;
  hi: number;
  lo: number;
  value: number;
  /** What was typed for it (an operand), or undefined for a fixed value. */
  from?: string;
}

export interface IsaProgram {
  words: number[];
  /** Source line (1-based) of each word. */
  lines: number[];
  /** The instruction each word came from (undefined for .word). */
  ops: (IsaOp | undefined)[];
  segments: Segment[][];
  labels: Map<string, number>;
  errors: IsaAsmError[];
}

interface Arg {
  text: string;
  col: number;
}

interface Stmt {
  line: number;
  col: number;
  name: string;
  args: Arg[];
}

const COMMENT = /(;|\/\/|\|)/;

/** Split one line into labels and a statement, keeping columns. */
function lex(raw: string, line: number, onLabel: (name: string, col: number) => void, onError: (e: IsaAsmError) => void): Stmt | null {
  const cut = raw.search(COMMENT);
  let text = cut >= 0 ? raw.slice(0, cut) : raw;
  let offset = 0;
  const skip = () => {
    const ws = text.match(/^\s*/)![0].length;
    offset += ws;
    text = text.slice(ws);
  };
  skip();
  for (;;) {
    const m = text.match(/^([A-Za-z_][\w]*)\s*:/);
    if (!m) break;
    onLabel(m[1]!, offset + 1);
    offset += m[0].length;
    text = text.slice(m[0].length);
    skip();
  }
  text = text.replace(/\s+$/, "");
  if (!text) return null;
  const head = text.match(/^([A-Za-z_.][\w.]*)/);
  if (!head) {
    onError({ line, col: offset + 1, code: "syntax", vars: { text: text.slice(0, 12) } });
    return null;
  }
  const name = head[1]!;
  const col = offset + 1;
  let rest = text.slice(name.length);
  let restAt = offset + name.length;
  const lead = rest.match(/^\s*/)![0].length;
  rest = rest.slice(lead);
  restAt += lead;
  if (rest.startsWith("(")) {
    if (!rest.endsWith(")")) {
      onError({ line, col: restAt + rest.length + 1, code: "syntax", vars: { text: rest.slice(0, 12) } });
      return null;
    }
    rest = rest.slice(1, -1);
    restAt += 1;
  }
  const args: Arg[] = [];
  if (rest.trim()) {
    // commas separate operands when there are any; otherwise spaces do (ADD R1 R2 R3)
    const commas = rest.includes(",");
    let start = -1;
    let tok = "";
    const flush = (end: number) => {
      if (start >= 0) args.push({ text: tok.trim(), col: restAt + start + 1 });
      else if (commas) args.push({ text: "", col: restAt + end + 1 });
      start = -1;
      tok = "";
    };
    for (let i = 0; i < rest.length; i++) {
      const ch = rest[i]!;
      if (commas ? ch === "," : /\s/.test(ch)) {
        if (commas || start >= 0) flush(i);
        continue;
      }
      if (start < 0 && !/\s/.test(ch)) start = i;
      if (start >= 0) tok += ch;
    }
    flush(rest.length);
  }
  return { line, col, name, args };
}

/** Edit distance, for "did you mean ADD?". */
function distance(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0]![j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) d[i]![j] = Math.min(d[i - 1]![j]! + 1, d[i]![j - 1]! + 1, d[i - 1]![j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length]![b.length]!;
}

export function suggest(spec: IsaSpec, name: string): string | undefined {
  const up = name.toUpperCase();
  let best: { n: string; d: number } | undefined;
  for (const o of spec.ops) {
    const d = distance(up, o.name.toUpperCase());
    if (d <= Math.max(1, Math.floor(up.length / 3)) && (!best || d < best.d)) best = { n: o.name, d };
  }
  return best?.n;
}

/** How you write an instruction: "ADD rd, rs1, rs2". */
export const opSyntax = (o: IsaOp) => (o.operands.length ? `${o.name} ${o.operands.join(", ")}` : o.name);

/** A line you could type for an instruction, with real register names: "ADD R0, R1, R2". */
export function opExample(spec: IsaSpec, o: IsaOp): string {
  let r = 0;
  const args = o.operands.map((n) => {
    const f = fieldByName(spec, n);
    if (f?.kind === "reg") return spec.registers[r++ % Math.max(1, spec.registers.length)] ?? "R0";
    if (f?.kind === "rel") return "loop";
    return "1";
  });
  return args.length ? `${o.name} ${args.join(", ")}` : o.name;
}

const range = (f: IsaField, signedOnly = false) => {
  const b = bitsOf(f);
  return { min: -(2 ** (b - 1)), max: signedOnly ? 2 ** (b - 1) - 1 : 2 ** b - 1 };
};

export function assembleIsa(spec: IsaSpec, src: string): IsaProgram {
  const errors: IsaAsmError[] = [];
  const labels = new Map<string, number>();
  const stmts: Stmt[] = [];
  const unit = stride(spec);
  src.split("\n").forEach((raw, i) => {
    const line = i + 1;
    const s = lex(
      raw,
      line,
      (name, col) => {
        if (labels.has(name)) errors.push({ line, col, code: "dupLabel", vars: { name } });
        labels.set(name, stmts.length * unit);
      },
      (e) => errors.push({ ...e, vars: { ...e.vars, example: spec.ops[0] ? opExample(spec, spec.ops[0]) : "ADD R0, R1, R2" } }),
    );
    if (s) stmts.push(s);
  });

  const out: IsaProgram = { words: [], lines: [], ops: [], segments: [], labels, errors };
  const byName = new Map<string, IsaOp[]>();
  for (const o of spec.ops) {
    const k = o.name.toUpperCase();
    byName.set(k, [...(byName.get(k) ?? []), o]);
  }

  stmts.forEach((s, index) => {
    const pc = index * unit;
    const err = (code: AsmErrorCode, col: number, vars: Record<string, string | number> = {}) => errors.push({ line: s.line, col, code, vars });
    const emit = (word: number, op: IsaOp | undefined, segs: Segment[]) => {
      out.words.push(word);
      out.lines.push(s.line);
      out.ops.push(op);
      out.segments.push(segs);
    };
    /** A number or a label, as a value. */
    const value = (a: Arg): number | null => {
      if (a.text === ".") return pc;
      if (labels.has(a.text)) return labels.get(a.text)!;
      const n = parseNumber(a.text);
      if (n !== null) return n;
      if (/^[A-Za-z_]\w*$/.test(a.text)) err("unknownLabel", a.col, { text: a.text });
      else err("badNum", a.col, { text: a.text });
      return null;
    };

    if (s.name.toLowerCase() === ".word") {
      if (s.args.length !== 1) err("argCount", s.col, { name: ".word", want: "1", got: s.args.length, list: "value" });
      const v = s.args[0] ? value(s.args[0]) : 0;
      const whole = { hi: spec.width - 1, lo: 0 };
      if (v !== null && (v < -(2 ** (spec.width - 1)) || v >= 2 ** spec.width)) err("range", s.args[0]!.col, { n: v, field: ".word", bits: spec.width, min: -(2 ** (spec.width - 1)), max: 2 ** spec.width - 1 });
      return emit(putBits(0, whole, v ?? 0), undefined, []);
    }

    const candidates = byName.get(s.name.toUpperCase());
    if (!spec.ops.length) {
      err("noOps", s.col);
      return emit(0, undefined, []);
    }
    if (!candidates) {
      const hint = suggest(spec, s.name);
      err("unknownOp", s.col, { name: s.name, ...(hint ? { hint } : {}) });
      return emit(0, undefined, []);
    }
    const op = candidates.find((o) => o.operands.length === s.args.length);
    if (!op) {
      const counts = [...new Set(candidates.map((o) => o.operands.length))].sort((a, b) => a - b);
      const only = candidates.length === 1 ? candidates[0]! : undefined;
      err("argCount", s.col, { name: candidates[0]!.name, want: counts.join(" / "), got: s.args.length, list: only ? only.operands.join(", ") : "" });
      return emit(0, candidates[0], []);
    }

    let word = 0;
    const segs: Segment[] = [];
    const place = (f: IsaField, v: number, from?: string) => {
      word = putBits(word, f, v);
      segs.push({ field: f.name, index: spec.fields.indexOf(f), hi: f.hi, lo: f.lo, value: getBits(word, f), ...(from !== undefined ? { from } : {}) });
    };
    for (const [n, v] of Object.entries(op.fixed)) {
      const f = fieldByName(spec, n);
      if (!f) {
        err("brokenOp", s.col, { name: op.name, field: n });
        continue;
      }
      place(f, v === "pc" ? pc : v);
    }
    op.operands.forEach((n, i) => {
      const a = s.args[i]!;
      const f = fieldByName(spec, n);
      if (!f || f.kind === "opcode") return err("brokenOp", s.col, { name: op.name, field: n });
      if (f.kind === "reg") {
        let r = spec.registers.findIndex((x) => x.toLowerCase() === a.text.toLowerCase());
        if (r < 0) {
          const n2 = parseNumber(a.text);
          if (n2 !== null && n2 >= 0 && n2 < 2 ** bitsOf(f)) r = n2;
        }
        if (r < 0) return err("badReg", a.col, { text: a.text, regs: listRegs(spec) });
        return place(f, r, a.text);
      }
      const v = value(a);
      if (v === null) return;
      const target = f.kind === "rel" ? v - pc : v;
      const { min, max } = range(f, f.kind === "rel");
      if (target < min || target > max) err("range", a.col, { n: target, field: f.name, bits: bitsOf(f), min, max });
      place(f, target, a.text);
    });
    segs.sort((a, b) => b.hi - a.hi);
    emit(word, op, segs);
  });

  const max = maxWords(spec);
  if (stmts.length > max) errors.push({ line: stmts[max]!.line, col: 1, code: "tooLong", vars: { n: max } });
  errors.sort((a, b) => a.line - b.line || a.col - b.col);
  return out;
}

const listRegs = (spec: IsaSpec) => (spec.registers.length <= 8 ? spec.registers.join(", ") : `${spec.registers.slice(0, 4).join(", ")} … ${spec.registers.at(-1)}`);

/** Turn a word back into text, picking the instruction whose fixed bits match (most specific first). */
export function disassembleIsa(spec: IsaSpec, word: number, pc = 0): string {
  const ordered = [...spec.ops].sort((a, b) => Object.keys(b.fixed).length - Object.keys(a.fixed).length);
  for (const o of ordered) {
    const fs = Object.entries(o.fixed).map(([n, v]) => [fieldByName(spec, n), v] as const);
    if (fs.some(([f]) => !f)) continue;
    if (!fs.every(([f, v]) => getBits(word, f!) === getBits(putBits(0, f!, v === "pc" ? pc : v), f!))) continue;
    // every bit outside this instruction's fields must be 0
    let rebuilt = 0;
    for (const [f, v] of fs) rebuilt = putBits(rebuilt, f!, v === "pc" ? pc : v);
    const args = o.operands.map((n) => {
      const f = fieldByName(spec, n);
      if (!f) return "?";
      const v = getBits(word, f);
      rebuilt = putBits(rebuilt, f, v);
      if (f.kind === "reg") return spec.registers[v] ?? String(v);
      if (f.kind === "rel") return String(pc + (v >= 2 ** (bitsOf(f) - 1) ? v - 2 ** bitsOf(f) : v));
      return String(v);
    });
    if (rebuilt !== word) continue;
    return args.length ? `${o.name} ${args.join(", ")}` : o.name;
  }
  return `.word 0x${word.toString(16).padStart(spec.width / 4, "0")}`;
}

/** Bits as text, most significant first. */
export const bitString = (word: number, width: number) => word.toString(2).padStart(width, "0");
export const hexString = (word: number, width: number) => `0x${word.toString(16).toUpperCase().padStart(width / 4, "0")}`;
