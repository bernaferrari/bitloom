import { describe, expect, it } from "vitest";
import { assemble } from "./asm";
import { Beta } from "./sim";
import { disassemble } from "./isa";

const run = (src: string, setup?: (b: Beta) => void) => {
  const p = assemble(src);
  expect(p.errors).toEqual([]);
  const b = new Beta();
  b.load(p);
  setup?.(b);
  b.run();
  expect(b.error).toBeNull();
  return { b, p };
};

describe("Beta assembler", () => {
  it("encodes like the 6.004 reference", () => {
    const p = assemble("ADDC(R31, 5, R1)\nADD(R1, R2, R3)\nST(R1, 8, R2)\nHALT()");
    expect(p.words.get(0)).toBe(0xc03f0005);
    expect(p.words.get(4)).toBe(0x80611000);
    expect(p.words.get(8)).toBe(0x64220008);
    expect(p.words.get(12)).toBe(0);
    expect(disassemble(0xc03f0005)).toBe("CMOVE(5, R1)");
  });
  it("reports helpful errors with line numbers", () => {
    const p = assemble("ADDC(R1, 99999, R2)\nFOO(R1)\nBR(nowhere)");
    expect(p.errors.map((e) => e.line)).toEqual([1, 2, 3]);
  });
  it("supports symbols, '.', LONG and STORAGE", () => {
    const p = assemble("N = 3\nLD(R31, data, R1)\nHALT()\n. = 0x100\ndata: LONG(N*2, 7)\nbuf: STORAGE(4)\nafter: LONG(1)");
    expect(p.errors).toEqual([]);
    expect(p.symbols.get("data")).toBe(0x100);
    expect(p.symbols.get("after")).toBe(0x100 + 8 + 16);
    expect(p.words.get(0x104)).toBe(7);
  });
});

describe("Beta simulator", () => {
  it("sums 1..10 with a loop", () => {
    const { b } = run(`
      CMOVE(10, R1)
      CMOVE(0, R0)
    loop:
      ADD(R0, R1, R0)
      SUBC(R1, 1, R1)
      BNE(R1, loop)
      HALT()`);
    expect(b.regs[0]).toBe(55);
  });

  it("runs recursive factorial with the 6.004 calling convention", () => {
    const { b } = run(`
      CMOVE(stack, SP)
      CMOVE(6, R1)
      PUSH(R1)
      CALL(fact)
      DEALLOCATE(1)
      HALT()
    fact:
      PUSH(LP)
      PUSH(BP)
      MOVE(SP, BP)
      PUSH(R1)
      LD(BP, -12, R1)     | n
      CMPLEC(R1, 1, R0)
      BT(R0, base)
      SUBC(R1, 1, R1)
      PUSH(R1)
      CALL(fact)
      DEALLOCATE(1)
      LD(BP, -12, R1)
      MUL(R1, R0, R0)
      BR(done)
    base:
      CMOVE(1, R0)
    done:
      POP(R1)
      MOVE(BP, SP)
      POP(BP)
      POP(LP)
      RTN()
    stack: STORAGE(64)`);
    expect(b.regs[0]).toBe(720);
  });

  it("traps errors instead of crashing", () => {
    const p = assemble("CMOVE(0, R1)\nDIV(R1, R1, R2)\nHALT()");
    const b = new Beta();
    b.load(p);
    b.run();
    expect(b.error).toMatch(/Division by zero/);
  });

  it("records memory traffic for the cache simulator", () => {
    const { b } = run("LD(R31, 0x100, R1)\nST(R1, 0x104, R31)\nHALT()");
    expect(b.trace.map((t) => t.kind)).toEqual(["fetch", "read", "fetch", "write", "fetch"]);
  });
});

import { compile } from "./compiler";

describe("mini C compiler", () => {
  const prog = "s = 0; i = 10;\nwhile (i > 0) { s = s + i * i; i = i - 1; }\nif (s == 385) { ok = 1; } else { ok = 0; }\nm = 17 % 5; n = -3 + 70000;";
  for (const mode of ["naive", "registers"] as const) {
    it(`compiles and runs correctly (${mode})`, () => {
      const c = compile(prog, mode);
      expect(c.error).toBeUndefined();
      const p = assemble(c.asm);
      expect(p.errors).toEqual([]);
      const b = new Beta();
      b.load(p);
      b.run();
      expect(b.error).toBeNull();
      const val = (v: string) => (c.home[v]!.reg !== undefined ? b.regs[c.home[v]!.reg!] : b.read(p.symbols.get(c.home[v]!.label!)!));
      expect(val("s")).toBe(385);
      expect(val("ok")).toBe(1);
      expect(val("m")).toBe(2);
      expect(val("n")).toBe(69997);
    });
  }
  it("register allocation makes the program faster", () => {
    const cycles = (mode: "naive" | "registers") => {
      const b = new Beta();
      b.load(assemble(compile(prog, mode).asm));
      b.run();
      return b.cycles;
    };
    expect(cycles("registers")).toBeLessThan(cycles("naive"));
  });
  it("reports syntax errors with line numbers", () => {
    expect(compile("x = 1;\nwhile (x { }").error?.line).toBe(2);
  });
});
