import { describe, expect, it } from "vitest";
import type { Circuit, Project } from "../model/types";
import { circuitGates, partDelay, settleSteps, timingColor } from "./partDelay";
import { costText } from "./boardCopy";

const inner: Circuit = { id: "half", name: "Half adder", notes: [], parts: [
  { id: "a", kind: "switch", x: 0, y: 0, rot: 0, props: {} },
  { id: "b", kind: "switch", x: 0, y: 6, rot: 0, props: {} },
  { id: "x", kind: "xor", x: 10, y: 0, rot: 0, props: {} },
  { id: "n", kind: "and", x: 10, y: 6, rot: 0, props: {} },
  { id: "inv", kind: "not", x: 20, y: 6, rot: 0, props: {} },
  { id: "s", kind: "led", x: 30, y: 0, rot: 0, props: {} },
], wires: [
  { id: "1", from: { part: "a", pin: "o" }, to: { part: "x", pin: "i0" } },
  { id: "2", from: { part: "b", pin: "o" }, to: { part: "x", pin: "i1" } },
  { id: "3", from: { part: "a", pin: "o" }, to: { part: "n", pin: "i0" } },
  { id: "4", from: { part: "n", pin: "o" }, to: { part: "inv", pin: "i0" } },
  { id: "5", from: { part: "x", pin: "o" }, to: { part: "s", pin: "i" } },
] };
const project: Project = { id: "p", name: "p", main: "main", updatedAt: 0, circuits: { half: inner, main: { id: "main", name: "Main", notes: [], wires: [], parts: [
  { id: "chip", kind: "chip", x: 0, y: 0, rot: 0, props: { circuit: "half" } },
] } } };

describe("time cost of parts", () => {
  it("counts one step per gate, two per block, none for wiring, and a tick for memory", () => {
    const part = (kind: string) => ({ id: kind, kind, x: 0, y: 0, rot: 0 as const, props: {} });
    expect(partDelay(part("and"), project)).toBe(1);
    expect(partDelay(part("add"), project)).toBe(2);
    expect(partDelay(part("split"), project)).toBe(0);
    expect(partDelay(part("reg"), project)).toBeNull();
  });

  it("costs a chip its longest inner path and its gate count", () => {
    const chip = project.circuits.main!.parts[0]!;
    expect(partDelay(chip, project)).toBe(2);
    expect(circuitGates(inner, project)).toBe(3);
    expect(costText("en", 3, 2)).toBe("3 gates · 2 steps");
    expect(costText("en", 1, 1)).toBe("1 gate · 1 step");
  });

  it("orders parts by the step at which they settle, for the Timing view", () => {
    const { steps, max } = settleSteps(inner, project);
    expect(steps.get("a")).toBe(0);
    expect(steps.get("x")).toBe(1);
    expect(steps.get("inv")).toBe(2);
    expect(max).toBe(2);
    expect(timingColor(0)).not.toBe(timingColor(1));
  });
});
