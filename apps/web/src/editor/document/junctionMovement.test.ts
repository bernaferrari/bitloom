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
} from "@signal-foundry/collab";
import type { CircuitId, JunctionId, Point } from "@signal-foundry/core";
import { junctionMidpoint } from "../boardInteractionOverlayModel";
import { wireJunctionMidpoint } from "../studioKeyboardEdit";
import { createCollabCommandPorts } from "./collabCommandPorts";
import { dispatchEditorCommand } from "./commands";

function liesOnRoute(points: readonly number[], point: Point): boolean {
  for (let index = 2; index < points.length; index += 2) {
    const x0 = points[index - 2]!;
    const y0 = points[index - 1]!;
    const x1 = points[index]!;
    const y1 = points[index + 1]!;
    if (y0 === y1 && point.y === y0 && point.x >= Math.min(x0, x1) && point.x <= Math.max(x0, x1))
      return true;
    if (x0 === x1 && point.x === x0 && point.y >= Math.min(y0, y1) && point.y <= Math.max(y0, y1))
      return true;
  }
  return false;
}

function expectOrthogonal(points: readonly number[]) {
  expect(points.length).toBeGreaterThanOrEqual(4);
  for (let index = 2; index < points.length; index += 2) {
    expect(points[index] === points[index - 2] || points[index + 1] === points[index - 1]).toBe(
      true,
    );
    expect(points[index] !== points[index - 2] || points[index + 1] !== points[index - 1]).toBe(
      true,
    );
  }
}

