import { machinePaths } from "./machinePaths";
import { expect, it } from "vitest";
import { Engine } from "../sim/engine";
import { Timeline } from "../sim/timeline";
import { partGeom } from "../model/library";
import { findChips } from "../model/findChips";
import { buildScene } from "../canvas/scene";
import { buildPixelComputer } from "./pixelComputer";
import { renderFrame, replayTo } from "./pixelTrace";
import {
  assembleShader,
  assembleUpload,
  defaultKernel,
  readRom,
  referenceMasks,
  shaderLine,
  cpuLine,
  uploadProgram,
  waveform,
  writeRom,
} from "./pixelProgram";
import { lanePath } from "../model/vectorLanes";
import { readProject } from "../state/share";

it.each([16, 64, 256] as const)(
  "renders, traces and repairs one pixel on %i real lanes",
  (width) => {
    const p = buildPixelComputer(true, defaultKernel, width);
    const e = new Engine(new Timeline());
    e.compile(p, p.main);
    const trace = renderFrame(p, e);
    expect(trace.fault).toBeUndefined();
    expect(trace.differences).toEqual([135]);
    expect(trace.reads).toBe(1024 / width);
    expect(trace.end).toBe(1106 + 4096 / width);
    expect(e.nodes.filter((n) => n.key.endsWith("/ink"))).toHaveLength(width);
    const display = e.nodeByKey.get("display")!.state;
    expect(display.fbWritten!.every((v) => v === 1)).toBe(true);
    expect(display.fbWriteVersion).toBe(256);
    expect(trace.bus.filter((b) => b.action === "Wait").map((e) => e.tick)).toEqual([
      75, 77, 79, 81,
    ]);
    expect(trace.bus.filter((b) => b.action === "Fill").map((e) => e.address)).toEqual(
      Array.from({ length: 16 }, (_, i) => i),
    );
    expect(trace.bus.every((event) => event.tick <= trace.end)).toBe(true);
    for (let i = 0; i < 4; i++)
      expect(e.nodeByKey.get("main/decode/regs/file1/r" + (i + 1))!.state.q).toBe(waveform[i]);
    const px = trace.pixels[135]!;
    expect(px).toMatchObject({ x: 7, y: 8, register: 3, gate: 0, value: 0, expected: 3 });
    expect(px.row.store).toMatchObject({ pc: 68, value: 0x4102, producer: { pc: 64 } });
    expect(px.row.steps.map((s) => s.result[7])).toEqual([0, 2, 0, 3]);
    const path = lanePath(width, 7, 8);
    expect(findChips(p, "Lane " + (135 % width))[0]?.path.map((part) => part.id)).toEqual(path);
    replayTo(e, px.tick - 1);
    expect(e.v[e.instanceOutput(path, "R", "q")]).toBe(3);
    expect(e.v[e.instanceOutput(path, "ink", "o")]).toBe(0);
    const cpu = readRom(p, "ifetch", "program");
    cpu[16] = cpu[16]! ^ 128;
    const fixed = writeRom(p, "ifetch", "program", cpu);
    e.compile(fixed, fixed.main);
    const next = renderFrame(fixed, e);
    expect(next.fault).toBeUndefined();
    expect(next.differences).toEqual([]);
    expect(next.pixels[135]?.value).toBe(3);
    expect(next.pixels.every((px) => px?.gate === px?.value)).toBe(true);
  },
  20000,
);

it("round trips both assembly listings and rejects invalid operands", () => {
  const words = uploadProgram(waveform);
  expect(assembleUpload(words.map(cpuLine).join("\n"))).toEqual(words);
  expect(assembleShader(assembleShader(defaultKernel).map(shaderLine).join("\n"))).toEqual(
    assembleShader(defaultKernel),
  );
  expect(() => assembleShader("mov x")).toThrow(/four/);
  expect(() => assembleShader("mov x\nadd foo\nxor y\nand 2")).toThrow(/Line 2/);
  expect(() => assembleUpload("addiu $32, $0, 1")).toThrow(/Line 1/);
  expect(() => assembleUpload("sw $t0, 0x10000($0)")).toThrow(/immediate/);
});
it("reprograms real SIMD lanes and reports a missing launch", () => {
  const p = buildPixelComputer(false, "mov x\nxor y\nand 3\nadd 4", 64);
  const e = new Engine();
  e.compile(p, p.main);
  const frame = renderFrame(p, e);
  expect(frame.fault).toBeUndefined();
  expect(frame.differences).toEqual([]);
  expect(frame.pixels[135]?.row.steps.map((s) => s.result[7])).toEqual([7, 7, 3, 7]);
  expect(frame.pixels[135]?.value).toBe(7);
  const stopped = writeRom(p, "ifetch", "program", [0x1000ffff]);
  e.compile(stopped, p.main);
  expect(renderFrame(stopped, e).fault).toContain("incomplete");
});
it("keeps the machine editable through save and reload with straight top-level buses", () => {
  const p = buildPixelComputer(true, defaultKernel, 256);
  const read = readProject(JSON.parse(JSON.stringify(p)));
  if (!read.ok) throw Error(read.reason);
  const project = read.project;
  const c = project.circuits[project.main]!;
  const scene = buildScene(c, project);
  expect(scene.parts.map((q) => [q.x1 - q.x0, q.y1 - q.y0])).toEqual(Array(6).fill([16, 16]));
  expect(scene.wires).toHaveLength(21);
  expect(scene.wires.every((w) => !w.mismatch && w.pts.length === 2)).toBe(true);
  for (const sheet of Object.values(project.circuits)) {
    const parts = sheet.parts.map((part) => ({ ...part, ...partGeom(part, project) }));
    for (const [i, a] of parts.entries())
      for (const b of parts.slice(i + 1)) {
        if (a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h)
          throw Error(sheet.name + " overlaps " + a.id + " and " + b.id);
      }
  }
  const e = new Engine();
  e.compile(project, project.main);
  expect(renderFrame(project, e).differences).toEqual([135]);
});

