import { describe, expect, it } from "vitest";
import { partGeom } from "../model/library";
import type { Circuit, Part, Project } from "../model/types";
import { Engine } from "../sim/engine";
import { EXAMPLES } from "./examples";
import { buildGpuProject } from "./gpuExample";

/** Frozen pre-hierarchy circuit: checks behaviour rather than mirroring new chip wiring. */
function flatGpu(): Project {
  const parts: Part[] = [];
  const wires: Circuit["wires"] = [];
  const add = (id: string, kind: string, props: Part["props"] = {}) => { parts.push({ id, kind, x: 0, y: 0, rot: 0, props }); return id; };
  const wire = (a: string, ap: string, b: string, bp: string) => wires.push({ id: String(wires.length), from: { part: a, pin: ap }, to: { part: b, pin: bp } });
  add("clock", "clock"); add("counter", "counter", { bits: 8 }); add("address", "split", { bits: 8 });
  add("x", "merge", { bits: 4 }); add("y", "merge", { bits: 4 }); add("shader", "xor", { bits: 4 });
  add("channels", "split", { bits: 4 }); add("rgb", "merge", { bits: 3 }); add("screen", "screen", { res: 4, color: "rgb" });
  wire("clock", "o", "counter", "clk"); wire("counter", "q", "address", "i");
  for (let i = 0; i < 4; i++) { wire("address", `b${i}`, "x", `b${i}`); wire("address", `b${i + 4}`, "y", `b${i}`); }
  wire("x", "o", "shader", "i0"); wire("y", "o", "shader", "i1"); wire("shader", "o", "channels", "i");
  for (let i = 0; i < 3; i++) wire("channels", `b${i + 1}`, "rgb", `b${i}`);
  wire("x", "o", "screen", "x"); wire("y", "o", "screen", "y"); wire("rgb", "o", "screen", "c"); wire("clock", "o", "screen", "clk");
  return { id: "flat-baseline", name: "Saved flat GPU", main: "main", updatedAt: 0, circuits: { main: { id: "main", name: "Main", parts, wires, notes: [] } } };
}

const framebuffer = (engine: Engine, screen: string) => Array.from(engine.nodeAt(screen)!.state.fb as Uint8Array);

describe("three-stage GPU example", () => {
  it("starts with exactly three real stages, valid chip boundaries and a visible framebuffer", () => {
    const example = EXAMPLES.find((item) => item.id === "gpu")!;
    const project = example.build(), main = project.circuits[project.main]!;
    expect(example.speed).toBe(32);
    expect(example.name.en).toBe("GPU: XOR shader");
    expect(main.parts.map((part) => part.kind)).toEqual(["chip", "chip", "screen"]);
    expect(main.parts.filter((part) => part.kind === "chip").map((part) => project.circuits[String(part.props.circuit)]!.name)).toEqual(["Scan positions", "Compute colour"]);
    expect(main.wires).toHaveLength(7);
    for (const circuit of Object.values(project.circuits)) for (const wire of circuit.wires) {
      const from = circuit.parts.find((part) => part.id === wire.from.part)!, to = circuit.parts.find((part) => part.id === wire.to.part)!;
      const output = partGeom(from, project).pins.find((pin) => pin.id === wire.from.pin)!;
      const input = partGeom(to, project).pins.find((pin) => pin.id === wire.to.pin)!;
      expect(output.dir).toBe("out"); expect(input.dir).toBe("in"); expect(output.width).toBe(input.width);
    }
  });

  it("matches the old flat scanner, every RGB pixel and every half-clock edge across two frames", () => {
    const project = buildGpuProject(), baseline = flatGpu();
    const hierarchical = new Engine(), flat = new Engine();
    hierarchical.compile(project, project.main); flat.compile(baseline, baseline.main);
    const screen = project.circuits[project.main]!.parts.find((part) => part.kind === "screen")!.id;
    expect(hierarchical.hasClock()).toBe(true);
    for (let edge = 0; edge < 1024; edge++) {
      hierarchical.tick(); flat.tick();
      for (const [pin, width] of [["x", 4], ["y", 4], ["c", 3], ["clk", 1]] as const) {
        expect(hierarchical.value(hierarchical.netAt(screen, pin, "in"), width)).toEqual(flat.value(flat.netAt("screen", pin, "in"), width));
      }
      expect(framebuffer(hierarchical, screen)).toEqual(framebuffer(flat, "screen"));
      expect(hierarchical.oscillating).toBe(false);
    }
    expect(new Set(framebuffer(hierarchical, screen)).size).toBe(8);
    // Old saved flat projects remain normal, editable projects; examples do not migrate them.
    expect(baseline.circuits.main!.parts).toHaveLength(9);
    expect(baseline.circuits.main!.parts.find((part) => part.id === "shader")!.kind).toBe("xor");
  });

  it("editing the real inner shader changes the next frame while preserving the running scanner", () => {
    const project = buildGpuProject(), engine = new Engine(); engine.compile(project, project.main);
    const main = project.circuits[project.main]!, screen = main.parts.find((part) => part.kind === "screen")!.id;
    for (let i = 0; i < 512; i++) engine.tick();
    const original = framebuffer(engine, screen), ticks = engine.ticks;
    const compute = Object.values(project.circuits).find((circuit) => circuit.name === "Compute colour")!;
    const edited = { ...project, circuits: { ...project.circuits, [compute.id]: { ...compute, parts: compute.parts.map((part) => part.label === "shader" ? { ...part, kind: "and" } : part) } } };
    engine.compile(edited, project.main);
    expect(engine.ticks).toBe(ticks);
    expect(framebuffer(engine, screen)).toEqual(original);
    for (let i = 0; i < 512; i++) engine.tick();
    const frame = framebuffer(engine, screen);
    expect(frame).not.toEqual(original);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) expect(frame[y * 16 + x]).toBe((x & y) >>> 1);
  });
});
