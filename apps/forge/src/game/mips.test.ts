import { it, expect } from "vitest";
import { planTuning } from "../model/plan";
import { buildPipelineCpu } from "./pipelineCpu";
import { buildScene } from "../canvas/scene";
import { boxesOverlap } from "../canvas/freeSpot";
import { partBounds } from "../model/geometry";
import { programTrace } from "./mipsTrace";
import { buildMips, sampleMips, explainMips, instruction, sumProgram } from "./mips";
import { Engine } from "../sim/engine";
import { readProject } from "../state/share";
it("executes a loop, stores 15, loads it back and branches to itself after a file round trip", () => {
  const result = readProject(JSON.parse(JSON.stringify(buildMips())));
  if (!result.ok) throw new Error(result.reason);
  const e = new Engine();
  e.compile(result.project, result.project.main);
  const pcs = [];
  for (let i = 0; i < 21; i++) {
    const frame = sampleMips(e);
    pcs.push(frame.pc);
    expect(explainMips(frame).error).toBeFalsy();
    expect(frame.ir).not.toBeNull();
    e.tick();
    e.tick();
  }
  expect(pcs).toEqual([0, 4, ...Array(5).fill([8, 12, 16]).flat(), 20, 24, 28, 28]);
  expect(sampleMips(e).registers.slice(8, 11)).toEqual([0, 15, 15]);
});

it("uses one shared slice and keeps all component bodies separate", () => {
  const p = buildMips();
  expect(p.circuits.bank!.parts.filter((part) => part.props.circuit === "slice")).toHaveLength(4);
  const overlaps = [];
  for (const c of Object.values(p.circuits)) {
    for (const [i, a] of c.parts.entries())
      for (const b of c.parts.slice(i + 1))
        if (boxesOverlap(partBounds(a, p), partBounds(b, p)))
          overlaps.push(c.id + " " + a.id + " " + b.id);
  }
  expect(overlaps).toEqual([]);
});
it("preserves zero and wraps words for arithmetic and bitwise operations", () => {
  const r = (a: number, b: number, d: number, fn: number) => (a << 21) | (b << 16) | (d << 11) | fn;
  const p = buildMips([
    0x2400ffff,
    0x241fffff,
    0x24080005,
    r(31, 8, 1, 33),
    r(8, 31, 2, 35),
    r(31, 8, 3, 36),
    r(31, 8, 4, 37),
    r(31, 8, 5, 38),
  ]);
  const e = new Engine();
  e.compile(p, p.main);
  for (let i = 0; i < 8; i++) {
    expect(explainMips(sampleMips(e)).error).toBeFalsy();
    e.tick();
    e.tick();
  }
  expect(sampleMips(e).registers.slice(0, 6)).toEqual([0, 4, 6, 5, 0xffffffff, 0xfffffffa]);
});

it.each([
  ["MIPS", buildMips],
  ["pipelined MIPS", buildPipelineCpu],
] as const)("keeps %s wires on clear, separate tracks", (_, build) => {
  const project = build();
  const pipelined = build === buildPipelineCpu;
  const budget = planTuning.detourBudgetMs;
  planTuning.detourBudgetMs = Infinity;
  try {
    for (const circuit of Object.values(project.circuits)) {
      const scene = buildScene(circuit, project, undefined, true);
      // The two 8:1 read multiplexers require 28 crossovers in the fan-out.
      const stageLimits: Record<string, number> = {
        main: 29,
        decode: 51,
        alu: 70,
        dependencies: 12,
      };
      const limit = pipelined ? stageLimits[circuit.id] : undefined;
      expect(scene.hops.length, circuit.id).toBeLessThanOrEqual(limit ?? 28);
      if (pipelined && circuit.id === "main") {
        const forward = scene.wires.filter((w) => w.pts[0]!.x < w.pts.at(-1)!.x);
        expect(forward).toHaveLength(17);
        for (const { pts, wire } of scene.wires)
          expect(pts, wire.id).toHaveLength(pts[0]!.x < pts.at(-1)!.x ? 2 : 6);
      }
      if (circuit.id === "dependencies") {
        const control = scene.wires.filter((w) => w.wire.from.part === "rule");
        expect(control).toHaveLength(2);
        for (const { pts } of control) expect(pts).toHaveLength(3);
        const ids = new Set(control.map((w) => w.wire.id));
        expect(scene.hops.some((h) => ids.has(h.over) || ids.has(h.under))).toBe(false);
      }
      if (
        [
          ...(pipelined ? [] : ["main"]),
          "indices",
          "fields",
          "extend",
          "wordIndex",
          "byteAddress",
          "offset",
          "data",
        ].includes(circuit.id)
      )
        expect(scene.hops, circuit.id).toHaveLength(0);
      const lanes = new Map<string, { lo: number; hi: number; src: string }[]>();
      for (const { wire, pts } of scene.wires) {
        const src = wire.from.part + "." + wire.from.pin;
        for (let i = 1; i < pts.length; i++) {
          const a = pts[i - 1]!,
            b = pts[i]!,
            horizontal = a.y === b.y;
          const name = circuit.id + " " + wire.id;
          expect(horizontal || a.x === b.x, name).toBe(true);
          const x0 = Math.min(a.x, b.x),
            x1 = Math.max(a.x, b.x),
            y0 = Math.min(a.y, b.y),
            y1 = Math.max(a.y, b.y);
          const obstruction = scene.parts.find(
            (p) => x1 > p.x0 && x0 < p.x1 && y1 > p.y0 && y0 < p.y1,
          );
          expect(obstruction?.part.id, name).toBeUndefined();
          const key = horizontal ? "y" + a.y : "x" + a.x;
          const lo = horizontal ? x0 : y0,
            hi = horizontal ? x1 : y1;
          const lane = lanes.get(key) ?? [];
          expect(
            lane.find((r) => r.src !== src && r.lo < hi && r.hi > lo),
            name,
          ).toBeUndefined();
          lane.push({ src, lo, hi });
          lanes.set(key, lane);
        }
      }
    }
  } finally {
    planTuning.detourBudgetMs = budget;
  }
});

it("plots each pass through a loop and ends on the first unconditional self-branch", () => {
  expect(programTrace(buildMips())).toEqual([
    0, 4, 8, 12, 16, 8, 12, 16, 8, 12, 16, 8, 12, 16, 8, 12, 16, 20, 24, 28,
  ]);
  expect(programTrace(buildMips([0x1400ffff, 0x1000ffff]))).toEqual([0, 4]);
  expect(programTrace(buildMips([0x24080005, 0x1000fffe]))).toHaveLength(128);
});

it("maps each operand to the register port it uses, including memory addressing", () => {
  const tokens = sumProgram.map((word) =>
    instruction(word).operands.filter((o) => typeof o !== "string"),
  );
  expect(tokens[2]).toEqual([
    { port: "write", register: 9 },
    { port: "A", register: 9 },
    { port: "B", register: 8 },
  ]);
  expect(tokens[5]).toEqual([
    { port: "B", register: 9 },
    { port: "A", register: 0 },
  ]);
  expect(tokens[6]).toEqual([
    { port: "write", register: 10 },
    { port: "A", register: 0 },
  ]);
  expect(instruction(sumProgram[5]!).args).toEqual("$t1, 0($0)");
});
