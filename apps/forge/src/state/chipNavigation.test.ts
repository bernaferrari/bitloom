import { afterEach, describe, expect, it } from "vitest";
import { buildGpuProject } from "../game/gpuExample";
import type { Circuit, Part, Project } from "../model/types";
import { Engine } from "../sim/engine";
import { changeKind, editor, engine, enterChip, exitChip, loadProject, makeChipFromSelection, openCircuit, redo, undo } from "./editor";

const part = (id: string, kind: string, props: Part["props"] = {}): Part => ({ id, kind, props, x: 0, y: 0, rot: 0 });
const wire = (a: string, ap: string, b: string, bp: string) => ({ id: `${a}-${ap}-${b}-${bp}`, from: { part: a, pin: ap }, to: { part: b, pin: bp } });
function reusedCounters(): Project {
  const chip: Circuit = { id: "counter-chip", name: "Counter", isChip: true, notes: [], parts: [part("tick", "switch"), part("counter", "counter", { bits: 4 }), part("q", "probe", { bits: 4 })], wires: [wire("tick", "o", "counter", "clk"), wire("counter", "q", "q", "i")] };
  const main: Circuit = { id: "main", name: "Main", notes: [], parts: [part("left-tick", "switch"), part("right-tick", "switch"), part("left", "chip", { circuit: chip.id }), part("right", "chip", { circuit: chip.id })], wires: [wire("left-tick", "o", "left", "tick"), wire("right-tick", "o", "right", "tick")] };
  const unused: Circuit = { ...chip, id: "unused", name: "Standalone", parts: [...chip.parts, part("nested", "chip", { circuit: chip.id })] };
  return { id: "reused-counters", name: "Reused counters", main: "main", updatedAt: 0, circuits: { main, [chip.id]: chip, unused } };
}
const q = (e: Engine, id: string, pin: string, dir: "in" | "out") => e.value(e.netAt(id, pin, dir), 4);
const original = editor.get();
afterEach(() => editor.set(original));

