import { describe, expect, it } from "vitest";
import { LIBRARY } from "../model/library";
import type { Part, Project, Wire } from "../model/types";
import { blueprintFor, instantiate } from "./blueprints";
import { ORDERS, type Order } from "./hub";
import { CLK_ID, inId, outId } from "./hubsim";
import { validateWorkshopOrder, workshopValidator } from "./workshopValidation";

const order = (id: string) => ORDERS.find((candidate) => candidate.id === id)!;
const part = (id: string, kind: string, props: Part["props"] = {}): Part => ({
  id,
  kind,
  props,
  x: 0,
  y: 0,
  rot: 0,
});
const wire = (id: string, from: string, output: string, to: string, input: string): Wire => ({
  id,
  from: { part: from, pin: output },
  to: { part: to, pin: input },
});

function projectFor(spec: Order, lanes = 1): Project {
  const parts = [part(CLK_ID, "switch")];
  for (let lane = 0; lane < lanes; lane++) {
    parts.push(
      ...spec.inputs.map((io) =>
        part(inId(lane, io.label), io.bits > 1 ? "number" : "switch", { bits: io.bits }),
      ),
    );
    parts.push(
      ...spec.outputs.map((io) =>
        part(outId(lane, io.label), io.bits > 1 ? "probe" : "led", { bits: io.bits }),
      ),
    );
  }
  return {
    id: "workshop-check",
    name: "Workshop",
    workshop: true,
    main: "main",
    circuits: { main: { id: "main", name: "Workshop", parts, wires: [], notes: [] } },
    updatedAt: 0,
  };
}

function blueprintProject(spec: Order) {
  const project = projectFor(spec);
  const blueprint = blueprintFor(spec, project, new Set(Object.keys(LIBRARY)))!;
  const build = instantiate(blueprint, 0, 0, 0, "check_");
  project.circuits.main!.parts.push(...build.parts);
  project.circuits.main!.wires.push(...build.wires);
  return project;
}

function addXorLane(project: Project, lane: number, kind = "xor") {
  const gate = `gate${lane}`;
  project.circuits.main!.parts.push(part(gate, kind));
  project.circuits.main!.wires.push(
    wire(`${gate}a`, inId(lane, "A"), "o", gate, "i0"),
    wire(`${gate}b`, inId(lane, "B"), "o", gate, "i1"),
    wire(`${gate}y`, gate, "o", outId(lane, "Y"), "i"),
  );
}

describe("Workshop concept checks", () => {
  it("checks every combinational input and accepts correct lines below an optional target", () => {
    const spec = order("add4");
    const report = validateWorkshopOrder(blueprintProject(spec), spec);
    expect(report).toMatchObject({ pass: true, cases: 256, workingLanes: [0] });
    expect(report.rate).toBeLessThan(spec.minRate!);
  });

  it("rejects an intermittent wrong answer even if it can occasionally deliver", () => {
    const spec = order("xor");
    const project = projectFor(spec);
    addXorLane(project, 0, "and");
    expect(validateWorkshopOrder(project, spec)).toMatchObject({ pass: false, cases: 4, rate: 0 });
  });

  it("keeps the captured lane ID and original specification when other lanes are unused or wrong", () => {
    const spec = order("xor");
    const project = projectFor(spec, 4);
    addXorLane(project, 0, "and");
    addXorLane(project, 2);
    const captured = workshopValidator("xor", [2]);
    expect(captured(project)).toMatchObject({ pass: true, workingLanes: [2] });
    const changed = structuredClone(project);
    changed.circuits.main!.parts.find((candidate) => candidate.id === "gate2")!.kind = "or";
    expect(captured(changed).pass).toBe(false);
    expect(workshopValidator("xor", [1])(project).pass).toBe(false);
  });

  it("does not confuse a neighboring lane's inputs with the checked lane", () => {
    const spec = order("xor");
    const project = projectFor(spec, 2);
    addXorLane(project, 0);
    project.circuits.main!.wires[0]!.from.part = inId(1, "A");
    expect(validateWorkshopOrder(project, spec).pass).toBe(false);
  });

  it("accepts a fixed clocked pipeline and rejects a missing clock connection", () => {
    const spec = order("xor");
    const project = projectFor(spec);
    addXorLane(project, 0);
    project.circuits.main!.parts.push(part("r1", "dff"), part("r2", "dff"));
    project.circuits.main!.wires = project.circuits.main!.wires.filter(
      (candidate) => candidate.id !== "gate0y",
    );
    project.circuits.main!.wires.push(
      wire("stage1", "gate0", "o", "r1", "d"),
      wire("stage2", "r1", "q", "r2", "d"),
      wire("clock1", CLK_ID, "o", "r1", "clk"),
      wire("clock2", CLK_ID, "o", "r2", "clk"),
      wire("result", "r2", "q", outId(0, "Y"), "i"),
    );
    expect(validateWorkshopOrder(project, spec).pass).toBe(true);
    project.circuits.main!.wires = project.circuits.main!.wires.filter(
      (candidate) => !candidate.id.startsWith("clock"),
    );
    expect(validateWorkshopOrder(project, spec).pass).toBe(false);
  });

  it("checks full frames and stateful production without advancing editor memory or mutating the source", () => {
    for (const id of ["frame", "acc", "detect", "pc", "cpu"]) {
      // Layout is covered separately: the plain reference recipes must be packaged to fit dies.
      const spec = { ...order(id), die: undefined };
      const project = blueprintProject(spec);
      const before = structuredClone(project);
      const report = validateWorkshopOrder(project, spec);
      expect(report, id).toMatchObject({ pass: true, cases: id === "frame" ? 256 : 144 });
      expect(project).toEqual(before);
    }
  });

  it("retains actual die constraints and cannot pass an oversized layout", () => {
    const spec = order("full");
    const project = blueprintProject(spec);
    expect(validateWorkshopOrder(project, spec)).toMatchObject({ pass: false, workingLanes: [] });
  });

  it("keeps speed upgrades separate from correctness and counts additional checked lanes", () => {
    const spec = order("xor");
    const project = projectFor(spec, 2);
    addXorLane(project, 0);
    const check = workshopValidator("xor", [0], 0.5);
    const one = check(project);
    addXorLane(project, 1);
    const two = check(project);
    expect(one.pass && two.pass).toBe(true);
    expect(two.rate).toBeCloseTo(one.rate * 2);
    expect(two.workingLanes).toEqual([0, 1]);
  });
});
