import { describe, expect, it } from "vitest";
import {
  addJunction,
  addWire,
  createCircuitDoc,
  createUndoStack,
  listComponents,
  listJunctions,
  listWires,
  placeComponent,
  restoreSnapshot,
  snapshotCircuit,
} from "@signal-foundry/collab";
import { JsEngine, PackedEngineV2, netlistFromCircuit } from "@signal-foundry/simulator-js";
import { createCollabCommandPorts } from "../document/collabCommandPorts";
import { dispatchUndoableEditorCommand } from "../document/commands";
import { buildConnectivityNets } from "./connectivity";
import { analyzeWireCrossing, wireCrossingCommand, type WireCrossingInput } from "./wireCrossing";
import { wireCrossingCopy } from "./wireCrossingCopy";
import { buildPackedStudioNetlist } from "../simulation/packedStudioNetlist";

const crossing: WireCrossingInput = {
  wires: [
    { id: "h", points: [0, 40, 120, 40], layerId: "L0" },
    { id: "v", points: [60, 0, 60, 80], layerId: "L0" },
  ],
  junctions: [],
  layers: [{ id: "L0", visible: true }],
  selectedWireIds: ["h", "v"],
  selectedComponentIds: [],
  canMutate: true,
};

describe("intentional wire crossing", () => {
  it("offers a join at the exact unique crossing without touching document geometry", () => {
    const before = structuredClone(crossing);
    const analysis = analyzeWireCrossing(crossing);
    expect(analysis).toEqual({ kind: "join", point: { x: 60, y: 40 }, wireIds: ["h", "v"] });
    expect(wireCrossingCommand(analysis)).toMatchObject({
      type: "junction.add",
      position: { x: 60, y: 40 },
      wireIds: ["h", "v"],
    });
    expect(crossing).toEqual(before);
    expect(wireCrossingCopy(analysis, "en").description).toContain("share one signal");
    expect(wireCrossingCopy(analysis, "pt-BR").label).toBe("Unir cruzamento");
  });

  it.each([
    ["permission", { canMutate: false }],
    ["selection", { selectedComponentIds: ["part"] }],
    ["selection", { selectedWireIds: ["h"] }],
    ["missing", { selectedWireIds: ["h", "gone"] }],
    ["locked", { layers: [{ id: "L0", locked: true }] }],
    ["hidden", { layers: [{ id: "L0", visible: false }] }],
    ["floors", { wires: [crossing.wires[0]!, { ...crossing.wires[1]!, layerId: "L1" }] }],
    ["width", { wires: [crossing.wires[0]!, { ...crossing.wires[1]!, bitWidth: 8 }] }],
    ["bus-tap", { wires: [crossing.wires[0]!, { ...crossing.wires[1]!, busTap: { width: 1 } }] }],
    [
      "no-crossing",
      { wires: [crossing.wires[0]!, { ...crossing.wires[1]!, points: [160, 0, 160, 80] }] },
    ],
    [
      "terminal",
      { wires: [crossing.wires[0]!, { ...crossing.wires[1]!, points: [60, 40, 60, 80] }] },
    ],
    [
      "ambiguous",
      {
        wires: [
          crossing.wires[0]!,
          { ...crossing.wires[1]!, points: [40, 0, 40, 80, 80, 80, 80, 0] },
        ],
      },
    ],
    [
      "ambiguous",
      { wires: [crossing.wires[0]!, { ...crossing.wires[1]!, points: [20, 40, 100, 40] }] },
    ],
    ["branches", { wires: [...crossing.wires, { id: "third", points: [30, 10, 90, 70] }] }],
    ["branches", { junctions: [{ id: "branch", x: 60, y: 40, wireIds: ["h", "v", "third"] }] }],
  ] as const)("rejects %s without creating a mutation", (reason, overrides) => {
    const analysis = analyzeWireCrossing({ ...crossing, ...overrides });
    expect(analysis).toEqual({ kind: "blocked", reason });
    expect(wireCrossingCommand(analysis)).toBeNull();
    expect(wireCrossingCopy(analysis, "en").description.length).toBeGreaterThan(20);
  });

  it("does not separate wires still tied through a shared pin or another junction", () => {
    const endpoint = { componentId: "same", pinId: "y", role: "source" as const };
    expect(
      analyzeWireCrossing({
        ...crossing,
        wires: crossing.wires.map((wire) => ({ ...wire, start: endpoint })),
      }),
    ).toEqual({ kind: "blocked", reason: "connected-elsewhere" });
    expect(
      analyzeWireCrossing({
        ...crossing,
        junctions: [
          { id: "here", x: 60, y: 40, wireIds: ["h", "v"] },
          { id: "elsewhere", x: 200, y: 400, wireIds: ["h", "v"] },
        ],
      }),
    ).toEqual({ kind: "blocked", reason: "connected-elsewhere" });
  });

  it("protects connected locked parts even when their floor is unlocked", () => {
    const wires = crossing.wires.map((wire) => ({
      ...wire,
      start: { componentId: "locked", pinId: "y", role: "source" as const },
    }));
    expect(
      analyzeWireCrossing({ ...crossing, wires, components: [{ id: "locked", locked: true }] }),
    ).toEqual({ kind: "blocked", reason: "locked" });
  });

  it("counts a routed vertex once and supports matching packed widths", () => {
    expect(
      analyzeWireCrossing({
        ...crossing,
        wires: [
          { ...crossing.wires[0]!, bitWidth: 8, points: [0, 40, 60, 40, 120, 40] },
          { ...crossing.wires[1]!, bitWidth: 8 },
        ],
      }),
    ).toMatchObject({ kind: "join", point: { x: 60, y: 40 } });
  });

  it.each([
    { points: [60, 0, 60] },
    { points: [NaN, 0, 60, 80] },
    { points: [60, Infinity, 60, 80] },
  ])("does not invent a junction from malformed route coordinates", ({ points }) => {
    const analysis = analyzeWireCrossing({
      ...crossing,
      wires: [crossing.wires[0]!, { ...crossing.wires[1]!, points }],
    });
    expect(analysis).toEqual({ kind: "blocked", reason: "no-crossing" });
    expect(wireCrossingCommand(analysis)).toBeNull();
  });

  it.each([false, true])(
    "joins and removes persisted identity as one undo, with actual scalar signals (legacy=%s)",
    (legacy) => {
      const binding = createCircuitDoc(`crossing-${legacy}`);
      const source = placeComponent(binding, "C-INPUT", { x: 0, y: 0 });
      const sink = placeComponent(binding, "C-OUTPUT", { x: 200, y: 0 });
      const branch = placeComponent(binding, "C-OUTPUT", { x: 100, y: 100 });
      const h = addWire(
        binding,
        [
          { x: 28, y: 14 },
          { x: 200, y: 14 },
        ],
        legacy
          ? {}
          : {
              start: { componentId: source, pinId: "y", role: "source" },
              end: { componentId: sink, pinId: "a", role: "target" },
            },
      );
      const v = addWire(
        binding,
        [
          { x: 100, y: -58 },
          { x: 100, y: 114 },
        ],
        legacy
          ? {}
          : {
              end: { componentId: branch, pinId: "a", role: "target" },
            },
      );
      const unrelated = addJunction(binding, { x: 170, y: 14 }, [h]);
      const initial = snapshotCircuit(binding);
      const history = createUndoStack(binding);
      const analyze = () =>
        analyzeWireCrossing({
          wires: listWires(binding),
          junctions: listJunctions(binding),
          selectedWireIds: [h, v],
          canMutate: true,
        });
      const value = () => {
        const netlist = netlistFromCircuit(listComponents(binding), listWires(binding));
        const engine = new JsEngine(netlist);
        engine.setInput(source, "1");
        engine.settle();
        return engine.get(netlist.gates.find((gate) => gate.id === branch)!.output);
      };
      const run = () =>
        dispatchUndoableEditorCommand(
          wireCrossingCommand(analyze())!,
          createCollabCommandPorts(binding),
          history.undoManager,
        );
      try {
        expect(value()).toBe("X");
        run();
        expect(value()).toBe("1");
        expect(history.undoManager.undoStack).toHaveLength(1);
        const joined = snapshotCircuit(binding);
        const junction = joined.junctions.find((entry) => entry.id !== unrelated)!;
        expect(junction).toMatchObject({ x: 100, y: 14, wireIds: [h, v] });
        expect(joined.wires.every((wire) => wire.junctionIds?.includes(junction.id))).toBe(true);
        expect(analyze()).toMatchObject({ kind: "separate", junctionId: junction.id });
        const restored = createCircuitDoc("crossing-restored");
        restoreSnapshot(restored, joined);
        expect(buildConnectivityNets(listWires(restored), listJunctions(restored))).toHaveLength(1);
        expect(listJunctions(restored)).toEqual(joined.junctions);
        restored.doc.destroy();
        run();
        expect(value()).toBe("X");
        expect(listJunctions(binding).map((entry) => entry.id)).toEqual([unrelated]);
        expect(history.undoManager.undoStack).toHaveLength(2);
        history.undo();
        expect(snapshotCircuit(binding)).toEqual(joined);
        expect(value()).toBe("1");
        history.undo();
        expect(snapshotCircuit(binding)).toEqual(initial);
        expect(value()).toBe("X");
        history.redo();
        expect(snapshotCircuit(binding)).toEqual(joined);
        expect(value()).toBe("1");
        history.redo();
        expect(value()).toBe("X");
      } finally {
        history.destroy();
        binding.doc.destroy();
      }
    },
  );

  it("adopts an existing one-wire dot without duplicating or changing its identity", () => {
    const binding = createCircuitDoc("crossing-dot");
    const [h, v] = crossing.wires.map((wire) => addWire(binding, route(wire.points)));
    const dot = addJunction(binding, { x: 60, y: 40 }, [h!]);
    const history = createUndoStack(binding);
    try {
      const analysis = analyzeWireCrossing({
        ...crossing,
        wires: listWires(binding),
        junctions: listJunctions(binding),
        selectedWireIds: [h!, v!],
      });
      expect(analysis).toMatchObject({ kind: "join", junctionId: dot });
      dispatchUndoableEditorCommand(
        wireCrossingCommand(analysis)!,
        createCollabCommandPorts(binding),
        history.undoManager,
      );
      expect(listJunctions(binding)).toEqual([{ id: dot, x: 60, y: 40, wireIds: [h, v] }]);
      expect(listWires(binding).every((wire) => wire.junctionIds?.includes(dot))).toBe(true);
      history.undo();
      expect(listJunctions(binding)[0]!.wireIds).toEqual([h]);
      expect(listWires(binding).find((wire) => wire.id === v)!.junctionIds).toBeUndefined();
    } finally {
      history.destroy();
      binding.doc.destroy();
    }
  });

  it("joins and separates a full eight-bit signal through the same undoable action", () => {
    const binding = createCircuitDoc("crossing-packed");
    const source = placeComponent(binding, "C-BUS8-INPUT", { x: 0, y: 0 });
    const sink = placeComponent(binding, "C-BUS8-OUTPUT", { x: 250, y: 0 });
    const branch = placeComponent(binding, "C-BUS8-OUTPUT", { x: 150, y: 100 });
    const h = addWire(
      binding,
      [
        { x: 72, y: 16 },
        { x: 250, y: 16 },
      ],
      {
        bitWidth: 8,
        start: { componentId: source, pinId: "y", role: "source" },
        end: { componentId: sink, pinId: "a", role: "target" },
      },
    );
    const v = addWire(
      binding,
      [
        { x: 150, y: -60 },
        { x: 150, y: 116 },
      ],
      {
        bitWidth: 8,
        end: { componentId: branch, pinId: "a", role: "target" },
      },
    );
    const history = createUndoStack(binding);
    const value = () => {
      const result = buildPackedStudioNetlist(
        listComponents(binding),
        listWires(binding),
        {},
        listJunctions(binding),
      );
      if (!result?.ok) throw new Error("Eight-bit crossing must compile");
      const engine = new PackedEngineV2(result.build.flat);
      engine.setInput(result.build.inputGateByComponent[source]!, {
        width: 8,
        bits: ["1", "0", "1", "0", "0", "1", "0", "1"],
      });
      return engine.settle().values[result.build.nodeByComponentPin[`${branch}.a`]!]!.bits.join("");
    };
    const run = () => {
      const analysis = analyzeWireCrossing({
        wires: listWires(binding),
        junctions: listJunctions(binding),
        selectedWireIds: [h, v],
        canMutate: true,
      });
      dispatchUndoableEditorCommand(
        wireCrossingCommand(analysis)!,
        createCollabCommandPorts(binding),
        history.undoManager,
      );
    };
    try {
      expect(value()).toBe("ZZZZZZZZ");
      run();
      expect(value()).toBe("10100101");
      expect(history.undoManager.undoStack).toHaveLength(1);
      run();
      expect(value()).toBe("ZZZZZZZZ");
      history.undo();
      expect(value()).toBe("10100101");
      history.redo();
      expect(value()).toBe("ZZZZZZZZ");
    } finally {
      history.destroy();
      binding.doc.destroy();
    }
  });
});

function route(points: readonly number[]) {
  return Array.from({ length: points.length / 2 }, (_, index) => ({
    x: points[index * 2]!,
    y: points[index * 2 + 1]!,
  }));
}
