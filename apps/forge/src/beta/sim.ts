import { decode, sext16 } from "./isa";
import type { Program } from "./asm";

export interface MemAccess {
  kind: "fetch" | "read" | "write";
  addr: number;
}

export interface StepInfo {
  pc: number;
  word: number;
  wroteReg?: number;
  wroteMem?: number;
  readMem?: number;
  branched?: boolean;
}

/** A cycle-by-cycle simulator of the 6.004 Beta (unpipelined). */
export class Beta {
  mem: Uint32Array;
  regs = new Int32Array(32);
  pc = 0;
  halted = false;
  error: string | null = null;
  cycles = 0;
  last: StepInfo | null = null;
  trace: MemAccess[] = [];
  traceLimit = 20000;

  constructor(public memBytes = 1 << 16) {
    this.mem = new Uint32Array(memBytes >> 2);
  }

  load(p: Program) {
    this.mem.fill(0);
    for (const [addr, w] of p.words) if (addr >= 0 && addr < this.memBytes) this.mem[addr >> 2] = w;
    this.reset();
  }

  reset() {
    this.regs.fill(0);
    this.pc = 0;
    this.halted = false;
    this.error = null;
    this.cycles = 0;
    this.last = null;
    this.trace = [];
    // Stack starts after the program by convention; tests may override SP.
  }

  private check(addr: number, what: string) {
    if (addr & 3) throw new Error(`Unaligned ${what} at 0x${(addr >>> 0).toString(16)}`);
    if (addr < 0 || addr >= this.memBytes) throw new Error(`${what} outside memory at 0x${(addr >>> 0).toString(16)}`);
  }

  private note(a: MemAccess) {
    if (this.trace.length < this.traceLimit) this.trace.push(a);
  }

  read(addr: number) {
    this.check(addr, "read");
    return this.mem[addr >> 2]! | 0;
  }

  write(addr: number, v: number) {
    this.check(addr, "write");
    this.mem[addr >> 2] = v >>> 0;
  }

  step(): boolean {
    if (this.halted) return false;
    try {
      const pc = this.pc;
      this.check(pc, "instruction fetch");
      const word = this.mem[pc >> 2]!;
      this.note({ kind: "fetch", addr: pc });
      const info: StepInfo = { pc, word };
      this.cycles++;
      if (word === 0) {
        this.halted = true;
        this.last = info;
        return false;
      }
      const d = decode(word);
      const o = d.op;
      if (!o) throw new Error(`Illegal instruction 0x${word.toString(16)} at 0x${pc.toString(16)}`);
      const R = this.regs;
      const ra = R[d.ra]!;
      const rb = o.format === "op" ? R[d.rb]! : d.lit;
      let next = pc + 4;
      let result: number | undefined;
      const name = o.format === "op" || o.format === "opc" ? o.name.replace(/C$/, "") : o.name;
      switch (o.format) {
        case "op":
        case "opc":
          switch (name) {
            case "ADD":
              result = (ra + rb) | 0;
              break;
            case "SUB":
              result = (ra - rb) | 0;
              break;
            case "MUL":
              result = Math.imul(ra, rb);
              break;
            case "DIV":
              if (rb === 0) throw new Error(`Division by zero at 0x${pc.toString(16)}`);
              result = (ra / rb) | 0;
              break;
            case "CMPEQ":
              result = ra === rb ? 1 : 0;
              break;
            case "CMPLT":
              result = ra < rb ? 1 : 0;
              break;
            case "CMPLE":
              result = ra <= rb ? 1 : 0;
              break;
            case "AND":
              result = ra & rb;
              break;
            case "OR":
              result = ra | rb;
              break;
            case "XOR":
              result = ra ^ rb;
              break;
            case "XNOR":
              result = ~(ra ^ rb);
              break;
            case "SHL":
              result = ra << (rb & 31);
              break;
            case "SHR":
              result = (ra >>> (rb & 31)) | 0;
              break;
            case "SRA":
              result = ra >> (rb & 31);
              break;
          }
          break;
        case "ld": {
          const addr = (ra + d.lit) | 0;
          this.note({ kind: "read", addr });
          result = this.read(addr);
          info.readMem = addr;
          break;
        }
        case "st": {
          const addr = (ra + d.lit) | 0;
          this.note({ kind: "write", addr });
          this.write(addr, R[d.rc]!);
          info.wroteMem = addr;
          break;
        }
        case "jmp":
          result = pc + 4;
          next = ra & ~3;
          info.branched = true;
          break;
        case "br": {
          result = pc + 4;
          const taken = o.name === "BEQ" ? ra === 0 : ra !== 0;
          if (taken) {
            next = (pc + 4 + 4 * sext16(d.lit)) | 0;
            info.branched = true;
          }
          break;
        }
        case "ldr": {
          const addr = (pc + 4 + 4 * d.lit) | 0;
          this.note({ kind: "read", addr });
          result = this.read(addr);
          info.readMem = addr;
          break;
        }
      }
      if (result !== undefined && d.rc !== 31) {
        R[d.rc] = result;
        info.wroteReg = d.rc;
      }
      R[31] = 0;
      this.pc = next;
      this.last = info;
      return true;
    } catch (e) {
      this.error = (e as Error).message;
      this.halted = true;
      return false;
    }
  }

  run(maxSteps = 100000) {
    let n = 0;
    while (!this.halted && n < maxSteps) {
      this.step();
      n++;
    }
    if (!this.halted) this.error = `Still running after ${maxSteps} steps — infinite loop?`;
    return n;
  }
}
