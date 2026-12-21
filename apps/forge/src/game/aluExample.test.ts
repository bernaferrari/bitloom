import { describe, expect, it } from "vitest";
import { partGeom } from "../model/library";
import { Engine } from "../sim/engine";
import { buildMiniAluProject } from "./aluExample";

describe("inspectable Mini ALU", () => {
  it("adds and compares every pair of four-bit operands through actual gate cells", () => {
    const project = buildMiniAluProject(), engine = new Engine();
    engine.compile(project, project.main);
    const read = (id: string, width = 1) => engine.value(engine.netAt(id, "i", "in"), width);
    for (let a = 0; a < 16; a++) for (let b = 0; b < 16; b++) {
      engine.setInput("a", a); engine.setInput("b", b);
      expect(read("sum", 4), `${a} + ${b}`).toEqual({ v: (a + b) & 15, u: 0 });
      expect(read("carry")).toEqual({ v: (a + b) >> 4, u: 0 });
      expect(read("lt")).toEqual({ v: Number(a < b), u: 0 });
      expect(read("eq")).toEqual({ v: Number(a === b), u: 0 });
      expect(read("gt")).toEqual({ v: Number(a > b), u: 0 });
      expect(engine.oscillating).toBe(false);
    }
  });

  it("exposes one shared editable full-adder definition with width-correct boundaries", () => {
    const project = buildMiniAluProject();
    const adder = Object.values(project.circuits).find(circuit => circuit.glyph === "ADD4")!;
    const cell = Object.values(project.circuits).find(circuit => circuit.glyph === "FA")!;
    const cells = adder.parts.filter(part => part.kind === "chip");
    expect(cells).toHaveLength(4);
    expect(new Set(cells.map(part => part.props.circuit))).toEqual(new Set([cell.id]));
    expect(cell.parts.filter(part => ["xor", "and", "or"].includes(part.kind))).toHaveLength(5);
    expect(Object.values(project.circuits).flatMap(c => c.parts).some(part => part.kind === "add")).toBe(false);
    for (const circuit of Object.values(project.circuits)) for (const wire of circuit.wires) {
      const from = circuit.parts.find(part => part.id === wire.from.part)!;
      const to = circuit.parts.find(part => part.id === wire.to.part)!;
      const output = partGeom(from, project).pins.find(pin => pin.id === wire.from.pin)!;
      const input = partGeom(to, project).pins.find(pin => pin.id === wire.to.pin)!;
      expect(output.dir).toBe("out"); expect(input.dir).toBe("in"); expect(output.width).toBe(input.width);
    }
  });
});
