/**
 * An instruction set, as data: how wide one instruction is, which bits mean what (fields), the
 * names of the registers, and the instructions (mnemonics). Each instruction fixes some fields to
 * numbers (its opcode) and fills the others from what you type after its name (its operands).
 *
 *   ADD rd, rs1, rs2     opcode = 0      →   0000 dd ss tt …
 *
 * The same idea as Turing Complete's custom assembly, written down so an assembler can follow it
 * exactly. Everything here is pure: the editor, the assembler, share links and tests all use it.
 */

export type FieldKind = "opcode" | "reg" | "imm" | "rel";

export interface IsaField {
  name: string;
  /** Highest and lowest bit, inclusive (bit 0 is the rightmost). */
  hi: number;
  lo: number;
  /** opcode: a number the instruction fixes · reg: a register name · imm: a number or label · rel: distance to a label. */
  kind: FieldKind;
}

/** A fixed value, or "pc": this instruction's own address (how HALT jumps to itself). */
export type FixedValue = number | "pc";

export interface IsaOp {
  /** The mnemonic, e.g. ADD. Two instructions may share a name if they take a different number of operands. */
  name: string;
  /** Field names, in the order you type them. */
  operands: string[];
  /** Fields this instruction always sets, e.g. { opcode: 0 }. */
  fixed: Record<string, FixedValue>;
  /** One plain line: what it does. */
  note?: string;
}

export type IsaWidth = 8 | 16 | 32;
export const WIDTHS: IsaWidth[] = [8, 16, 32];

export interface IsaSpec {
  v: 1;
  name: string;
  width: IsaWidth;
  fields: IsaField[];
  /** Register names; the position is the number that goes into a register field. */
  registers: string[];
  ops: IsaOp[];
  /** Addresses count bytes (LEG: each 32-bit instruction is 4 addresses), not instructions. */
  byteAddressed?: boolean;
  /** The preset it started from, so the editor can say "based on …". */
  base?: PresetId;
}

export type PresetId = "minibeta" | "overture" | "leg" | "blank";

export const bitsOf = (f: Pick<IsaField, "hi" | "lo">) => f.hi - f.lo + 1;
/** Addresses one instruction takes. */
export const stride = (s: Pick<IsaSpec, "width" | "byteAddressed">) => (s.byteAddressed ? s.width / 8 : 1);
/** The program counter is 8 bits, so a program has at most 256 addresses. */
export const maxWords = (s: Pick<IsaSpec, "width" | "byteAddressed">) => Math.floor(256 / stride(s));

/** Put `value` (masked) into bits hi..lo of `word`. Exact for any width up to 32. */
export function putBits(word: number, f: Pick<IsaField, "hi" | "lo">, value: number): number {
  const span = 2 ** bitsOf(f);
  const v = ((Math.trunc(value) % span) + span) % span;
  const below = word % 2 ** f.lo;
  const above = Math.floor(word / 2 ** (f.hi + 1)) * 2 ** (f.hi + 1);
  return above + v * 2 ** f.lo + below;
}

export const getBits = (word: number, f: Pick<IsaField, "hi" | "lo">) => Math.floor(word / 2 ** f.lo) % 2 ** bitsOf(f);

export const fieldByName = (s: IsaSpec, name: string) => s.fields.find((f) => f.name.toLowerCase() === name.toLowerCase());

/** Fields an instruction writes: its fixed fields, then its operands. */
export function opFields(s: IsaSpec, op: IsaOp): IsaField[] {
  const names = [...Object.keys(op.fixed), ...op.operands];
  return names.map((n) => fieldByName(s, n)).filter((f): f is IsaField => !!f);
}

const overlaps = (a: IsaField, b: IsaField) => a.lo <= b.hi && b.lo <= a.hi;

/* ---------- Problems with a spec, in plain words ---------- */

export type SpecIssueCode =
  | "fieldName"
  | "fieldDup"
  | "fieldRange"
  | "regField"
  | "opName"
  | "opDup"
  | "opUnknownField"
  | "opOpcodeOperand"
  | "opOverlap"
  | "opFixedRange"
  | "opSame"
  | "regsEmpty";

export interface SpecIssue {
  where: "field" | "op" | "regs";
  index: number;
  code: SpecIssueCode;
  vars: Record<string, string | number>;
}

const NAME = /^[A-Za-z_][A-Za-z0-9_]*$/;
const OP_NAME = /^[A-Za-z_.][A-Za-z0-9_.]*$/;

