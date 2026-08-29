import { describe, expect, it } from "vitest";
import {
  chainModuleInputs,
  clockEdgeStatusKey,
  mergeSeqEdgeValues,
  placementWiresFromSegments,
  planChainWidthModules,
  planClockEdge,
  planClockTree,
  planStampWidthModules,
  sampleSeqLabeledValues,
  seqLabeledWant,
  shouldArmWireAfterStamp,
  stampStatusKind,
  subcircuitModuleBounds,
  toggleClockPhase,
} from "./studioStampActions";

describe("studio stamp / chain / clock helpers", () => {
  it("bounds existing subcircuits and classifies stamp status", () => {
    expect(subcircuitModuleBounds([])).toBeNull();
    expect(
      subcircuitModuleBounds([
        { typeId: "C-SUBCIRCUIT", x: 10, y: 20 },
        { typeId: "C-AND", x: 0, y: 0 },
        { typeId: "C-SUBCIRCUIT", x: 200, y: 40 },
      ]),
    ).toEqual({ minX: 10, minY: 20, maxX: 320, maxY: 120 });
    expect(stampStatusKind(0, 4)).toBe("need-fold");
    expect(stampStatusKind(4, 4)).toBe("done");
    expect(stampStatusKind(2, 4)).toBe("partial");
    expect(shouldArmWireAfterStamp(4, 4)).toBe(true);
    expect(shouldArmWireAfterStamp(2, 4)).toBe(false);
  });

  it("plans stamp placement to the right of existing modules", () => {
    const plan = planStampWidthModules({
      canMutate: true,
      module: { id: "m1", ref: "child-1", name: "ALU" },
      need: 2,
      existing: [{ typeId: "C-SUBCIRCUIT", x: 100, y: 50 }],
      snap: (pt) => pt,
      grid: 10,
    });
    expect(plan.kind).toBe("place");
    expect(plan.placed).toBe(2);
    expect(plan.armWire).toBe(true);
    expect(plan.placement).toEqual([
      {
        typeId: "C-SUBCIRCUIT",
        x: plan.origins[0]!.x,
        y: plan.origins[0]!.y,
        label: "ALU",
        refCircuitId: "child-1",
      },
      {
        typeId: "C-SUBCIRCUIT",
        x: plan.origins[1]!.x,
        y: plan.origins[1]!.y,
        label: "ALU",
        refCircuitId: "child-1",
      },
    ]);
    expect(
      planStampWidthModules({
        canMutate: false,
        module: { id: "m1", ref: "child-1", name: "ALU" },
        need: 2,
        existing: [],
        snap: (pt) => pt,
        grid: 10,
      }).kind,
    ).toBe("no-board");
    expect(
      planStampWidthModules({
        canMutate: true,
        module: { id: "m1", name: "ALU" },
        need: 2,
        existing: [],
        snap: (pt) => pt,
        grid: 10,
      }).kind,
    ).toBe("need-fold");
  });

  it("sorts stamped modules and builds chain/clock wires", () => {
    expect(
      chainModuleInputs([
        { id: "b", typeId: "C-SUBCIRCUIT", x: 200, y: 0 },
        { id: "and", typeId: "C-AND", x: 0, y: 0 },
        { id: "a", typeId: "C-SUBCIRCUIT", x: 40, y: 0 },
      ]),
    ).toEqual([
      { id: "a", x: 40, y: 0 },
      { id: "b", x: 200, y: 0 },
    ]);
    expect(
      placementWiresFromSegments(
        [
          [{ x: 0, y: 0 }],
          [
            { x: 1, y: 1 },
            { x: 2, y: 2 },
          ],
        ],
        "L0",
      ),
    ).toEqual([
      {
        points: [
          { x: 1, y: 1 },
          { x: 2, y: 2 },
        ],
        layerId: "L0",
      },
    ]);
    expect(
      planChainWidthModules({
        hasBoard: true,
        components: [
          { id: "a", typeId: "C-SUBCIRCUIT", x: 0, y: 0 },
          { id: "b", typeId: "C-SUBCIRCUIT", x: 200, y: 0 },
        ],
        layerId: "L0",
      }).links,
    ).toBe(1);
    expect(
      planChainWidthModules({
        hasBoard: true,
        components: [{ id: "a", typeId: "C-SUBCIRCUIT", x: 0, y: 0 }],
        layerId: "L0",
      }).kind,
    ).toBe("need-stamps");
    const tree = planClockTree({
      canMutate: true,
      components: [
        { typeId: "C-CLOCK", x: 0, y: 0 },
        { typeId: "C-DFF", x: 80, y: 0 },
      ],
      layerId: "L0",
    });
    expect(tree.kind).toBe("done");
    expect(tree.links).toBeGreaterThan(0);
    expect(tree.armEdge).toBe(true);
  });

  it("samples D/Q/CLK labels and prefers pre-edge D + post-edge Q", () => {
    expect(seqLabeledWant("d")).toBe(true);
    expect(seqLabeledWant("Q3")).toBe(true);
    expect(seqLabeledWant("CLK")).toBe(true);
    expect(seqLabeledWant("S")).toBe(false);
    expect(
      sampleSeqLabeledValues({
        probeRows: [
          { name: "d", val: "1" },
          { name: "S", val: "0" },
        ],
        components: [
          { id: "in", typeId: "C-INPUT", label: "D" },
          { id: "ff", typeId: "C-DFF", label: "Q" },
        ],
        pinMap: { "ff.q": "nQ" },
        drives: { in: "0" },
        engineGet: (node) => (node === "nQ" ? "1" : undefined),
      }),
    ).toEqual({ D: "1", Q: "1" });
    expect(mergeSeqEdgeValues({ D: "0", Q: "X" }, { D: "1", Q: "1" }, "1")).toEqual({
      D: "0",
      Q: "1",
      CLK: "1",
    });
    expect(toggleClockPhase("0")).toBe("1");
    expect(clockEdgeStatusKey("0", "1")).toBe("status.edgeRise");
    expect(clockEdgeStatusKey("1", "0")).toBe("status.edgeFall");
    expect(
      planClockEdge({
        before: "0",
        beforeVals: { D: "0", Q: "0" },
        afterVals: { D: "1", Q: "1" },
      }),
    ).toEqual({
      after: "1",
      values: { D: "0", Q: "1", CLK: "1" },
      edge: "rise",
      edgeKey: "status.edgeRise",
    });
  });
});
