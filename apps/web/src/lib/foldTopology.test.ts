import { beforeEach, describe, expect, it, vi } from "vitest";
import * as Y from "yjs";
import {
  addJunction,
  addWire,
  createCircuitDoc,
  deleteWire,
  listJunctions,
  getActiveLayerId,
  listLayers,
  loadDocFromIdb,
  placeComponent,
  setActiveLayerId,
  setLayers,
  snapshotCircuit,
  type YComponent,
  type YJunction,
  type YWire,
} from "@signal-foundry/collab";
import { JsEngine, netlistFromCircuit, PackedEngineV2 } from "@signal-foundry/simulator-js";
import { createAndSaveProject, loadProject, saveProject } from "./projectStore";
import { FoldTopologyError } from "./foldCircuitTopology";
import { componentWorldPins } from "../editor/document/componentGeometry";
import { foldSelectionToModule } from "./foldModule";
import { fromProjectCircuit, toProjectCircuit } from "../editor/workspace/projectSnapshot";
import { buildPackedStudioNetlist } from "../editor/simulation/packedStudioNetlist";
import {
  createStudioCircuitLibraryActions,
  type StudioCircuitLibraryEntry,
} from "../editor/studioCircuitLibraryActions";

const stored = vi.hoisted(() => new Map<string, Uint8Array>());
vi.mock("@signal-foundry/collab", async (original) => {
  const actual = await original<typeof import("@signal-foundry/collab")>();
  const yjs = await import("yjs");
  return {
    ...actual,
    saveDocToIdb: vi.fn(async (key: string, doc: Y.Doc) => {
      stored.set(key, yjs.encodeStateAsUpdate(doc));
      return true;
    }),
    loadDocFromIdb: vi.fn(async (key: string, doc: Y.Doc) => {
      const bytes = stored.get(key);
      if (!bytes) return false;
      yjs.applyUpdate(doc, bytes);
      return true;
    }),
  };
});
beforeEach(() => {
  localStorage.clear();
  stored.clear();
});

type Circuit = {
  components: readonly YComponent[];
  wires: readonly YWire[];
  junctions?: readonly YJunction[] | undefined;
};
function scalar(circuit: Circuit, input: "0" | "1") {
  const netlist = netlistFromCircuit(circuit.components, circuit.wires);
  const engine = new JsEngine(netlist);
  engine.setInput(circuit.components.find((part) => part.label === "Source")!.id, input);
  engine.settle();
  return Object.fromEntries(
    circuit.components
      .filter((part) => part.typeId === "C-OUTPUT")
      .map((part) => [
        part.label,
        engine.get(netlist.gates.find((gate) => gate.id === part.id)!.output),
      ]),
  );
}
function packed(circuit: Circuit) {
  const built = buildPackedStudioNetlist(
    circuit.components,
    circuit.wires,
    {},
    circuit.junctions ?? [],
  );
  if (!built?.ok) throw new Error("Folded packed crossing must compile");
  const engine = new PackedEngineV2(built.build.flat);
  const source = circuit.components.find((part) => part.label === "Source")!;
  engine.setInput(built.build.inputGateByComponent[source.id]!, {
    width: 8,
    bits: ["1", "0", "1", "0", "0", "1", "0", "1"],
  });
  const settled = engine.settle();
  return Object.fromEntries(
    circuit.components
      .filter((part) => part.typeId === "C-BUS8-OUTPUT")
      .map((part) => [
        part.label,
        settled.values[built.build.nodeByComponentPin[`${part.id}.a`]!]!.bits.join(""),
      ]),
  );
}

