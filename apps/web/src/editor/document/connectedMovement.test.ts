import { describe, expect, it } from "vitest";
import {
  addWire,
  createCircuitDoc,
  createUndoStack,
  listWires,
  placeComponent,
} from "@signal-foundry/collab";
import type { CircuitId } from "@signal-foundry/core";
import { createCollabCommandPorts } from "./collabCommandPorts";
import { dispatchEditorCommand } from "./commands";
import { componentWorldPins } from "./componentGeometry";

describe("connected component movement", () => {
  it("does not drag a branch connection away with the first bend", () => {
    const binding = createCircuitDoc("move-branch" as CircuitId, "Branch");
    const id = placeComponent(binding, "C-INPUT", { x: 0, y: 0 });
    const mainWire = addWire(binding, [
      { x: 28, y: 14 },
      { x: 80, y: 14 },
      { x: 80, y: 120 },
    ]);
    const branchWire = addWire(binding, [
      { x: 80, y: 14 },
      { x: 180, y: 14 },
    ]);
    dispatchEditorCommand(
      { type: "component.move", id, position: { x: 40, y: 80 } },
      createCollabCommandPorts(binding),
    );
    const points = listWires(binding).find((wire) => wire.id === mainWire)!.points;
    expect(points.slice(0, 2)).toEqual([68, 94]);
    expect(
      points.some((value, index) => index % 2 === 0 && value === 80 && points[index + 1] === 14),
    ).toBe(true);
    expect(listWires(binding).find((wire) => wire.id === branchWire)!.points).toEqual([
      80, 14, 180, 14,
    ]);
  });
  it.each([false, true])(
    "keeps both ends connected through repeated moves and rotation (metadata: %s)",
    (explicit) => {
      const binding = createCircuitDoc("move-sequence" as CircuitId, "Sequence");
      const source = placeComponent(binding, "C-INPUT", { x: 0, y: 0 });
      const target = placeComponent(binding, "C-OUTPUT", { x: 180, y: 0 });
      addWire(
        binding,
        [
          { x: 28, y: 14 },
          { x: 180, y: 14 },
        ],
        explicit
          ? {
              start: { componentId: source, pinId: "y", role: "source" },
              end: { componentId: target, pinId: "a", role: "target" },
            }
          : {},
      );
      const ports = createCollabCommandPorts(binding);
      for (let i = 1; i <= 20; i++) {
        dispatchEditorCommand(
          {
            type: "batch",
            commands: [
              { type: "component.move", id: source, position: { x: i * 4, y: i * 8 } },
              { type: "component.move", id: target, position: { x: 180 + i * 4, y: i * 8 } },
            ],
          },
          ports,
        );
        const points = listWires(binding)[0]!.points;
        expect(points.slice(0, 2)).toEqual([28 + i * 4, 14 + i * 8]);
        expect(points.slice(-2)).toEqual([180 + i * 4, 14 + i * 8]);
        expect(points.length).toBeLessThanOrEqual(8);
        for (let j = 2; j < points.length; j += 2)
          expect(points[j] === points[j - 2] || points[j + 1] === points[j - 1]).toBe(true);
        for (let j = 2; j < points.length - 2; j += 2)
          expect(
            (points[j - 2] === points[j] && points[j] === points[j + 2]) ||
            (points[j - 1] === points[j + 1] && points[j + 1] === points[j + 3]),
          ).toBe(false);
      }
      dispatchEditorCommand(
        { type: "component.update", id: source, fields: { rotation: 90 } },
        ports,
      );
      const pin = componentWorldPins({ typeId: "C-INPUT", x: 80, y: 160, rotation: 90 }, {})[0]!;
      expect(listWires(binding)[0]!.points.slice(0, 2)).toEqual([pin.x, pin.y]);
      const rotated = listWires(binding)[0]!.points;
      expect(rotated[2]).toBe(pin.x);
      expect(rotated[3]).toBeGreaterThan(pin.y);
    },
  );
  it("moves attached wire endpoints with the component and undoes both together", () => {
    const binding = createCircuitDoc("move-connected" as CircuitId, "Connected");
    const id = placeComponent(binding, "C-INPUT", { x: 0, y: 0 });
    addWire(
      binding,
      [
        { x: 28, y: 14 },
        { x: 180, y: 14 },
      ],
      {
        start: { componentId: id, pinId: "y", role: "source" },
      },
    );
    const undo = createUndoStack(binding);
    dispatchEditorCommand(
      { type: "component.move", id, position: { x: 40, y: 80 } },
      createCollabCommandPorts(binding),
    );
    expect(listWires(binding)[0]!.points.slice(0, 2)).toEqual([68, 94]);
    expect(listWires(binding)[0]!.points.slice(-2)).toEqual([180, 14]);
    undo.undo();
    expect(listWires(binding)[0]!.points).toEqual([28, 14, 180, 14]);
    undo.destroy();
  });
});
