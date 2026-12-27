import { buildRVGraphics } from "./rvGpu";
import { rvSource, programRV } from "./rvProgram";
import { expect, it } from "vitest";
import { Engine } from "../sim/engine";
import { measurePipeline } from "./architecture";
import { changeDepth, depths, setFlush } from "./depth";
import { buildDuo } from "./duo";
import { duoTrace } from "./duoTrace";
import {
  counterSettings,
  editCounter,
  machineKind,
  maskEdit,
  prefixSize,
  resizeSum,
  startInput,
} from "./machineWorkbench";
import { connections, pinKey, replaceInput } from "./mipsWorkbench";
import { buildPipelineCpu } from "./pipelineCpu";
import { buildPixelComputer } from "./pixelComputer";
import { renderFrame } from "./pixelTrace";
import { readRom, writeRom } from "./pixelProgram";
import { buildStarCatch } from "./starCatch";

it.each(depths)("checks the complete sequence of writes with %i stages", (depth) => {
  const stock = buildPipelineCpu();
  const p = changeDepth(resizeSum(stock, 12), depth);
  expect(prefixSize(stock)).toBe(8);
  expect(prefixSize(p)).toBe(12);
  const m = measurePipeline(p);
  expect(m.complete).toBe(true);
  expect(m.actual.stores.at(-1)?.text).toBe("RAM[44] ← 78");
  if (depth === 5) return;
  const broken = setFlush(p, false);
  expect(measurePipeline(broken).escaped).toBeDefined();
  expect(measurePipeline(broken).error).toBeDefined();
  const restored = setFlush(broken, true);
  expect(measurePipeline(restored).error).toBeUndefined();
  expect(prefixSize(restored)).toBe(12);
});
it("protects unrelated programs", () => {
  const p = buildPipelineCpu([0x1000ffff]);
  expect(() => resizeSum(p, 4)).toThrow();
  expect(counterSettings({ A: "ebreak", B: "ebreak" })).toBeUndefined();
  expect(machineKind(buildStarCatch())).toBeUndefined();
});
it("replays independent increments through both RV32I programs", () => {
  const p = editCounter(buildDuo(), { A: 4, B: 3, ordered: false });
  const race = duoTrace(p);
  expect(race.result).toBe(3);
  expect(race.issue?.cause?.value).toBe(0);
  const settings = counterSettings(race.source)!;
  expect(settings).toEqual({ A: 4, B: 3, ordered: false });
  const fixed = duoTrace(editCounter(p, { ...settings, ordered: true }));
  expect(fixed.issue).toBeUndefined();
  expect(fixed.complete).toBe(true);
  expect(fixed.result).toBe(7);
  expect(fixed.events.find((e) => e.side === "B" && !e.store && e.address === 0)?.value).toBe(4);
});
it.each([16, 64, 256] as const)(
  "changes only the mask bit feeding the selected pixel with %i lanes",
  (width) => {
    const p = buildPixelComputer(true, undefined, width);
    const e = new Engine();
    e.compile(p, p.main);
    const frame = renderFrame(p, e);
    const pixel = frame.pixels[135]!;
    const mask = maskEdit(p, pixel)!;
    expect(mask.wrong).toBe(true);
    const fixed = mask.toggle();
    expect(mask.toggle()).toEqual(fixed);
    e.compile(fixed, fixed.main);
    expect(renderFrame(fixed, e).differences).toEqual([]);
    expect(readRom(fixed, "sequencer", "shader")).toEqual(readRom(p, "sequencer", "shader"));
    expect(maskEdit(writeRom(p, "ifetch", "program", [0]), pixel)).toBeUndefined();
  },
);
it.each([
  () => changeDepth(buildPipelineCpu(), 8),
  () => buildDuo(),
  () => buildPixelComputer(false, undefined, 256),
])("restores just the chosen connection on machine %#", (build) => {
  const p = build(),
    kind = machineKind(p)!;
  const inputs = connections(p);
  expect(inputs.filter((i) => i.changed)).toHaveLength(0);
  const { expected } = inputs.find((i) => pinKey(i.expected.to) === startInput[kind])!;
  const c = replaceInput(p, expected.to, null, "unused");
  const next = { ...p, circuits: { ...p.circuits, [p.main]: c } };
  const changed = connections(next).filter((i) => i.changed);
  expect(changed).toHaveLength(1);
  expect(changed[0]?.canRestore).toBe(true);
  const restored = replaceInput(next, expected.to, expected.from, "restored");
  expect(
    connections({ ...p, circuits: { ...p.circuits, [p.main]: restored } }).some((i) => i.changed),
  ).toBe(false);
  expect(restored.wires.slice(0, -1)).toEqual(c.wires);
});

it("reassembles a multi-instruction RV32I mask and leaves custom uploads alone", () => {
  const p = buildRVGraphics();
  const e = new Engine();
  e.compile(p, p.main);
  const start = renderFrame(p, e);
  const hidden = maskEdit(p, start.pixels[135]!)!.toggle();
  e.compile(hidden, hidden.main);
  const frame = renderFrame(hidden, e);
  expect(frame.differences).toEqual([135]);
  expect(rvSource(maskEdit(hidden, frame.pixels[135]!)!.toggle())).toEqual(rvSource(p));
  const custom = programRV(p, rvSource(p) + "\n# Custom");
  e.compile(custom, custom.main);
  expect(maskEdit(custom, renderFrame(custom, e).pixels[135]!)).toBeUndefined();
});
