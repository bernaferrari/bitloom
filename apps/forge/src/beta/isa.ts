/**
 * The Beta: the 32-bit RISC processor used throughout MIT 6.004.
 * 32 registers (R31 always reads 0), word-addressed memory accessed by byte address,
 * three instruction formats:  OP  [opcode:6 | rc:5 | ra:5 | rb:5 | unused:11]
 *                             OPC [opcode:6 | rc:5 | ra:5 | literal:16 (signed)]
 */

export type Format = "op" | "opc" | "ld" | "st" | "jmp" | "br" | "ldr";

export interface OpInfo {
  name: string;
  opcode: number;
  format: Format;
  /** What it does, in words (for tooltips and the datapath game). */
  desc: string;
}

const alu: [string, number, string][] = [
  ["ADD", 0x20, "Rc ← Ra + Rb"],
  ["SUB", 0x21, "Rc ← Ra − Rb"],
  ["MUL", 0x22, "Rc ← Ra × Rb"],
  ["DIV", 0x23, "Rc ← Ra ÷ Rb"],
  ["CMPEQ", 0x24, "Rc ← (Ra = Rb) ? 1 : 0"],
  ["CMPLT", 0x25, "Rc ← (Ra < Rb) ? 1 : 0"],
  ["CMPLE", 0x26, "Rc ← (Ra ≤ Rb) ? 1 : 0"],
  ["AND", 0x28, "Rc ← Ra & Rb"],
  ["OR", 0x29, "Rc ← Ra | Rb"],
  ["XOR", 0x2a, "Rc ← Ra ^ Rb"],
  ["XNOR", 0x2b, "Rc ← ~(Ra ^ Rb)"],
  ["SHL", 0x2c, "Rc ← Ra << Rb"],
  ["SHR", 0x2d, "Rc ← Ra >>> Rb (logical)"],
  ["SRA", 0x2e, "Rc ← Ra >> Rb (arithmetic)"],
];

export const OPS: OpInfo[] = [
  ...alu.map(([name, opcode, desc]) => ({ name, opcode, format: "op" as const, desc })),
  ...alu.map(([name, opcode, desc]) => ({ name: name + "C", opcode: opcode + 0x10, format: "opc" as const, desc: desc.replace("Rb", "literal") })),
  { name: "LD", opcode: 0x18, format: "ld", desc: "Rc ← Mem[Ra + literal]" },
  { name: "ST", opcode: 0x19, format: "st", desc: "Mem[Ra + literal] ← Rc" },
  { name: "JMP", opcode: 0x1b, format: "jmp", desc: "Rc ← PC+4; PC ← Ra" },
  { name: "BEQ", opcode: 0x1c, format: "br", desc: "Rc ← PC+4; if Ra = 0 then PC ← PC+4+4·literal" },
  { name: "BNE", opcode: 0x1d, format: "br", desc: "Rc ← PC+4; if Ra ≠ 0 then PC ← PC+4+4·literal" },
  { name: "LDR", opcode: 0x1f, format: "ldr", desc: "Rc ← Mem[PC+4+4·literal]" },
];

export const OP_BY_NAME = new Map(OPS.map((o) => [o.name, o]));
export const OP_BY_CODE = new Map(OPS.map((o) => [o.opcode, o]));

export const REG_ALIASES: Record<string, number> = { BP: 27, LP: 28, SP: 29, XP: 30 };
export const regName = (r: number) => (r === 27 ? "BP" : r === 28 ? "LP" : r === 29 ? "SP" : r === 30 ? "XP" : `R${r}`);

export const sext16 = (x: number) => ((x & 0xffff) << 16) >> 16;

export function encodeOp(opcode: number, rc: number, ra: number, rb: number) {
  return ((opcode << 26) | (rc << 21) | (ra << 16) | (rb << 11)) >>> 0;
}
export function encodeOpc(opcode: number, rc: number, ra: number, lit: number) {
  return ((opcode << 26) | (rc << 21) | (ra << 16) | (lit & 0xffff)) >>> 0;
}

export interface Decoded {
  op?: OpInfo;
  opcode: number;
  rc: number;
  ra: number;
  rb: number;
  lit: number;
}

export function decode(word: number): Decoded {
  const opcode = (word >>> 26) & 0x3f;
  return { op: OP_BY_CODE.get(opcode), opcode, rc: (word >>> 21) & 31, ra: (word >>> 16) & 31, rb: (word >>> 11) & 31, lit: sext16(word) };
}

/** Human-readable assembly for a word at address pc. */
export function disassemble(word: number, pc = 0, labels?: Map<number, string>): string {
  if (word === 0) return "HALT()";
  const d = decode(word);
  const o = d.op;
  if (!o) return `LONG(0x${word.toString(16).padStart(8, "0")})`;
  const R = regName;
  switch (o.format) {
    case "op":
      if (o.name === "ADD" && d.rb === 31) return `MOVE(${R(d.ra)}, ${R(d.rc)})`;
      return `${o.name}(${R(d.ra)}, ${R(d.rb)}, ${R(d.rc)})`;
    case "opc":
      if (o.name === "ADDC" && d.ra === 31) return `CMOVE(${d.lit}, ${R(d.rc)})`;
      return `${o.name}(${R(d.ra)}, ${d.lit}, ${R(d.rc)})`;
    case "ld":
      return `LD(${R(d.ra)}, ${d.lit}, ${R(d.rc)})`;
    case "st":
      return `ST(${R(d.rc)}, ${d.lit}, ${R(d.ra)})`;
    case "jmp":
      if (d.ra === 28 && d.rc === 31) return "RTN()";
      return `JMP(${R(d.ra)}, ${R(d.rc)})`;
    case "br": {
      const target = (pc + 4 + 4 * d.lit) >>> 0;
      const tl = labels?.get(target) ?? `0x${target.toString(16)}`;
      if (o.name === "BEQ" && d.ra === 31 && d.rc === 31) return `BR(${tl})`;
      if (o.name === "BEQ" && d.ra === 31 && d.rc === 28) return `CALL(${tl})`;
      return `${o.name}(${R(d.ra)}, ${tl}, ${R(d.rc)})`;
    }
    case "ldr": {
      const target = (pc + 4 + 4 * d.lit) >>> 0;
      return `LDR(${labels?.get(target) ?? `0x${target.toString(16)}`}, ${R(d.rc)})`;
    }
  }
}

/** Bit fields of an instruction, for colourful encoding/decoding games. */
export function fieldsOf(word: number): { name: string; hi: number; lo: number; value: number }[] {
  const d = decode(word);
  const base = [
    { name: "opcode", hi: 31, lo: 26, value: d.opcode },
    { name: "rc", hi: 25, lo: 21, value: d.rc },
    { name: "ra", hi: 20, lo: 16, value: d.ra },
  ];
  if (d.op?.format === "op") return [...base, { name: "rb", hi: 15, lo: 11, value: d.rb }, { name: "unused", hi: 10, lo: 0, value: word & 0x7ff }];
  return [...base, { name: "literal", hi: 15, lo: 0, value: word & 0xffff }];
}
