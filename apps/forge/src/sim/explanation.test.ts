import { describe, expect, it } from "vitest";
import { Engine } from "./engine";
import type { Project } from "../model/types";

function fixture(): Project {
  return { id: "explanation", name: "Explanation", main: "main", updatedAt: 0, circuits: {
    main: { id: "main", name: "Main", notes: [], parts: [
      { id: "a", kind: "switch", x: 0, y: 0, rot: 0, props: {} },
      { id: "n1", kind: "not", x: 10, y: 0, rot: 0, props: {} },
      { id: "n2", kind: "not", x: 20, y: 0, rot: 0, props: {} },
    ], wires: [
      { id: "w1", from: { part: "a", pin: "o" }, to: { part: "n1", pin: "i0" } },
      { id: "w2", from: { part: "n1", pin: "o" }, to: { part: "n2", pin: "i0" } },
    ] },
  } };
}

describe("actual logical propagation recording", () => {
  it("records real before/after values and causal delta order without changing the result", () => {
    const engine = new Engine(); engine.compile(fixture(), "main");
    expect(engine.explanation.events).toEqual([]);
    engine.explanation.start();
    engine.setInput("a", 1);
    const events = engine.explanation.explain("n2");
    expect(events.map((event) => event.key)).toEqual(["a", "n1", "n2"]);
    expect(events.map((event) => event.delta)).toEqual([1, 2, 3]);
    expect(events[1]!.inputs[0]).toMatchObject({ v: 1, u: 0, cause: events[0]!.id });
    expect(events[1]!.outputs[0]).toMatchObject({ v: 0, u: 0, before: { v: 1, u: 0 } });
    expect(engine.value(engine.netAt("n2", "o", "out"), 1)).toEqual({ v: 1, u: 0 });
    const captured = JSON.stringify(events);
    engine.setInput("a", 0);
    expect(JSON.stringify(events)).toBe(captured);
    expect(engine.explanation.explain("n2")[2]!.outputs[0]!.v).toBe(0);
    expect(engine.explanation.latest("n2")?.id).toBe(engine.explanation.explain("n2")[2]!.id);
  });

  it("bounds retained events, stops recording and invalidates causes on compile/reset", () => {
    const engine = new Engine(); const project = fixture(); engine.compile(project, "main");
    engine.explanation.start();
    for (let i = 0; i < 400; i++) engine.setInput("a", (i + 1) % 2);
    expect(engine.explanation.events).toHaveLength(engine.explanation.limit);
    engine.explanation.stop();
    const count = engine.explanation.events.length; engine.setInput("a", 1);
    expect(engine.explanation.events).toHaveLength(count);
    engine.compile(project, "main");
    expect(engine.explanation.events).toEqual([]);
    engine.explanation.start(); engine.setInput("a", 0); engine.reset();
    expect(engine.explanation.explain("n2").every((event) => event.tick === 0)).toBe(true);
  });

  it("retains unknown boundaries and records exact placed instance keys", () => {
    const project = fixture();
    const inner = project.circuits.main!;
    project.circuits = { main: { id: "main", name: "Main", notes: [], wires: [{ id: "drive-left", from: { part: "source", pin: "o" }, to: { part: "left", pin: "a" } }], parts: [
      { id: "left", kind: "chip", x: 0, y: 0, rot: 0, props: { circuit: "inner" } },
      { id: "right", kind: "chip", x: 20, y: 0, rot: 0, props: { circuit: "inner" } },
      { id: "source", kind: "switch", x: -10, y: 0, rot: 0, props: {} },
    ] }, inner: { ...inner, id: "inner", isChip: true } };
    const engine = new Engine(); engine.compile(project, "main"); engine.explanation.start();
    // A child input boundary is floating; initialization itself is deliberately not recorded.
    engine.compile(project, "main");
    engine.setViewPath(["right"]);
    expect(engine.value(engine.netAt("n2", "o", "out"), 1).u).toBe(1);
    expect(engine.explanation.explain("missing")).toEqual([]);
    engine.setNodeInput("source", 1);
    expect(engine.explanation.latestWithin("left")?.key.startsWith("left/")).toBe(true);
    expect(engine.explanation.latestWithin("lef")).toBeUndefined();
    expect(engine.explanation.latest("left")).toBeUndefined();
  });
});
