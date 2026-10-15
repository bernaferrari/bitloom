import { describe, expect, it } from "vitest";
import { Engine } from "../sim/engine";
import type { Circuit, Project } from "../model/types";
import { FIRST_PIXEL_IDS as ids, buildFirstPixelProject, isFirstPixelProject, newFirstPixelWatch, observeFirstPixel } from "./firstPixel";

function journey() {
  const project = buildFirstPixelProject();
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
  const write = () => {
    engine.setInput(ids.write, 0);
    engine.setInput(ids.write, 1);
    engine.setInput(ids.write, 0);
  };
  return { project, engine, circuit, observe, connect, write, watch };
}

describe("switch-to-pixel journey", () => {
  it("progresses from a wired light to a shared signal and a real stored pixel", () => {
    const j = journey();
    expect(j.observe()).toMatchObject({ stage: "light", painted: 0, size: 4, cursor: { x: 0, y: 0 } });
    j.connect(ids.light, "i");
    expect(j.observe().stage).toBe("light");
    j.engine.setInput(ids.signal, 1);
    expect(j.observe()).toMatchObject({ stage: "branch", lightLit: true });
    j.connect(ids.screen, "c");
    expect(j.observe()).toMatchObject({ stage: "store", color: 1, painted: 0 });
    j.write();
    expect(j.observe()).toMatchObject({ stage: "complete", painted: 1, completed: 3 });
    expect(j.observe().pixels[0]).toBe(1);
    expect(j.project.sandbox).toBe(true);
    expect(j.project.levelId).toBeUndefined();
    expect(j.project.workshop).toBeUndefined();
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
});
