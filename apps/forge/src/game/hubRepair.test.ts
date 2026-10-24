import { describe, expect, it } from "vitest";
import type { Part, Project } from "../model/types";
import { blueprintFor, instantiate } from "./blueprints";
import { orderById } from "./hub";
import { clearWorkshopLanes, removeWidthIssues, workshopWidthIssues } from "./hubRepair";
import { inId, outId } from "./hubsim";

const EMPTY: Project = {
  id: "e",
  name: "e",
  main: "m",
  circuits: { m: { id: "m", name: "m", parts: [], wires: [], notes: [] } },
  updatedAt: 0,
};

/** A returning player's workshop: half-adder lanes (1-bit) now fed by the 4-bit nibble adder supply. */
function staleWorkshop(lanes: number, healthy: number[] = []): Project {
  const add4 = orderById("add4")!;
  const half = orderById("half")!;
  const recipe = blueprintFor(half, EMPTY, new Set(["xor", "and"]))!;
  const parts: Part[] = [];
  const wires = [];
  for (let lane = 0; lane < lanes; lane++) {
    for (const io of add4.inputs)
      parts.push({ id: inId(lane, io.label), kind: "number", x: -24, y: lane * 9, rot: 0, props: { bits: io.bits }, locked: true });
    for (const io of add4.outputs)
      parts.push({
        id: outId(lane, io.label),
        kind: io.bits > 1 ? "probe" : "led",
        x: 18,
        y: lane * 9,
        rot: 0,
        props: io.bits > 1 ? { bits: io.bits } : {},
        locked: true,
      });
    if (healthy.includes(lane)) {
      parts.push({ id: `ok${lane}`, kind: "add", x: 0, y: lane * 9, rot: 0, props: { bits: 4 } });
      wires.push(
        { id: `okA${lane}`, from: { part: inId(lane, "A"), pin: "o" }, to: { part: `ok${lane}`, pin: "a" } },
        { id: `okB${lane}`, from: { part: inId(lane, "B"), pin: "o" }, to: { part: `ok${lane}`, pin: "b" } },
        { id: `okS${lane}`, from: { part: `ok${lane}`, pin: "s" }, to: { part: outId(lane, "S"), pin: "i" } },
        { id: `okC${lane}`, from: { part: `ok${lane}`, pin: "co" }, to: { part: outId(lane, "C"), pin: "i" } },
      );
      continue;
    }
    const inst = instantiate(recipe, lane, -6, lane * 9, "old_");
    parts.push(...inst.parts);
    wires.push(...inst.wires);
  }
  return { ...EMPTY, circuits: { m: { id: "m", name: "m", parts, wires, notes: [] } } };
}

describe("workshop width repair", () => {
  it("finds every 4 → 1 wire and the lanes they belong to", () => {
    const project = staleWorkshop(2);
    const report = workshopWidthIssues(project, 2);
    expect(report.lanes).toEqual([0, 1]);
    expect(report.typical).toEqual({ from: 4, to: 1 });
    // XOR and AND each take A and B (4 wires), and XOR's 1-bit sum feeds the 4-bit S probe.
    expect(report.issues.filter((issue) => issue.lane === 0)).toHaveLength(5);
  });

  it("reports nothing for a workshop that fits", () => {
    expect(workshopWidthIssues(staleWorkshop(2, [0, 1]), 2).issues).toEqual([]);
  });

  it("removing broken wires keeps every part and every wire that fits", () => {
    const project = staleWorkshop(1);
    const circuit = project.circuits.m!;
    const report = workshopWidthIssues(project, 1);
    const next = removeWidthIssues(circuit, report);
    expect(next.parts).toEqual(circuit.parts);
    expect(next.wires).toHaveLength(circuit.wires.length - report.issues.length);
    expect(workshopWidthIssues({ ...project, circuits: { m: next } }, 1).issues).toEqual([]);
  });

  it("clears only the broken lanes and keeps hub terminals and working lanes", () => {
    const project = staleWorkshop(3, [1]);
    const circuit = project.circuits.m!;
    const report = workshopWidthIssues(project, 3);
    expect(report.lanes).toEqual([0, 2]);
    const next = clearWorkshopLanes(circuit, report.lanes, 3);
    expect(next.parts.filter((part) => part.id.startsWith("hub_"))).toHaveLength(12);
    expect(next.parts.some((part) => part.id === "ok1")).toBe(true);
    expect(next.parts.some((part) => part.id.startsWith("old_"))).toBe(false);
    expect(next.wires.map((wire) => wire.id).sort()).toEqual(["okA1", "okB1", "okC1", "okS1"]);
  });
});
