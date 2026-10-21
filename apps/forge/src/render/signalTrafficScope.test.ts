import { describe, expect, it } from "vitest";
import type { Circuit } from "../model/types";
import { focusedSignalWires } from "./signalTrafficScope";

const circuit: Circuit = { id: "main", name: "Main", notes: [], parts: ["source", "gate", "other", "lamp"].map((id) => ({ id, kind: "buf", x: 0, y: 0, rot: 0, props: {} })), wires: [
  { id: "input", from: { part: "source", pin: "o" }, to: { part: "gate", pin: "i0" } },
  { id: "output", from: { part: "gate", pin: "o" }, to: { part: "lamp", pin: "i" } },
  { id: "branch", from: { part: "source", pin: "o" }, to: { part: "other", pin: "i0" } },
] };

describe("inspected signal traffic", () => {
  it("retains the explicit All presentation", () => {
    expect(focusedSignalWires(circuit, [], null)).toBeNull();
    expect(focusedSignalWires(circuit, ["input"], null)).toBeNull();
  });

  it("keeps an idle dense overview still", () => {
    expect(focusedSignalWires(circuit, [], new Set())).toEqual(new Set());
  });

  it("shows a selected wire without flooding its source's other branches", () => {
    expect(focusedSignalWires(circuit, ["input"], new Set(["source", "gate", "other", "lamp"]))).toEqual(new Set(["input"]));
  });

  it("follows a selected gate's inputs and output without extending through neighbours", () => {
    expect(focusedSignalWires(circuit, ["gate"], new Set(["source", "gate", "lamp"]))).toEqual(new Set(["input", "output"]));
  });

  it.each(["switch", "button", "number", "clock"])("keeps the receiving gate result visible after operating a %s, one hop only", (kind) => {
    const teaching: Circuit = { ...circuit, parts: [
      { ...circuit.parts[0]!, kind },
      ...circuit.parts.slice(1).map((part) => ({ ...part, kind: part.id === "gate" ? "xor" : part.id === "other" ? "switch" : "led" })),
      { id: "next", kind: "not", x: 0, y: 0, rot: 0, props: {} },
      { id: "split", kind: "split", x: 0, y: 0, rot: 0, props: {} },
    ], wires: [
      ...circuit.wires.filter((wire) => wire.id !== "branch"),
      { id: "other-input", from: { part: "other", pin: "o" }, to: { part: "gate", pin: "i1" } },
      { id: "next-input", from: { part: "gate", pin: "o" }, to: { part: "next", pin: "i0" } },
      { id: "next-result", from: { part: "next", pin: "o" }, to: { part: "lamp", pin: "i" } },
      { id: "split-input", from: { part: "source", pin: "o" }, to: { part: "split", pin: "i" } },
      { id: "split-result", from: { part: "split", pin: "o0" }, to: { part: "lamp", pin: "i" } },
    ] };
    const focused = focusedSignalWires(teaching, ["source"], new Set(teaching.parts.map((part) => part.id)));
    expect(focused).toEqual(new Set(["input", "output", "next-input", "split-input"]));
    expect(focused?.has("other-input")).toBe(false);
    expect(focused?.has("next-result")).toBe(false);
    expect(focused?.has("split-result")).toBe(false);
  });

  it("derives an operated input's immediate result even when callers have not expanded its selected focus", () => {
    const source: Circuit = { ...circuit, parts: circuit.parts.map((part) => part.id === "source" ? { ...part, kind: "switch" } : part) };
    expect(focusedSignalWires(source, ["source"], new Set(["source"]))).toEqual(new Set(["input", "output", "branch"]));
    expect(focusedSignalWires(source, ["input"], new Set(["source", "gate", "lamp"]))).toEqual(new Set(["input"]));
  });

  it("bounds operated-input consequences while reserving explicit component selections", () => {
    const gates = Array.from({ length: 40 }, (_, index) => ({ id: `g${index}`, kind: "not", x: 0, y: index * 4, rot: 0 as const, props: {} }));
    const source: Circuit = { ...circuit, parts: [{ ...circuit.parts[0]!, kind: "switch" }, ...gates, circuit.parts[3]!], wires: gates.flatMap((gate) => [
      { id: `in-${gate.id}`, from: { part: "source", pin: "o" }, to: { part: gate.id, pin: "i0" } },
      { id: `out-${gate.id}`, from: { part: gate.id, pin: "o" }, to: { part: "lamp", pin: "i" } },
    ]) };
    const traffic = focusedSignalWires(source, ["source", "g39"], new Set(["source", "g39"]))!;
    expect([...traffic].filter((id) => id.startsWith("out-"))).toHaveLength(31);
    expect(traffic.has("out-g39")).toBe(true);
    expect(traffic.has("out-g30")).toBe(false);
  });
});
