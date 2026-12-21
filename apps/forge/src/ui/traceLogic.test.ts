import { expect, it } from "vitest";
import { buildHalfAdder } from "../game/examples";
import { traceOutput, outputCases, closestChange } from "./traceLogic";

it("follows only Carry's three wires and finds minimum switch changes", () => {
  const project = buildHalfAdder();
  const c = project.circuits[project.main]!;
  const carry = c.parts.find((p) => p.label === "Carry")!;
  const path = traceOutput(c, carry.id)!;
  expect(path.path.map((p) => p.label || p.kind)).toEqual(["Carry", "and", "A", "B"]);
  expect(path.wires).toHaveLength(3);
  const data = outputCases(project, carry.id)!;
  expect(closestChange(data, [1, 0], 0)).toEqual([1, 1]);
  expect(closestChange(data, [0, 0], 0)).toEqual([1, 1]);
  expect(closestChange(data, [1, 1], 1)?.filter(Boolean)).toHaveLength(1);
  expect(closestChange(data, [1, 1], 0)).toBeNull();
});
it("does not invent an explanation for a disconnected light or enumerate large boards", () => {
  const project = buildHalfAdder();
  const c = project.circuits[project.main]!;
  const light = c.parts.find((p) => p.kind === "led")!;
  c.wires = c.wires.filter((w) => w.to.part !== light.id);
  expect(traceOutput(c, light.id)?.wires).toEqual([]);
  expect(traceOutput(c, c.parts[0]!.id)).toBeNull();
  for (let i = 0; i < 5; i++) c.parts.push({ ...c.parts[0]!, id: "extra" + i });
  expect(outputCases(project, light.id)).toBeNull();
});

it("keeps different output pins of one chip distinct and explores small hierarchical designs", () => {
  const project = buildHalfAdder();
  const chip = project.circuits[project.main]!;
  const [a, b] = chip.parts.filter((p) => p.kind === "switch");
  const [sum, carry] = chip.parts.filter((p) => p.kind === "led");
  const instance = { ...a!, id: "adder", kind: "chip", props: { circuit: chip.id } };
  const gate = { ...a!, id: "gate", kind: "or", props: { inputs: 2 } };
  const light = { ...sum!, id: "light" };
  const outer = {
    ...chip,
    id: "outer",
    parts: [a!, b!, instance, gate, light],
    wires: [
      { id: "a", from: { part: a!.id, pin: "o" }, to: { part: "adder", pin: a!.id } },
      { id: "b", from: { part: b!.id, pin: "o" }, to: { part: "adder", pin: b!.id } },
      { id: "s", from: { part: "adder", pin: sum!.id }, to: { part: "gate", pin: "i0" } },
      { id: "c", from: { part: "adder", pin: carry!.id }, to: { part: "gate", pin: "i1" } },
      { id: "y", from: { part: "gate", pin: "o" }, to: { part: "light", pin: "i" } },
    ],
  };
  project.circuits.outer = outer;
  project.main = outer.id;
  expect(outputCases(project, "light")?.rows.map((r) => r.value.v)).toEqual([0, 1, 1, 1]);
  expect(traceOutput(outer, "light")?.sources.map((s) => s.pin)).toEqual(["o", sum!.id, carry!.id]);
  instance.props.circuit = outer.id;
  expect(outputCases(project, "light")).toBeNull();
});

it("traces a multi-bit probe without suggesting a single-bit toggle", () => {
  const project = buildHalfAdder();
  const c = project.circuits[project.main]!;
  const light = c.parts.find((p) => p.kind === "led")!;
  light.kind = "probe";
  light.props.bits = 4;
  expect(traceOutput(c, light.id)?.wires).toHaveLength(3);
  expect(outputCases(project, light.id)).toBeNull();
});