export function checkSpec(s: IsaSpec): SpecIssue[] {
  const out: SpecIssue[] = [];
  const seen = new Set<string>();
  s.fields.forEach((f, i) => {
    if (!NAME.test(f.name)) out.push({ where: "field", index: i, code: "fieldName", vars: { field: f.name } });
    else if (seen.has(f.name.toLowerCase())) out.push({ where: "field", index: i, code: "fieldDup", vars: { field: f.name } });
    seen.add(f.name.toLowerCase());
    if (!(f.lo >= 0 && f.hi < s.width && f.lo <= f.hi)) out.push({ where: "field", index: i, code: "fieldRange", vars: { field: f.name, max: s.width - 1 } });
    else if (f.kind === "reg" && s.registers.length > 2 ** bitsOf(f))
      out.push({ where: "field", index: i, code: "regField", vars: { field: f.name, bits: bitsOf(f), room: 2 ** bitsOf(f), n: s.registers.length } });
  });
  if (!s.registers.length && s.fields.some((f) => f.kind === "reg")) out.push({ where: "regs", index: 0, code: "regsEmpty", vars: {} });

  const shapes = new Map<string, number>();
  const signatures = new Map<string, number>();
  s.ops.forEach((op, i) => {
    const bad = (code: SpecIssueCode, vars: Record<string, string | number> = {}) => out.push({ where: "op", index: i, code, vars: { op: op.name, ...vars } });
    if (!OP_NAME.test(op.name)) return bad("opName");
    const shape = `${op.name.toUpperCase()}/${op.operands.length}`;
    if (shapes.has(shape)) bad("opDup", { n: op.operands.length });
    shapes.set(shape, i);
    const used: IsaField[] = [];
    for (const n of [...Object.keys(op.fixed), ...op.operands]) {
      const f = fieldByName(s, n);
      if (!f) {
        bad("opUnknownField", { field: n });
        continue;
      }
      const clash = used.find((u) => overlaps(u, f));
      if (clash) bad("opOverlap", { a: clash.name, b: f.name });
      used.push(f);
    }
    for (const n of op.operands) if (fieldByName(s, n)?.kind === "opcode") bad("opOpcodeOperand", { field: n });
    for (const [n, v] of Object.entries(op.fixed)) {
      const f = fieldByName(s, n);
      if (f && v !== "pc" && (v < -(2 ** (bitsOf(f) - 1)) || v >= 2 ** bitsOf(f))) bad("opFixedRange", { field: f.name, value: v, bits: bitsOf(f) });
    }
    // Two instructions the CPU can't tell apart: same opcode bits and the same operand slots.
    const opcodes = Object.entries(op.fixed)
      .filter(([n]) => fieldByName(s, n)?.kind === "opcode")
      .map(([n, v]) => `${n.toLowerCase()}=${v}`)
      .sort()
      .join(",");
    const sig = `${opcodes}|${op.operands.map((n) => n.toLowerCase()).join(",")}|${Object.entries(op.fixed)
      .filter(([n]) => fieldByName(s, n)?.kind !== "opcode")
      .map(([n, v]) => `${n.toLowerCase()}=${v}`)
      .sort()
      .join(",")}`;
    const twin = signatures.get(sig);
    if (twin !== undefined && opcodes) bad("opSame", { a: s.ops[twin]!.name, b: op.name });
    signatures.set(sig, i);
  });
  return out;
}

/* ---------- Presets ---------- */

const op = (name: string, operands: string, fixed: Record<string, FixedValue>, note: string): IsaOp => ({
  name,
  operands: operands ? operands.split(",").map((x) => x.trim()) : [],
  fixed,
  note,
});

/**
 * The Mini-Beta you built, with the Beta's own syntax: ADD(Ra, Rb, Rc), destination last. Every
 * program from the CPU chapter assembles to exactly the same bits as the built-in assembler.
 */