function hierarchy(child: Circuit | StudioCircuitLibraryEntry, input: "0" | "1") {
  const library = { child };
  const chip = {
    id: "chip",
    typeId: "C-SUBCIRCUIT",
    refCircuitId: "child",
    x: 100,
    y: 100,
    label: "Crossing",
  };
  const pins = componentWorldPins(chip, library);
  const sourcePin = pins.find((pin) => pin.name === "Source")!;
  const inputPart = {
    id: "input",
    typeId: "C-INPUT",
    x: sourcePin.x - 100,
    y: sourcePin.y - 14,
    label: "Source",
  };
  const outputs = ["Direct", "Crossed"].map((label, index) => ({
    id: `out${index}`,
    typeId: "C-OUTPUT",
    x: 400,
    y: 100 + index * 80,
    label,
  }));
  const wires = [
    {
      id: "in",
      points: [inputPart.x + 28, inputPart.y + 14, sourcePin.x, sourcePin.y],
      start: { componentId: "input", pinId: "y", role: "source" as const },
      end: { componentId: "chip", pinId: sourcePin.id, role: "target" as const },
    },
    ...outputs.map((part) => {
      const pin = pins.find((entry) => entry.name === part.label)!;
      return {
        id: part.id,
        points: [pin.x, pin.y, part.x, part.y + 14],
        start: { componentId: "chip", pinId: pin.id, role: "source" as const },
        end: { componentId: part.id, pinId: "a", role: "target" as const },
      };
    }),
  ];
  const netlist = netlistFromCircuit([inputPart, chip, ...outputs], wires, library);
  const engine = new JsEngine(netlist);
  engine.setInput("input", input);
  engine.settle();
  return Object.fromEntries(
    outputs.map((part) => [
      part.label,
      engine.get(netlist.gates.find((gate) => gate.id === part.id)!.output),
    ]),
  );
}

