import { expect, it } from "vitest";
import { instruction, sumProgram } from "./mips";
import { buildMipsDatapath } from "./mipsDatapath";
import {
  compatibleSources,
  connections,
  editWord,
  encodeInstruction,
  operations,
  pinKey,
  replaceInput,
  sumStart,
} from "./mipsWorkbench";
import { checkDatapath } from "./checkDatapath";
import { traceProgram } from "./mipsTrace";
import { datapathPaths } from "./datapathPaths";
import { Engine } from "../sim/engine";

it("round trips every supported operation and bounds the signed field", () => {
  for (const mnemonic of Object.keys(operations)) {
    const word = encodeInstruction({ mnemonic, rs: 17, rt: 31, rd: 6, imm: -32768 })!;
    expect(instruction(word).mnemonic).toBe(mnemonic);
    expect(encodeInstruction(instruction(word))).toBe(word);
  }
  for (const imm of [32768, -32769, 1.5, NaN])
    expect(encodeInstruction({ ...instruction(sumProgram[0]!), imm })).toBeNull();
  for (const word of sumProgram) expect(encodeInstruction(instruction(word))).toBe(word);
});

it("runs an edited program and reveals the actual input of the arithmetic unit", () => {
  const p = buildMipsDatapath();
  const program = [0x24080007, ...sumProgram.slice(1)];
  const c = editWord(p.circuits[p.main]!, 0, program[0]!);
  p.circuits[p.main] = c;
  expect(sumStart(program)).toBe(7);
  const sim = new Engine();
  sim.compile(p, p.main);
  const alu = datapathPaths(c, sim, "alu").paths.find((path) => path.id === "alu")!;
  expect(alu.caption).toContain("0 and 7");
  expect(alu.parts.has("branch")).toBe(false);
  expect(
    c.wires
      .filter((w) => alu.wires.has(w.id))
      .map((w) => pinKey(w.to))
      .sort(),
  ).toEqual(["arithmetic.A", "arithmetic.IMM", "writeback.d0"]);
  expect(traceProgram(p).finished).toBe(true);
  expect(checkDatapath(p)).toEqual({ cycle: 25, error: null });
  const { addresses } = traceProgram(p);
  sim.runEdges((addresses.length - 1) * 2 - 1);
  expect(sim.nodeByKey.get("ram")!.state.mem![0]).toBe(28);
});

it("supports a real disconnect, alternate source and targeted repair with a custom route", () => {
  const p = buildMipsDatapath([0x24080007, ...sumProgram.slice(1)]);
  const board = p.circuits[p.main]!;
  const { expected } = connections(p).find((w) => pinKey(w.expected.to) === "bank.WD")!;
  const prior = board.wires.find((w) => w.id === expected.id)!;
  prior.via = [
    { x: 33, y: 58 },
    { x: 33, y: 29 },
  ];
  const sources = compatibleSources(p, expected.to).map(pinKey);
  expect(sources).toContain("bank.A");
  expect(sources).not.toContain("clock.o");
  expect(replaceInput(p, expected.to, { part: "clock", pin: "o" }, "foo")).toBe(board);
  p.circuits[p.main] = replaceInput(p, expected.to, null, "foo");
  expect(checkDatapath(p)).toEqual({ cycle: 1, error: "$t0 is X, expected 7" });
  const changes = connections(p).filter((item) => item.changed);
  expect(changes).toHaveLength(1);
  expect(changes[0]!.canRestore).toBe(true);
  p.circuits[p.main] = replaceInput(p, expected.to, { part: "bank", pin: "A" }, "foo");
  expect(checkDatapath(p)).toEqual({ cycle: 1, error: "$t0 is 0, expected 7" });
  const fixed = replaceInput(p, expected.to, expected.from, "bar", prior);
  expect(fixed.wires.at(-1)!.via).toEqual(prior.via);
  expect(fixed.wires.slice(0, -1)).toEqual(board.wires.filter((w) => w !== prior));
  p.circuits[p.main] = fixed;
  expect(checkDatapath(p)).toEqual({ cycle: 25, error: null });
});
it("does not mark invalid memory accesses or unsupported instructions as successful", () => {
  expect(checkDatapath(buildMipsDatapath([0x8c080001])).error).toContain("aligned");
  expect(checkDatapath(buildMipsDatapath([0])).error).toContain("Unsupported");
  expect(traceProgram(buildMipsDatapath([0x1000fffe])).finished).toBe(false);
});