function miniBeta(): IsaSpec {
  const OP = (name: string, code: number, note: string) => op(name, "ra, rb, rc", { opcode: code }, note);
  return {
    v: 1,
    name: "Mini-Beta",
    width: 16,
    base: "minibeta",
    fields: [
      { name: "opcode", hi: 15, lo: 12, kind: "opcode" },
      { name: "rc", hi: 11, lo: 10, kind: "reg" },
      { name: "ra", hi: 9, lo: 8, kind: "reg" },
      { name: "lit", hi: 7, lo: 0, kind: "imm" },
      { name: "rb", hi: 1, lo: 0, kind: "reg" },
    ],
    registers: ["R0", "R1", "R2", "R3"],
    ops: [
      OP("ADD", 0x0, "rc = ra + rb"),
      OP("SUB", 0x1, "rc = ra − rb"),
      OP("AND", 0x2, "rc = ra AND rb"),
      OP("OR", 0x3, "rc = ra OR rb"),
      OP("XOR", 0x4, "rc = ra XOR rb"),
      OP("CMPEQ", 0x5, "rc = 1 if ra = rb"),
      OP("CMPLT", 0x6, "rc = 1 if ra < rb"),
      OP("SHL", 0x7, "rc = ra << rb"),
      OP("SHR", 0xf, "rc = ra >> rb"),
      op("ADDC", "ra, lit, rc", { opcode: 0x8 }, "rc = ra + lit"),
      op("ANDC", "ra, lit, rc", { opcode: 0x9 }, "rc = ra AND lit"),
      op("LD", "ra, lit, rc", { opcode: 0xa }, "rc = memory[ra + lit]"),
      op("ST", "rc, lit, ra", { opcode: 0xb }, "memory[ra + lit] = rc"),
      op("BEQ", "ra, lit", { opcode: 0xc, rc: 3 }, "if ra = 0, jump to lit"),
      op("BEQ", "ra, lit, rc", { opcode: 0xc }, "rc = PC + 1; if ra = 0, jump"),
      op("BNE", "ra, lit", { opcode: 0xd, rc: 3 }, "if ra ≠ 0, jump to lit"),
      op("BNE", "ra, lit, rc", { opcode: 0xd }, "rc = PC + 1; if ra ≠ 0, jump"),
      op("JMP", "ra", { opcode: 0xe, rc: 3 }, "jump to the address in ra"),
      op("JMP", "ra, rc", { opcode: 0xe }, "rc = PC + 1; jump to ra"),
      op("LDI", "lit, rc", { opcode: 0x8, ra: 3 }, "rc = lit"),
      op("MOVE", "ra, rc", { opcode: 0x0, rb: 3 }, "rc = ra"),
      op("BR", "lit", { opcode: 0xc, ra: 3, rc: 3 }, "jump to lit"),
      op("BR", "lit, rc", { opcode: 0xc, ra: 3 }, "rc = PC + 1; jump to lit"),
      op("IN", "rc", { opcode: 0xa, ra: 3, lit: 0xfe }, "rc = next input"),
      op("OUT", "rc", { opcode: 0xb, ra: 3, lit: 0xff }, "write rc to the output"),
      op("HALT", "", { opcode: 0xc, ra: 3, rc: 3, lit: "pc" }, "stop here"),
      op("NOP", "", { opcode: 0x0, rc: 3, ra: 3, rb: 3 }, "do nothing"),
    ],
  };
}

/**
 * Like Turing Complete's OVERTURE: one byte per instruction. The top two bits pick the mode:
 * 00 load a 6-bit number into R0, 01 calculate R3 = R1 ∘ R2, 10 copy a register, 11 jump to R0
 * if R3 passes a test. IO is register 6: copy from it to read an input, copy to it to write one.
 */
function overture(): IsaSpec {
  const calc = (name: string, code: number, note: string) => op(name, "", { mode: 1, alu: code }, note);
  const jump = (name: string, code: number, note: string) => op(name, "", { mode: 3, cond: code }, note);
  return {
    v: 1,
    name: "Overture-style",
    width: 8,
    base: "overture",
    fields: [
      { name: "mode", hi: 7, lo: 6, kind: "opcode" },
      { name: "imm", hi: 5, lo: 0, kind: "imm" },
      { name: "src", hi: 5, lo: 3, kind: "reg" },
      { name: "dst", hi: 2, lo: 0, kind: "reg" },
      { name: "alu", hi: 2, lo: 0, kind: "opcode" },
      { name: "cond", hi: 2, lo: 0, kind: "opcode" },
    ],
    registers: ["R0", "R1", "R2", "R3", "R4", "R5", "IO"],
    ops: [
      op("LDI", "imm", { mode: 0 }, "R0 = imm (0 to 63)"),
      op("MOV", "src, dst", { mode: 2 }, "dst = src (IO reads or writes)"),
      calc("OR", 0, "R3 = R1 OR R2"),
      calc("NAND", 1, "R3 = R1 NAND R2"),
      calc("NOR", 2, "R3 = R1 NOR R2"),
      calc("AND", 3, "R3 = R1 AND R2"),
      calc("ADD", 4, "R3 = R1 + R2"),
      calc("SUB", 5, "R3 = R1 − R2"),
      jump("JEQ", 1, "if R3 = 0, jump to R0"),
      jump("JLT", 2, "if R3 < 0, jump to R0"),
      jump("JLE", 3, "if R3 ≤ 0, jump to R0"),
      jump("JMP", 4, "jump to R0"),
      jump("JNE", 5, "if R3 ≠ 0, jump to R0"),
      jump("JGE", 6, "if R3 ≥ 0, jump to R0"),
      jump("JGT", 7, "if R3 > 0, jump to R0"),
    ],
  };
}

