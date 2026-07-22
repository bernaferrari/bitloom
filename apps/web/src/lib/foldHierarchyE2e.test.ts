
import { describe, expect, it, beforeEach } from "vitest";
import {
  addWire,
  createCircuitDoc,
  listComponents,
  listWires,
  placeComponent,
} from "@circuit-studio/collab";
import { createAndSaveProject } from "./projectStore";
import { foldSelectionToModule } from "./foldModule";
import { JsEngine, netlistFromCircuit } from "@circuit-studio/simulator-js";
import { layoutSubcircuitBox, portsFromCircuitComponents } from "@circuit-studio/components";

describe("fold → hierarchy sim E2E", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("folded inverter module elaborates and inverts on parent sheet", async () => {
    const project = createAndSaveProject("FoldHier");
    const parentId = project.circuits[0]!.id;
    const doc = createCircuitDoc(parentId as never, "Main");
    placeComponent(doc, "C-INPUT", { x: 0, y: 40 }, { label: "A" });
    placeComponent(doc, "C-NOT", { x: 80, y: 40 });
    placeComponent(doc, "C-OUTPUT", { x: 160, y: 40 }, { label: "Y" });
    addWire(doc, [
      { x: 28, y: 54 },
      { x: 80, y: 54 },
    ]);
    addWire(doc, [
      { x: 120, y: 54 },
      { x: 160, y: 54 },
    ]);
    const comps = listComponents(doc);
    const ids = comps.map((c) => c.id as string);
    const folded = await foldSelectionToModule(
      project.id,
      "Inv",
      comps,
      listWires(doc),
      ids,
      parentId,
    );
    expect(folded).not.toBeNull();
    expect(folded!.childComponents.some((c) => c.typeId === "C-NOT")).toBe(true);

    const subX = folded!.origin.x;
    const subY = folded!.origin.y;
    const ports = portsFromCircuitComponents(folded!.childComponents);
    const box = layoutSubcircuitBox(ports);
    const inPin = box.pins.find((p) => p.direction === "in")!;
    const outPin = box.pins.find((p) => p.direction === "out")!;
    const parentComps = [
      { id: "pi", typeId: "C-INPUT", x: subX - 80, y: subY + inPin.offset.y - 14, label: "A" },
      {
        id: "ps",
        typeId: "C-SUBCIRCUIT",
        x: subX,
        y: subY,
        refCircuitId: folded!.childCircuitId,
        label: "Inv",
      },
      {
        id: "po",
        typeId: "C-OUTPUT",
        x: subX + box.width + 40,
        y: subY + outPin.offset.y - 14,
        label: "Y",
      },
    ];
    const parentWires = [
      {
        id: "a",
        points: [
          parentComps[0]!.x + 28,
          parentComps[0]!.y + 14,
          subX + inPin.offset.x,
          subY + inPin.offset.y,
        ],
      },
      {
        id: "b",
        points: [
          subX + outPin.offset.x,
          subY + outPin.offset.y,
          parentComps[2]!.x,
          parentComps[2]!.y + 14,
        ],
      },
    ];
    const lib = {
      [folded!.childCircuitId]: {
        components: folded!.childComponents,
        wires: folded!.childWires,
      },
    };
    const nl = netlistFromCircuit(parentComps, parentWires, lib);
    expect(nl.gates.some((g) => g.kind === "NOT")).toBe(true);
    const eng = new JsEngine(nl);
    eng.setInput("pi", "0");
    eng.settle();
    const y = nl.gates.find((g) => g.id === "po")!.output;
    expect(eng.get(y)).toBe("1");
    eng.setInput("pi", "1");
    eng.settle();
    expect(eng.get(y)).toBe("0");
  });
});
