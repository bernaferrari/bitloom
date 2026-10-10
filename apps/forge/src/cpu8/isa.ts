/**
 * Mini-Beta: an 8-bit CPU small enough to build gate by gate, with the instruction formats,
 * mnemonics and habits of MIT 6.004's Beta, so everything learned here transfers.
 *
 *   word (16 bits):  [15:12] opcode   [11:10] Rc   [9:8] Ra   [7:0] literal  (OP format: Rb in [1:0])
 *
 * Registers R0–R2 are general purpose; R3 always reads 0 (like the Beta's R31) and ignores writes.
 * Memory has 256 bytes. Loading from 0xFE reads the next input; storing to 0xFF writes an output.
 * A branch to itself halts the machine.
 */

export const REGS = 4;
export const ZERO = 3;
export const IN_ADDR = 0xfe;
export const OUT_ADDR = 0xff;

export type Format = "op" | "opc" | "mem" | "br" | "jmp";

export interface OpInfo {
  name: string;
  opcode: number;
  format: Format;
  /** One line of what it does, in plain words. */
  does: string;
}

export const OPS: OpInfo[] = [
  { name: "ADD", opcode: 0x0, format: "op", does: "Rc = Ra + Rb" },
  { name: "SUB", opcode: 0x1, format: "op", does: "Rc = Ra − Rb" },
  { name: "AND", opcode: 0x2, format: "op", does: "Rc = Ra AND Rb (bit by bit)" },
  { name: "OR", opcode: 0x3, format: "op", does: "Rc = Ra OR Rb (bit by bit)" },
  { name: "XOR", opcode: 0x4, format: "op", does: "Rc = Ra XOR Rb (bit by bit)" },
  { name: "CMPEQ", opcode: 0x5, format: "op", does: "Rc = 1 if Ra = Rb, else 0" },
  { name: "CMPLT", opcode: 0x6, format: "op", does: "Rc = 1 if Ra < Rb, else 0" },
  { name: "SHL", opcode: 0x7, format: "op", does: "Rc = Ra shifted left by Rb" },
  { name: "ADDC", opcode: 0x8, format: "opc", does: "Rc = Ra + literal" },
  { name: "ANDC", opcode: 0x9, format: "opc", does: "Rc = Ra AND literal" },
  { name: "LD", opcode: 0xa, format: "mem", does: "Rc = memory[Ra + literal]" },
  { name: "ST", opcode: 0xb, format: "mem", does: "memory[Ra + literal] = Rc" },
  { name: "BEQ", opcode: 0xc, format: "br", does: "Rc = PC + 1; if Ra = 0, jump to literal" },
  { name: "BNE", opcode: 0xd, format: "br", does: "Rc = PC + 1; if Ra ≠ 0, jump to literal" },
  { name: "JMP", opcode: 0xe, format: "jmp", does: "Rc = PC + 1; jump to the address in Ra" },
  { name: "SHR", opcode: 0xf, format: "op", does: "Rc = Ra shifted right by Rb" },
];

export const OP_BY_NAME = new Map(OPS.map((o) => [o.name, o]));
export const OP_BY_CODE = new Map(OPS.map((o) => [o.opcode, o]));

export const encode = (opcode: number, rc: number, ra: number, low8: number) => ((opcode & 15) << 12) | ((rc & 3) << 10) | ((ra & 3) << 8) | (low8 & 255);

export interface Decoded {
  op: OpInfo;
  rc: number;
  ra: number;
  rb: number;
  lit: number;
}

export function decode(word: number): Decoded {
  const op = OP_BY_CODE.get((word >> 12) & 15)!;
  return { op, rc: (word >> 10) & 3, ra: (word >> 8) & 3, rb: word & 3, lit: word & 255 };
}

export const reg = (r: number) => `R${r}`;

export function disassemble(word: number): string {
  const { op, rc, ra, rb, lit } = decode(word);
  switch (op.format) {
    case "op":
      return `${op.name}(${reg(ra)}, ${reg(rb)}, ${reg(rc)})`;
    case "opc":
    case "mem":
      return op.name === "ST" ? `ST(${reg(rc)}, ${lit}, ${reg(ra)})` : `${op.name}(${reg(ra)}, ${lit}, ${reg(rc)})`;
    case "br":
      return `${op.name}(${reg(ra)}, ${lit}, ${reg(rc)})`;
    case "jmp":
      return `JMP(${reg(ra)}, ${reg(rc)})`;
  }
}
