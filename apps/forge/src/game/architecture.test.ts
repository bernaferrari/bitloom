import { expect, it } from "vitest";
import { readProject } from "../state/share";
import { partBounds } from "../model/geometry";
import { boxesOverlap } from "../canvas/freeSpot";
import { buildPipelineCpu, prefixProgram } from "./pipelineCpu";
import { changeDepth, setFlush, stageLayout, depths } from "./depth";
import { measurePipeline, wrongPath } from "./architecture";
import {
  assemblePipeline,
  listing,
  mixedLoop,
  pipelineWords,
  programPipeline,
  programSource,
  translateWord,
} from "./isaBridge";
import { hardwareTrace } from "./pipelineSignals";
import { instructionPaths } from "./instructionPath";

it.each(depths)("preserves load stalls and store order at depth %i", (size) => {
  const p = changeDepth(buildPipelineCpu(), size);
  const trace = hardwareTrace(p);
  const { actual, complete, error } = measurePipeline(p);
  expect(complete).toBe(true);
  expect(error).toBeUndefined();
  expect(actual.cycles).toBe(116 + (size - 5) * 15);
  expect(actual.stores.at(-1)?.text).toBe("RAM[28] ← 36");
  expect(actual.writes).toHaveLength(44);
  expect(trace.filter((f) => f.hold)).toHaveLength(8);
  const paths = instructionPaths(trace);
  for (const [cycle, f] of trace.entries())
    for (const [stage, word] of f.words.entries()) {
      if (word)
        expect(
          paths.cycles[cycle]?.[stage]?.some((v) => v.cycle === cycle && v.word === word),
        ).toBe(true);
    }
});
it("locates the speculative store and restores the circuit", () => {
  const p = programPipeline(changeDepth(buildPipelineCpu(), 6), wrongPath);
  const broken = setFlush(p, false);
  expect(measurePipeline(broken).error).toMatchObject({
    cycle: 8,
    actual: "RAM[12] ← 7",
    expected: "RAM[0] ← 7",
  });
  expect(measurePipeline(broken).escaped).toEqual({ pc: 16, stage: 0, cycle: 4 });
  expect(measurePipeline(setFlush(broken, true))).toEqual(measurePipeline(p));
  expect(measurePipeline(p).actual.stores).toHaveLength(1);
});
it("keeps edited definitions and refuses to delete extra taps", () => {
  const p = setFlush(changeDepth(buildPipelineCpu(), 8), false);
  const q = changeDepth(changeDepth(p, 5), 7);
  expect(hardwareTrace(q)[0]!.clearBuffers).toBe(false);
  const c = q.circuits[q.main]!;
  expect(stageLayout(c).ids).toEqual(c.parts.map((part) => part.id));
  c.wires.push({
    id: "userTap",
    from: { part: "fetchBuffer2", pin: "IR" },
    to: { part: "monitor", pin: "i" },
  });
  expect(() => changeDepth(q, 5)).toThrow(/extra wire/);
});
it("decodes A32 register words and keeps register mapping across a save", () => {
  const src = `addiu $1, $0, 2
addiu $2, $0, 5
arm.add r3, r1, r2
arm.sub r4, r3, r1
arm.eor r5, r4, r1
arm.and r6, r2, r3
arm.orr r7, r3, r2
sw $7, 0($0)
beq $0, $0, -1`;
  const words = assemblePipeline(src);
  expect(words.slice(2, 7)).toEqual([0xe0813002, 0xe0434001, 0xe0245001, 0xe0026003, 0xe1837002]);
  expect(assemblePipeline(listing(words))).toEqual(words);
  expect(assemblePipeline(listing(prefixProgram))).toEqual(prefixProgram);
  for (const word of [0xe0813000, 0xe08130d2, 0xe0913002, 0xe081300d, 0x10813002])
    expect(translateWord(word)).toBeUndefined();
  expect(() => assemblePipeline("arm.add r13,r1,r2")).toThrow(/Line 1/);
  const cpu = changeDepth(buildPipelineCpu(), 8);
  const annotated = "; test the adapter\n" + src;
  const p = programPipeline(cpu, annotated);
  expect(pipelineWords(cpu)).toEqual(prefixProgram);
  const saved = readProject(JSON.parse(JSON.stringify(p)));
  if (!saved.ok) throw Error(saved.reason);
  expect(programSource(saved.project, words)).toBe(annotated);
  expect(programSource(saved.project, prefixProgram)).toBe(listing(prefixProgram));
  const report = measurePipeline(saved.project);
  expect(report.complete).toBe(true);
  expect(report.error).toBeUndefined();
  expect(report.actual.writes.map((w) => w.text)).toEqual([
    "$1 ← 2",
    "$2 ← 5",
    "$3 ← 7",
    "$4 ← 5",
    "$5 ← 7",
    "$6 ← 5",
    "$7 ← 7",
  ]);
  const loop = programPipeline(saved.project, mixedLoop);
  expect(measurePipeline(loop).actual.stores[0]?.text).toBe("RAM[0] ← 15");
  expect(measurePipeline(programPipeline(loop, listing(prefixProgram))).error).toBeUndefined();
  const overlaps = [];
  for (const c of Object.values(loop.circuits))
    for (const [i, a] of c.parts.entries())
      for (const b of c.parts.slice(i + 1))
        if (boxesOverlap(partBounds(a, loop), partBounds(b, loop)))
          overlaps.push(c.id + " " + a.id + " " + b.id);
  expect(overlaps).toEqual([]);
});

