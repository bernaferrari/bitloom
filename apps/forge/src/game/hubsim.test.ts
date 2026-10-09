import { describe, expect, it } from "vitest";
import { HubSim, CLK_ID, inId, outId, tickMs } from "./hubsim";
import { ORDERS } from "./hub";
import { Engine } from "../sim/engine";
import type { Part, Project, Wire } from "../model/types";

const order = (id: string) => ORDERS.find((o) => o.id === id)!;
let n = 0;
const W = (a: string, ap: string, b: string, bp: string): Wire => ({ id: `w${n++}`, from: { part: a, pin: ap }, to: { part: b, pin: bp } });
const P = (id: string, kind: string, props: Part["props"] = {}): Part => ({ id, kind, x: 0, y: n++ * 4, rot: 0, props });

function hubProject(parts: Part[], wires: Wire[], lanes = 1, withClock = false): Project {
  const o = order("xor");
  const hub: Part[] = [];
  for (let l = 0; l < lanes; l++) {
    o.inputs.forEach((io) => hub.push(P(inId(l, io.label), "switch")));
    o.outputs.forEach((io) => hub.push(P(outId(l, io.label), "led")));
  }
  if (withClock) hub.push(P(CLK_ID, "switch"));
  return { id: "p", name: "p", main: "m", circuits: { m: { id: "m", name: "m", parts: [...hub, ...parts], wires, notes: [] } }, updatedAt: 0 };
}

function run(p: Project, ticks: number, lanes = 1, clock = false) {
  const e = new Engine();
  e.compile(p, "m");
  const sim = new HubSim(order("xor"), lanes);
  let delivered = 0;
  const statuses: string[] = [];
  for (let t = 0; t < ticks; t++) {
    const r = sim.tick(e, Array(lanes).fill(true), clock);
    delivered += r.delivered.length;
    statuses.push(r.status.join(","));
  }
  return { delivered, statuses, sim, e };
}

describe("hub simulation", () => {
  it("a correct combinational lane delivers every tick", () => {
    const p = hubProject([P("x", "xor")], [W(inId(0, "A"), "o", "x", "i0"), W(inId(0, "B"), "o", "x", "i1"), W("x", "o", outId(0, "Y"), "i")]);
    expect(run(p, 40).delivered).toBe(40 - 2); // the first 2 items earn trust
  });

  it("a wrong combinational lane never delivers, and explains why", () => {
    const p = hubProject([P("x", "and")], [W(inId(0, "A"), "o", "x", "i0"), W(inId(0, "B"), "o", "x", "i1"), W("x", "o", outId(0, "Y"), "i")]);
    const r = run(p, 60);
    // AND agrees with XOR whenever both inputs are 0, but a wrong design must not farm deliveries
    expect(r.delivered).toBeLessThan(6);
    expect(r.sim.lanes[0]!.lastBad).toBeDefined();
  });

  it("a pipelined lane (2 register stages) locks on and keeps delivering", () => {
    const parts = [P("x", "xor"), P("r1", "dff"), P("r2", "dff")];
    const wires = [
      W(inId(0, "A"), "o", "x", "i0"),
      W(inId(0, "B"), "o", "x", "i1"),
      W("x", "o", "r1", "d"),
      W("r1", "q", "r2", "d"),
      W(CLK_ID, "o", "r1", "clk"),
      W(CLK_ID, "o", "r2", "clk"),
      W("r2", "q", outId(0, "Y"), "i"),
    ];
    const r = run(hubProject(parts, wires, 1, true), 80, 1, true);
    expect(r.sim.lanes[0]!.latency).toBe(1);
    expect(r.delivered).toBeGreaterThan(65);
  });

  it("more lanes deliver proportionally more", () => {
    const parts: Part[] = [];
    const wires: Wire[] = [];
    for (let l = 0; l < 4; l++) {
      parts.push(P(`x${l}`, "xor"));
      wires.push(W(inId(l, "A"), "o", `x${l}`, "i0"), W(inId(l, "B"), "o", `x${l}`, "i1"), W(`x${l}`, "o", outId(l, "Y"), "i"));
    }
    expect(run(hubProject(parts, wires, 4), 20, 4).delivered).toBe(4 * 18);
  });

  it("deeper logic ticks slower — the critical path sets the factory speed", () => {
    expect(tickMs(1)).toBeLessThan(tickMs(10));
  });
});

import { laneCost } from "./hubsim";

describe("per-lane cost", () => {
  it("counts only the parts feeding a lane, including gates inside chips", () => {
    const parts = [P("x", "xor"), P("junk1", "and"), P("junk2", "or")];
    const wires = [W(inId(0, "A"), "o", "x", "i0"), W(inId(0, "B"), "o", "x", "i1"), W("x", "o", outId(0, "Y"), "i"), W("junk1", "o", "junk2", "i0")];
    const p = hubProject(parts, wires);
    expect(laneCost(p, 0)).toMatchObject({ gates: 1, critical: 1, parts: 1 });
    // a NAND-built XOR inside a chip costs 4 gates and 3 delays
    const chip = {
      id: "cx",
      name: "XOR",
      isChip: true,
      parts: [P("ia", "switch"), P("ib", "switch"), P("m", "nand"), P("a", "nand"), P("b", "nand"), P("g", "nand"), P("oy", "led")].map((q, i) => ({ ...q, label: ["A", "B", "", "", "", "", "Y"][i] })),
      wires: [W("ia", "o", "m", "i0"), W("ib", "o", "m", "i1"), W("ia", "o", "a", "i0"), W("m", "o", "a", "i1"), W("m", "o", "b", "i0"), W("ib", "o", "b", "i1"), W("a", "o", "g", "i0"), W("b", "o", "g", "i1"), W("g", "o", "oy", "i")],
      notes: [],
    };
    const u = P("u", "chip", { circuit: "cx" });
    const p2 = hubProject([u], [W(inId(0, "A"), "o", "u", "ia"), W(inId(0, "B"), "o", "u", "ib"), W("u", "oy", outId(0, "Y"), "i")]);
    p2.circuits.cx = chip;
    expect(laneCost(p2, 0)).toMatchObject({ gates: 4, critical: 3 });
  });
});
