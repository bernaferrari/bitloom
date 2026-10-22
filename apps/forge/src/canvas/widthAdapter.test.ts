import { describe, expect, it } from "vitest";
import type { Project } from "../model/types";
import { insertWidthAdapter } from "./widthAdapter";

const project = (): Project => ({ id: "p", name: "p", main: "c", updatedAt: 0, circuits: { c: { id: "c", name: "Main", notes: [], parts: [
  { id: "n", kind: "number", x: 0, y: 0, rot: 0, props: { bits: 8 } },
  { id: "led", kind: "led", x: 30, y: 4, rot: 0, props: {} },
  { id: "sw", kind: "switch", x: 0, y: 10, rot: 0, props: {} },
  { id: "probe", kind: "probe", x: 30, y: 12, rot: 0, props: { bits: 4 } },
], wires: [] } } });

describe("one-click width repair", () => {
  it("inserts a splitter from a cable to a single wire, through bit 0", () => {
    const p = project();
    const plan = insertWidthAdapter(p.circuits.c!, p, { part: "n", pin: "o", dir: "out" }, { part: "led", pin: "i", dir: "in" })!;
    expect(plan.kind).toBe("split");
    const adapter = plan.circuit.parts.find((x) => x.id === plan.part)!;
    expect(adapter).toMatchObject({ kind: "split", props: { bits: 8 } });
    expect(plan.circuit.wires.map((w) => [w.from.part, w.from.pin, w.to.part, w.to.pin])).toEqual([
      ["n", "o", plan.part, "i"],
      [plan.part, "b0", "led", "i"],
    ]);
  });

  it("inserts a merger from a single wire into a cable, whichever end was dragged", () => {
    const p = project();
    const plan = insertWidthAdapter(p.circuits.c!, p, { part: "probe", pin: "i", dir: "in" }, { part: "sw", pin: "o", dir: "out" })!;
    expect(plan.kind).toBe("merge");
    expect(plan.circuit.wires.map((w) => [w.from.part, w.from.pin, w.to.part, w.to.pin])).toEqual([
      ["sw", "o", plan.part, "b0"],
      [plan.part, "o", "probe", "i"],
    ]);
  });

  it("offers nothing for matching widths, two cables, or two outputs", () => {
    const p = project();
    expect(insertWidthAdapter(p.circuits.c!, p, { part: "n", pin: "o", dir: "out" }, { part: "probe", pin: "i", dir: "in" })).toBeNull();
    expect(insertWidthAdapter(p.circuits.c!, p, { part: "sw", pin: "o", dir: "out" }, { part: "led", pin: "i", dir: "in" })).toBeNull();
    expect(insertWidthAdapter(p.circuits.c!, p, { part: "sw", pin: "o", dir: "out" }, { part: "n", pin: "o", dir: "out" })).toBeNull();
  });
});
