import { describe, expect, it } from "vitest";
import { createCircuitId } from "@signal-foundry/core";
import {
  createCircuitDoc,
  ensureDefaultLayers,
  LAYER_Z_SPACING,
  listComponents,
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
    expect(listComponents(a).map((c) => c.typeId).sort()).toEqual(["C-AND", "C-OR"]);
    expect(listComponents(b).map((c) => c.typeId).sort()).toEqual(["C-AND", "C-OR"]);
  });

  it("persists packed input values through edits and snapshots", () => {
    const binding = createCircuitDoc(createCircuitId(() => 0), "Main");
    const componentId = placeComponent(binding, "C-BUS8-INPUT", { x: 0, y: 0 }, { inputValue: "10100101" });
    expect(listComponents(binding)[0]?.inputValue).toBe("10100101");
    setComponentFields(binding, componentId, { inputValue: "01011010" });
    const snapshot = snapshotCircuit(binding);
    restoreSnapshot(binding, snapshot);
    expect(listComponents(binding)[0]?.inputValue).toBe("01011010");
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
