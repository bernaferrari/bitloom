import { expect, it } from "vitest";
import { EXAMPLES } from "./examples";
import { Engine } from "../sim/engine";

it("opens the relay lab in 3D and keeps each gate's controls independent", () => {
  const example = EXAMPLES.find(item => item.id === "relay-lab")!;
  expect(example.initialView).toBe("3d");
  const project = example.build(), circuit = project.circuits[project.main]!;
  const engine = new Engine(); engine.compile(project, project.main);
  const output = (kind: string) => { const gate = circuit.parts.find(part => part.kind === kind)!; return engine.value(engine.netAt(gate.id, "o", "out"), 1); };
  expect([output("and"), output("or"), output("not")]).toEqual([{ v: 0, u: 0 }, { v: 0, u: 0 }, { v: 1, u: 0 }]);
  const and = circuit.parts.find(part => part.kind === "and")!;
  const controls = circuit.wires.filter(wire => wire.to.part === and.id);
  expect(controls).toHaveLength(2);
  controls.forEach(wire => engine.setInput(wire.from.part, 1));
  expect([output("and"), output("or"), output("not")]).toEqual([{ v: 1, u: 0 }, { v: 0, u: 0 }, { v: 1, u: 0 }]);
});
