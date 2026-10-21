import { describe, expect, it } from "vitest";
import { addFirstPixelDisplay, buildFirstPixelProject, FIRST_PIXEL_IDS as ids } from "../game/firstPixel";
import { commit, editor, engine, loadProject, openCircuit, setView } from "./editor";

function lesson() {
  const project = buildFirstPixelProject();
  const circuit = addFirstPixelDisplay(project.circuits[project.main]!);
  project.circuits[project.main] = circuit;
  circuit.wires.push(
    { id: "light", from: { part: ids.signal, pin: "o" }, to: { part: ids.light, pin: "i" } },
    { id: "colour", from: { part: ids.signal, pin: "o" }, to: { part: ids.screen, pin: "c" } },
  );
  return project;
}
function paint() {
  engine.setInput(ids.signal, 1);
  engine.setInput(ids.write, 0);
  engine.setInput(ids.write, 1);
  engine.setInput(ids.write, 0);
  engine.tick();
  expect(engine.nodeByKey.get(ids.screen)!.state.fb![0]).toBe(1);
}

describe("project simulation boundaries", () => {
  it("starts a different project fresh even when its circuit objects and stable part IDs match", () => {
    const project = lesson();
    loadProject(project, { fit: false });
    editor.set({ running: false, sound: false });
    paint();
    const framebuffer = engine.nodeByKey.get(ids.screen)!.state.fb;
    expect(engine.history.length).toBeGreaterThan(0);
    loadProject({ ...project, id: `${project.id}-new` }, { fit: false });
    expect(engine.getInput(ids.signal)).toBe(0);
    expect(engine.nodeByKey.get(ids.screen)!.state.fb).not.toBe(framebuffer);
    expect(Array.from(engine.nodeByKey.get(ids.screen)!.state.fb!)).toEqual(Array(16).fill(0));
    expect(engine.ticks).toBe(0);
    expect(engine.history).toEqual([]);
  });

  it("retains the current machine's inputs and stored pixels through layout, wiring, and camera edits", () => {
    loadProject(lesson(), { fit: false });
    paint();
    const framebuffer = engine.nodeByKey.get(ids.screen)!.state.fb;
    const history = engine.history;
    const ticks = engine.ticks;
    commit((circuit) => ({ ...circuit, parts: circuit.parts.map((part) => part.id === ids.signal ? { ...part, x: part.x + 2 } : part) }));
    commit((circuit) => ({ ...circuit, wires: [...circuit.wires, { id: "enable", from: { part: ids.signal, pin: "o" }, to: { part: ids.screen, pin: "we" } }] }));
    setView("iso");
    setView("2d");
    expect(engine.getInput(ids.signal)).toBe(1);
    expect(engine.nodeByKey.get(ids.screen)!.state.fb).toBe(framebuffer);
    expect(framebuffer![0]).toBe(1);
    expect(engine.history).toBe(history);
    expect(engine.ticks).toBe(ticks);
  });

  it("does not mistake equal part IDs on a different circuit sheet for the current runtime", () => {
    const project = lesson();
    project.circuits.second = { ...project.circuits[project.main]!, id: "second", name: "Independent circuit" };
    loadProject(project, { fit: false });
    paint();
    openCircuit("second");
    expect(engine.getInput(ids.signal)).toBe(0);
    expect(Array.from(engine.nodeByKey.get(ids.screen)!.state.fb!)).toEqual(Array(16).fill(0));
    expect(engine.ticks).toBe(0);
    expect(engine.history).toEqual([]);
  });
});
