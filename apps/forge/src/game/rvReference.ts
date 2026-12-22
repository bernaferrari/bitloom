import { rvDecode } from "./rvProgram";

// A sequential oracle with byte-addressed memory. No cache, stage or
// forwarding logic is shared with the circuit under test.
export function referenceRV(rom: number[]) {
  const regs = new Uint32Array(32),
    mem = new DataView(new ArrayBuffer(1024));
  const steps: { pc: number; word: number; left: number; right: number }[] = [];
  const writes: { value: string }[] = [],
    stores: { value: string }[] = [];
  let pc = 0,
    stop = "";
  for (let i = 0; i < 2048; i++) {
    const word = rom[pc >>> 2] ?? 0;
    const op = rvDecode(word);
    if (!op) {
      stop = pc === 1024 ? "End of ROM" : "Illegal instruction";
      break;
    }
    const { rd, rs, rt, imm, mnemonic: m, width } = op;
    const a = regs[rs]!,
      b = regs[rt]!,
      arg = op.op === 19 ? imm >>> 0 : b;
    const addr = (a + imm) >>> 0;
    steps.push({ pc, word, left: a, right: b });
    if (m === "halt" || m === "ecall" || m === "ebreak") {
      stop = m === "halt" ? "halt" : m === "ecall" ? "Environment call" : "Breakpoint";
      break;
    }
    let next = pc + 4,
      value = 0;
    if (width && (addr % width || addr + width > 1024)) {
      stop = "Invalid data address";
      break;
    }
    switch (m) {
      case "add":
      case "addi":
        value = a + arg;
        break;
      case "sub":
        value = a - b;
        break;
      case "sll":
      case "slli":
        value = a << arg;
        break;
      case "srl":
      case "srli":
        value = a >>> arg;
        break;
      case "sra":
      case "srai":
        value = a >> arg;
        break;
      case "slt":
      case "slti":
        value = Number((a | 0) < (arg | 0));
        break;
      case "sltu":
      case "sltiu":
        value = Number(a < arg);
        break;
      case "xor":
      case "xori":
        value = a ^ arg;
        break;
      case "or":
      case "ori":
        value = a | arg;
        break;
      case "and":
      case "andi":
        value = a & arg;
        break;
      case "auipc":
        value = pc + imm;
        break;
      case "lui":
        value = imm;
        break;
      case "jal":
        next = pc + imm;
        value = pc + 4;
        break;
      case "jalr":
        next = addr & ~1;
        value = pc + 4;
        break;
      case "beq":
        if (a === b) next = pc + imm;
        break;
      case "bne":
        if (a !== b) next = pc + imm;
        break;
      case "blt":
        if ((a | 0) < (b | 0)) next = pc + imm;
        break;
      case "bge":
        if ((a | 0) >= (b | 0)) next = pc + imm;
        break;
      case "bltu":
        if (a < b) next = pc + imm;
        break;
      case "bgeu":
        if (a >= b) next = pc + imm;
        break;
      case "lb":
        value = mem.getInt8(addr);
        break;
      case "lbu":
        value = mem.getUint8(addr);
        break;
      case "lh":
        value = mem.getInt16(addr, true);
        break;
      case "lhu":
        value = mem.getUint16(addr, true);
        break;
      case "lw":
        value = mem.getUint32(addr, true);
        break;
      case "sb":
      case "sh":
      case "sw": {
        if (width === 1) mem.setUint8(addr, b);
        else if (width === 2) mem.setUint16(addr, b, true);
        else mem.setUint32(addr, b, true);
        stores.push({
          value: "RAM[" + addr + "] ← " + (width === 1 ? b & 255 : width === 2 ? b & 65535 : b),
        });
        break;
      }
      case "fence.tso":
      case "fence":
        break;
      default:
        throw Error("Missing reference operation " + m);
    }
    if (
      next % 4 ||
      next < 0 ||
      (next >= 1024 && (op.op === 111 || op.op === 103 || next !== pc + 4))
    ) {
      stop = "Invalid jump target";
      break;
    }
    if (rd) {
      regs[rd] = value;
      writes.push({ value: "x" + rd + " ← " + regs[rd] });
    }
    pc = next;
  }
  return { writes, stores, steps, stop, regs, mem };
}
