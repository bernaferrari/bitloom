import { timings } from "./rvMemory";
import { it, expect } from "vitest";
import { assembleRV, rvLine, rvDecode, rvSource, rvLessons, programRV } from "./rvProgram";
import { buildRV, configureRV, settings, sizes } from "./rvHardware";
import { rvExperiment } from "./rvExperiment";
import { buildRVGraphics } from "./rvGpu";
import { changeDepth, depths, stageLayout } from "./depth";
import { hardwareTrace } from "./pipelineSignals";
import { Engine } from "../sim/engine";
import { readProject } from "../state/share";
import { partBounds } from "../model/geometry";
import { boxesOverlap } from "../canvas/freeSpot";
import { renderFrame } from "./pixelTrace";
import { exportCirc } from "../interop/logisim/export";
import { runProgram } from "../../../web/src/lib/rv32iMini";

it("matches the LLVM RV32I assembler and rejects unsupported forms", () => {
  const source = `addi x1, x0, -2048
addi x2, x0, 2047
add x3, x1, x2
sub x4, x3, x1
and x5, x4, x2
or x6, x5, x1
xor x7, x3, x4
lw x31, -20(x8)
sw x19, -64(x7)
beq x1, x2, 16
bne x15, x0, -12`;
  const words = [
    0x80000093, 0x7ff00113, 0x002081b3, 0x40118233, 0x002272b3, 0x0012e333, 0x0041c3b3, 0xfec42f83,
    0xfd33a023, 0x00208863, 0xfe079ae3,
  ];
  expect(assembleRV(source)).toEqual(words);
  expect(words.map(rvLine).join("\n")).toBe(source);
  for (const code of [
    "addi x32,x0,4",
    "addi x1,x0,2048",
    "beq x0,x0,3",
    "bne x0,x0,bad",
    "test: halt\ntest: halt",
    "add x2, x1",
    "sw x4, nonsense(x2)",
  ])
    expect(() => assembleRV(code)).toThrow(/Line/);
  expect(rvDecode(0x022081b3)).toBeUndefined();
});
it("runs the actual cache, evicts the expected addresses, and saves source and hardware", () => {
  const p = buildRV(undefined, 4, timings[0]);
  const saved = readProject(JSON.parse(JSON.stringify(p)));
  if (!saved.ok) throw Error(saved.reason);
  expect(rvSource(saved.project)).toBe(rvLessons[0]!.source);
  const { rows, live } = rvExperiment(saved.project);
  expect(rows.map((r) => [r.cycles, r.misses.length, r.dataMisses])).toEqual([
    [68, 32, 8],
    [55, 14, 0],
    [55, 14, 0],
  ]);
  expect(live.transactions[2]).toMatchObject({
    cycle: 14,
    line: 0,
    address: 0,
    resident: 16,
    hit: 0,
    miss: 1,
    value: 7,
  });
  for (const row of rows) {
    expect(row.complete).toBe(true);
    expect(row.error).toBeUndefined();
    expect(row.actual.stores.at(-1)?.value).toBe("RAM[32] ← 40");
    for (const miss of row.misses) {
      if (!row.trace[miss.cycle + 1]) continue;
      expect(row.trace[miss.cycle + 1]!.pc).toBe(miss.address / 4);
      expect(row.trace[miss.cycle]!.words[0]).toBe(0);
    }
  }
  const overlaps = [];
  for (const c of Object.values(p.circuits)) {
    expect(new Set(c.parts.map((q) => q.id)).size).toBe(c.parts.length);
    for (const [i, a] of c.parts.entries())
      for (const b of c.parts.slice(i + 1))
        if (boxesOverlap(partBounds(a, p), partBounds(b, p)))
          overlaps.push(c.id + " " + a.id + " " + b.id);
  }
  expect(overlaps).toEqual([]);
  expect(exportCirc(p).report.errors).toEqual([]);
});
it("isolates a stale operand even when conflict stalls hide the bug", () => {
  const good = buildRV(rvLessons[1]!.source, 16, timings[0]);
  const bad = configureRV(good, { forward: false });
  const { live, rows } = rvExperiment(bad);
  expect(rows[0]?.error).toMatchObject({ cycle: 22, expected: "x3 ← 61", observed: "x3 ← 47" });
  const conflict = rvExperiment(
    configureRV(buildRV(undefined, 16, timings[0]), { forward: false }),
  );
  expect(conflict.rows[0]!.error).toBeUndefined();
  expect(conflict.rows[1]!.diagnosis).toMatchObject({
    cycle: 32,
    needed: 2,
    found: 3,
    producer: "Memory",
  });
  expect(live.error).toMatchObject({ cycle: 19, expected: "x2 ← 33", observed: "x2 ← 19" });
  expect(live.diagnosis).toMatchObject({
    cycle: 17,
    lane: "A",
    pc: 8,
    reg: 1,
    found: 14,
    needed: 28,
    producer: "Memory",
  });
  expect(rvExperiment(configureRV(bad, { forward: true })).live.error).toBeUndefined();
  expect(rvExperiment(good).live.actual.stores.at(-1)?.value).toBe("RAM[0] ← 89");
  expect(rvExperiment(programRV(good, "lw x3, 3(x0)\nhalt")).live.complete).toBe(false);
  expect(rvExperiment(programRV(good, "addi x1, x0, 1")).live.complete).toBe(false);
});
it.each(depths)(
  "matches the independent web interpreter across cache sizes at depth %i",
  (depth) => {
    const cpu = changeDepth(buildRV(), depth);
    for (const lines of sizes) {
      const core = configureRV(cpu, { lines });
      for (const source of [
        ...rvLessons.slice(0, 3).map((t) => t.source),
        `addi x0, x0, 1
addi x1, x0, -123
addi x2, x0, 1020
sw x1, 0(x2)
lw x31, 0(x2)
sub x5, x31, x1
beq x5, x0, skip
sw x2, -8(x2)
skip:
and x3, x1, x2
or x4, x1, x3
xor x5, x4, x2
sw x5, -4(x2)
halt`,
      ]) {
        const p = programRV(core, source);
        const oracle = runProgram(source);
        const sim = new Engine();
        sim.compile(p, p.main);
        const trace = hardwareTrace(p);
        expect(trace.at(-3)?.halt).toBe(true);
        const regs = new Int32Array(32);
        for (const [cycle, f] of trace.entries()) {
          if (f.reg) regs[f.reg] = f.write!;
          if (f.words[0] && f.pc! < assembleRV(source).length)
            expect(f.words[0]).toBe(rvDecode(assembleRV(source)[f.pc!]!)?.word);
          if (cycle < trace.length - 1) {
            sim.tick();
            sim.tick();
          }
        }
        expect([...regs]).toEqual(oracle.regs);
        const ram = sim.nodeByKey.get("memory/mem/ram")!.state.mem!;
        expect(Array.from(ram, (v) => v | 0)).toEqual(oracle.mem);
      }
    }
  },
);
it.each([16, 64, 256] as const)("drives %i GPU lanes with cached RISC-V code", (width) => {
  const p = buildRVGraphics(width);
  const sim = new Engine();
  sim.compile(p, p.main);
  const frame = renderFrame(p, sim);
  expect(frame.fault).toBeUndefined();
  expect(frame.pixels.filter(Boolean)).toHaveLength(256);
  expect(frame.differences).toEqual([]);
  const row = frame.pixels[130]!.row;
  const source = assembleRV(rvSource(p));
  expect(rvLine(source[row.store!.pc / 4]!)).toBe("sw x8, 32(x0)");
  expect(row.store!.value).toBe(0x4182);
});

it("keeps custom stages and cache when copying a CPU to the display bus", () => {
  const cpu = changeDepth(buildRV(undefined, 4), 8);
  cpu.circuits.alu!.name = "Custom execution";
  const before = JSON.stringify(cpu);
  const system = buildRVGraphics(64, cpu);
  expect(system.id).not.toBe(cpu.id);
  expect(system.circuits.alu!.name).toBe("Custom execution");
  expect(stageLayout(system.circuits.main!).ids).toHaveLength(8);
  expect(settings(system).lines).toBe(4);
  expect(JSON.stringify(cpu)).toBe(before);
  const sim = new Engine();
  sim.compile(system, system.main);
  const frame = renderFrame(system, sim);
  expect(frame.fault).toBeUndefined();
  expect(frame.pixels.filter(Boolean)).toHaveLength(256);
  expect(frame.differences).toEqual([]);
  expect(rvLine(assembleRV(rvSource(system))[frame.pixels[130]!.row.store!.pc / 4]!)).toBe(
    "sw x8, 32(x0)",
  );
});
