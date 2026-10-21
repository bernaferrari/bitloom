import { describe, expect, it } from "vitest";
import { Engine } from "../sim/engine";
import { buildGpuProject } from "./gpuExample";
import { observePicture, picturePattern } from "./pictureActivity";
import { CHECKS, newWatch } from "./milestones";
import { LIBRARY } from "../model/library";

describe("picture-making evidence", () => {
  it("distinguishes a known black write from untouched and unknown-colour pixels", () => {
    const screen = LIBRARY.screen!, props = { res: 4, color: "rgb" }, state = screen.initState!(props);
    const write = (unknown: number) => {
      for (const clock of [0, 1]) screen.evaluate!({ iv: [0, 0, 0, 1, clock], iu: [0, 0, unknown, 0, 0], ov: [], ou: [] }, props, state);
    };
    expect(state.fbWritten![0]).toBe(0);
    write(0);
    expect(state.fb![0]).toBe(0);
    expect(state.fbWritten![0]).toBe(1);
    write(1);
    expect(state.fbWritten![0]).toBe(0);
  });
  it("requires every known address write, counts black, and checks the resulting behavior", () => {
    const project = buildGpuProject(), engine = new Engine();
    const activity = project.pictureActivity!;
    engine.compile(project, project.main);
    for (let edge = 0; edge < 300; edge++) engine.tick();
    expect(observePicture(project, engine).complete).toBe(false);
    expect(CHECKS.gpu!({ project, circuit: project.circuits[project.main]!, engine, watch: newWatch() }).done).toBe(false);
    for (let edge = 0; edge < 512; edge++) engine.tick();
    const xor = observePicture(project, engine);
    expect(xor.complete).toBe(true);
    expect(xor.matches).toBe(false);
    expect(xor.pixels).toEqual(picturePattern("xor"));
    expect(xor.written).toBe(256);
    expect(xor.lit).toBeLessThan(xor.written);
    const compute = project.circuits[activity.compute]!;
    compute.parts = compute.parts.map((part) => part.id === activity.shader ? { ...part, kind: "and" } : { ...part, label: undefined });
    compute.name = "A differently named machine";
    engine.compile(project, project.main);
    engine.reset();
    for (let edge = 0; edge < 512; edge++) engine.tick();
    expect(observePicture(project, engine).matches).toBe(true);
    expect(CHECKS.gpu!({ project, circuit: project.circuits[project.main]!, engine, watch: newWatch() }).done).toBe(true);
  });

  it("accepts an equivalent NAND plus NOT implementation without requiring an AND part", () => {
    const project = buildGpuProject(), activity = project.pictureActivity!;
    const compute = project.circuits[activity.compute]!;
    const shader = compute.parts.find((part) => part.id === activity.shader)!;
    shader.kind = "nand";
    compute.parts.push({ id: "invert", kind: "not", x: 17, y: 0, rot: 0, props: { bits: 4 } });
    compute.wires = compute.wires.map((wire) => wire.from.part === shader.id ? { ...wire, from: { part: "invert", pin: "o" } } : wire);
    compute.wires.push({ id: "nand-to-not", from: { part: shader.id, pin: "o" }, to: { part: "invert", pin: "i0" } });
    const engine = new Engine();
    engine.compile(project, project.main);
    for (let edge = 0; edge < 512; edge++) engine.tick();
    expect(compute.parts.some((part) => part.kind === "and")).toBe(false);
    expect(observePicture(project, engine).matches).toBe(true);
  });

  it("never treats an untouched or fabricated half-filled framebuffer as a complete frame", () => {
    const project = buildGpuProject(), engine = new Engine();
    engine.compile(project, project.main);
    const node = engine.nodeByKey.get(project.pictureActivity!.display)!;
    node.state.fb!.set(picturePattern("and"));
    node.state.fbWritten!.fill(1, 0, 128);
    expect(observePicture(project, engine).matches).toBe(false);
    expect(CHECKS.gpu!({ project, circuit: project.circuits[project.main]!, engine, watch: newWatch() }).done).toBe(false);
  });
});