/**
 * Like Turing Complete's LEG: four bytes, opcode · A · B · result. Bit 6 of the opcode says "B is
 * a number", bit 7 says "A is a number". Jumps compare A and B and go to the address in the last
 * byte. Addresses count bytes, so each instruction is 4 addresses long.
 */
function leg(): IsaSpec {
  const alu = (name: string, code: number, note: string) => [
    op(name, "a, b, dst", { opcode: code }, note),
    op(`${name}I`, "a, ib, dst", { opcode: 0x40 | code }, note.replace("b", "number")),
  ];
  const jmp = (name: string, code: number, note: string) => [
    op(name, "a, b, to", { opcode: 0x20 | code }, note),
    op(`${name}I`, "a, ib, to", { opcode: 0x60 | code }, note.replace("b", "number")),
  ];
  return {
    v: 1,
    name: "LEG-style",
    width: 32,
    base: "leg",
    byteAddressed: true,
    fields: [
      { name: "opcode", hi: 31, lo: 24, kind: "opcode" },
      { name: "a", hi: 23, lo: 16, kind: "reg" },
      { name: "ia", hi: 23, lo: 16, kind: "imm" },
      { name: "b", hi: 15, lo: 8, kind: "reg" },
      { name: "ib", hi: 15, lo: 8, kind: "imm" },
      { name: "dst", hi: 7, lo: 0, kind: "reg" },
      { name: "to", hi: 7, lo: 0, kind: "imm" },
    ],
    registers: ["R0", "R1", "R2", "R3", "R4", "R5", "PC", "IO"],
    ops: [
      ...alu("ADD", 0, "dst = a + b"),
      ...alu("SUB", 1, "dst = a − b"),
      ...alu("AND", 2, "dst = a AND b"),
      ...alu("OR", 3, "dst = a OR b"),
      op("NOT", "a, dst", { opcode: 4 }, "dst = NOT a"),
      ...alu("XOR", 5, "dst = a XOR b"),
      op("MOV", "a, dst", { opcode: 0x40, ib: 0 }, "dst = a"),
      op("LDI", "ia, dst", { opcode: 0xc0, ib: 0 }, "dst = number"),
      ...jmp("JEQ", 0, "if a = b, jump to to"),
      ...jmp("JNE", 1, "if a ≠ b, jump to to"),
      ...jmp("JLT", 2, "if a < b, jump to to"),
      ...jmp("JLE", 3, "if a ≤ b, jump to to"),
      ...jmp("JGT", 4, "if a > b, jump to to"),
      ...jmp("JGE", 5, "if a ≥ b, jump to to"),
      op("JMP", "to", { opcode: 0xe0, ia: 0, ib: 0 }, "jump to to"),
    ],
  };
}

function blank(): IsaSpec {
  return {
    v: 1,
    name: "My instruction set",
    width: 16,
    base: "blank",
    fields: [
      { name: "opcode", hi: 15, lo: 12, kind: "opcode" },
      { name: "rd", hi: 11, lo: 10, kind: "reg" },
      { name: "rs", hi: 9, lo: 8, kind: "reg" },
      { name: "imm", hi: 7, lo: 0, kind: "imm" },
    ],
    registers: ["R0", "R1", "R2", "R3"],
    ops: [],
  };
}

export const PRESETS: Record<PresetId, () => IsaSpec> = { minibeta: miniBeta, overture, leg, blank };
export const PRESET_IDS: PresetId[] = ["minibeta", "overture", "leg", "blank"];

/** A copy that shares nothing with the original (specs are edited as plain data). */
export const cloneSpec = (s: IsaSpec): IsaSpec => JSON.parse(JSON.stringify(s)) as IsaSpec;

/**
 * Has the player made this language their own? True once any instruction differs from the
 * Mini-Beta's (a new name, a new operand order, a new opcode).
 */
export function isOwnLanguage(s: IsaSpec): boolean {
  const stock = new Set(miniBeta().ops.map(opKey));
  return s.ops.some((o) => !stock.has(opKey(o)));
}
const opKey = (o: IsaOp) =>
  `${o.name.toUpperCase()}(${o.operands.map((x) => x.toLowerCase()).join(",")})${Object.entries(o.fixed)
    .map(([k, v]) => `${k.toLowerCase()}=${v}`)
    .sort()
    .join(",")}`;