it("checks a shader that accumulates across tiles, including masked pixels", () => {
  const p = buildPixelComputer(false, "add 1\nadd 0\nadd 0\nadd 0", 64);
  const e = new Engine();
  e.compile(p, p.main);
  const frame = renderFrame(p, e);
  expect(frame.fault).toBeUndefined();
  expect(frame.differences).toEqual([]);
  expect(frame.pixels[135]).toMatchObject({ register: 3, value: 3, expected: 3 });
});

it("keeps the reference image and repair target of earlier saved GPU boards", () => {
  const p = buildPixelComputer(false, "mov y\nadd 1\nand 3\nadd 4");
  const display = p.circuits[p.main]!.parts.find((part) => part.id === "display")!;
  delete display.props.pattern;
  const rows = referenceMasks(p).slice();
  expect(rows[8]).toBe(0x3ffc);
  rows[8] = 0x3f7c;
  const restored = writeRom(p, "ifetch", "program", uploadProgram(rows));
  const sim = new Engine();
  sim.compile(restored, restored.main);
  const frame = renderFrame(restored, sim);
  expect(frame.differences).toEqual([135]);
  expect(frame.pixels[135]).toMatchObject({ value: 0, expected: 5 });
});

it("replays a real row upload and drives both processors from one oscillator", () => {
  const p = buildPixelComputer();
  const e = new Engine(new Timeline());
  e.compile(p, p.main);
  const frame = renderFrame(p, e);
  expect(e.nodeByKey.get("sram/ram")!.state.mem![8]).toBe(0x4102);
  const trace = () => machinePaths(p, e, "task/clocks")!.paths[0]!;
  expect(trace().caption).toBe("CPU clock low · GPU clock high");
  expect([...trace().clocks!.cpu]).toEqual([0, 1, 0, 1, 0, 1, 0, 1, 0]);
  expect([...trace().clocks!.gpu]).toEqual([1, 1, 0, 0, 1, 1, 0, 0, 1]);
  e.tick();
  expect(trace().caption).toBe("CPU clock high · GPU clock high");
  e.tick();
  expect([...trace().clocks!.gpu]).toEqual([0, 0, 1, 1, 0, 0, 1, 1, 0]);
  expect(e.timeline!.seekEdge(e, frame.end)).toBe(true);
  expect(trace().caption).toBe("CPU clock low · GPU clock high");
  const store = frame.pixels[135]!.row.store!;
  replayTo(e, store.tick - 1, frame);
  const bus = machinePaths(p, e, "task/upload")!.paths[0]!;
  expect(bus.caption).toBe("RAM word 8");
  expect([...bus.readings!.values()]).toEqual(["16642", "Data 16642", "Word 8", "Write 1"]);
  expect(
    Object.values(p.circuits)
      .flatMap((c) => c.parts)
      .filter((q) => q.kind === "clock")
      .map((q) => q.id),
  ).toEqual(["osc"]);
  const levels: number[][] = [];
  for (let tick = 0; tick < 5; tick++) {
    replayTo(e, tick, frame);
    levels.push(["CPU", "GPU"].map((pin) => e.v[e.netAt("timing", pin, "out")]));
  }
  expect(levels).toEqual([
    [0, 0],
    [1, 0],
    [0, 1],
    [1, 1],
    [0, 0],
  ]);
});

it("centres the waveform with rotational symmetry while keeping the original saved masks", () => {
  for (let i = 0; i < 256; i++) {
    const bit = (j: number) => (waveform[j >> 4]! >>> (j % 16)) & 1;
    expect(bit(i)).toBe(bit(255 - i));
  }
  const p = buildPixelComputer(false, defaultKernel, 16, true);
  const display = p.circuits[p.main]!.parts.find((q) => q.id === "display")!;
  display.props.pattern = "wave";
  expect(referenceMasks(p)[13]).toBe(0x1c00);
  const original = writeRom(p, "ifetch", "program", uploadProgram(referenceMasks(p)));
  const sim = new Engine();
  sim.compile(original, original.main);
  expect(renderFrame(original, sim).differences).toEqual([]);
});
