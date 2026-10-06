import { describe, expect, it } from "vitest";
import {
  beginJunctionGesture,
  beginMarqueeGesture,
  beginMoveGesture,
  beginWireSegmentGesture,
} from "../gestures/state";
import { planPointerDownSelection, type PointerDownComponent } from "./pointerDownSelection";
import { applyPointerDownSelection, type PointerDownSelectionActions } from "./pointerDownEffects";
import { resolveSelectionPointer } from "./pointerRouting";
import { resolvePointerRelease } from "./pointerRelease";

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
  it.each(["switch", "button"])(
    "Shift-selects a %s input without changing its signal or starting simulation",
    (variant) => {
      const components = [{ ...component("input", "C-INPUT"), variant }];
      const plan = planPointerDownSelection({
        worldRaw: { x: 12, y: 22 },
        tool: "select",
        hitComponentId: "input",
        hitWireId: null,
        hitJunction: null,
        selectedWire: null,
        groups: [],
        components,
        selectedComponentIds: ["other"],
        selectedWireIds: [],
        shiftKey: true,
        altKey: false,
        button: 0,
        clickCount: 1,
        wireHandleThresholdWorld: 9,
      });
      const selected = actions({ components: () => components, simulationRunning: () => true });
      applyPointerDownSelection(plan, { x: 12, y: 22 }, selected.actions, messages);
      expect(selected.calls).toContain("components:other,input");
      expect(selected.calls).toContain("drag:move");
      expect(selected.calls).not.toContain("momentary:input");
      expect(selected.calls).not.toContain("toggle:input");
      expect(selected.calls).not.toContain("simulate");
    },
  );

  it("Shift-deselects a part without preparing a drag of the remaining selection", () => {
    const components = [component("a"), component("b")];
    const plan = planPointerDownSelection({
      worldRaw: { x: 12, y: 22 },
      tool: "select",
      hitComponentId: "a",
      hitWireId: null,
      hitJunction: null,
      selectedWire: null,
      groups: [],
      components,
      selectedComponentIds: ["a", "b"],
      selectedWireIds: [],
      shiftKey: true,
      altKey: false,
      button: 0,
      clickCount: 1,
      wireHandleThresholdWorld: 9,
    });
    const selected = actions({ components: () => components });
    applyPointerDownSelection(plan, { x: 12, y: 22 }, selected.actions, messages);
    expect(selected.calls).toContain("components:b");
    expect(selected.calls).not.toContain("drag:move");
    expect(selected.calls).not.toContain("undo");
  });

  it("keeps Shift double-click selection from opening part properties", () => {
    const components = [component("gate")];
    const plan = planPointerDownSelection({
      worldRaw: { x: 12, y: 22 },
      tool: "select",
      hitComponentId: "gate",
      hitWireId: null,
      hitJunction: null,
      selectedWire: null,
      groups: [],
      components,
      selectedComponentIds: [],
      selectedWireIds: [],
      shiftKey: true,
      altKey: false,
      button: 0,
      clickCount: 2,
      wireHandleThresholdWorld: 9,
    });
    const selected = actions({ components: () => components });
    applyPointerDownSelection(plan, { x: 12, y: 22 }, selected.actions, messages);
    expect(selected.calls).toContain("components:gate");
    expect(selected.calls).not.toContain("code:gate");
  });
  it.each([false, true])(
    "reveals the whole group but drags only its unlocked members (all locked: %s)",
    (allLocked) => {
      const components = [
        { ...component("locked"), locked: true },
        { ...component("free"), locked: allLocked },
      ];
      const group = {
        id: "group",
        x: 0,
        y: 0,
        w: 100,
        h: 100,
        name: "Group",
        memberIds: ["locked", "free"],
      };
      const plan = planPointerDownSelection({
        worldRaw: { x: 2, y: 2 },
        tool: "select",
        hitComponentId: null,
        hitWireId: null,
        hitJunction: null,
        selectedWire: null,
        groups: [group],
        components,
        selectedComponentIds: [],
        selectedWireIds: [],
        shiftKey: false,
        altKey: false,
        button: 0,
        clickCount: 1,
        wireHandleThresholdWorld: 9,
      });
      const gestures: ReturnType<typeof beginMoveGesture>[] = [];
      const selected = actions({
        components: () => components,
        setDrag: (gesture) => gestures.push(gesture),
      });
      applyPointerDownSelection(plan, { x: 2, y: 2 }, selected.actions, messages);
      expect(selected.calls).toContain("components:locked,free");
      if (allLocked) {
        expect(gestures).toEqual([]);
        expect(selected.calls).not.toContain("undo");
      } else {
        expect(gestures).toEqual([
          {
            kind: "move",
            ids: ["free"],
            origin: { x: 2, y: 2 },
            starts: { free: { x: 10, y: 20 } },
          },
        ]);
      }
    },
  );
  it.each([false, true])(
    "completes a marquee without losing prior selection (additive: %s)",
    (additive) => {
      let componentIds = ["outside"];
      let wireIds = ["outside-wire"];
      let drag: ReturnType<typeof beginMarqueeGesture> | null = null;
      const selected = actions({
        setSelectedIds: (ids) => {
          componentIds = [...ids];
        },
        setSelectedWireIds: (ids) => {
          wireIds = [...ids];
        },
        setDrag: (gesture) => {
          drag = gesture;
        },
      });
      applyPointerDownSelection(
        {
          kind: "selection",
          decision: resolveSelectionPointer({
            selectedComponentIds: componentIds,
            selectedWireIds: wireIds,
            shiftKey: additive,
            altKey: false,
            button: 0,
            clickCount: 1,
          }),
          starts: {},
        },
        { x: 0, y: 0 },
        selected.actions,
        messages,
      );
      const release = resolvePointerRelease({
        tool: "select",
        wireGesture: null,
        wireOrigin: null,
        cursorWorld: { x: 50, y: 50 },
        wireThreshold: 12,
        findWireTarget: () => null,
        buttonHeldId: null,
        drag: {
          ...drag!,
          kind: "marquee",
          start: { x: 0, y: 0 },
          current: { x: 50, y: 50 },
          additive,
        },
        components: [
          { id: "inside", x: 10, y: 10 },
          { id: "outside", x: 100, y: 100 },
        ],
        wires: [{ id: "inside-wire", points: [20, 20, 30, 20] }],
        selection: { componentIds, wireIds },
        componentSize: () => ({ w: 10, h: 10 }),
      });
      expect(release.marquee?.selection).toEqual({
        componentIds: additive ? ["outside", "inside"] : ["inside"],
        wireIds: additive ? ["outside-wire", "inside-wire"] : ["inside-wire"],
      });
    },
  );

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
        decision: { kind: "marquee", additive: true, clearComponents: false },
        starts: {},
      },
      { x: 3, y: 4 },
      marquee.actions,
      messages,
    );
    expect(marquee.calls).toEqual(["drag:marquee", "status:add"]);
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
