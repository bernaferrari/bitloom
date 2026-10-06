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
import { componentWorldPins } from "../document/componentGeometry";

describe("buildObjectTreeModel", () => {
  it("names a net by its actual driving terminal, preserves its identity and honors route labels", () => {
    const binding = createCircuitDoc(createCircuitId());
    const receiver = placeComponent(binding, "C-OUTPUT", { x: 100, y: 0 }, { label: "Result" });
    const driver = placeComponent(binding, "C-INPUT", { x: 0, y: 0 }, { label: "Enable" });
    addWire(
      binding,
      [
        { x: 32, y: 16 },
        { x: 100, y: 16 },
      ],
      {
        start: { componentId: driver, pinId: "y" },
        end: { componentId: receiver, pinId: "a" },
      },
    );
    const alias = `${receiver}.a`;
    const input = {
      hierarchy: ["Main"],
      components: listComponents(binding),
      wires: listWires(binding),
      nodeByCompPin: { [`${driver}.y`]: alias, [`${receiver}.a`]: alias },
      values: { [alias]: "1" },
    };
    const net = buildObjectTreeModel(input).nets.find((entry) => entry.source === "logical");
    expect(net).toMatchObject({ id: alias, name: "Enable.Y", value: "1", connectionCount: 2 });
    expect(buildObjectTreeModel(input).nets.find((entry) => entry.source === "wire")).toMatchObject(
      { value: "1", connectionCount: 2 },
    );
    expect(
      buildObjectTreeModel({ ...input, components: [...input.components].reverse() }).nets[0],
    ).toEqual(net);
    expect(
      buildObjectTreeModel({
        ...input,
        wires: input.wires.map((wire) => ({ ...wire, label: "Clock enable" })),
      }).nets[0],
    ).toMatchObject({ id: alias, name: "Clock enable", value: "1", connectionCount: 2 });
    binding.doc.destroy();
  });

  it("projects hierarchy, catalog pins, logical values, and wire nets", () => {
    const binding = createCircuitDoc(createCircuitId());
    const componentId = placeComponent(binding, "C-AND", { x: 10, y: 20 }, { label: "Enable" });
    addWire(
      binding,
      [
        { x: 0, y: 0 },
        { x: 10, y: 20 },
      ],
      {
        end: { componentId, pinId: "a" },
      },
    );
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

  it("shows reusable chip and configured CODE ports from the shared geometry", () => {
    const child = createCircuitDoc(createCircuitId());
    placeComponent(child, "C-INPUT", { x: 0, y: 0 }, { label: "A" });
    placeComponent(child, "C-INPUT", { x: 0, y: 40 }, { label: "B" });
    placeComponent(child, "C-OUTPUT", { x: 80, y: 0 }, { label: "SUM" });
    placeComponent(child, "C-OUTPUT", { x: 80, y: 40 }, { label: "CARRY" });
    const binding = createCircuitDoc(createCircuitId());
    const chip = placeComponent(
      binding,
      "C-SUBCIRCUIT",
      { x: 100, y: 100 },
      {
        refCircuitId: child.circuitId,
        label: "Adder",
      },
    );
    const code = placeComponent(
      binding,
      "C-CODE",
      { x: 300, y: 100 },
      {
        code: "def split(enable, data, bypass) -> (y, ready):\n  y = data and enable\n  ready = bypass",
      },
    );
    const model = buildObjectTreeModel({
      hierarchy: ["Main"],
      components: listComponents(binding),
      wires: [],
      circuitLibrary: { [child.circuitId]: { components: listComponents(child) } },
      nodeByCompPin: {},
      values: {},
    });
    const unloaded = buildObjectTreeModel({
      hierarchy: ["Main"],
      components: listComponents(binding),
      wires: [],
      nodeByCompPin: {},
      values: {},
    });
    expect(unloaded.components.find((part) => part.id === chip)).toMatchObject({
      interfaceUnavailable: true,
      pins: [],
    });
    expect(unloaded.components.find((part) => part.id === code)).not.toHaveProperty(
      "interfaceUnavailable",
    );
    expect(model.components.find((part) => part.id === chip)).not.toHaveProperty(
      "interfaceUnavailable",
    );
    expect(
      model.components
        .find((part) => part.id === chip)
        ?.pins.map((pin) => [pin.id, pin.name, pin.direction]),
    ).toEqual([
      ["a", "A", "in"],
      ["b", "B", "in"],
      ["sum", "SUM", "out"],
      ["carry", "CARRY", "out"],
    ]);
    expect(
      model.components.find((part) => part.id === code)?.pins.map((pin) => [pin.id, pin.direction]),
    ).toEqual([
      ["enable", "in"],
      ["data", "in"],
      ["bypass", "in"],
      ["y", "out"],
      ["ready", "out"],
    ]);
    binding.doc.destroy();
    child.doc.destroy();
  });

  it("keeps explicit connections without aliases and uses a measured peer alias", () => {
    const binding = createCircuitDoc(createCircuitId());
    const input = placeComponent(binding, "C-INPUT", { x: 0, y: 0 });
    const output = placeComponent(binding, "C-OUTPUT", { x: 100, y: 0 });
    const coincident = placeComponent(binding, "C-OUTPUT", { x: 100, y: 0 });
    const wire = addWire(
      binding,
      [
        { x: 1000, y: 1000 },
        { x: 1200, y: 1000 },
      ],
      {
        start: { componentId: input, pinId: "y" },
        end: { componentId: output, pinId: "a" },
      },
    );
    const source = {
      hierarchy: [],
      components: listComponents(binding),
      wires: listWires(binding),
    };
    const withoutAliases = buildObjectTreeModel({ ...source, nodeByCompPin: {}, values: {} });
    expect(withoutAliases.components.find((part) => part.id === output)?.pins[0]).toMatchObject({
      netId: wire,
      value: "-",
    });
    expect(withoutAliases.nets[0]).toMatchObject({ id: wire, connectionCount: 2, source: "wire" });
    const measured = buildObjectTreeModel({
      ...source,
      nodeByCompPin: { [`${input}.y`]: "signal" },
      values: { signal: "1" },
    });
    expect(measured.components.find((part) => part.id === output)?.pins[0]).toMatchObject({
      netId: "signal",
      value: "1",
    });
    expect(measured.components.find((part) => part.id === coincident)?.pins[0]).toMatchObject({
      netId: null,
      value: "-",
    });
    expect(measured.nets.find((net) => net.id === "signal")).toMatchObject({
      connectionCount: 2,
      value: "1",
    });
    binding.doc.destroy();
  });

  it("does not manufacture a connection from an isolated simulator alias", () => {
    const binding = createCircuitDoc(createCircuitId());
    const input = placeComponent(binding, "C-INPUT", { x: 0, y: 0 });
    const model = buildObjectTreeModel({
      hierarchy: [],
      components: listComponents(binding),
      wires: [],
      nodeByCompPin: { [`${input}.y`]: "isolated" },
      values: { isolated: "0" },
    });
    expect(model.components[0]?.pins[0]).toMatchObject({ netId: null, value: "0" });
    expect(model.nets).toEqual([]);
    binding.doc.destroy();
  });

  it("infers missing legacy endpoints at actual rotated pins on their own floor", () => {
    const binding = createCircuitDoc(createCircuitId());
    const code = placeComponent(
      binding,
      "C-CODE",
      { x: 100, y: 100 },
      {
        code: "def pass(data) -> (result):\n  result = data",
        rotation: 90,
        layerId: "L1",
      },
    );
    const otherFloor = placeComponent(
      binding,
      "C-CODE",
      { x: 100, y: 100 },
      {
        code: "def pass(data) -> (result):\n  result = data",
        rotation: 90,
        layerId: "L0",
      },
    );
    const pin = componentWorldPins(listComponents(binding)[0]!, {})[0]!;
    const wire = addWire(binding, [pin, { x: pin.x + 0.009, y: pin.y }, { x: 400, y: 400 }], {
      layerId: "L1",
    });
    const model = buildObjectTreeModel({
      hierarchy: [],
      components: listComponents(binding),
      wires: listWires(binding),
      nodeByCompPin: {},
      values: { [wire]: "X" },
    });
    expect(model.components.find((part) => part.id === code)?.pins[0]).toMatchObject({
      id: "data",
      netId: wire,
      value: "X",
    });
    expect(model.components.find((part) => part.id === otherFloor)?.pins[0]?.netId).toBeNull();
    expect(model.nets[0]?.connectionCount).toBe(1);
    binding.doc.destroy();
  });
});