describe("routed junction commands", () => {
  it.each([
    { points: [0, 0, 100, 0, 100, 100], midpoint: { x: 100, y: 0 } },
    { points: [0, 0, 40, 0, 40, 100, 140, 100], midpoint: { x: 40, y: 80 } },
    { points: [0, 0, 0, 0, 80, 0, 80, 20], midpoint: { x: 50, y: 0 } },
  ])("puts both UI midpoint actions on a bent stored route: $points", (fixture) => {
    const binding = createCircuitDoc("junction-midpoint" as CircuitId, "Bent route");
    const wire = addWire(
      binding,
      Array.from({ length: fixture.points.length / 2 }, (_, index) => ({
        x: fixture.points[index * 2]!,
        y: fixture.points[index * 2 + 1]!,
      })),
    );
    const stored = listWires(binding)[0]!.points;
    for (const midpointOf of [junctionMidpoint, wireJunctionMidpoint]) {
      const midpoint = midpointOf(stored);
      expect(midpoint).toEqual(fixture.midpoint);
      expect(liesOnRoute(stored, midpoint!)).toBe(true);
      const id = dispatchEditorCommand(
        { type: "junction.add", position: midpoint!, wireIds: [wire] },
        createCollabCommandPorts(binding),
      );
      expect(listJunctions(binding).find((junction) => junction.id === id)).toMatchObject(
        fixture.midpoint,
      );
    }
    binding.doc.destroy();
  });

  it("projects an off-wire add command onto the selected stored segment", () => {
    const binding = createCircuitDoc("junction-project" as CircuitId, "Projection");
    const wire = addWire(binding, [
      { x: 0, y: 0 },
      { x: 100, y: 0 },
      { x: 100, y: 100 },
    ]);
    const id = dispatchEditorCommand(
      {
        type: "junction.add",
        position: { x: 80, y: 50 },
        wireIds: [wire],
      },
      createCollabCommandPorts(binding),
    );
    expect(listJunctions(binding)).toEqual([{ id, x: 100, y: 50, wireIds: [wire] }]);
    expect(listWires(binding)[0]).toMatchObject({
      points: [0, 0, 100, 0, 100, 100],
      junctionIds: [id],
    });
    expect(liesOnRoute(listWires(binding)[0]!.points, listJunctions(binding)[0]!)).toBe(true);
    binding.doc.destroy();
  });

  it.each([false, true])(
    "moves every branch while preserving pins and a second junction (stored anchor vertex: %s)",
    (explicitAnchor) => {
      const binding = createCircuitDoc("junction-branches" as CircuitId, "Branches");
      const source = placeComponent(binding, "C-INPUT", { x: 0, y: 0 });
      const sink = placeComponent(binding, "C-OUTPUT", { x: 300, y: 136 });
      const branchSink = placeComponent(binding, "C-OUTPUT", { x: 180, y: 100 });
      const otherSink = placeComponent(binding, "C-OUTPUT", { x: 220, y: 0 });
      const main = addWire(
        binding,
        [
          { x: 28, y: 14 },
          { x: 140, y: 14 },
          ...(explicitAnchor ? [{ x: 140, y: 70 }] : []),
          { x: 140, y: 150 },
          { x: 300, y: 150 },
        ],
        {
          start: { componentId: source, pinId: "y", role: "source" },
          end: { componentId: sink, pinId: "a", role: "target" },
        },
      );
      const branch = addWire(
        binding,
        [
          { x: 80, y: 14 },
          { x: 80, y: 114 },
          { x: 180, y: 114 },
        ],
        {
          end: { componentId: branchSink, pinId: "a", role: "target" },
        },
      );
      const junction = addJunction(binding, { x: 80, y: 14 }, [main, branch]);
      // This attachment is recorded on the wire, as imported routes may do.
      const otherBranch = addWire(
        binding,
        [
          { x: 80, y: 14 },
          { x: 220, y: 14 },
        ],
        {
          junctionIds: [junction],
          end: { componentId: otherSink, pinId: "a", role: "target" },
        },
      );
      const protectedBranch = addWire(binding, [
        { x: 140, y: 70 },
        { x: 240, y: 70 },
      ]);
      const protectedJunction = addJunction(binding, { x: 140, y: 70 }, [main, protectedBranch]);
      const before = {
        components: listComponents(binding),
        wires: listWires(binding),
        junctions: listJunctions(binding),
      };
      const undo = createUndoStack(binding);
      const target = { x: 100, y: 94 };
      dispatchEditorCommand(
        { type: "junction.move", id: junction, position: target },
        createCollabCommandPorts(binding),
      );
      const wires = listWires(binding);
      expect(listComponents(binding)).toEqual(before.components);
      expect(listJunctions(binding).find((item) => item.id === junction)).toMatchObject(target);
      expect(listJunctions(binding).find((item) => item.id === protectedJunction)).toEqual(
        before.junctions.find((item) => item.id === protectedJunction),
      );
      for (const id of [main, branch, otherBranch]) {
        const wire = wires.find((item) => item.id === id)!;
        const original = before.wires.find((item) => item.id === id)!;
        expect(wire.points).not.toEqual(original.points);
        expectOrthogonal(wire.points);
        expect(liesOnRoute(wire.points, target)).toBe(true);
        expect(wire.points.slice(-2)).toEqual(original.points.slice(-2));
        expect(wire.start).toEqual(original.start);
        expect(wire.end).toEqual(original.end);
        expect(wire.junctionIds).toEqual(original.junctionIds);
        if (id === main) {
          expect(wire.points.slice(0, 2)).toEqual([28, 14]);
          expect(liesOnRoute(wire.points, { x: 140, y: 70 })).toBe(true);
        } else expect(wire.points.slice(0, 2)).toEqual([target.x, target.y]);
      }
      expect(wires.find((wire) => wire.id === protectedBranch)).toEqual(
        before.wires.find((wire) => wire.id === protectedBranch),
      );
      expect(undo.undoManager.undoStack).toHaveLength(1);
      undo.undo();
      expect({
        components: listComponents(binding),
        wires: listWires(binding),
        junctions: listJunctions(binding),
      }).toEqual(before);
      expect(undo.canUndo()).toBe(false);
      undo.destroy();
      binding.doc.destroy();
    },
  );

  it.each(["start", "end"] as const)(
    "keeps a declared %s pin when a coincident junction moves diagonally",
    (side) => {
      const binding = createCircuitDoc("junction-at-pin" as CircuitId, "Pin junction");
      const component = placeComponent(binding, side === "start" ? "C-INPUT" : "C-OUTPUT", {
        x: 0,
        y: 0,
      });
      const pin = { x: side === "start" ? 28 : 0, y: 14 };
      const far = { x: side === "start" ? 180 : -180, y: 14 };
      const wire = addWire(binding, side === "start" ? [pin, far] : [far, pin], {
        [side]: {
          componentId: component,
          pinId: side === "start" ? "y" : "a",
          role: side === "start" ? "source" : "target",
        },
      });
      const junction = addJunction(binding, pin, [wire]);
      const target = { x: 80, y: 74 };
      dispatchEditorCommand(
        { type: "junction.move", id: junction as JunctionId, position: target },
        createCollabCommandPorts(binding),
      );
      const route = listWires(binding)[0]!.points;
      expectOrthogonal(route);
      expect(liesOnRoute(route, pin)).toBe(true);
      expect(liesOnRoute(route, target)).toBe(true);
      expect(side === "start" ? route.slice(0, 2) : route.slice(-2)).toEqual([pin.x, pin.y]);
      binding.doc.destroy();
    },
  );
});
