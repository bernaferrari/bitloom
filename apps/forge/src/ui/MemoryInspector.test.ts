import { describe, expect, it } from "vitest";
import { parseHexWords } from "./MemoryInspector";
import { Engine } from "../sim/engine";
import type { Circuit, Project } from "../model/types";

const ram: Circuit = { id: "mem", name: "Memory", isChip: true, wires: [], notes: [], parts: [
  { id: "address", kind: "const", x: 0, y: 0, rot: 0, props: { bits: 2, value: 0 } },
  { id: "ram", kind: "ram", x: 4, y: 0, rot: 0, props: { bits: 8, addr: 2 } },
] };
ram.wires.push({ id: "a", from: { part: "address", pin: "o" }, to: { part: "ram", pin: "a" } });
const project: Project = { id: "p", name: "P", updatedAt: 0, main: "main", circuits: { mem: ram, main: { id: "main", name: "Main", wires: [], notes: [], parts: [
  { id: "left", kind: "chip", x: 0, y: 0, rot: 0, props: { circuit: "mem" } },
  { id: "right", kind: "chip", x: 8, y: 0, rot: 0, props: { circuit: "mem" } },
] } } };

describe("memory hex editing", () => {
  it("validates every pasted word without truncation or ignored garbage", () => {
    expect(parseHexWords("0xA5, ff\n00", 8)).toEqual([165, 255, 0]);
    expect(parseHexWords("ffffffff", 32)).toEqual([4294967295]);
    for (const invalid of ["", "-1", "100", "fg", "0x", "1.2", "00 nope"]) expect(parseHexWords(invalid, 8)).toBeNull();
  });
  it("pokes only the named RAM occurrence, updates outputs, and rejects invalid writes", () => {
    const engine = new Engine(); engine.compile(project, "main");
    expect(engine.pokeMemory("left/ram", 0, 165)).toBe(true);
    expect(engine.value(engine.nodeByKey.get("left/ram")!.outs[0]!, 8)).toEqual({ v: 165, u: 0 });
    expect(engine.nodeByKey.get("right/ram")!.state.mem![0]).toBe(0);
    for (const [address, value] of [[.5, 1], [-1, 1], [4, 1], [0, 256], [0, NaN], [0, -1]]) expect(engine.pokeMemory("left/ram", address!, value!)).toBe(false);
    engine.reset(); expect(engine.nodeByKey.get("left/ram")!.state.mem![0]).toBe(0);
  });
});
