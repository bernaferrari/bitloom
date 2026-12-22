import { it, expect } from "vitest";
import { assembleRV, rvLine, rvLessons } from "./rvProgram";
import { buildRV, configureRV } from "./rvHardware";
import { timings } from "./rvMemory";
import { rvExperiment } from "./rvExperiment";
import { hardwareTrace } from "./pipelineSignals";
import { instructionPaths } from "./instructionPath";
import { changeDepth } from "./depth";
import { Engine } from "../sim/engine";
import { referenceRV } from "./rvReference";

// llvm-mc -triple=riscv32 -show-encoding, little-endian
it("encodes and disassembles all forty RV32I instructions", () => {
  const words = [
    0x812340b7, 0x7ffff117, 0xfedff1ef, 0xffc28267, 0x00208e63, 0xfe311ce3, 0xfe524ae3, 0x00735c63,
    0x80946063, 0x7eb57fe3, 0x00168603, 0xffe79703, 0x0048a803, 0x0079c903, 0x012ada03, 0xff6b8ea3,
    0x018c9623, 0x01adae23, 0xfffe8e13, 0x800faf13, 0xff913093, 0x7ff24193, 0xfdb36293, 0x00f47393,
    0x01f51493, 0x01165593, 0x41e75693, 0x011807b3, 0x41498933, 0x017b1ab3, 0x01acac33, 0x01de3db3,
    0x001fcf33, 0x0041d133, 0x407352b3, 0x00a4e433, 0x00d675b3, 0x0330000f, 0x00000073, 0x00100073,
  ];
  const source = `lui x1, 0x81234
auipc x2, 0x7ffff
jal x3, -20
jalr x4, -4(x5)
beq x1, x2, 28
bne x2, x3, -8
blt x4, x5, -12
bge x6, x7, 24
bltu x8, x9, -4096
bgeu x10, x11, 4094
lb x12, 1(x13)
lh x14, -2(x15)
lw x16, 4(x17)
lbu x18, 7(x19)
lhu x20, 18(x21)
sb x22, -3(x23)
sh x24, 12(x25)
sw x26, 28(x27)
addi x28, x29, -1
slti x30, x31, -2048
sltiu x1, x2, -7
xori x3, x4, 2047
ori x5, x6, -37
andi x7, x8, 15
slli x9, x10, 31
srli x11, x12, 17
srai x13, x14, 30
add x15, x16, x17
sub x18, x19, x20
sll x21, x22, x23
slt x24, x25, x26
sltu x27, x28, x29
xor x30, x31, x1
srl x2, x3, x4
sra x5, x6, x7
or x8, x9, x10
and x11, x12, x13
fence rw, rw
ecall
ebreak`;
  expect(assembleRV(source)).toEqual(words);
  expect(assembleRV(words.map(rvLine).join("\n"))).toEqual(words);
  for (const bad of [
    "srai x1,x0,32",
    "fence r,wrong",
    "jal x1,1048576",
    "lui x1,0x100000",
    "slli x1,x2,-1",
    "ebreak 3",
    "lh x1,2048(x3)",
  ])
    expect(() => assembleRV(bad)).toThrow(/Line/);
});

const program = `addi x2,x0,-123
addi x3,x0,35
add x4,x2,x3
sub x5,x4,x3
xor x6,x2,x3
or x7,x3,x2
and x8,x2,x3
sll x9,x2,x3
srl x10,x2,x3
sra x11,x2,x3
slt x12,x2,x3
sltu x13,x2,x3
slti x14,x2,-100
sltiu x15,x3,-1
xori x16,x2,-1
ori x17,x3,-32
andi x18,x2,63
slli x19,x3,31
srli x20,x19,31
srai x21,x19,31
lui x22,0x8f95a
auipc x23,0xfffff
sw x22,1020(x0)
sb x2,1021(x0)
sh x2,1022(x0)
fence rw,rw
lw x24,1020(x0)
lh x25,1022(x0)
lhu x26,1022(x0)
lb x27,1021(x0)
lbu x28,1021(x0)
jal x1,fn
j done
fn:
addi x29,x1,1
jalr x30,0(x29)
done:
addi x31,x0,50
ebreak
sw x3,0(x0)`;
it.each(timings)(
  "runs ALU, subwords, calls and returns on an eight-stage CPU with $name",
  (timing) => {
    const p = changeDepth(buildRV(program, 16, timing), 8);
    const { live } = rvExperiment(p);
    expect(live.error).toBeUndefined();
    expect(live.trap).toBe("Breakpoint");
    expect(live.actual.stores.map((s) => s.value)).toEqual([
      "RAM[1020] ← 2408947712",
      "RAM[1021] ← 133",
      "RAM[1022] ← 65413",
    ]);
    const oracle = referenceRV(assembleRV(program));
    const regs = new Uint32Array(32);
    const sim = new Engine();
    sim.compile(p, p.main);
    for (const f of live.trace) {
      if (f.reg) regs[f.reg] = f.write!;
      sim.tick();
      sim.tick();
    }
    expect([...regs]).toEqual([...oracle.regs]);
    expect(Array.from(regs.subarray(9, 16))).toEqual([
      4294966312, 536870896, 4294967280, 1, 0, 1, 1,
    ]);
    expect(Array.from(regs.subarray(24, 29))).toEqual([
      0xff858500, 0xffffff85, 65413, 0xffffff85, 133,
    ]);
    const ram = sim.nodeByKey.get("memory/mem/ram")!.state.mem!;
    expect(ram[255]).toBe(0xff858500);
    expect(ram[0]).toBe(0);
  },
);

