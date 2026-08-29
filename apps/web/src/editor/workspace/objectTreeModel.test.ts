import {
  addWire,
  createCircuitDoc,
  listComponents,
  listWires,
  placeComponent,
} from "@signal-foundry/collab";
import { createCircuitId } from "@signal-foundry/core";
import { describe, expect, it } from "vitest";
import { buildObjectTreeModel } from "./objectTreeModel";

describe("buildObjectTreeModel", () => {
  it("projects hierarchy, catalog pins, logical values, and wire nets", () => {
    const binding = createCircuitDoc(createCircuitId());
    const componentId = placeComponent(binding, "C-AND", { x: 10, y: 20 }, { label: "Enable" });
    addWire(binding, [
      { x: 0, y: 0 },
      { x: 10, y: 20 },
    ]);
    const model = buildObjectTreeModel({
      hierarchy: ["Main", "ALU"],
      components: listComponents(binding),
      wires: listWires(binding),
      nodeByCompPin: { [`${componentId}.a`]: "enable-net" },
      values: { "enable-net": "1" },
    });

    expect(model.hierarchy).toEqual(["Main", "ALU"]);
    expect(model.components[0]).toMatchObject({ id: componentId, name: "Enable", typeId: "C-AND" });
    expect(model.components[0]!.pins.find((pin) => pin.id === "a")).toMatchObject({
      direction: "in",
      netId: "enable-net",
      value: "1",
    });
    expect(model.nets).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: "enable-net",
          value: "1",
          connectionCount: 1,
          source: "logical",
        }),
        expect.objectContaining({ name: "Wire 1", source: "wire" }),
      ]),
    );
  });
});
