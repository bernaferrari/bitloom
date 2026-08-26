import { getComponentDef } from "@signal-foundry/components";
import { parseCircXml } from "@signal-foundry/logisim-compat";
import { netlistFromCircuit, xnor2 } from "@signal-foundry/simulator-js";
import { describe, expect, it } from "vitest";

describe("C-XNOR first-class equality gate", () => {
  it("is catalogued, elaborated, simulated, and Logisim-equivalent", () => {
    expect(getComponentDef("C-XNOR")).toMatchObject({
      typeId: "C-XNOR",
      pins: expect.arrayContaining([
        expect.objectContaining({ id: "a", direction: "in" }),
        expect.objectContaining({ id: "b", direction: "in" }),
        expect.objectContaining({ id: "y", direction: "out" }),
      ]),
    });

    const netlist = netlistFromCircuit([{ id: "equal", typeId: "C-XNOR", x: 20, y: 20 }], []);
    expect(netlist.gates).toContainEqual(expect.objectContaining({ id: "equal", kind: "XNOR" }));
    expect([
      xnor2("0", "0"),
      xnor2("0", "1"),
      xnor2("1", "0"),
      xnor2("1", "1"),
      xnor2("X", "1"),
    ]).toEqual(["1", "0", "0", "1", "X"]);

    const report = parseCircXml(`
      <project source="3.8.0" version="1.0">
        <main name="main"/>
        <circuit name="main"><comp lib="0" loc="(20,20)" name="XNOR Gate"/></circuit>
      </project>
    `);
    expect(report.ok).toBe(true);
    expect(report.placeables).toContainEqual(
      expect.objectContaining({
        name: "XNOR Gate",
        typeId: "C-XNOR",
        classification: "equivalent",
        x: 20,
        y: 20,
      }),
    );
    expect(report.placeables).not.toContainEqual(expect.objectContaining({ typeId: "C-XOR" }));
  });
});
