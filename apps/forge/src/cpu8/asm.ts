import { IN_ADDR, OP_BY_NAME, OUT_ADDR, ZERO, encode } from "./isa";

/**
 * Assembler for the Mini-Beta, in the Beta's own syntax: `ADD(R0, R1, R2)` (destination last),
 * labels as `loop:`, comments after `|` or `//`. Friendly macros:
 *   LDI(value, Rc)   MOVE(Ra, Rc)   BR(label)   IN(Rc)   OUT(Ra)   HALT()
 */

export interface AsmError {
  line: number;
  message: string;
}

export interface Program {
  words: number[];
  /** Source line (1-based) of each word. */
  lines: number[];
  labels: Map<string, number>;
  errors: AsmError[];
}

interface Stmt {
  line: number;
  name: string;
  args: string[];
}

const MAX_WORDS = 256;

function parse(src: string) {
  const stmts: Stmt[] = [];
  const labels = new Map<string, number>();
  const errors: AsmError[] = [];
  src.split("\n").forEach((raw, i) => {
    const line = i + 1;
    let text = raw.replace(/(\||\/\/).*$/, "").trim();
    // any number of labels in front of a statement
    for (;;) {
      const m = text.match(/^([A-Za-z_][\w]*)\s*:\s*/);
      if (!m) break;
      if (labels.has(m[1]!)) errors.push({ line, message: `The label "${m[1]}" is used twice.` });
      labels.set(m[1]!, stmts.length);
      text = text.slice(m[0].length);
    }
    if (!text) return;
    const m = text.match(/^([A-Za-z]+)\s*\((.*)\)\s*$/);
    if (!m) {
      errors.push({ line, message: `Write instructions like ADD(R0, R1, R2).` });
      return;
    }
    const args = m[2]!.trim() ? m[2]!.split(",").map((a) => a.trim()) : [];
    stmts.push({ line, name: m[1]!.toUpperCase(), args });
  });
  return { stmts, labels, errors };
}

export function assemble(src: string): Program {
  const { stmts, labels, errors } = parse(src);
  const words: number[] = [];
  const lines: number[] = [];

  stmts.forEach((s, pc) => {
    const err = (message: string) => errors.push({ line: s.line, message });
    const regArg = (a: string | undefined) => {
      const m = a?.match(/^R([0-3])$/i);
      if (!m) {
        err(`"${a ?? ""}" should be a register: R0, R1, R2 or R3 (R3 is always 0).`);
        return 0;
      }
      return Number(m[1]);
    };
    const value = (a: string | undefined) => {
      if (a === undefined) {
        err("A value is missing.");
        return 0;
      }
      if (a === ".") return pc;
      if (labels.has(a)) return labels.get(a)!;
      const n = /^-?0x[0-9a-f]+$/i.test(a) ? parseInt(a, 16) : /^-?\d+$/.test(a) ? Number(a) : NaN;
      if (Number.isNaN(n)) {
        err(`"${a}" isn't a number or a known label.`);
        return 0;
      }
      if (n < -128 || n > 255) err(`${n} doesn't fit in 8 bits (−128 to 255).`);
      return n & 255;
    };
    const need = (n: number) => {
      if (s.args.length !== n) err(`${s.name} takes ${n} argument${n === 1 ? "" : "s"}, not ${s.args.length}.`);
    };
    const emit = (w: number) => {
      words.push(w);
      lines.push(s.line);
    };

    // macros first: they expand to one real instruction each
    switch (s.name) {
      case "LDI":
        need(2);
        return emit(encode(0x8, regArg(s.args[1]), ZERO, value(s.args[0])));
      case "MOVE":
        need(2);
        return emit(encode(0x0, regArg(s.args[1]), regArg(s.args[0]), ZERO));
      case "BR":
        if (s.args.length !== 1 && s.args.length !== 2) err("BR takes a label (and optionally a register to keep the return address).");
        return emit(encode(0xc, s.args[1] ? regArg(s.args[1]) : ZERO, ZERO, value(s.args[0])));
      case "IN":
        need(1);
        return emit(encode(0xa, regArg(s.args[0]), ZERO, IN_ADDR));
      case "OUT":
        need(1);
        return emit(encode(0xb, regArg(s.args[0]), ZERO, OUT_ADDR));
      case "HALT":
        need(0);
        return emit(encode(0xc, ZERO, ZERO, pc));
    }

    const op = OP_BY_NAME.get(s.name);
    if (!op) {
      err(`Unknown instruction "${s.name}".`);
      return emit(0);
    }
    switch (op.format) {
      case "op":
        need(3);
        return emit(encode(op.opcode, regArg(s.args[2]), regArg(s.args[0]), regArg(s.args[1])));
      case "opc":
        need(3);
        return emit(encode(op.opcode, regArg(s.args[2]), regArg(s.args[0]), value(s.args[1])));
      case "mem":
        need(3);
        // LD(Ra, literal, Rc)   ST(Rc, literal, Ra) — exactly like the Beta
        return op.name === "ST" ? emit(encode(op.opcode, regArg(s.args[0]), regArg(s.args[2]), value(s.args[1]))) : emit(encode(op.opcode, regArg(s.args[2]), regArg(s.args[0]), value(s.args[1])));
      case "br":
        if (s.args.length !== 2 && s.args.length !== 3) err(`${s.name} takes a register, a label and optionally a register for the return address.`);
        return emit(encode(op.opcode, s.args[2] ? regArg(s.args[2]) : ZERO, regArg(s.args[0]), value(s.args[1])));
      case "jmp":
        if (s.args.length !== 1 && s.args.length !== 2) err("JMP takes a register (and optionally one for the return address).");
        return emit(encode(op.opcode, s.args[1] ? regArg(s.args[1]) : ZERO, regArg(s.args[0]), 0));
    }
  });
  if (words.length > MAX_WORDS) errors.push({ line: stmts[MAX_WORDS]?.line ?? 1, message: `Programs can be at most ${MAX_WORDS} instructions.` });
  return { words, lines, labels, errors };
}
