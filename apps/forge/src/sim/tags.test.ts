import { describe, expect, it } from "vitest";
import { Engine } from "./engine";
import { circuitTiming, pathTo } from "./timing";
import type { Project } from "../model/types";

const project = (recvLabel: string): Project => ({
  id: "p",
  name: "p",
  main: "m",
  updatedAt: 0,
  circuits: {
    m: {
      id: "m",
      name: "m",
      notes: [],
      parts: [
        { id: "a", kind: "switch", x: 0, y: 0, rot: 0, props: {} },
        { id: "s", kind: "tag-send", x: 5, y: 0, rot: 0, props: {}, label: "go" },
        { id: "r", kind: "tag-recv", x: 30, y: 10, rot: 0, props: {}, label: recvLabel },
        { id: "y", kind: "led", x: 40, y: 10, rot: 0, props: {} },
      ],
      wires: [
        { id: "w1", from: { part: "a", pin: "o" }, to: { part: "s", pin: "i" } },
        { id: "w2", from: { part: "r", pin: "o" }, to: { part: "y", pin: "i" } },
      ],
    },
  },
});

describe("tags (tunnels)", () => {
  it("a Receive tag carries what drives the Send tag with the same name", () => {
    const e = new Engine();
    e.compile(project("go"), "m");
    const led = () => e.value(e.netAt("y", "i", "in"), 1);
    e.setInput("a", 1);
    expect(led()).toEqual({ v: 1, u: 0 });
    e.setInput("a", 0);
    expect(led()).toEqual({ v: 0, u: 0 });
  });
  it("a Receive tag with no matching Send is unconnected", () => {
    const e = new Engine();
    e.compile(project("nope"), "m");
    e.setInput("a", 1);
    expect(e.value(e.netAt("y", "i", "in"), 1).u).toBe(1);
  });
  it("tags add no gates and no delay", () => {
    const e = new Engine();
    e.compile(project("go"), "m");
    expect(e.stats().gates).toBe(0);
    expect(e.stats().critical).toBe(0);
  });

  it("keeps a long chain on one net and leaves a driverless cycle floating", () => {
    const p = project("go");
    const c = p.circuits.m!;
    const [input, send, receive, led] = c.parts;
    let previous = receive!.id;
    for (let i = 1; i < 5_000; i++) {
      const label = `section${i}`;
      const s = { ...send!, id: `s${i}`, label };
      const r = { ...receive!, id: `r${i}`, label };
      c.parts.push(s, r);
      c.wires.push({ id: label, from: { part: previous, pin: "o" }, to: { part: s.id, pin: "i" } });
      previous = r.id;
    }
    c.wires[1] = { id: "w2", from: { part: previous, pin: "o" }, to: { part: led!.id, pin: "i" } };
    // Walk from the output all the way upstream, regardless of creation order.
    c.parts.reverse();
    expect(pathTo(circuitTiming(c, p).parts, "y")).toHaveLength(c.parts.length);
    const e = new Engine();
    e.compile(p, p.main);
    expect(e.netAt("y", "i", "in")).toBe(e.netAt(input!.id, "o", "out"));
    e.setInput("a", 1);
    expect(e.value(e.netAt("y", "i", "in"), 1)).toEqual({ v: 1, u: 0 });

    const loop = { ...c, wires: [{ ...c.wires[0]!, from: { part: previous, pin: "o" } }, ...c.wires.slice(1)] };
    e.compile({ ...p, circuits: { m: loop } }, p.main);
    expect(e.netAt("y", "i", "in")).toBe(-1);
    expect(e.oscillating).toBe(false);
  });

  it("preserves the upstream delay and counts each actual load across a tunnel", () => {
    const p = project("go");
    const c = p.circuits.m!;
    const inverter = { id: "first", kind: "not", x: 0, y: 0, rot: 0 as const, props: {} };
    const gates = [inverter, { ...inverter, id: "second" }, { ...inverter, id: "third" }];
    const wire = (from: string, to: string, pin = "i0") => ({
      id: `${from}-${to}`, from: { part: from, pin: "o" }, to: { part: to, pin },
    });
    c.parts.push(...gates, { ...c.parts[2]!, id: "r2" });
    c.wires = [wire("a", "first"), wire("first", "s", "i"), wire("r", "second"), wire("r2", "third"), wire("third", "y", "i")];
    const straight = {
      ...c,
      parts: c.parts.filter((part) => !part.kind.startsWith("tag-")),
      wires: [wire("a", "first"), wire("first", "second"), wire("first", "third"), wire("third", "y", "i")],
    };
    const timing = circuitTiming(c, p);
    expect(timing.slowestPs).toBe(circuitTiming(straight, p).slowestPs);
    expect(timing.parts.get("first")?.fanout).toBe(2);
    expect(pathTo(timing.parts, "y")).toEqual(["a", "first", "s", "r2", "third", "y"]);
  });
});
