import { describe, expect, it } from "vitest";
import { Engine } from "../sim/engine";
import { partBounds } from "../model/geometry";
import type { Circuit, Project } from "../model/types";
import { FIRST_PIXEL_IDS as ids, addFirstPixelDisplay, buildFirstPixelProject, hasFirstPixelDisplay, isFirstPixelProject, newFirstPixelWatch, observeFirstPixel } from "./firstPixel";

function journey(expanded = true) {
  const project = buildFirstPixelProject();
  if (expanded) project.circuits[project.main] = addFirstPixelDisplay(project.circuits[project.main]!);
  const engine = new Engine();
  const watch = newFirstPixelWatch();
  const circuit = () => project.circuits[project.main]!;
  engine.compile(project, project.main);
  const observe = () => observeFirstPixel(engine, circuit(), watch);
  const connect = (to: string, pin: string, from: string = ids.signal) => {
    const current = circuit();
    project.circuits[project.main] = {
      ...current,
      wires: [...current.wires, { id: `learner_${current.wires.length}`, from: { part: from, pin: "o" }, to: { part: to, pin } }],
    };
    engine.compile(project, project.main);
  };
  const introduce = () => {
    project.circuits[project.main] = addFirstPixelDisplay(circuit());
    engine.compile(project, project.main);
  };
  const write = () => {
    engine.setInput(ids.write, 0);
    engine.setInput(ids.write, 1);
    engine.setInput(ids.write, 0);
  };
  return { project, engine, circuit, observe, connect, write, watch, introduce };
}

