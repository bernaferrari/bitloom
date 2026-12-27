import { describe, expect, it } from "vitest";
import { Engine } from "./engine";
import { readWatch, SignalWatchRecorder, WATCH_HISTORY_LIMIT, WATCH_LIMIT, type SignalWatch } from "./watches";
import type { Circuit, Part, Project } from "../model/types";

const part = (id: string, kind: string, props: Part["props"] = {}): Part => ({ id, kind, props, x: 0, y: 0, rot: 0 });
const wire = (from: string, pin: string, to: string, input: string) => ({ id: `${from}:${pin}-${to}:${input}`, from: { part: from, pin }, to: { part: to, pin: input } });
function instanceProject(): Project {
  const child: Circuit = { id: "child", name: "Register", isChip: true, notes: [], parts: [part("d", "number", { bits: 4 }), part("clock", "switch"), part("reg", "reg", { bits: 4 }), part("q", "probe", { bits: 4 })], wires: [wire("d", "o", "reg", "d"), wire("clock", "o", "reg", "clk"), wire("reg", "q", "q", "i")] };
  const main: Circuit = { id: "m", name: "m", notes: [], parts: [part("leftData", "const", { bits: 4, value: 9 }), part("rightData", "const", { bits: 4, value: 2 }), part("clock", "clock"), part("left", "chip", { circuit: "child" }), part("right", "chip", { circuit: "child" })], wires: [wire("leftData", "o", "left", "d"), wire("rightData", "o", "right", "d"), wire("clock", "o", "left", "clock"), wire("clock", "o", "right", "clock")] };
  return { id: "p", name: "p", main: "m", updatedAt: 0, circuits: { m: main, child } };
}
const watch = (key: string): SignalWatch => ({ rootId: "m", key, pinId: "q", dir: "out", label: key });

describe("canonical signal watches", () => {
  it("keeps exact occurrence identity across view changes and recompiles", () => {
    const engine = new Engine();
    const p = instanceProject();
    engine.compile(p, "m");
    engine.tick();
    expect(readWatch(engine, watch("left/reg"))).toMatchObject({ v: 9, u: 0, width: 4, available: true });
    engine.setViewPath(["right"]);
    expect(readWatch(engine, watch("left/reg"))).toMatchObject({ v: 9, available: true });
    expect(readWatch(engine, watch("right/reg"))).toMatchObject({ v: 2, available: true });
    engine.compile(structuredClone(p), "m");
    expect(readWatch(engine, watch("left/reg"))).toMatchObject({ v: 9, available: true });
    expect(readWatch(engine, { ...watch("left/reg"), rootId: "child" }).available).toBe(false);
    expect(readWatch(engine, watch("removed/reg")).available).toBe(false);
  });

  it("reads pulled and floating inputs without substituting a definite zero", () => {
    const engine = new Engine();
    engine.compile(instanceProject(), "m");
    expect(readWatch(engine, { ...watch("left/reg"), dir: "in", pinId: "en" })).toMatchObject({ v: 1, u: 0 });
    const changed = instanceProject();
    changed.circuits.child!.wires = changed.circuits.child!.wires.filter((wire) => wire.to.pin !== "d");
    engine.compile(changed, "m");
    expect(readWatch(engine, { ...watch("left/reg"), dir: "in", pinId: "d" })).toMatchObject({ v: 0, u: 15 });
  });

  it("bounds observations, deduplicates unchanged updates, and starts a new history after reset", () => {
    const engine = new Engine();
    engine.compile(instanceProject(), "m");
    const recorder = new SignalWatchRecorder(engine);
    recorder.selectProject("p");
    recorder.sample();
    expect(recorder.history).toHaveLength(0);
    recorder.add(watch("left/reg"));
    recorder.sample();
    expect(recorder.history).toHaveLength(1);
    for (let i = 0; i < WATCH_HISTORY_LIMIT + 25; i++) { engine.tick(); recorder.sample(); }
    expect(recorder.history).toHaveLength(WATCH_HISTORY_LIMIT);
    const observation = recorder.history.at(-1)!;
    expect(observation.tick).toBe(engine.ticks);
    engine.reset();
    recorder.sample();
    expect(recorder.history).toHaveLength(1);
    expect(recorder.history[0]!.tick).toBe(0);
    expect(observation.tick).toBe(WATCH_HISTORY_LIMIT + 25);
  });

  it("persists only bounded watch specifications per project and tolerates corrupt preferences", () => {
    const saved = new Map<string, string>();
    const persistence = { getItem: (key: string) => saved.get(key) ?? null, setItem: (key: string, value: string) => { saved.set(key, value); } };
    const engine = new Engine();
    engine.compile(instanceProject(), "m");
    const first = new SignalWatchRecorder(engine, persistence);
    first.selectProject("p");
    for (let i = 0; i < WATCH_LIMIT; i++) expect(first.add(watch(`instance${i}/reg`))).toBe(true);
    expect(first.add(watch("extra/reg"))).toBe(false);
    expect(first.add(watch("instance0/reg"))).toBe(false);
    const next = new SignalWatchRecorder(engine, persistence);
    next.selectProject("p");
    expect(next.watches).toEqual(first.watches);
    expect(JSON.parse(saved.get("forge:watches:p")!)[0]).not.toHaveProperty("values");
    next.selectProject("other");
    expect(next.watches).toHaveLength(0);
    saved.set("forge:watches:broken", "{oops");
    next.selectProject("broken");
    expect(next.watches).toHaveLength(0);
  });
});

it("keeps a watch observation when only the upper word changes in the same tick", () => {
  const engine = new Engine();
  const p = instanceProject();
  p.circuits.m = { ...p.circuits.m!, parts: [part("wide", "number", { bits: 64 })], wires: [] };
  engine.compile(p, "m");
  const recorder = new SignalWatchRecorder(engine);
  recorder.add({ ...watch("wide"), pinId: "o" });
  engine.setWord("wide", 1n << 63n);
  recorder.sample();
  recorder.sample();
  expect(recorder.history).toHaveLength(2);
  expect(recorder.history[1]!.values[0]).toMatchObject({ v: 0, high: 0x80000000 });
});
