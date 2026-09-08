import * as Y from "yjs";
import { describe, expect, it } from "vitest";
import { createCircuitId } from "@signal-foundry/core";
import {
  createCircuitDoc,
  addJunction,
  addWire,
  ensureDefaultLayers,
  LAYER_Z_SPACING,
  listComponents,
  listJunctions,
  listWires,
  moveJunction,
  mergeDocs,
  placeComponent,
  restoreSnapshot,
  setComponentFields,
  snapshotCircuit,
  worldPoint3,
} from "./circuitDoc";

describe("Yjs circuit document", () => {
  it("places components with local origin", () => {
    const id = createCircuitId(() => 0) as ReturnType<typeof createCircuitId>;
    const binding = createCircuitDoc(id, "Main");
    placeComponent(binding, "C-AND", { x: 10, y: 20 });
    placeComponent(binding, "C-OR", { x: 100, y: 20 });
    expect(listComponents(binding)).toHaveLength(2);
    const snap = snapshotCircuit(binding);
    expect(snap.components.map((c) => c.typeId).sort()).toEqual(["C-AND", "C-OR"]);
  });

  it("converges after concurrent edits", () => {
    const id = createCircuitId(() => 0);
    const a = createCircuitDoc(id, "Main");
    const b = createCircuitDoc(id, "Main");
    // seed identical empty state via merge of empty
    mergeDocs(a.doc, b.doc);
    placeComponent(a, "C-AND", { x: 0, y: 0 }, { origin: "user-a" });
    placeComponent(b, "C-OR", { x: 50, y: 0 }, { origin: "user-b" });
    mergeDocs(a.doc, b.doc);
    expect(
      listComponents(a)
        .map((c) => c.typeId)
        .sort(),
    ).toEqual(["C-AND", "C-OR"]);
    expect(
      listComponents(b)
        .map((c) => c.typeId)
        .sort(),
    ).toEqual(["C-AND", "C-OR"]);
  });

  it("persists packed input values through edits and snapshots", () => {
    const binding = createCircuitDoc(
      createCircuitId(() => 0),
      "Main",
    );
    const componentId = placeComponent(
      binding,
      "C-BUS8-INPUT",
      { x: 0, y: 0 },
      { inputValue: "10100101" },
    );
    expect(listComponents(binding)[0]?.inputValue).toBe("10100101");
    setComponentFields(binding, componentId, { inputValue: "01011010" });
    const snapshot = snapshotCircuit(binding);
    restoreSnapshot(binding, snapshot);
    expect(listComponents(binding)[0]?.inputValue).toBe("01011010");
  });

  it("persists explicit endpoints and junctions without inferring crossings", () => {
    const binding = createCircuitDoc(
      createCircuitId(() => 0),
      "Main",
    );
    const input = placeComponent(binding, "C-INPUT", { x: 0, y: 0 });
    const output = placeComponent(binding, "C-OUTPUT", { x: 100, y: 0 });
    const wire = addWire(
      binding,
      [
        { x: 20, y: 0 },
        { x: 100, y: 0 },
      ],
      {
        start: { componentId: input, pinId: "out", role: "source" },
        end: { componentId: output, pinId: "in", role: "target" },
        busTap: { sourceWidth: 8, offset: 4, width: 4 },
      },
    );
    const junction = addJunction(binding, { x: 60, y: 0 }, [wire]);
    const snapshot = snapshotCircuit(binding);
    expect(listWires(binding)[0]).toMatchObject({
      id: wire,
      start: { componentId: input, pinId: "out", role: "source" },
      end: { componentId: output, pinId: "in", role: "target" },
      junctionIds: [junction],
      busTap: { sourceWidth: 8, offset: 4, width: 4 },
    });
    expect(listJunctions(binding)).toEqual([{ id: junction, x: 60, y: 0, wireIds: [wire] }]);
    moveJunction(binding, junction, { x: 80, y: 20 });
    expect(listJunctions(binding)).toEqual([{ id: junction, x: 80, y: 20, wireIds: [wire] }]);
    restoreSnapshot(binding, snapshot);
    expect(snapshotCircuit(binding).junctions).toEqual([
      { id: junction, x: 60, y: 0, wireIds: [wire] },
    ]);
  });
});

describe("spatial layers (3D-ready)", () => {
  it("assigns default layer elevations and worldPoint3 z", () => {
    const id = createCircuitId(() => 0);
    const b = createCircuitDoc(id, "Main");
    const layers = ensureDefaultLayers(b);
    expect(layers.length).toBeGreaterThanOrEqual(3);
    expect(layers[0]!.z).toBe(0);
    expect(layers[1]!.z).toBe(LAYER_Z_SPACING);
    const cid = placeComponent(b, "C-AND", { x: 10, y: 20 }, { layerId: "L1" });
    const c = listComponents(b).find((x) => x.id === cid)!;
    expect(c.layerId).toBe("L1");
    const p = worldPoint3(c.x, c.y, c.layerId, layers);
    expect(p).toEqual({ x: 10, y: 20, z: LAYER_Z_SPACING });
    const snap = snapshotCircuit(b);
    expect(snap.layers?.length).toBeGreaterThanOrEqual(3);
    expect(snap.components[0]?.layerId).toBe("L1");
  });
});

describe("persisted circuit readers", () => {
  it("loads into an uninitialized document without competing empty root maps", () => {
    const id = createCircuitId();
    const source = createCircuitDoc(id, "Counter");
    placeComponent(source, "C-REGISTER", { x: 20, y: 20 }, { label: "state" });
    addWire(source, [
      { x: 10, y: 10 },
      { x: 20, y: 20 },
    ]);
    const update = Y.encodeStateAsUpdate(source.doc);
    for (let pass = 0; pass < 3; pass++) {
      const reader = createCircuitDoc(id, "tmp", { initialize: false });
      expect(reader.doc.getMap("circuit").size).toBe(0);
      Y.applyUpdate(reader.doc, update, "idb");
      expect(listComponents(reader)).toEqual(listComponents(source));
      expect(listWires(reader)).toEqual(listWires(source));
      reader.doc.destroy();
    }
    source.doc.destroy();
  });
});