// Compute expected values from the source operands, without the bridge decoder,
// reference pipeline or disassembler. Exercise RAW, WAW and load interlocks.
it.each(depths)(
  "checks 16 generated mixed programs against integer arithmetic at depth %i",
  (size) => {
    const cpu = changeDepth(buildPipelineCpu(), size);
    const operations = [
      ["arm.add", (a: number, b: number) => a + b],
      ["arm.sub", (a: number, b: number) => a - b],
      ["arm.orr", (a: number, b: number) => a | b],
      ["arm.and", (a: number, b: number) => a & b],
      ["arm.eor", (a: number, b: number) => a ^ b],
    ] as const;
    for (let seed = 1; seed <= 16; seed++) {
      let state = seed;
      function draw(n: number) {
        state = (Math.imul(1664525, state) + 1013904223) >>> 0;
        return (state >>> 8) % n;
      }
      const registers = new Uint32Array(13);
      const lines: string[] = [];
      const expected: number[] = [];
      for (let r = 1; r <= 12; r++) {
        const value = draw(65536) - 32768;
        lines.push("addiu $" + r + ", $0, " + value);
        registers[r] = value;
      }
      let last = 12;
      for (let i = 0; i < 32; i++) {
        const d = 1 + draw(12),
          a = i % 3 === 0 ? 1 + draw(12) : last,
          b = 1 + draw(12);
        const [name, apply] = operations[draw(5)]!;
        lines.push(name + " r" + d + ", r" + a + ", r" + b);
        registers[d] = apply(registers[a]!, registers[b]!);
        last = d;
        if (i % 4 === 3) {
          const offset = expected.length * 4;
          lines.push("sw $" + d + ", " + offset + "($0)");
          expected.push(registers[d]!);
          last = 1 + draw(12);
          lines.push("lw $" + last + ", " + offset + "($0)");
          registers[last] = registers[d]!;
        }
        if (i === 14) lines.push("beq $1, $1, 2", "sw $1, 48($0)", "addiu $1, $1, 99");
      }
      lines.push("beq $0, $0, -1");
      const trace = hardwareTrace(programPipeline(cpu, lines.join("\n")));
      expect(trace.at(-3)?.halt).toBe(true);
      expect(
        trace.filter((f) => f.store).map((f) => [f.address, f.value]),
        "seed " + seed,
      ).toEqual(expected.map((v, i) => [4 * i, v]));
    }
  },
);
