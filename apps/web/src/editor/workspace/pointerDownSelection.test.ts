import { describe, expect, it } from "vitest";
import { planPointerDownSelection } from "./pointerDownSelection";

const base = {
  worldRaw: { x: 10, y: 10 },
  tool: "select",
  hitComponentId: null,
  hitWireId: null,
  hitJunction: null,
  selectedWire: null,
  groups: [],
  components: [{ id: "a", typeId: "C-AND", x: 10, y: 10 }],
  selectedComponentIds: [],
  selectedWireIds: [],
  shiftKey: false,
  altKey: false,
  button: 0,
  clickCount: 1,
  wireHandleThresholdWorld: 9,
} as const;

describe("planPointerDownSelection", () => {
  it("prioritizes junctions and wire segment handles", () => {
    expect(
      planPointerDownSelection({
        ...base,
        hitJunction: { id: "j1", x: 10, y: 10, wireIds: ["w1"] },
      }),
    ).toMatchObject({ kind: "junction" });
    expect(
      planPointerDownSelection({
        ...base,
        worldRaw: { x: 5, y: 0 },
        selectedWire: { id: "w1", points: [0, 0, 10, 0] },
      }),
    ).toMatchObject({ kind: "wire-segment", segmentIndex: 0, wireId: "w1" });
  });

  it("plans group movement and modifier-aware component selection", () => {
    expect(
      planPointerDownSelection({
        ...base,
        worldRaw: { x: 2, y: 2 },
        groups: [{ id: "g1", x: 0, y: 0, w: 10, h: 10, name: "G", memberIds: ["a"] }],
      }),
    ).toMatchObject({ kind: "group", group: { id: "g1" }, starts: { a: { x: 10, y: 10 } } });
    expect(
      planPointerDownSelection({
        ...base,
        hitComponentId: "a",
        altKey: true,
      }),
    ).toMatchObject({ kind: "selection", decision: { kind: "component", duplicate: true } });
  });
});
