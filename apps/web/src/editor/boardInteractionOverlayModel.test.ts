import { describe, expect, it } from "vitest";
import {
  boardToolHints,
  boardWireHint,
  canEnterSelectedModule,
  canvasAriaDescription,
  isSelectableInputType,
  junctionMidpoint,
  nextBreakpointState,
  selectionToolbarVisible,
} from "./boardInteractionOverlayModel";

describe("board interaction overlay model", () => {
  it("hides the wire hint until a persisted preview exists", () => {
    expect(boardWireHint({ preview: null, position: { x: 8, y: 12 }, label: "ok" })).toEqual({
      visible: false,
      valid: false,
      left: 8,
      top: 12,
      label: "",
    });
    expect(
      boardWireHint({ preview: { valid: true }, position: { x: 8, y: 12 }, label: "ok" }),
    ).toMatchObject({
      visible: true,
      valid: true,
      label: "ok",
    });
  });

  it("shows placement and wire hints from the active tool only", () => {
    expect(
      boardToolHints({
        tool: "place",
        empty: false,
        wireActive: false,
        placementLabel: "place",
        wireActiveLabel: "end",
        wireIdleLabel: "idle",
      }).placementVisible,
    ).toBe(true);
    expect(
      boardToolHints({
        tool: "wire",
        empty: false,
        wireActive: true,
        placementLabel: "place",
        wireActiveLabel: "end",
        wireIdleLabel: "idle",
      }),
    ).toMatchObject({ placementVisible: false, wireVisible: true, wireActive: true });
  });

  it("toggles breakpoint membership and forgets the removed sample", () => {
    expect(nextBreakpointState(["a"], { a: "1", b: "0" }, "a", "1")).toEqual({
      breakpoints: [],
      previousBreakValues: { b: "0" },
    });
    expect(nextBreakpointState([], { b: "0" }, "q", "1")).toEqual({
      breakpoints: ["q"],
      previousBreakValues: { b: "0", q: "1" },
    });
  });

  it("classifies selectable input types and toolbar visibility", () => {
    expect(isSelectableInputType("C-BUS8-INPUT")).toBe(true);
    expect(isSelectableInputType("C-AND")).toBe(false);
    expect(
      selectionToolbarVisible({
        debugOpen: false,
        hasPosition: true,
        selectedCount: 1,
        empty: false,
        tool: "select",
      }),
    ).toBe(true);
    expect(
      canEnterSelectedModule({ selectedCount: 1, typeId: "C-SUBCIRCUIT", refCircuitId: "alu" }),
    ).toBe(true);
    expect(
      canvasAriaDescription({
        partsWires: "3 parts",
        selected: "1 selected",
        simulation: null,
      }),
    ).toBe("3 parts · 1 selected");
  });

  it("refuses a junction midpoint unless the wire has two endpoints", () => {
    expect(junctionMidpoint([0, 0, 10])).toBeNull();
    expect(junctionMidpoint([0, 0, 10, 10])).toEqual({ x: 5, y: 5 });
    expect(junctionMidpoint([0, 0, 100, 0, 100, 300])).toEqual({ x: 100, y: 100 });
  });
});