describe("folded circuit topology", () => {
  it.each([false, true])(
    "retains a %s joined scalar interior crossing through child cache and reload",
    async (joined) => {
      const project = createAndSaveProject("Crossing fold");
      const source = createCircuitDoc(project.activeCircuitId!, "Main");
      setLayers(source, [
        {
          id: "CUSTOM",
          name: "Saved floor",
          visible: true,
          locked: false,
          z: 175,
          color: "#d6b362",
        },
      ]);
      setActiveLayerId(source, "CUSTOM");
      const input = placeComponent(
        source,
        "C-INPUT",
        { x: 50, y: 80 },
        { label: "Source", layerId: "CUSTOM" },
      );
      const output = placeComponent(
        source,
        "C-OUTPUT",
        { x: 250, y: 80 },
        { label: "Direct", layerId: "CUSTOM" },
      );
      const branch = placeComponent(
        source,
        "C-OUTPUT",
        { x: 150, y: 180 },
        { label: "Crossed", layerId: "CUSTOM" },
      );
      const h = addWire(
        source,
        [
          { x: 78, y: 94 },
          { x: 250, y: 94 },
        ],
        {
          start: { componentId: input, pinId: "y", role: "source" },
          end: { componentId: output, pinId: "a", role: "target" },
          layerId: "CUSTOM",
        },
      );
      const v = addWire(
        source,
        [
          { x: 150, y: 22 },
          { x: 150, y: 194 },
        ],
        {
          end: { componentId: branch, pinId: "a", role: "target" },
          layerId: "CUSTOM",
        },
      );
      if (joined) addJunction(source, { x: 150, y: 94 }, [h, v]);
      const before = snapshotCircuit(source);
      try {
        const result = await foldSelectionToModule(
          project.id,
          "Crossing chip",
          before.components,
          before.wires,
          [input, output, branch],
          source.circuitId,
          before.junctions,
          { layers: listLayers(source), activeLayerId: getActiveLayerId(source) },
        );
        expect(result).not.toBeNull();
        const cached = {
          components: result!.childComponents,
          wires: result!.childWires,
          junctions: result!.childJunctions,
        };
        for (const inputValue of ["0", "1"] as const)
          expect(scalar(cached, inputValue)).toEqual(scalar(before, inputValue));
        expect(hierarchy(cached, "1")).toEqual(scalar(before, "1"));
        expect(cached.wires).toHaveLength(2);
        expect(cached.junctions ?? []).toHaveLength(joined ? 1 : 0);
        expect(cached.wires.every((wire) => wire.layerId === "CUSTOM")).toBe(true);
        const sourceIds = new Set(
          [...before.components, ...before.wires, ...before.junctions].map((item) => item.id),
        );
        expect(
          [...cached.components, ...cached.wires, ...(cached.junctions ?? [])].every(
            (item) => !sourceIds.has(item.id),
          ),
        ).toBe(true);
        if (joined)
          expect(
            cached.wires.every((wire) => wire.junctionIds?.includes(cached.junctions![0]!.id)),
          ).toBe(true);
        const saved = loadProject(project.id)!;
        const reopened = fromProjectCircuit(saved.circuitDocuments[result!.childCircuitId]!);
        expect(reopened.layers).toEqual(before.layers);
        expect(reopened.activeLayerId).toBe("CUSTOM");
        if (joined) {
          const savedJunctionIds = new Set(
            reopened.junctions!.map((junction) => String(junction.id)),
          );
          for (const wire of saved.circuitDocuments[result!.childCircuitId]!.wires) {
            expect(
              String(wire.properties?.junctionIds)
                .split(",")
                .every((id) => savedJunctionIds.has(id)),
            ).toBe(true);
            expect(String(wire.properties?.junctionIds)).not.toContain(
              String(before.junctions[0]!.id),
            );
          }
        }
        expect(scalar(reopened, "1")).toEqual(scalar(before, "1"));
        const restored = createCircuitDoc(result!.childCircuitId as never, "Reload", {
          initialize: false,
        });
        try {
          expect(await loadDocFromIdb(result!.childCircuitId, restored.doc)).toBe(true);
          expect(scalar(snapshotCircuit(restored), "1")).toEqual(scalar(before, "1"));
        } finally {
          restored.doc.destroy();
        }
        const library = createStudioCircuitLibraryActions({
          project: () => saved,
          activeCircuitId: source.circuitId,
          binding: () => undefined,
          library: () => ({}),
          setCircuitLibrary: () => {},
        });
        const loaded = await library.loadCircuitSnapshot(result!.childCircuitId);
        expect(loaded?.junctions ?? []).toHaveLength(joined ? 1 : 0);
        expect(loaded?.wires.map((wire) => wire.junctionIds)).toEqual(
          cached.wires.map((wire) => wire.junctionIds),
        );
        expect(hierarchy(loaded!, "1")).toEqual(scalar(before, "1"));
        stored.clear();
        const fallback = await library.loadCircuitSnapshot(result!.childCircuitId);
        expect(fallback?.junctions ?? []).toHaveLength(joined ? 1 : 0);
        expect(hierarchy(fallback!, "1")).toEqual(scalar(before, "1"));
        expect(snapshotCircuit(source)).toEqual(before);
        const undo = new Y.UndoManager([source.wires, source.junctions], {
          trackedOrigins: new Set(["local"]),
        });
        try {
          source.doc.transact(() => {
            for (const id of result!.selectedWireIds!) deleteWire(source, id as YWire["id"]);
          }, "local");
          expect(snapshotCircuit(source).wires).toHaveLength(0);
          expect(listJunctions(source)).toHaveLength(0);
          expect(undo.undoStack).toHaveLength(1);
          undo.undo();
          expect(snapshotCircuit(source)).toEqual(before);
          expect(scalar(snapshotCircuit(source), "1")).toEqual(scalar(before, "1"));
        } finally {
          undo.destroy();
        }
      } finally {
        source.doc.destroy();
      }
    },
  );

  it.each([false, true])(
    "retains a %s joined eight-bit crossing through the saved child graph",
    async (joined) => {
      const project = createAndSaveProject("Packed crossing fold");
      const source = createCircuitDoc(project.activeCircuitId!, "Main");
      const input = placeComponent(source, "C-BUS8-INPUT", { x: 0, y: 0 }, { label: "Source" });
      const output = placeComponent(source, "C-BUS8-OUTPUT", { x: 250, y: 0 }, { label: "Direct" });
      const branch = placeComponent(
        source,
        "C-BUS8-OUTPUT",
        { x: 150, y: 100 },
        { label: "Crossed" },
      );
      const h = addWire(
        source,
        [
          { x: 72, y: 16 },
          { x: 250, y: 16 },
        ],
        {
          bitWidth: 8,
          start: { componentId: input, pinId: "y", role: "source" },
          end: { componentId: output, pinId: "a", role: "target" },
        },
      );
      const v = addWire(
        source,
        [
          { x: 150, y: -60 },
          { x: 150, y: 116 },
        ],
        {
          bitWidth: 8,
          busTap: { sourceWidth: 8, offset: 0, width: 8 },
          end: { componentId: branch, pinId: "a", role: "target" },
        },
      );
      if (joined) addJunction(source, { x: 150, y: 16 }, [h, v]);
      const before = snapshotCircuit(source);
      try {
        const result = await foldSelectionToModule(
          project.id,
          "Packed chip",
          before.components,
          before.wires,
          [input, output, branch],
          source.circuitId,
          before.junctions,
        );
        expect(result).not.toBeNull();
        const child = {
          components: result!.childComponents,
          wires: result!.childWires,
          junctions: result!.childJunctions,
        };
        expect(packed(child)).toEqual(packed(before));
        expect(child.wires.find((wire) => wire.busTap)?.busTap).toEqual({
          sourceWidth: 8,
          offset: 0,
          width: 8,
        });
        const saved = loadProject(project.id)!.circuitDocuments[result!.childCircuitId]!;
        expect(packed(fromProjectCircuit(saved))).toEqual(packed(before));
      } finally {
        source.doc.destroy();
      }
    },
  );

  it("keeps geometrically coincident legacy wires electrically separate on different saved floors", async () => {
    const project = createAndSaveProject("Fold floor isolation");
    const source = createCircuitDoc(project.activeCircuitId!, "Main");
    const selected = [
      placeComponent(source, "C-INPUT", { x: 0, y: 0 }, { label: "Source", layerId: "L0" }),
      placeComponent(source, "C-OUTPUT", { x: 200, y: 0 }, { label: "Direct", layerId: "L0" }),
      placeComponent(source, "C-INPUT", { x: 0, y: 0 }, { label: "Other", layerId: "L1" }),
      placeComponent(source, "C-OUTPUT", { x: 200, y: 0 }, { label: "Crossed", layerId: "L1" }),
    ];
    for (const layerId of ["L0", "L1"])
      addWire(
        source,
        [
          { x: 28, y: 14 },
          { x: 200, y: 14 },
        ],
        { layerId },
      );
    const before = snapshotCircuit(source);
    try {
      expect(scalar(before, "1")).toEqual({ Direct: "1", Crossed: "0" });
      const folded = await foldSelectionToModule(
        project.id,
        "Two floors",
        before.components,
        before.wires,
        selected,
        source.circuitId,
        before.junctions,
        { layers: before.layers!, activeLayerId: "L0" },
      );
      expect(folded!.childWires).toHaveLength(2);
      expect(folded!.childJunctions).toHaveLength(0);
      expect(
        scalar({ components: folded!.childComponents, wires: folded!.childWires }, "1"),
      ).toEqual(scalar(before, "1"));
      const reopened = fromProjectCircuit(
        loadProject(project.id)!.circuitDocuments[folded!.childCircuitId]!,
      );
      expect(reopened.layers).toEqual(before.layers);
      expect(scalar(reopened, "1")).toEqual(scalar(before, "1"));
    } finally {
      source.doc.destroy();
    }
  });

  it("copies a free-ended connector through two selected junctions with reciprocal identities", async () => {
    const project = createAndSaveProject("Junction chain");
    const source = createCircuitDoc(project.activeCircuitId!, "Main");
    const input = placeComponent(source, "C-INPUT", { x: 0, y: 0 }, { label: "Source" });
    const direct = placeComponent(source, "C-OUTPUT", { x: 200, y: 0 }, { label: "Direct" });
    const output = placeComponent(source, "C-OUTPUT", { x: 200, y: 100 }, { label: "Crossed" });
    const h = addWire(
      source,
      [
        { x: 28, y: 14 },
        { x: 200, y: 14 },
      ],
      {
        start: { componentId: input, pinId: "y", role: "source" },
        end: { componentId: direct, pinId: "a", role: "target" },
      },
    );
    const bridge = addWire(source, [
      { x: 100, y: 14 },
      { x: 100, y: 114 },
    ]);
    const v = addWire(
      source,
      [
        { x: 100, y: 114 },
        { x: 200, y: 114 },
      ],
      { end: { componentId: output, pinId: "a", role: "target" } },
    );
    addJunction(source, { x: 100, y: 14 }, [h, bridge]);
    addJunction(source, { x: 100, y: 114 }, [bridge, v]);
    const before = snapshotCircuit(source);
    try {
      const result = await foldSelectionToModule(
        project.id,
        "Chain",
        before.components,
        before.wires,
        [input, direct, output],
        source.circuitId,
        before.junctions,
      );
      expect(result!.childWires).toHaveLength(3);
      expect(result!.selectedWireIds).toEqual(before.wires.map((wire) => wire.id));
      expect(result!.childJunctions).toHaveLength(2);
      const free = result!.childWires.find((wire) => !wire.start && !wire.end)!;
      expect(free.junctionIds).toHaveLength(2);
      for (const junction of result!.childJunctions!)
        for (const id of junction.wireIds)
          expect(result!.childWires.find((wire) => wire.id === id)?.junctionIds).toContain(
            junction.id,
          );
      expect(
        hierarchy({ components: result!.childComponents, wires: result!.childWires }, "1"),
      ).toEqual(scalar(before, "1"));
      expect(
        scalar(
          fromProjectCircuit(loadProject(project.id)!.circuitDocuments[result!.childCircuitId]!),
          "0",
        ),
      ).toEqual(scalar(before, "0"));
    } finally {
      source.doc.destroy();
    }
  });

  it("rejects a shared junction before creating a child or touching an outside branch", async () => {
    const project = createAndSaveProject("Shared junction");
    const source = createCircuitDoc(project.activeCircuitId!, "Main");
    const input = placeComponent(source, "C-INPUT", { x: 0, y: 0 }, { label: "Source" });
    const output = placeComponent(source, "C-OUTPUT", { x: 200, y: 0 }, { label: "Direct" });
    const outside = placeComponent(source, "C-OUTPUT", { x: 100, y: 100 }, { label: "Outside" });
    const h = addWire(
      source,
      [
        { x: 28, y: 14 },
        { x: 200, y: 14 },
      ],
      {
        start: { componentId: input, pinId: "y", role: "source" },
        end: { componentId: output, pinId: "a", role: "target" },
      },
    );
    const v = addWire(
      source,
      [
        { x: 100, y: 14 },
        { x: 100, y: 114 },
      ],
      { end: { componentId: outside, pinId: "a", role: "target" } },
    );
    addJunction(source, { x: 100, y: 14 }, [h, v]);
    const before = snapshotCircuit(source);
    saveProject({
      ...project,
      circuitDocuments: {
        ...project.circuitDocuments,
        [source.circuitId]: toProjectCircuit(before),
      },
    });
    const saved = loadProject(project.id)!;
    const storage = Array.from({ length: localStorage.length }, (_, index) => {
      const key = localStorage.key(index)!;
      return [key, localStorage.getItem(key)];
    });
    try {
      await expect(
        foldSelectionToModule(
          project.id,
          "Unsafe chip",
          before.components,
          before.wires,
          [input, output],
          source.circuitId,
          before.junctions,
        ),
      ).rejects.toMatchObject({ reason: "shared-junction" });
      expect(loadProject(project.id)).toEqual(saved);
      expect(snapshotCircuit(source)).toEqual(before);
      expect(
        Array.from({ length: localStorage.length }, (_, index) => {
          const key = localStorage.key(index)!;
          return [key, localStorage.getItem(key)];
        }),
      ).toEqual(storage);
      expect(stored.size).toBe(0);
      // The optional junction argument remains backwards compatible with a saved parent.
      await expect(
        foldSelectionToModule(
          project.id,
          "Unsafe chip",
          before.components,
          before.wires,
          [input, output],
          source.circuitId,
        ),
      ).rejects.toBeInstanceOf(FoldTopologyError);
    } finally {
      source.doc.destroy();
    }
  });
});
