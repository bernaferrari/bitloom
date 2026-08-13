import { describe, expect, it } from "vitest";
import {
  beginJunctionGesture,
  beginMarqueeGesture,
  beginMoveGesture,
  beginWireSegmentGesture,
} from "../gestures/state";
import type { PointerDownComponent } from "./pointerDownSelection";
import { applyPointerDownSelection, type PointerDownSelectionActions } from "./pointerDownEffects";

const component = (id: string, typeId = "C-AND"): PointerDownComponent => ({
  id,
  typeId,
  x: 10,
  y: 20,
});

function actions(overrides: Partial<PointerDownSelectionActions> = {}) {
  const calls: string[] = [];
  const base: PointerDownSelectionActions = {
    components: () => [component("a")],
    setSelectedIds: (ids) => calls.push(`components:${ids.join(",")}`),
    setSelectedWireIds: (ids) => calls.push(`wires:${ids.join(",")}`),
    setSelectedGroupId: (id) => calls.push(`group:${id ?? "none"}`),
    setDrag: (gesture) => calls.push(`drag:${gesture.kind}`),
    setStatus: (message) => calls.push(`status:${message}`),
    setAwarenessSelection: (ids) => calls.push(`awareness:${ids.join(",")}`),
    setAwarenessSoftLock: (id) => calls.push(`soft-lock:${id}`),
    beginGestureUndoCapture: () => calls.push("undo"),
    beginMoveGesture,
    beginJunctionGesture,
    beginWireSegmentGesture,
    beginMarqueeGesture,
    duplicateSelection: () => [],
    onMomentaryInput: (id) => calls.push(`momentary:${id}`),
    onToggleInput: (id) => calls.push(`toggle:${id}`),
    onOpenCode: (entry) => calls.push(`code:${entry.id}`),
    onComponentSelected: (entry) => calls.push(`selected:${entry?.id ?? "none"}`),
    onSimulationRequested: () => calls.push("simulate"),
    simulationRunning: () => false,
    onRefresh: () => calls.push("refresh"),
  };
  return { actions: { ...base, ...overrides }, calls };
}

const messages = {
  junctionSelected: "junction",
  selected: "selected",
  groupMove: (name: string) => `group:${name}`,
  duplicated: "duplicated",
  buttonDown: "button",
  wires: (count: number) => `wires-${count}`,
  wireDeselected: "wire-deselected",
  shiftDragAdd: "add",
  dragToSelect: "marquee",
  componentSelected: (entry) => entry?.typeId ?? "selected",
};

describe("applyPointerDownSelection", () => {
  it("applies junction, wire-segment, and marquee plans through injected gestures", () => {
    const junction = actions();
    applyPointerDownSelection(
      { kind: "junction", junction: { id: "j", x: 3, y: 4, wireIds: ["w"] } },
      { x: 3, y: 4 },
      junction.actions,
      messages,
    );
    expect(junction.calls).toEqual([
      "components:",
      "wires:w",
      "group:none",
      "awareness:w",
      "undo",
      "drag:junction",
      "status:junction",
    ]);

    const segment = actions();
    applyPointerDownSelection(
      {
        kind: "wire-segment",
        wireId: "w",
        segmentIndex: 1,
        points: [
          { x: 0, y: 0 },
          { x: 10, y: 0 },
        ],
      },
      { x: 3, y: 4 },
      segment.actions,
      messages,
    );
    expect(segment.calls).toEqual(["undo", "drag:wire-segment", "status:selected"]);

    const marquee = actions();
    applyPointerDownSelection(
      {
        kind: "selection",
        decision: { kind: "marquee", additive: true, clearComponents: true },
        starts: {},
      },
      { x: 3, y: 4 },
      marquee.actions,
      messages,
    );
    expect(marquee.calls).toEqual(["components:", "drag:marquee", "status:add"]);
  });

  it("keeps component actions ordered and delegates input/code behavior", () => {
    const selected = actions({
      components: () => [component("a", "C-INPUT")],
      simulationRunning: () => true,
    });
    applyPointerDownSelection(
      {
        kind: "selection",
        decision: {
          kind: "component",
          componentId: "a",
          selectedComponentIds: ["a"],
          selectedWireIds: [],
          clearGroup: true,
          duplicate: false,
          inputAction: "momentary",
          openCode: false,
        },
        starts: { a: { x: 10, y: 20 } },
      },
      { x: 12, y: 22 },
      selected.actions,
      messages,
    );
    expect(selected.calls).toContain("momentary:a");
    expect(selected.calls).toContain("simulate");
    expect(selected.calls).toContain("status:button");
    expect(selected.calls.at(-1)).toBe("simulate");

    const code = actions({ components: () => [component("a", "C-CODE")] });
    applyPointerDownSelection(
      {
        kind: "selection",
        decision: {
          kind: "component",
          componentId: "a",
          selectedComponentIds: ["a"],
          selectedWireIds: [],
          clearGroup: false,
          duplicate: false,
          inputAction: null,
          openCode: true,
        },
        starts: { a: { x: 10, y: 20 } },
      },
      { x: 12, y: 22 },
      code.actions,
      messages,
    );
    expect(code.calls).toContain("code:a");
    expect(code.calls).not.toContain("drag:move");
  });
});
