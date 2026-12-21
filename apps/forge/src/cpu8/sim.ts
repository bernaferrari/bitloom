import { IN_ADDR, OUT_ADDR, REGS, ZERO, decode } from "./isa";

/** Reference Mini-Beta: the judge for programming levels and the spec your own CPU must match. */
export interface Step {
  pc: number;
  word: number;
  /** Register written this step (never R3). */
  wrote?: { reg: number; value: number };
  mem?: { addr: number; value: number; kind: "read" | "write" };
  out?: number;
  halted: boolean;
}

export class MiniBeta {
  pc = 0;
  regs = new Uint8Array(REGS);
  mem = new Uint8Array(256);
  rom: number[];
  inputs: number[];
  outputs: number[] = [];
  steps = 0;
  halted = false;
  /** Set when a program reads past the end of its inputs. */
  starved = false;

  constructor(rom: number[], inputs: number[] = []) {
    this.rom = rom;
    this.inputs = [...inputs];
  }

  private r(i: number) {
    return i === ZERO ? 0 : this.regs[i]!;
  }

  private w(i: number, v: number) {
    if (i !== ZERO) this.regs[i] = v & 255;
  }

  step(): Step {
    const pc = this.pc;
    const word = this.rom[pc] ?? 0;
    const info: Step = { pc, word, halted: false };
    if (this.halted) return { ...info, halted: true };
    const { op, rc, ra, rb, lit } = decode(word);
    const a = this.r(ra);
    const b = this.r(rb);
    let next = (pc + 1) & 255;
    const set = (v: number) => {
      this.w(rc, v);
      if (rc !== ZERO) info.wrote = { reg: rc, value: v & 255 };
    };
    switch (op.name) {
      case "ADD":
        set(a + b);
        break;
      case "SUB":
        set(a - b);
        break;
      case "AND":
        set(a & b);
        break;
      case "OR":
        set(a | b);
        break;
      case "XOR":
        set(a ^ b);
        break;
      case "CMPEQ":
        set(a === b ? 1 : 0);
        break;
      case "CMPLT":
        set(a < b ? 1 : 0);
        break;
      case "SHL":
        set(a << (b & 7));
        break;
      case "SHR":
        set(a >> (b & 7));
        break;
      case "ADDC":
        set(a + lit);
        break;
      case "ANDC":
        set(a & lit);
        break;
      case "LD": {
        const addr = (a + lit) & 255;
        let v: number;
        if (addr === IN_ADDR) {
          if (!this.inputs.length) this.starved = true;
          v = this.inputs.shift() ?? 0;
        } else v = this.mem[addr]!;
        info.mem = { addr, value: v, kind: "read" };
        set(v);
        break;
      }
      case "ST": {
        const addr = (a + lit) & 255;
        const v = this.r(rc);
        if (addr === OUT_ADDR) {
          this.outputs.push(v);
          info.out = v;
        } else this.mem[addr] = v;
        info.mem = { addr, value: v, kind: "write" };
        break;
      }
      case "BEQ":
      case "BNE": {
        const take = op.name === "BEQ" ? a === 0 : a !== 0;
        set(pc + 1);
        if (take) next = lit;
        // a branch to itself is how a program says "I'm done"
        if (take && lit === pc) this.halted = true;
        break;
      }
      case "JMP":
        set(pc + 1);
        next = a;
        break;
    }
    this.pc = next;
    this.steps++;
    info.halted = this.halted;
    return info;
  }

  // Reading past the ROM must never execute an invented ADD(R0, R0, R0).
  get finished() {
    return this.halted || this.starved || this.pc >= this.rom.length || this.steps >= 10_000;
  }

  /** Run until halt, the end of the ROM, a step limit or a missing input. */
  run(limit = 10_000) {
    while (!this.halted && this.pc < this.rom.length && this.steps < limit && !this.starved) this.step();
    return this;
  }
}