it("takes all signed and unsigned branch forms and ignores misaligned untaken targets", () => {
  const tests = ["beq x1,x1", "bne x1,x2", "blt x1,x2", "bge x2,x1", "bltu x2,x1", "bgeu x1,x2"];
  const source = [
    "addi x1,x0,-1",
    "addi x2,x0,2",
    "beq x1,x2,2",
    ...tests.flatMap((op) => [op + ",8", "sw x2,0(x0)"]),
    "ecall",
    "sw x1,4(x0)",
  ].join("\n");
  const { live } = rvExperiment(changeDepth(buildRV(source), 8));
  expect(live.trap).toBe("Environment call");
  expect(live.error).toBeUndefined();
  expect(live.actual.stores).toEqual([]);
  expect(live.trace.filter((f) => f.take && !f.trap)).toHaveLength(6);
});

it.each([
  "lw zero,1(zero)",
  "lh a0,3(zero)",
  "sh x1,1(x0)",
  "lb x1,-1(x0)",
  "sw x1,1024(x0)",
  "jal x1,2",
  "jalr x1,2(x0)",
  "beq x1,x1,2",
])("traps before side effects for %s", (code) => {
  const { live } = rvExperiment(buildRV("addi x1,x0,1\n" + code + "\nsw x1,4(x0)\nhalt"));
  expect(live.trap).toMatch(/^Invalid/);
  expect(live.error).toBeUndefined();
  expect(live.actual.writes.map((x) => x.value)).toEqual(["x1 ← 1"]);
  expect(live.actual.stores).toEqual([]);
});
it("holds each instruction through an outstanding miss and commits exactly once", () => {
  const p = buildRV(undefined, 4);
  const { live, rows } = rvExperiment(p);
  expect(rows.map((r) => [r.cycles, r.dataMisses, r.waitCycles])).toEqual([
    [181, 8, 54],
    [95, 0, 6],
    [95, 0, 6],
  ]);
  const { cycles } = instructionPaths(live.trace);
  for (const [t, f] of live.trace.entries()) {
    if (!f.blocked) continue;
    expect(f.reg || f.store || f.take).toBeFalsy();
    const next = live.trace[t + 1]!;
    expect(next.pc).toBe(f.pc);
    expect(next.words.slice(1)).toEqual(f.words.slice(1));
    for (let i = 1; i < f.words.length; i++) expect(cycles[t + 1]![i]).toBe(cycles[t]![i]);
  }
  expect(live.transactions.filter((t) => t.store)).toHaveLength(3);
  expect(live.misses.length).toBe(30);
  expect(live.actual.stores.at(-1)?.value).toBe("RAM[32] ← 40");
  const slow = configureRV(p, { timing: timings[2]! });
  expect(hardwareTrace(slow)).toHaveLength(342);
});
it("keeps warm-loop dependencies, signed byte interpretation and fence ordering", () => {
  const src = rvLessons[3]!.source;
  for (const source of [src, src.replace("lbu", "lb")]) {
    const rows = rvExperiment(changeDepth(buildRV(source, 4, timings[2]), 8)).rows;
    for (const row of rows) {
      expect(row.error).toBeUndefined();
      expect(row.actual.writes.at(-1)?.value).toBe("x12 ← " + (source === src ? 386 : 65410));
    }
  }
});

it("pairs recursive calls with their own return as the same PC repeats at depth eight", () => {
  const p = changeDepth(buildRV(rvLessons[5]!.source), 8);
  const { live, rows } = rvExperiment(p);
  expect(live.calls.map((c) => c.sp)).toEqual([1024, 1008, 992, 992, 1008, 992, 992]);
  expect(live.calls.map((c) => c.to)).toEqual([28, 80, 80, 96, 96, 80, 96]);
  for (const timing of timings) {
    for (const row of timing === timings[1]
      ? rows
      : rvExperiment(configureRV(p, { timing })).rows) {
      expect(row.error).toBeUndefined();
      expect(row.complete).toBe(true);
      expect(row.calls.every((c) => c.to === c.pc + 4)).toBe(true);
      expect(row.actual.stores.at(-1)?.value).toBe("RAM[32] ← 11");
    }
  }
});

it("drains older writes and keeps the CPU stopped after the ROM ends", () => {
  const code = ["addi x1,x1,1", "j 1016", ...Array<string>(253).fill("nop"), "sw x1,0(x0)"].join(
    "\n",
  );
  const p = buildRV(code);
  const { live } = rvExperiment(p);
  expect(live.trap).toBe("End of ROM");
  expect(live.actual.stores.map((x) => x.value)).toEqual(["RAM[0] ← 1"]);
  const engine = new Engine();
  engine.compile(p, p.main);
  for (let i = 0; i < 300; i++) engine.tick();
  expect(engine.nodeByKey.get("memory/mem/ram")!.state.mem![0]).toBe(1);
  expect(assembleRV("fence.tso")).toEqual([0x8330000f]);
});