describe("live placed-chip navigation", () => {
  it("inspects the chosen reused instance without swapping its state or parent-driven values", () => {
    loadProject(reusedCounters());
    engine.setInput("left-tick", 1);
    engine.setInput("right-tick", 1); engine.setInput("right-tick", 0); engine.setInput("right-tick", 1);
    expect(q(engine, "left", "q", "out")).toEqual({ v: 1, u: 0 });
    expect(q(engine, "right", "q", "out")).toEqual({ v: 2, u: 0 });
    const leftState = engine.nodeByKey.get("left/counter")!.state, rightState = engine.nodeByKey.get("right/counter")!.state;
    enterChip("right");
    expect(editor.get().instanceTrail).toEqual(["right"]);
    expect(engine.nodeAt("counter")!.state).toBe(rightState);
    expect(q(engine, "q", "i", "in")).toEqual({ v: 2, u: 0 });
    expect(engine.getInput("tick")).toBe(1);
    expect(engine.inputIsDriven("tick")).toBe(true);
    engine.record();
    expect(engine.traces.map((trace) => trace.key)).toEqual(["right/tick", "right/q"]);
    expect(engine.history.at(-1)!.v).toEqual([1, 2]);
    engine.setInput("tick", 0);
    expect(engine.getInput("tick")).toBe(1);
    exitChip();
    expect(editor.get().instanceTrail).toEqual([]);
    expect(engine.nodeByKey.get("left/counter")!.state).toBe(leftState);
    expect(engine.nodeByKey.get("right/counter")!.state).toBe(rightState);
    enterChip("left");
    expect(engine.history).toEqual([]);
    expect(engine.traces.map((trace) => trace.key)).toEqual(["left/tick", "left/q"]);
    engine.record(); expect(engine.history.at(-1)!.v).toEqual([1, 1]);
    expect(engine.nodeAt("counter")!.state).toBe(leftState);
    expect(q(engine, "q", "i", "in")).toEqual({ v: 1, u: 0 });
    expect(editor.get().past).toEqual([]);
  });

  it("leaves the complete GPU alive while entering, editing, undoing and returning", () => {
    const project = buildGpuProject(); loadProject(project);
    const main = project.circuits[project.main]!, scan = main.parts[0]!, compute = main.parts[1]!, display = main.parts[2]!;
    for (let i = 0; i < 92; i++) engine.tick();
    const screenState = engine.nodeAt(display.id)!.state, framebuffer = screenState.fb;
    const counterKey = engine.nodes.find((node) => node.part.kind === "counter")!.key;
    const counterState = engine.nodeByKey.get(counterKey)!.state;
    enterChip(compute.id);
    const inner = editor.get().project.circuits[editor.get().active]!, shader = inner.parts.find((part) => part.label === "shader")!;
    expect(engine.ticks).toBe(92);
    expect(engine.hasClock()).toBe(true);
    const x = inner.parts.find((part) => part.kind === "number" && part.label === "X")!;
    expect(engine.inputIsDriven(x.id)).toBe(true);
    expect(engine.getInput(x.id)).toBe(14);
    engine.tick(); engine.tick();
    expect(engine.getInput(x.id)).toBe(15);
    changeKind(shader.id, "and");
    expect(engine.nodeByKey.get(counterKey)!.state).toBe(counterState);
    expect(engine.nodeByKey.get(display.id)!.state).toBe(screenState);
    expect(engine.nodeByKey.get(display.id)!.state.fb).toBe(framebuffer);
    undo(); expect(engine.nodeAt(shader.id)!.part.kind).toBe("xor");
    redo(); expect(engine.nodeAt(shader.id)!.part.kind).toBe("and");
    exitChip();
    expect(editor.get().active).toBe(project.main);
    expect(engine.ticks).toBe(94);
    expect(engine.nodeAt(display.id)!.state).toBe(screenState);
    enterChip(scan.id); expect(engine.nodeAt(counterKey.split("/")[1]!)!.state).toBe(counterState);
    openCircuit(project.main);
    expect(editor.get().trail).toEqual([]); expect(editor.get().instanceTrail).toEqual([]);
    expect(engine.nodeAt(display.id)!.state).toBe(screenState);
  });

  it("opens unused definitions as editable standalone tests and reloads projects at their main circuit", () => {
    const project = reusedCounters(); loadProject(project);
    openCircuit("unused");
    expect(engine.inputIsDriven("tick")).toBe(false);
    engine.setInput("tick", 1); expect(q(engine, "q", "i", "in")).toEqual({ v: 1, u: 0 });
    enterChip("nested"); expect(editor.get().instanceTrail).toEqual(["nested"]);
    expect(engine.inputIsDriven("tick")).toBe(true);
    exitChip(); expect(editor.get().active).toBe("unused");
    expect(engine.inputIsDriven("tick")).toBe(false);
    exitChip(); expect(editor.get().active).toBe("main");
    enterChip("right");
    loadProject(structuredClone(project));
    expect(editor.get().active).toBe("main"); expect(editor.get().instanceTrail).toEqual([]);
    expect(engine.inputIsDriven("right-tick")).toBe(false);
  });

  it("keeps local boundaries and unknowns separate from same-named root runtimes", () => {
    const project = reusedCounters(), main = project.circuits.main!;
    main.parts.push(part("tick", "switch"), part("q", "screen"));
    const e = new Engine(); e.compile(project, project.main); e.setInput("tick", 1);
    e.setViewPath(["right"]);
    expect(e.nodeAt("tick")).toBeUndefined();
    expect(e.nodeAt("q")).toBeUndefined();
    expect(e.getInput("tick")).toBe(0); // Driven by right-tick, not the root's unrelated tick.
    e.setNodeInput("tick", 0);
    e.setViewPath([]); expect(e.getInput("tick")).toBe(0);
    const disconnected = { ...project, circuits: { ...project.circuits, main: { ...main, wires: main.wires.filter((connection) => connection.to.part !== "right") } } };
    e.compile(disconnected, project.main); e.setViewPath(["right"]);
    expect(e.value(e.netAt("tick", "o", "out"), 1)).toEqual({ v: 0, u: 1 });
    expect(e.inputIsDriven("tick")).toBe(true);
    e.setInput("tick", 1);
    expect(e.value(e.netAt("tick", "o", "out"), 1).u).toBe(1);
  });

  it("clears an undone chip's instance trail before entering another chip", () => {
    const project = reusedCounters();
    project.circuits.main!.parts.push(part("gate", "not"));
    loadProject(project); editor.set({ selection: ["gate"] });
    const created = makeChipFromSelection("My gate")!;
    const placement = editor.get().selection[0]!;
    enterChip(placement); expect(editor.get().active).toBe(created);
    undo();
    expect(editor.get().active).toBe("main");
    expect(editor.get().trail).toEqual([]); expect(editor.get().instanceTrail).toEqual([]);
    enterChip("right"); expect(engine.inputIsDriven("tick")).toBe(true);
    expect(editor.get().instanceTrail).toEqual(["right"]);
    exitChip(); redo();
    enterChip(placement); expect(editor.get().active).toBe(created);
    expect(editor.get().trail).toEqual(["main"]); expect(editor.get().instanceTrail).toEqual([placement]);
  });

  it("maps flattened analysis paths to the visible instance without highlighting its reused sibling", () => {
    const e = new Engine(), project = reusedCounters(); e.compile(project, project.main);
    expect(e.visiblePartId("left/counter")).toBe("left");
    expect(e.visiblePartId("right/counter")).toBe("right");
    e.setViewPath(["right"]);
    expect(e.visiblePartId("right/counter")).toBe("counter");
    expect(e.visiblePartId("left/counter")).toBeNull();
    expect(e.visiblePartId("right/missing")).toBeNull();
    const gpu = buildGpuProject(); e.compile(gpu, gpu.main);
    const compute = gpu.circuits[gpu.main]!.parts[1]!;
    const shader = gpu.circuits[String(compute.props.circuit)]!.parts.find((part) => part.label === "shader")!;
    expect(e.stats().path).toContain(`${compute.id}/${shader.id}`);
    e.setViewPath([compute.id]);
    expect(e.stats().path.flatMap((key) => e.visiblePartId(key) ?? [])).toContain(shader.id);
  });
});
