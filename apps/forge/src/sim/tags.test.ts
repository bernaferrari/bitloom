import { describe, expect, it } from "vitest";
import { Engine } from "./engine";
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
});
