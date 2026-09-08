import { describe, expect, it } from "vitest";
import { parseLogisimProject } from "./project";
import { externalCircuitTopology } from "./externalTopology";

const pin = (label: string, x: number, y: number) =>
  `<comp name="Pin" loc="(${x},${y})"><a name="label" val="${label}"/></comp>`;
function nets(body: string) {
  const parsed = parseLogisimProject(
    `<project source="4.1.0"><main name="main"/><circuit name="main">${body}</circuit></project>`,
  );
  if (!parsed.ok) throw new Error("Invalid fixture");
  const circuit = parsed.project.circuits[0]!;
  const result = externalCircuitTopology(circuit);
  if (!result.ok) throw new Error(result.reason);
  const names = new Map(circuit.components.map((component) => [component.id, component.label]));
  return result.nets.map((net) => net.map((pin) => names.get(pin.componentId)).sort());
}
describe("external wire topology", () => {
  it("keeps a large set of reversed, collinear rows electrically independent", () => {
    const count = 1000;
    const body = Array.from({ length: count }, (_, index) => {
      const y = index * 20;
      return `${pin(`A${index}`, 0, y)}${pin(`B${index}`, 100, y)}<wire from="(100,${y})" to="(0,${y})"/>`;
    }).join("");
    const result = nets(body);
    expect(result).toHaveLength(count);
    for (let index = 0; index < count; index += 1) {
      expect(result[index]).toEqual([`A${index}`, `B${index}`]);
    }
  });
  it("connects bent segments and T joins at an interior endpoint", () => {
    expect(
      nets(`${pin("A", 0, 0)}${pin("B", 100, 0)}${pin("C", 50, 50)}
      <wire from="(0,0)" to="(100,0)"/><wire from="(50,0)" to="(50,50)"/>`),
    ).toEqual([["A", "B", "C"]]);
  });
  it("keeps crossing wires separate when neither ends at the crossing", () => {
    expect(
      nets(`${pin("A", 0, 50)}${pin("B", 100, 50)}${pin("C", 50, 0)}${pin("D", 50, 100)}
      <wire from="(0,50)" to="(100,50)"/><wire from="(50,0)" to="(50,100)"/>`),
    ).toEqual([
      ["A", "B"],
      ["C", "D"],
    ]);
  });
});