/* ---------- Reading untrusted specs (storage, share links) ---------- */

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const str = (v: unknown, max = 40): v is string => typeof v === "string" && v.length <= max;
const int = (v: unknown, lo: number, hi: number): v is number => typeof v === "number" && Number.isInteger(v) && v >= lo && v <= hi;
const KINDS: FieldKind[] = ["opcode", "reg", "imm", "rel"];

/** Any JSON → a clean spec, or null. Never throws; limits keep a hostile link small. */
export function readSpec(raw: unknown): IsaSpec | null {
  if (!isObj(raw) || raw.v !== 1) return null;
  if (!WIDTHS.includes(raw.width as IsaWidth) || !str(raw.name, 80)) return null;
  if (!Array.isArray(raw.fields) || raw.fields.length > 32) return null;
  if (!Array.isArray(raw.registers) || raw.registers.length > 64) return null;
  if (!Array.isArray(raw.ops) || raw.ops.length > 256) return null;
  const fields: IsaField[] = [];
  for (const f of raw.fields) {
    if (!isObj(f) || !str(f.name) || !int(f.hi, 0, 31) || !int(f.lo, 0, 31) || !KINDS.includes(f.kind as FieldKind)) return null;
    fields.push({ name: f.name, hi: f.hi, lo: f.lo, kind: f.kind as FieldKind });
  }
  if (!raw.registers.every((r) => str(r, 16))) return null;
  const ops: IsaOp[] = [];
  for (const o of raw.ops) {
    if (!isObj(o) || !str(o.name, 24) || !Array.isArray(o.operands) || o.operands.length > 8 || !o.operands.every((x) => str(x)) || !isObj(o.fixed)) return null;
    const fixed: Record<string, FixedValue> = {};
    const entries = Object.entries(o.fixed);
    if (entries.length > 16) return null;
    for (const [k, v] of entries) {
      if (!str(k) || !(v === "pc" || int(v, -(2 ** 31), 2 ** 32 - 1))) return null;
      fixed[k] = v as FixedValue;
    }
    ops.push({ name: o.name, operands: o.operands as string[], fixed, ...(str(o.note, 120) ? { note: o.note } : {}) });
  }
  const base = PRESET_IDS.includes(raw.base as PresetId) ? (raw.base as PresetId) : undefined;
  return {
    v: 1,
    name: raw.name,
    width: raw.width as IsaWidth,
    fields,
    registers: raw.registers as string[],
    ops,
    ...(raw.byteAddressed === true ? { byteAddressed: true } : {}),
    ...(base ? { base } : {}),
  };
}

/** Text for the operands box: "rd, rs1, rs2" plus any non-opcode fixed fields as "rb=3". */
export function operandText(s: IsaSpec, o: IsaOp): string {
  const extra = Object.entries(o.fixed)
    .filter(([n]) => fieldByName(s, n)?.kind !== "opcode")
    .map(([n, v]) => `${n}=${v === "pc" ? "." : v}`);
  return [...o.operands, ...extra].join(", ");
}

/** Read the operands box back: names become operands, `name=value` fixes a field. */
export function parseOperandText(s: IsaSpec, o: IsaOp, text: string): IsaOp {
  const operands: string[] = [];
  const fixed: Record<string, FixedValue> = {};
  for (const [n, v] of Object.entries(o.fixed)) if (fieldByName(s, n)?.kind === "opcode") fixed[n] = v;
  for (const raw of text.split(/[,\s]+/)) {
    const t = raw.trim();
    if (!t) continue;
    const m = t.match(/^([A-Za-z_]\w*)\s*=\s*(.+)$/);
    if (m) {
      const v = m[2]!.trim();
      const reg = s.registers.findIndex((r) => r.toLowerCase() === v.toLowerCase());
      const n = v === "." ? "pc" : reg >= 0 ? reg : parseNumber(v);
      if (n !== null) fixed[m[1]!] = n;
    } else operands.push(t);
  }
  return { ...o, operands, fixed };
}

/** 12, -3, 0x1f, 0b101, #7, 'A'. Null when it isn't a number. */
export function parseNumber(t: string): number | null {
  const s = t.trim().replace(/^#/, "");
  if (/^'.'$/.test(s)) return s.charCodeAt(1);
  const neg = s.startsWith("-");
  const body = neg ? s.slice(1) : s;
  let n: number;
  if (/^0x[0-9a-f]+$/i.test(body)) n = parseInt(body.slice(2), 16);
  else if (/^0b[01]+$/i.test(body)) n = parseInt(body.slice(2), 2);
  else if (/^\d+$/.test(body)) n = Number(body);
  else return null;
  return neg ? -n : n;
}