describe("switch-to-pixel journey", () => {
  it("progresses from a wired light to a shared signal and a real stored pixel", () => {
    const j = journey(false);
    expect(j.circuit().parts.map((part) => part.id)).toEqual([ids.signal, ids.light]);
    expect(j.circuit().wires).toEqual([]);
    expect(j.observe()).toMatchObject({ stage: "light", painted: 0, cursor: null, repair: null });
    j.connect(ids.light, "i");
    expect(j.observe().stage).toBe("light");
    j.engine.setInput(ids.signal, 1);
    expect(j.observe()).toMatchObject({ stage: "extend", completed: 1, lightLit: true, repair: null });
    expect(hasFirstPixelDisplay(j.circuit())).toBe(false);
    const originalParts = j.circuit().parts;
    const workingWire = j.circuit().wires[0];
    j.introduce();
    expect(j.circuit().parts.slice(0, 2)).toEqual(originalParts);
    expect(j.circuit().wires[0]).toBe(workingWire);
    expect(j.engine.getInput(ids.signal)).toBe(1);
    expect(j.observe()).toMatchObject({ stage: "branch", lightLit: true, repair: null });
    j.connect(ids.screen, "c");
    expect(j.observe()).toMatchObject({ stage: "store", color: 1, painted: 0 });
    j.write();
    expect(j.observe()).toMatchObject({ stage: "complete", painted: 1, completed: 3 });
    expect(j.observe().pixels[0]).toBe(1);
    expect(j.project.sandbox).toBe(true);
    expect(j.project.levelId).toBeUndefined();
    expect(j.project.workshop).toBeUndefined();
  });

  it("recognizes a reopened older six-part starter without adding duplicate parts or wires", () => {
    const j = journey();
    const reopened = JSON.parse(JSON.stringify(j.project)) as Project;
    const circuit = reopened.circuits[reopened.main]!;
    expect(hasFirstPixelDisplay(circuit)).toBe(true);
    expect(addFirstPixelDisplay(circuit)).toBe(circuit);
    expect(circuit.parts).toHaveLength(6);
    expect(circuit.wires).toHaveLength(3);
    j.connect(ids.light, "i");
    j.engine.setInput(ids.signal, 1);
    expect(j.observe().stage).toBe("branch");
  });

  it("places new apparatus clear of a learner's rearranged circuit without moving their parts", () => {
    const project = buildFirstPixelProject();
    const circuit = project.circuits[project.main]!;
    circuit.parts[0] = { ...circuit.parts[0]!, x: 7, y: 2, rot: 1 };
    const original = circuit.parts;
    const expanded = addFirstPixelDisplay(circuit, project);
    expect(expanded.parts.slice(0, 2)).toEqual(original);
    const existing = original.map((part) => partBounds(part, project));
    const added = expanded.parts.slice(2).map((part) => partBounds(part, project));
    for (const a of existing) for (const b of added) {
      expect(a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y).toBe(false);
    }
  });

  it("does not replace a partially edited display apparatus when introduction is requested again", () => {
    const j = journey();
    const circuit = { ...j.circuit(), parts: j.circuit().parts.filter((part) => part.id !== ids.screen) };
    expect(hasFirstPixelDisplay(circuit)).toBe(true);
    expect(addFirstPixelDisplay(circuit)).toBe(circuit);
  });

  it("stores on WRITE's rising edge; changing the signal or cursor alone cannot paint", () => {
    const j = journey();
    j.connect(ids.light, "i");
    j.connect(ids.screen, "c");
    j.engine.setInput(ids.signal, 1);
    j.observe();
    expect(j.observe().painted).toBe(0);
    j.write();
    j.engine.setInput(ids.signal, 0);
    expect(j.observe()).toMatchObject({ stage: "complete", lightLit: false, color: 0, painted: 1 });
    j.engine.setInput(ids.x, 2);
    j.engine.setInput(ids.y, 1);
    j.engine.setInput(ids.signal, 1);
    expect(j.observe()).toMatchObject({ cursor: { x: 2, y: 1 }, painted: 1 });
    j.write();
    expect(j.observe().painted).toBe(2);
    expect(j.observe().pixels[6]).toBe(1);
    // The same mechanism can erase a stored pixel: zero is a value too.
    j.engine.setInput(ids.signal, 0);
    j.write();
    expect(j.observe().painted).toBe(1);
    expect(j.observe().pixels[6]).toBe(0);
  });

  it("does not award the branch for a different input that happens to be 1", () => {
    const j = journey();
    j.connect(ids.light, "i");
    j.engine.setInput(ids.signal, 1);
    j.observe();
    j.connect(ids.screen, "c", ids.write);
    j.write();
    expect(j.observe()).toMatchObject({ stage: "branch", colorConnected: false });
  });

  it("does not mistake the screen's unclocked immediate mode for WRITE-controlled storage", () => {
    const j = journey();
    j.connect(ids.light, "i");
    j.connect(ids.screen, "c");
    const circuit = j.circuit();
    j.project.circuits[j.project.main] = { ...circuit, wires: circuit.wires.filter((wire) => wire.to.pin !== "clk") };
    j.engine.compile(j.project, j.project.main);
    j.engine.setInput(ids.signal, 1);
    expect(j.observe()).toMatchObject({ stage: "store", writeConnected: false, painted: 1 });
  });

  it("keeps completion stable while exploring 0, and guides repair after a deleted signal wire", () => {
    const j = journey();
    j.connect(ids.light, "i");
    j.engine.setInput(ids.signal, 1);
    j.observe();
    j.engine.setInput(ids.signal, 0);
    expect(j.observe().stage).toBe("branch");
    const circuit = j.circuit();
    j.project.circuits[j.project.main] = { ...circuit, wires: circuit.wires.filter((wire) => wire.to.part !== ids.light) };
    j.engine.compile(j.project, j.project.main);
    expect(j.observe()).toMatchObject({ stage: "light", lightConnected: false });
  });

  it("identifies the experience after save/reopen or edits without locking the canvas", () => {
    const j = journey();
    const reopened = JSON.parse(JSON.stringify(j.project)) as Project;
    reopened.name = "My first display";
    const main = reopened.circuits[reopened.main] as Circuit;
    main.parts = main.parts.filter((part) => part.id !== ids.light);
    expect(isFirstPixelProject(reopened)).toBe(true);
    expect(main.parts.every((part) => !part.locked)).toBe(true);
    expect(isFirstPixelProject({ ...reopened, main: "different" })).toBe(false);
    expect(buildFirstPixelProject().id).not.toBe(j.project.id);
  });

  it("explains a disconnected address instead of asking for a write that cannot work", () => {
    const j = journey();
    j.connect(ids.light, "i");
    j.connect(ids.screen, "c");
    j.engine.setInput(ids.signal, 1);
    const original = j.circuit();
    j.project.circuits[j.project.main] = { ...original, wires: original.wires.filter((wire) => wire.to.pin !== "x") };
    j.engine.compile(j.project, j.project.main);
    j.write();
    expect(j.observe()).toMatchObject({ stage: "store", painted: 0, cursor: null, repair: { kind: "address", part: ids.screen, pin: "X", bits: 2 } });
    j.project.circuits[j.project.main] = original;
    j.engine.compile(j.project, j.project.main);
    j.write();
    expect(j.observe()).toMatchObject({ stage: "complete", painted: 1, repair: null });
  });

  it("reports changed screen address widths and accepts a correctly adapted larger display", () => {
    const j = journey();
    j.connect(ids.light, "i");
    j.connect(ids.screen, "c");
    j.engine.setInput(ids.signal, 1);
    const circuit = j.circuit();
    j.project.circuits[j.project.main] = { ...circuit, parts: circuit.parts.map((part) => part.id === ids.screen ? { ...part, props: { ...part.props, res: 3 } } : part) };
    j.engine.compile(j.project, j.project.main);
    expect(j.observe().repair).toEqual({ kind: "address", part: ids.screen, pin: "X", bits: 3 });
    const larger = j.circuit();
    j.project.circuits[j.project.main] = { ...larger, parts: larger.parts.map((part) => part.id === ids.x || part.id === ids.y ? { ...part, props: { ...part.props, bits: 3 } } : part) };
    j.engine.compile(j.project, j.project.main);
    j.engine.setInput(ids.x, 7);
    j.engine.setInput(ids.y, 6);
    j.write();
    expect(j.observe()).toMatchObject({ stage: "complete", size: 8, repair: null, cursor: { x: 7, y: 6 } });
    expect(j.observe().pixels[55]).toBe(1);
  });

  it("distinguishes write enable 0 and X from the real unconnected pull-up", () => {
    const j = journey();
    j.connect(ids.light, "i");
    j.connect(ids.screen, "c");
    j.engine.setInput(ids.signal, 1);
    expect(j.observe().repair).toBeNull();
    j.connect(ids.screen, "we", ids.write);
    expect(j.observe().repair).toEqual({ kind: "enable", part: ids.screen });
    j.write();
    expect(j.observe()).toMatchObject({ stage: "complete", painted: 1 });
    // A valid-width but unknown input must not be described as ready to write.
    const circuit = j.circuit();
    j.project.circuits[j.project.main] = { ...circuit, parts: [...circuit.parts, { id: "unknown", kind: "buf", x: 0, y: 0, rot: 0, props: {} }], wires: [...circuit.wires.filter((wire) => wire.to.pin !== "we"), { id: "unknown-enable", from: { part: "unknown", pin: "o" }, to: { part: ids.screen, pin: "we" } }] };
    j.engine.compile(j.project, j.project.main);
    expect(j.observe().repair).toEqual({ kind: "enable", part: ids.screen });
  });

  it("names missing starter parts and incompatible colour without changing the learner’s circuit", () => {
    const j = journey();
    const circuit = j.circuit();
    j.project.circuits[j.project.main] = { ...circuit, parts: circuit.parts.map((part) => part.id === ids.screen ? { ...part, props: { ...part.props, color: "rgb" } } : part) };
    j.engine.compile(j.project, j.project.main);
    expect(j.observe().repair).toEqual({ kind: "color", part: ids.screen });
    const changed = j.circuit();
    j.project.circuits[j.project.main] = { ...changed, parts: changed.parts.filter((part) => part.id !== ids.write) };
    j.engine.compile(j.project, j.project.main);
    const before = JSON.stringify(j.project);
    expect(j.observe().repair).toEqual({ kind: "missing", name: "WRITE" });
    expect(JSON.stringify(j.project)).toBe(before);
  });
});
