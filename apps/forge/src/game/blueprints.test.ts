import { describe, expect, it } from "vitest";
import { ORDERS, inputsFor } from "./hub";
import { blueprintCost, blueprintFor, hasPin, instantiate } from "./blueprints";
import { CLK_ID, HubSim, inId, outId } from "./hubsim";
import { LIBRARY } from "../model/library";
import { Engine } from "../sim/engine";
import type { Part, Project } from "../model/types";

const all = new Set(Object.keys(LIBRARY));
const nandOnly = new Set(["nand", "switch", "led"]);
const empty: Project = { id: "p", name: "p", main: "m", circuits: { m: { id: "m", name: "m", parts: [], wires: [], notes: [] } }, updatedAt: 0 };

function check(orderId: string, unlocked: Set<string>) {
  const o = ORDERS.find((x) => x.id === orderId)!;
  const bp = blueprintFor(o, empty, unlocked)!;
  expect(bp, `${orderId} has a blueprint`).toBeTruthy();
  const inst = instantiate(bp, 0, 0, 0, "t_");
  const hub: Part[] = [
    ...o.inputs.map((io, i) => ({ id: inId(0, io.label), kind: io.bits > 1 ? "number" : "switch", x: -20, y: i * 4, rot: 0 as const, props: (io.bits > 1 ? { bits: io.bits } : {}) as Part["props"] })),
    ...o.outputs.map((io, i) => ({ id: outId(0, io.label), kind: io.bits > 1 ? "probe" : "led", x: 20, y: i * 4, rot: 0 as const, props: (io.bits > 1 ? { bits: io.bits } : {}) as Part["props"] })),
  ];
  const p: Project = { ...empty, circuits: { m: { id: "m", name: "m", parts: [...hub, ...inst.parts], wires: inst.wires, notes: [] } } };
  for (const w of inst.wires) {
    const parts = [...hub, ...inst.parts];
    expect(hasPin(parts.find((x) => x.id === w.from.part)!, w.from.pin, p), `${orderId} pin ${w.from.part}.${w.from.pin}`).toBe(true);
    expect(hasPin(parts.find((x) => x.id === w.to.part)!, w.to.pin, p), `${orderId} pin ${w.to.part}.${w.to.pin}`).toBe(true);
  }
  const e = new Engine();
  e.compile(p, "m");
  for (let k = 0; k < 64; k++) {
    const ins = inputsFor(o, k);
    o.inputs.forEach((io, i) => e.setInput(inId(0, io.label), ins[i]!));
    const want = o.fn(ins, k);
    o.outputs.forEach((io, i) => {
      const { v, u } = e.value(e.netAt(outId(0, io.label), "i", "in"), io.bits);
      expect(u ? "X" : v, `${orderId} k=${k} ${io.label}`).toBe(want[i]);
    });
  }
  return bp;
}

function checkStream(orderId: string) {
  const o = ORDERS.find((x) => x.id === orderId)!;
  const bp = blueprintFor(o, empty, all)!;
  expect(bp, `${orderId} has a blueprint`).toBeTruthy();
  const inst = instantiate(bp, 0, 0, 0, "t_");
  const hub: Part[] = [
    ...o.inputs.map((io, i) => ({ id: inId(0, io.label), kind: io.bits > 1 ? "number" : "switch", x: -20, y: i * 4, rot: 0 as const, props: (io.bits > 1 ? { bits: io.bits } : {}) as Part["props"] })),
    ...o.outputs.map((io, i) => ({ id: outId(0, io.label), kind: io.bits > 1 ? "probe" : "led", x: 20, y: i * 4, rot: 0 as const, props: (io.bits > 1 ? { bits: io.bits } : {}) as Part["props"] })),
    { id: CLK_ID, kind: "switch", x: -20, y: -6, rot: 0 as const, props: {} },
  ];
  const p: Project = { ...empty, circuits: { m: { id: "m", name: "m", parts: [...hub, ...inst.parts], wires: inst.wires, notes: [] } } };
  const e = new Engine();
  e.compile(p, "m");
  const sim = new HubSim(o, 1);
  let delivered = 0;
  for (let t = 0; t < 60; t++) delivered += sim.tick(e, [true], true).delivered.length;
  expect(sim.lanes[0]!.latency, `${orderId} latency`).toBe(0);
  expect(delivered, `${orderId} deliveries`).toBeGreaterThan(50);
}

describe("blueprints", () => {
  for (const o of ORDERS.filter((x) => !x.stream)) it(`${o.id}: the recipe computes the order correctly`, () => check(o.id, all));
  for (const o of ORDERS.filter((x) => x.stream)) it(`${o.id}: the stateful recipe runs in the hub (clock + reset)`, () => checkStream(o.id));
  for (const id of ["invert", "and", "or", "xor"]) it(`${id}: works with NAND alone`, () => check(id, nandOnly));
  it("prefers the player's own chip when its pins match", () => {
    const o = ORDERS.find((x) => x.id === "invert")!;
    const chip = gateChip("lvl_not", "NOT", "nand", ["A"]);
    const bp = blueprintFor(o, { ...empty, circuits: { ...empty.circuits, lvl_not: chip } }, all)!;
    expect(bp.source).toBe("chip");
  });
  it("never suggests a chip that only looks right (AND has the same pins as OR)", () => {
    const o = ORDERS.find((x) => x.id === "or")!;
    const and = gateChip("lvl_and", "AND", "and", ["A", "B"]);
    const bp = blueprintFor(o, { ...empty, circuits: { ...empty.circuits, lvl_and: and } }, all)!;
    expect(bp.name).not.toBe("AND");
    expect(bp.source).toBe("parts");
  });
  it("reports a par cost", () => {
    const o = ORDERS.find((x) => x.id === "xor")!;
    const cost = blueprintCost(blueprintFor(o, empty, nandOnly)!, o, empty);
    expect(cost.gates).toBe(4);
    expect(cost.critical).toBe(3);
  });
});

function gateChip(id: string, name: string, kind: string, ins: string[]) {
  const parts: Part[] = [
    ...ins.map((l, i) => ({ id: `io_${l}`, kind: "switch", x: 0, y: i * 4, rot: 0 as const, props: {}, label: l })),
    { id: "g", kind, x: 8, y: 0, rot: 0 as const, props: {} },
    { id: "io_Y", kind: "led", x: 16, y: 0, rot: 0 as const, props: {}, label: "Y" },
  ];
  const wires = [
    ...ins.flatMap((l, i) => (ins.length === 1 ? [`i0`, `i1`] : [`i${i}`]).map((pin, j) => ({ id: `w${l}${j}`, from: { part: `io_${l}`, pin: "o" }, to: { part: "g", pin } }))),
    { id: "wy", from: { part: "g", pin: "o" }, to: { part: "io_Y", pin: "i" } },
  ];
  return { id, name, isChip: true, parts, wires, notes: [] };
}
